# app/services/bulk_applicant_service.py
import os
import re
import shutil
import logging
import tempfile
from datetime import datetime
from typing import Optional, Dict, Any, List, Set
from pathlib import Path
from urllib.parse import quote

import PyPDF2
from sqlalchemy.orm import Session
from sqlalchemy import text
from fastapi import UploadFile, HTTPException

# Import evaluator (lazy heavy model is in aishortlist.py)
from app.services import aishortlist as aishortlist_module
from app.config import settings

logger = logging.getLogger(__name__)
if not logger.handlers:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

UPLOAD_DIR = "uploads/resumes"  # legacy local dir (kept for compatibility)
os.makedirs(UPLOAD_DIR, exist_ok=True)

_SIMPLE_STOPWORDS = {
    "a", "an", "the", "and", "or", "in", "on", "at", "of", "for", "to", "with", "by",
    "is", "are", "was", "were", "be", "as", "that", "this", "these", "those", "from",
    "it", "its", "but", "not", "have", "has", "had", "will", "would", "can", "could",
    "i", "you", "he", "she", "they", "we", "us", "our", "your"
}

# -------------------------
# Azure Blob helpers
# -------------------------
try:
    from azure.storage.blob import BlobServiceClient, ContentSettings
except ImportError:
    BlobServiceClient = None
    ContentSettings = None


def _get_blob_service_client() -> "BlobServiceClient":
    if BlobServiceClient is None:
        raise RuntimeError(
            "azure-storage-blob package is not installed. "
            "Install it with: pip install azure-storage-blob"
        )

    if getattr(settings, "AZURE_BLOB_CONNECTION_STRING", None):
        return BlobServiceClient.from_connection_string(settings.AZURE_BLOB_CONNECTION_STRING)

    if getattr(settings, "AZURE_BLOB_ACCOUNT_NAME", None) and getattr(settings, "AZURE_BLOB_ACCOUNT_KEY", None):
        account_url = f"https://{settings.AZURE_BLOB_ACCOUNT_NAME}.blob.core.windows.net"
        return BlobServiceClient(account_url=account_url, credential=settings.AZURE_BLOB_ACCOUNT_KEY)

    raise RuntimeError(
        "Azure Blob Storage is not configured. "
        "Set AZURE_BLOB_CONNECTION_STRING or "
        "AZURE_BLOB_ACCOUNT_NAME + AZURE_BLOB_ACCOUNT_KEY in .env"
    )


def _get_resumes_container_client():
    blob_service = _get_blob_service_client()
    container_name = getattr(settings, "AZURE_BLOB_CONTAINER_NAME", None) or "resumes"
    container_client = blob_service.get_container_client(container_name)
    try:
        container_client.create_container()
    except Exception:
        # Already exists or no permission to create; that's okay
        pass
    return container_client


def _build_blob_url(blob_name: str) -> str:
    """
    Build the public/accessible URL for a blob.

    IMPORTANT: we must NOT encode '/' as '%2F', otherwise Azure will look
    for a blob literally named '2025-11%2F105_xxx.pdf' instead of
    '2025-11/105_xxx.pdf'. So we keep '/' safe when quoting.
    """
    container = getattr(settings, "AZURE_BLOB_CONTAINER_NAME", None) or "resumes"

    if getattr(settings, "AZURE_BLOB_BASE_URL", None):
        base = settings.AZURE_BLOB_BASE_URL.rstrip("/")
    else:
        if not getattr(settings, "AZURE_BLOB_ACCOUNT_NAME", None):
            raise RuntimeError(
                "AZURE_BLOB_BASE_URL or AZURE_BLOB_ACCOUNT_NAME must be set to build blob URLs."
            )
        base = f"https://{settings.AZURE_BLOB_ACCOUNT_NAME}.blob.core.windows.net"

    # Preserve "/" so paths like "2025-11/105_xxx.pdf" work correctly
    safe_blob_name = quote(blob_name, safe="/")
    return f"{base}/{container}/{safe_blob_name}"


def _upload_resume_fileobj_to_blob(file_obj, original_filename: str, applicant_id: int) -> str:
    """
    Uploads the given file-like object to Azure Blob and returns the Blob URL.
    """
    year_month = datetime.now().strftime("%Y-%m")
    safe_name = _sanitize_filename(original_filename)
    blob_name = f"{year_month}/{applicant_id}_{safe_name}"

    container_client = _get_resumes_container_client()

    # Make sure we start from beginning
    try:
        file_obj.seek(0)
    except Exception:
        pass

    content_settings = ContentSettings(content_type="application/pdf") if ContentSettings else None

    container_client.upload_blob(
        name=blob_name,
        data=file_obj,
        overwrite=True,
        content_settings=content_settings,
    )

    url = _build_blob_url(blob_name)
    logger.info("Uploaded resume to Azure Blob: %s", url)
    return url


# -------------------------
# Matching helpers (shared)
# -------------------------
def _normalize_text(text: str) -> str:
    if not text:
        return ""
    s = text.lower()
    s = re.sub(r'[\r\n\t]+', ' ', s)
    # keep + # . - as they are sometimes part of tokens (e.g., C++, C#)
    s = re.sub(r'[^a-z0-9\s\+\#\.\-]', ' ', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s


def _normalize_and_split_keywords(keywords: Set[str]) -> Set[str]:
    """
    Accepts a set (or iterable) of keywords/CSV strings and returns a normalized set
    of individual keywords (single or multi-word).
    """
    out = set()
    if not keywords:
        return out
    for item in keywords:
        if item is None:
            continue
        raw = str(item)
        parts = re.split(r'[,;/\|\n]+', raw)
        for p in parts:
            p2 = p.strip().lower()
            p2 = re.sub(r'\s+', ' ', p2)
            if p2:
                out.add(p2)
    return out


def _keyword_presence(keyword: str, resume_tokens: Set[str], resume_text_norm: str) -> bool:
    """
    Match keyword robustly:
     - if the keyword contains a space -> substring check on normalized resume text
     - otherwise -> membership in resume_tokens (fast)
    """
    if not keyword:
        return False
    if " " in keyword:
        return keyword in resume_text_norm
    return keyword in resume_tokens


# -------------------------
# File helpers
# -------------------------
def _sanitize_filename(name: str) -> str:
    name = os.path.basename(name)
    name = re.sub(r"[^\w\-.() ]+", "_", name)
    return name.strip() or "resume"


def save_resume(upload_file: UploadFile, applicant_id: int) -> str:
    """
    Save resume directly to Azure Blob Storage and return the Blob URL.
    Signature kept same as before.
    """
    if not getattr(upload_file, "filename", None):
        raise ValueError("Missing filename in upload")

    try:
        return _upload_resume_fileobj_to_blob(upload_file.file, upload_file.filename, applicant_id)
    except Exception as e:
        logger.exception("Failed to upload resume to Blob: %s", e)
        raise RuntimeError(f"Failed to upload resume to storage: {e}")


def save_resume_from_path(tmp_file_path: str, applicant_id: int) -> str:
    """
    Read a temp file from local disk, upload to Azure Blob, and return the Blob URL.
    """
    if not tmp_file_path or not os.path.exists(tmp_file_path):
        raise ValueError("Temporary file missing")

    original = _sanitize_filename(os.path.basename(tmp_file_path))
    try:
        with open(tmp_file_path, "rb") as f:
            return _upload_resume_fileobj_to_blob(f, original, applicant_id)
    except Exception as e:
        logger.exception("Failed to upload temp resume to Blob: %s", e)
        raise RuntimeError(f"Failed to upload resume to storage: {e}")


# -------------------------
# PDF extraction & parsing
# -------------------------
def extract_text_from_pdf(file_path: str) -> str:
    try:
        with open(file_path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            texts: List[str] = []
            for page in reader.pages:
                try:
                    texts.append(page.extract_text() or "")
                except Exception:
                    texts.append("")
            return "\n".join(texts)
    except Exception as e:
        logger.exception("Failed to read PDF %s: %s", file_path, e)
        return ""


def parse_resume_pdf(text: str) -> Dict[str, Any]:
    text = (text or "").replace("\0", " ").strip()
    data: Dict[str, Any] = {
        "first_name": "", "last_name": "", "email": "", "phone": "", "linkedin_url": "",
        "experience_years": 0.0, "education": "", "current_company": "", "current_role": "",
        "skills": ""
    }
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    # name heuristic
    for line in lines[:6]:
        if re.match(r"^[A-Za-z\s\.\-]+$", line) and 1 <= len(line.split()) <= 4:
            name_parts = re.findall(r"[A-Za-z]+", line)
            if len(name_parts) >= 2:
                data["first_name"] = name_parts[0]
                data["last_name"] = " ".join(name_parts[1:3])
                break
            elif name_parts:
                data["first_name"] = name_parts[0]
                break
    # email
    email_match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
    if email_match:
        data["email"] = email_match.group(0).lower()
    # phone
    phone_match = re.search(r"(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}", text)
    if phone_match:
        data["phone"] = re.sub(r"\D", "", phone_match.group(0))[-10:]
    # linkedin
    linkedin_match = re.search(r"linkedin\.com/[A-Za-z0-9\-/_%]+", text, re.I)
    if linkedin_match:
        data["linkedin_url"] = "https://" + linkedin_match.group(0)
    # experience years (simple heuristic)
    total_years = 0.0
    exp_section = re.search(
        r"(Experience|Work History|Professional Experience)[\s\S]*?(?=(\n[A-Z]|$))",
        text,
        re.I,
    )
    if exp_section:
        exp_text = exp_section.group(0)
        date_pairs = re.findall(r"(\d{4})\s*[-–]\s*(\d{4}|Present|Current)", exp_text, re.I)
        for start, end in date_pairs:
            try:
                s = int(start)
                e = datetime.now().year if end.lower() in ("present", "current") else int(end)
                total_years += max(0, e - s)
            except Exception:
                continue
    data["experience_years"] = round(total_years, 1)
    # skills
    skills_section = re.search(r"Skills?[\s:]+([^.\n}]+)", text, re.I)
    if skills_section:
        raw = skills_section.group(1)
        skills = [s.strip() for s in re.split(r"[,\n•\u2022;]", raw) if s.strip()]
        data["skills"] = ", ".join(skills[:50])
    # education
    edu_section = re.search(r"(Education|Academic|Qualification)[\s\S]*?(?=(\n[A-Z]|$))", text, re.I)
    if edu_section:
        degree_match = re.search(
            r"(B\.Tech|M\.Tech|BSc|MSc|BE|ME|Bachelor|Master|PhD)", edu_section.group(0), re.I
        )
        if degree_match:
            data["education"] = degree_match.group(0)
    return data


# -------------------------
# Utilities & scoring
# -------------------------
def _to_int_or_none(val) -> Optional[int]:
    if val is None:
        return None
    try:
        return int(val)
    except Exception:
        try:
            return int(float(val))
        except Exception:
            return None


def _normalize_fk_id(val) -> Optional[int]:
    """
    Convert input to int or None.
    Treat 0 or negative values as None (no foreign key).
    This avoids FK violations when frontend sends 0 for 'no HR/manager assigned'.
    """
    iv = _to_int_or_none(val)
    if iv is None:
        return None
    if iv <= 0:
        return None
    return iv


def _preprocess_for_scoring(text: str) -> List[str]:
    text = (text or "").lower()
    text = re.sub(r'[^a-z0-9\s]', ' ', text)
    tokens = [t for t in text.split() if t and t not in _SIMPLE_STOPWORDS and len(t) > 1]
    return tokens


def compute_resume_scores(
    resume_file_path: str,
    jd_text: str,
    high_priority_keywords: Set[str],
    normal_keywords: Set[str],
) -> Dict[str, float]:
    """
    Robust keyword matching / simple scoring.
    """
    try:
        resume_text = extract_text_from_pdf(resume_file_path)
        if not resume_text:
            return {
                "jd_matching_score": 0.0,
                "skills_matching_score": 0.0,
                "resume_overall_score": 0.0,
            }

        resume_text_norm = _normalize_text(resume_text)
        resume_tokens = set(t for t in resume_text_norm.split() if len(t) > 1)

        jd_text_norm = _normalize_text(jd_text or "")
        jd_tokens = set(t for t in jd_text_norm.split() if len(t) > 1)

        if not jd_tokens:
            jd_score = 0.0
        else:
            common = resume_tokens.intersection(jd_tokens)
            jd_score = round(len(common) / max(len(jd_tokens), 1), 4)

        hp_set = _normalize_and_split_keywords(high_priority_keywords or set())
        nk_set = _normalize_and_split_keywords(normal_keywords or set())

        hp_found = [kw for kw in sorted(hp_set) if _keyword_presence(kw, resume_tokens, resume_text_norm)]
        nk_found = [kw for kw in sorted(nk_set) if _keyword_presence(kw, resume_tokens, resume_text_norm)]

        logger.info(
            "Keyword matching: hp_total=%d hp_found=%d nk_total=%d nk_found=%d",
            len(hp_set),
            len(hp_found),
            len(nk_set),
            len(nk_found),
        )
        logger.debug("hp_found_list=%s nk_found_list=%s", hp_found, nk_found)

        high_weight = (len(hp_found) / len(hp_set)) if hp_set else 0.0
        normal_weight = (len(nk_found) / len(nk_set)) if nk_set else 0.0

        skills_score = round(0.7 * high_weight + 0.3 * normal_weight, 4)
        overall = round(0.6 * jd_score + 0.4 * skills_score, 4)

        return {
            "jd_matching_score": jd_score,
            "skills_matching_score": skills_score,
            "resume_overall_score": overall,
        }
    except Exception as e:
        logger.exception("compute_resume_scores failed: %s", e)
        return {
            "jd_matching_score": 0.0,
            "skills_matching_score": 0.0,
            "resume_overall_score": 0.0,
        }


# -------------------------
# DB helpers (reads)
# -------------------------
def get_jd(job_id: int, db: Session) -> str:
    try:
        query = text("SELECT jd FROM jobs WHERE job_id = :job_id")
        r = db.execute(query, {"job_id": job_id}).fetchone()
        return r[0] if r else ""
    except Exception as e:
        logger.exception("get_jd failed for job_id %s: %s", job_id, e)
        return ""


def get_high_priority_keywords(job_id: int, db: Session) -> Set[str]:
    try:
        query = text("SELECT key_skills FROM jobs WHERE job_id = :job_id")
        rows = db.execute(query, {"job_id": job_id}).fetchall()
        return {r[0] for r in rows if r and r[0]}
    except Exception:
        return set()


def get_normal_keywords(job_id: int, db: Session) -> Set[str]:
    try:
        query = text("SELECT additional_skills FROM jobs WHERE job_id = :job_id")
        rows = db.execute(query, {"job_id": job_id}).fetchall()
        return {r[0] for r in rows if r and r[0]}
    except Exception:
        return set()


def get_resume_posix_path_by_applicant_id(db: Session, applicant_id: int) -> Optional[str]:
    """
    Now returns whatever is stored in applicants.resume_url — which will be the Blob URL.
    """
    try:
        q = text("SELECT resume_url FROM applicants WHERE applicant_id = :aid")
        r = db.execute(q, {"aid": applicant_id}).fetchone()
        if not r:
            return None
        resume_url = r[0]
        if resume_url is None:
            return None
        return str(resume_url)
    except Exception as e:
        logger.exception("get_resume_posix_path_by_applicant_id error: %s", e)
        return None


# -------------------------
# Main processing: create_applicant_from_pdf
# -------------------------
def create_applicant_from_pdf(
    db: Session,
    pdf_file: UploadFile,
    job_id: int,
    source: Optional[str] = None,
    expected_ctc: Optional[float] = None,
    notice_period_days: Optional[int] = None,
    application_status: Optional[str] = "pending",
    assigned_hr: Optional[int] = None,
    assigned_manager: Optional[int] = None,
    comments: Optional[str] = None,
    override_first_name: Optional[str] = None,
    override_last_name: Optional[str] = None,
    override_email: Optional[str] = None,
    override_experience_years: Optional[float] = None,
    skills: Optional[str] = None,   # accepts 'skills' passed from router
) -> Dict[str, Any]:
    tmp_path: Optional[str] = None
    final_path: Optional[str] = None

    try:
        # Validate job_id exists to avoid FK failure
        job_exists = db.execute(
            text("SELECT 1 FROM jobs WHERE job_id = :job_id"),
            {"job_id": job_id},
        ).fetchone()
        if not job_exists:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid job_id={job_id}: no matching row in jobs table",
            )

        filename = getattr(pdf_file, "filename", "") or ""
        if not filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF resumes are supported by this endpoint")

        # copy upload to tmp file (used for parsing, scoring, and evaluator)
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            try:
                pdf_file.file.seek(0)
            except Exception:
                pass
            shutil.copyfileobj(pdf_file.file, tmp)
            tmp_path = tmp.name

        raw_text = extract_text_from_pdf(tmp_path)
        if not raw_text or not raw_text.strip():
            raise HTTPException(status_code=400, detail="Empty or unreadable PDF content")

        parsed = parse_resume_pdf(raw_text)

        # prefer override values, else parsed resume values
        email_to_use = (override_email or "").strip() or parsed.get("email") or ""
        first_name_to_use = (override_first_name or "").strip() or parsed.get("first_name") or ""
        last_name_to_use = (override_last_name or "").strip() or parsed.get("last_name") or ""
        skills_to_use = (skills or "").strip() or parsed.get("skills") or ""
        experience_years_to_use = (
            override_experience_years
            if override_experience_years is not None
            else parsed.get("experience_years", 0.0)
        )

        if not email_to_use:
            raise HTTPException(status_code=400, detail="Email not found in form or resume")
        if not first_name_to_use:
            raise HTTPException(status_code=400, detail="Name not found in form or resume")

        # Normalize FK IDs: 0 or negative -> None (avoids FK constraint failures)
        assigned_hr_val = _normalize_fk_id(assigned_hr)
        assigned_manager_val = _normalize_fk_id(assigned_manager)

        # compute scores BEFORE DB insert (using temp local file)
        jd_text = get_jd(job_id, db) or ""
        high_priority = get_high_priority_keywords(job_id, db) or set()
        normal_keys = get_normal_keywords(job_id, db) or set()
        scores = compute_resume_scores(tmp_path, jd_text, high_priority, normal_keys)
        jd_matching_score = float(scores.get("jd_matching_score", 0.0))
        skills_matching_score = float(scores.get("skills_matching_score", 0.0))
        resume_overall_score = float(scores.get("resume_overall_score", 0.0))

        now = datetime.now()

        applicant_payload = {
            "first_name": first_name_to_use,
            "last_name": last_name_to_use or "Applicant",
            "email": email_to_use,
            "phone": parsed.get("phone") or None,
            "linkedin_url": parsed.get("linkedin_url") or None,
            "experience_years": float(experience_years_to_use or 0.0),
            "education": parsed.get("education") or None,
            "current_company": parsed.get("current_company") or None,
            "current_role": parsed.get("current_role") or None,
            "expected_ctc": float(expected_ctc) if expected_ctc is not None else 0.0,
            "notice_period_days": int(notice_period_days) if notice_period_days is not None else 0,
            "skills": skills_to_use,
            "location": None,
            "resume_url": None,  # set after Blob upload
            "updated_at": now,
        }

        # Determine whether we should start/own the transaction
        if not db.in_transaction():
            with db.begin():
                insert_sql = text(
                    """
                    INSERT INTO applicants (
                        first_name, last_name, email, phone, linkedin_url,
                        experience_years, education, current_company, current_role,
                        expected_ctc, notice_period_days, skills, location,
                        resume_url, updated_at
                    ) OUTPUT INSERTED.applicant_id VALUES (
                        :first_name, :last_name, :email, :phone, :linkedin_url,
                        :experience_years, :education, :current_company, :current_role,
                        :expected_ctc, :notice_period_days, :skills, :location,
                        :resume_url, :updated_at
                    )
                    """
                )
                logger.debug("Inserting applicant %s", applicant_payload.get("email"))
                result = db.execute(insert_sql, applicant_payload)
                applicant_id = result.scalar()
                if not applicant_id:
                    raise HTTPException(status_code=500, detail="Failed to insert applicant - no ID returned")

                # Upload resume to Azure Blob
                final_path = save_resume_from_path(tmp_path, applicant_id=applicant_id)
                db.execute(
                    text("UPDATE applicants SET resume_url = :url WHERE applicant_id = :id"),
                    {"url": final_path, "id": applicant_id},
                )

                application_params = {
                    "applicant_id": applicant_id,
                    "job_id": job_id,
                    "applied_date": now,
                    "source": source or "",
                    "skills_matching_score": skills_matching_score,
                    "jd_matching_score": jd_matching_score,
                    "resume_overall_score": resume_overall_score,
                    "application_status": application_status or "pending",
                    "assigned_hr": assigned_hr_val,
                    "assigned_manager": assigned_manager_val,
                    "comments": comments,
                    "updated_at": now,
                }
                db.execute(
                    text(
                        """
                        INSERT INTO applications (
                            applicant_id, job_id, applied_date, source,
                            skills_matching_score, jd_matching_score, resume_overall_score,
                            application_status, assigned_hr, assigned_manager, comments, updated_at
                        ) VALUES (
                            :applicant_id, :job_id, :applied_date, :source,
                            :skills_matching_score, :jd_matching_score, :resume_overall_score,
                            :application_status, :assigned_hr, :assigned_manager, :comments, :updated_at
                        )
                        """
                    ),
                    application_params,
                )
                logger.info("Inserted application for applicant_id=%s, job_id=%s", applicant_id, job_id)
        else:
            # There is an active transaction on the session already.
            insert_sql = text(
                """
                INSERT INTO applicants (
                    first_name, last_name, email, phone, linkedin_url,
                    experience_years, education, current_company, current_role,
                    expected_ctc, notice_period_days, skills, location,
                    resume_url, updated_at
                ) OUTPUT INSERTED.applicant_id VALUES (
                    :first_name, :last_name, :email, :phone, :linkedin_url,
                    :experience_years, :education, :current_company, :current_role,
                    :expected_ctc, :notice_period_days, :skills, :location,
                    :resume_url, :updated_at
                )
                """
            )
            result = db.execute(insert_sql, applicant_payload)
            applicant_id = result.scalar()
            if not applicant_id:
                raise HTTPException(status_code=500, detail="Failed to insert applicant - no ID returned")

            final_path = save_resume_from_path(tmp_path, applicant_id=applicant_id)
            db.execute(
                text("UPDATE applicants SET resume_url = :url WHERE applicant_id = :id"),
                {"url": final_path, "id": applicant_id},
            )

            application_params = {
                "applicant_id": applicant_id,
                "job_id": job_id,
                "applied_date": now,
                "source": source or "",
                "skills_matching_score": skills_matching_score,
                "jd_matching_score": jd_matching_score,
                "resume_overall_score": resume_overall_score,
                "application_status": application_status or "pending",
                "assigned_hr": assigned_hr_val,
                "assigned_manager": assigned_manager_val,
                "comments": comments,
                "updated_at": now,
            }
            db.execute(
                text(
                    """
                    INSERT INTO applications (
                        applicant_id, job_id, applied_date, source,
                        skills_matching_score, jd_matching_score, resume_overall_score,
                        application_status, assigned_hr, assigned_manager, comments, updated_at
                    ) VALUES (
                        :applicant_id, :job_id, :applied_date, :source,
                        :skills_matching_score, :jd_matching_score, :resume_overall_score,
                        :application_status, :assigned_hr, :assigned_manager, :comments, :updated_at
                    )
                    """
                ),
                application_params,
            )
            logger.info(
                "Inserted application within existing txn for applicant_id=%s, job_id=%s",
                applicant_id,
                job_id,
            )

            try:
                db.commit()
                logger.debug("Committed session after inserts (existing txn case).")
            except Exception as e:
                logger.exception("db.commit() failed after inserts: %s", e)
                raise HTTPException(status_code=500, detail=f"DB commit failed: {e}")

        # After commit, call heavy evaluator.
        # IMPORTANT: we use tmp_path (local file), not Blob URL.
        try:
            eval_result = aishortlist_module.evaluate_resume_match(
                resume_pdf_path=tmp_path,
                jd_text=jd_text,
                high_priority_keywords=high_priority,
                normal_keywords=normal_keys,
                job_id=job_id,
                applicant_id=applicant_id,
                source=source or "",
                application_status=application_status or "pending",
                assigned_hr=assigned_hr_val,
                assigned_manager=assigned_manager_val,
                comments=comments,
                db=None,  # evaluator returns results; DB writes are done above
            )
        except Exception as e:
            logger.exception("Post-insert evaluator failed: %s", e)
            eval_result = {"match_score": 0.0, "details": f"Evaluator failed: {e}"}

        return {
            "applicant_id": applicant_id,
            "resume_url": final_path,
            "computed_scores": {
                "skills_matching_score": skills_matching_score,
                "jd_matching_score": jd_matching_score,
                "resume_overall_score": resume_overall_score,
            },
            "evaluation_result": eval_result,
            "parsed": parsed,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("create_applicant_from_pdf failed: %s", e)
        try:
            db.rollback()
        except Exception:
            pass
        raise HTTPException(status_code=500, detail=f"Failed to process resume: {e}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass
