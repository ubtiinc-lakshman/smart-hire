# app/services/aishortlist.py
import os
import re
import logging
from typing import Set, Optional, Dict, Any, Tuple, List

# lazy imports for heavy libraries
_sentence_transformer = None
_util_cos_sim = None

logger = logging.getLogger(__name__)
if not logger.handlers:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

# small normalization helpers (same rules as bulk_applicant_service)
def _normalize_text(text: str) -> str:
    if not text:
        return ""
    s = text.lower()
    s = re.sub(r'[\r\n\t]+', ' ', s)
    s = re.sub(r'[^a-z0-9\s\+\#\.\-]', ' ', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s

def _normalize_and_split_keywords(keywords: Set[str]) -> Set[str]:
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
    if not keyword:
        return False
    if " " in keyword:
        return keyword in resume_text_norm
    return keyword in resume_tokens

def _ensure_model_loaded():
    """Lazy-load SentenceTransformer when needed. If it fails, returns False."""
    global _sentence_transformer, _util_cos_sim
    if _sentence_transformer is not None:
        return True
    try:
        from sentence_transformers import SentenceTransformer, util
        _sentence_transformer = SentenceTransformer('all-MiniLM-L6-v2')
        _util_cos_sim = util.cos_sim
        logger.info("Loaded SentenceTransformer model lazily.")
        return True
    except Exception as e:
        logger.exception("Failed to load SentenceTransformer: %s", e)
        _sentence_transformer = None
        _util_cos_sim = None
        return False

# Text extract helper (use pypdf or PyPDF2 depending on your env)
def _extract_text_from_pdf(file_path: str) -> str:
    try:
        # try PyPDF2 if available
        try:
            import PyPDF2
            reader = PyPDF2.PdfReader(file_path)
            return "".join(page.extract_text() or "" for page in reader.pages)
        except Exception:
            # fallback to pypdf
            from pypdf import PdfReader
            reader = PdfReader(file_path)
            return "".join(page.extract_text() or "" for page in reader.pages)
    except Exception as e:
        logger.exception("Failed to extract text from PDF %s: %s", file_path, e)
        return ""

def _compute_semantic_similarity(resume_text: str, jd_text: str) -> float:
    """
    Compute semantic similarity using sentence-transformers if available,
    otherwise fallback to a simple token overlap ratio.
    """
    if _ensure_model_loaded():
        try:
            emb = _sentence_transformer.encode([resume_text, jd_text], convert_to_tensor=True)
            sim = float(_util_cos_sim(emb[0], emb[1])[0])
            return round(sim, 4)
        except Exception as e:
            logger.exception("Semantic similarity model failed: %s", e)
            # fallback below
    # fallback: simple normalized token overlap
    r = set(_normalize_text(resume_text).split())
    j = set(_normalize_text(jd_text).split())
    if not j:
        return 0.0
    common = r.intersection(j)
    return round(len(common) / max(len(j), 1), 4)

def _compute_keyword_coverage(resume_text: str, high_priority_keywords: Set[str], normal_keywords: Set[str]) -> Tuple[float, List[str], List[str]]:
    resume_norm = _normalize_text(resume_text)
    resume_tokens = set(resume_norm.split())

    hp_set = _normalize_and_split_keywords(high_priority_keywords or set())
    nk_set = _normalize_and_split_keywords(normal_keywords or set())

    hp_found = [kw for kw in sorted(hp_set) if _keyword_presence(kw, resume_tokens, resume_norm)]
    nk_found = [kw for kw in sorted(nk_set) if _keyword_presence(kw, resume_tokens, resume_norm)]

    high_cov = (len(hp_found) / len(hp_set)) if hp_set else 0.0
    normal_cov = (len(nk_found) / len(nk_set)) if nk_set else 0.0
    skills_score = round(0.7 * high_cov + 0.3 * normal_cov, 4)

    return skills_score, hp_found, nk_found

def evaluate_resume_match(
    resume_pdf_path: str,
    jd_text: str,
    high_priority_keywords: Set[str],
    normal_keywords: Set[str],
    job_id: int,
    applicant_id: int,
    source: str,
    application_status: str,
    assigned_hr: Optional[int] = None,
    assigned_manager: Optional[int] = None,
    comments: Optional[str] = None,
    db=None,
    update_db: bool = False
) -> Dict[str, Any]:
    """
    Evaluate resume against JD:
     - returns dict with semantic_similarity, skills_matching_score, overall_score,
       hp_found_list, nk_found_list, and excerpts.
    - This function **by default does not write to DB** (update_db=False).
      If you set update_db=True you must ensure you pass a session and handle transactions.
    """
    try:
        resume_raw = _extract_text_from_pdf(resume_pdf_path)
        if not resume_raw:
            logger.warning("Empty resume text extracted for %s", resume_pdf_path)
            resume_raw = ""

        resume_norm = _normalize_text(resume_raw)
        jd_norm = _normalize_text(jd_text or "")

        # semantic similarity (model or fallback)
        semantic_similarity = _compute_semantic_similarity(resume_norm, jd_norm)
        # keyword coverage + found lists
        skills_matching_score, hp_found, nk_found = _compute_keyword_coverage(resume_raw, high_priority_keywords, normal_keywords)

        resume_overall_score = round(0.6 * semantic_similarity + 0.4 * skills_matching_score, 4)

        logger.info("Evaluator results: sem_sim=%s skills_score=%s overall=%s", semantic_similarity, skills_matching_score, resume_overall_score)
        logger.debug("hp_found=%s nk_found=%s", hp_found, nk_found)

        result = {
            "semantic_similarity": semantic_similarity,
            "skills_matching_score": skills_matching_score,
            "resume_overall_score": resume_overall_score,
            "hp_found": hp_found,
            "nk_found": nk_found,
            "resume_excerpt": resume_norm[:500],
            "jd_excerpt": jd_norm[:500],
        }

        # if the caller explicitly requests DB update, perform safe, parameterized update/insert.
        # NOTE: this is disabled by default to avoid nested transaction problems.
        if update_db and db is not None:
            try:
                sql = text("""
                    UPDATE applications SET
                        skills_matching_score = :skills_matching_score,
                        jd_matching_score = :jd_matching_score,
                        resume_overall_score = :resume_overall_score,
                        updated_at = :updated_at
                    WHERE applicant_id = :applicant_id AND job_id = :job_id
                """)
                params = {
                    "skills_matching_score": skills_matching_score,
                    "jd_matching_score": semantic_similarity,
                    "resume_overall_score": resume_overall_score,
                    "updated_at": datetime.utcnow(),
                    "applicant_id": applicant_id,
                    "job_id": job_id
                }
                db.execute(sql, params)
                db.commit()
                logger.info("Evaluator updated application row (applicant_id=%s job_id=%s)", applicant_id, job_id)
            except Exception as e:
                logger.exception("Evaluator DB update failed: %s", e)
                try:
                    db.rollback()
                except Exception:
                    pass

        return result

    except Exception as e:
        logger.exception("evaluate_resume_match failed: %s", e)
        # safe fallback return
        return {
            "semantic_similarity": 0.0,
            "skills_matching_score": 0.0,
            "resume_overall_score": 0.0,
            "hp_found": [],
            "nk_found": [],
            "resume_excerpt": "",
            "jd_excerpt": "",
            "error": str(e)
        }
