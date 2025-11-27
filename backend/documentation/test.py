# app/services/bulk_applicant_service.py
#just testing\

import os
import re
import shutil
import logging
import tempfile
from datetime import datetime
from typing import Optional, Dict, Any, List, Set
from pathlib import Path

import PyPDF2
from sqlalchemy.orm import Session
from sqlalchemy import text
from fastapi import UploadFile, HTTPException

# Import evaluator (lazy heavy model is in aishortlist.py)
from app.services import aishortlist as aishortlist_module

# -------------------------
# Azure Blob imports & config
# -------------------------
try:
    from azure.storage.blob import BlobServiceClient
    from azure.core.exceptions import ResourceExistsError
except ImportError:  # pragma: no cover - helpful runtime error if lib missing
    BlobServiceClient = None
    ResourceExistsError = None

logger = logging.getLogger(__name__)
if not logger.handlers:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

# Legacy local dir constant (not used for final storage anymore, only temp)
UPLOAD_DIR = "uploads/resumes"
os.makedirs(UPLOAD_DIR, exist_ok=True)

_SIMPLE_STOPWORDS = {
    "a", "an", "the", "and", "or", "in", "on", "at", "of", "for", "to", "with", "by", "is", "are",
    "was", "were", "be", "as", "that", "this", "these", "those", "from", "it", "its", "but", "not",
    "have", "has", "had", "will", "would", "can", "could", "i", "you", "he", "she", "they", "we",
    "us", "our", "your"
}

AZURE_BLOB_CONNECTION_STRING = os.getenv("AZURE_BLOB_CONNECTION_STRING")
AZURE_RESUME_CONTAINER = os.getenv("AZURE_RESUME_CONTAINER", "resumes")

_blob_service_client: Optional["BlobServiceClient"] = None
_container_client = None  # type: ignore[assignment]


# -------------------------
# Azure helpers
# -------------------------
def _ensure_blob_client():
    """
    Ensure Azure BlobServiceClient and container client are initialized.
    Raises a clear error if azure-storage-blob is not installed or env not set.
    """
    global _blob_service_client, _container_client

    if BlobServiceClient is None:
        raise RuntimeError(
            "azure-storage-blob is required but not installed. "
            "Run 'pip install azure-storage-blob'."
        )

    if not AZURE_BLOB_CONNECTION_STRING:
        raise RuntimeError("AZURE_BLOB_CONNECTION_STRING env var is not set")

    if _blob_service_client is None:
        _blob_service_client = BlobServiceClient.from_connection_string(
            AZURE_BLOB_CONNECTION_STRING
        )

    if _container_client is None:
        _container_client = _blob_service_client.get_container_client(AZURE_RESUME_CONTAINER)
        try:
            _container_client.create_container()
            logger.info("Created Azure Blob container '%s'", AZURE_RESUME_CONTAINER)
        except Exception as e:
            # If it's already there, ignore; else log
            if ResourceExistsError is not None and isinstance(e, ResourceExistsError):
                pass
            else:
                logger.warning("Container create failed/exists: %s", e)

    return _container_client


def _upload_file_to_blob(local_path: str, blob_name: str) -> str:
    """
    Upload the local file at `local_path` to Azure Blob as `blob_name`.
    Returns the blob URL that will be stored in the DB.
    """
    container_client = _ensure_blob_client()

    if not os.path.exists(local_path):
        raise RuntimeError(f"Local file for upload does not exist: {local_path}")

    blob_client = container_client.get_blob_client(blob_name)
    with open(local_path, "rb") as data:
        blob_client.upload_blob(data, overwrite=True)

    url = blob_client.url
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
        # if DB stores comma-separated string in one field, split it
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
    Save resume from UploadFile to Azure Blob Storage.

    This function name/signature is preserved for compatibility,
    but instead of local disk, it uploads to blob and returns blob URL.
    """
    if not getattr(upload_file, "filename", None):
        raise ValueError("Missing filename in upload")

    year_month = datetime.now().strftime("%Y-%m")
    original = _sanitize_filename(upload_file.filename)
    blob_name = f"{year_month}/{applicant_id}_{original}"

    # Write to temp file first
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False) as tmp:
            tmp_path = tmp.name
            try:
                upload_file.file.seek(0)
            except Exception:
                pass
            shutil.copyfileobj(upload_file.file, tmp)

        return _upload_file_to_blob(tmp_path, blob_name)
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass


def save_resume_from_path(tmp_file_path: str, applicant_id: int) -> str:
    """
    Previous behavior: copy temp file to local uploads and return POSIX path.
    New behavior: upload from temp path to Azure Blob and return blob URL.

    Signature is unchanged.
    """
    if not tmp_file_path or not os.path.exists(tmp_file_path):
        raise ValueError("Temporary file missing")

    year_month = datetime.now().strftime("%Y-%m")
    original = _sanitize_filename(os.path.basename(tmp_file_path))
    blob_name = f"{year_month}/{applicant_id}_{original}"

    return _upload_file_to_blob(tmp_file_path, blob_name)


# -------------------------
# PDF extraction & parsing
# -------------------------
def extract_text_from_pdf(file_path: str) -> str:
    try:
        with open(file_path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            texts = []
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
    data = {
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
        date_pairs = re.findall(
            r"(\d{4})\s*[-–]\s*(\d{4}|Present|Current)", exp_text, re.I
        )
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
            r"(B\.Tech|M\.Tech|BSc|MSc|BE|ME|Bachelor|Master|PhD)",
            edu_section.group(0),
            re.I,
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
    Robust keyword matching:
      - Normalize JD/resume text.
      - Split and normalize keywords (comma separated from DB).
      - For multi-word keywords do substring match on normalized resume text.
      - For single-word keywords match against resume tokens.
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

        hp_found = [
            kw for kw in sorted(hp_set)
            if _keyword_presence(kw, resume_tokens, resume_text_norm)
        ]
        nk_found = [
            kw for kw in sorted(nk_set)
            if _keyword_presence(kw, resume_tokens, resume_text_norm)
        ]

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


def get_resume_posix_path_by_applicant_id(
    db: Session, applicant_id: int
) -> Optional[str]:
    """
    Historically returned a POSIX filesystem path.

    Now it simply returns whatever is in applicants.resume_url, which for
    new records will be an Azure Blob URL. Callers (router) handle both
    local path and HTTP URL cases.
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
    skills: Optional[str] = None,  # accepts 'skills' passed from router
) -> Dict[str, Any]:
    tmp_path = None
    final_path = None

    try:
        filename = getattr(pdf_file, "filename", "") or ""
        if not filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Only PDF resumes are supported by this endpoint",
            )

        # copy upload to tmp file
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            try:
                pdf_file.file.seek(0)
            except Exception:
                pass
            shutil.copyfileobj(pdf_file.file, tmp)
            tmp_path = tmp.name

        raw_text = extract_text_from_pdf(tmp_path)
        if not raw_text or not raw_text.strip():
            raise HTTPException(
                status_code=400, detail="Empty or unreadable PDF content"
            )

        parsed = parse_resume_pdf(raw_text)

        # prefer override values, else parsed resume values
        email_to_use = (override_email or "").strip() or parsed.get("email") or ""
        first_name_to_use = (
            (override_first_name or "").strip()
            or parsed.get("first_name")
            or ""
        )
        last_name_to_use = (
            (override_last_name or "").strip()
            or parsed.get("last_name")
            or ""
        )
        skills_to_use = (skills or "").strip() or parsed.get("skills") or ""
        experience_years_to_use = (
            override_experience_years
            if override_experience_years is not None
            else parsed.get("experience_years", 0.0)
        )

        if not email_to_use:
            raise HTTPException(
                status_code=400, detail="Email not found in form or resume"
            )
        if not first_name_to_use:
            raise HTTPException(
                status_code=400, detail="Name not found in form or resume"
            )

        assigned_hr_val = _to_int_or_none(assigned_hr)
        assigned_manager_val = _to_int_or_none(assigned_manager)

        # compute scores BEFORE DB insert
        jd_text = get_jd(job_id, db) or ""
        high_priority = get_high_priority_keywords(job_id, db) or set()
        normal_keys = get_normal_keywords(job_id, db) or set()
        scores = compute_resume_scores(
            tmp_path, jd_text, high_priority, normal_keys
        )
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
            "notice_period_days": int(notice_period_days)
            if notice_period_days is not None
            else 0,
            "skills": skills_to_use,
            "location": None,
            "resume_url": None,  # will be updated after blob upload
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
                logger.debug(
                    "Inserting applicant %s", applicant_payload.get("email")
                )
                result = db.execute(insert_sql, applicant_payload)
                applicant_id = result.scalar()
                if not applicant_id:
                    raise HTTPException(
                        status_code=500,
                        detail="Failed to insert applicant - no ID returned",
                    )

                # Upload to Azure Blob and get final_path (blob URL)
                final_path = save_resume_from_path(tmp_path, applicant_id=applicant_id)
                db.execute(
                    text(
                        "UPDATE applicants SET resume_url = :url WHERE applicant_id = :id"
                    ),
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
                    "Inserted application for applicant_id=%s, job_id=%s",
                    applicant_id,
                    job_id,
                )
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
                raise HTTPException(
                    status_code=500,
                    detail="Failed to insert applicant - no ID returned",
                )

            final_path = save_resume_from_path(tmp_path, applicant_id=applicant_id)
            db.execute(
                text(
                    "UPDATE applicants SET resume_url = :url WHERE applicant_id = :id"
                ),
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

            # commit immediately to avoid outer rollback unexpectedly undoing it
            try:
                db.commit()
                logger.debug("Committed session after inserts (existing txn case).")
            except Exception as e:
                logger.exception("db.commit() failed after inserts: %s", e)
                raise HTTPException(status_code=500, detail=f"DB commit failed: {e}")

        # After commit, call heavy evaluator (it does NOT mutate DB by default)
        try:
            eval_result = aishortlist_module.evaluate_resume_match(
                resume_pdf_path=final_path,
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
            eval_result = {
                "match_score": 0.0,
                "details": f"Evaluator failed: {e}",
            }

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
        raise HTTPException(
            status_code=500, detail=f"Failed to process resume: {e}"
        )
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass
