# app/api/v1/applicants/router.py
import logging
import json
import mimetypes
from pathlib import Path
from typing import List, Optional, Dict, Any

from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.db.connection import get_db
from app.services import bulk_applicant_service as service
from app.services.bulk_applicant_service import get_resume_posix_path_by_applicant_id
from app.services.applicant_service import get_all_applicants, get_applicants_by_job
from app.api.v1.applicants.schemas import PerFileMetadata

logger = logging.getLogger(__name__)
if not logger.handlers:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

router = APIRouter(prefix="/applicants", tags=["Applicants"])


# -------------------------
# GET /api/v1/applicants/applicants/
# List all applicants (existing behavior)
# -------------------------
@router.get("/", response_model=List[dict])
async def get_applicants(db: Session = Depends(get_db)):
    """
    Return all applicants (list of dict rows).
    """
    try:
        applicants = get_all_applicants(db)
        if not applicants:
            raise HTTPException(status_code=404, detail="No applicants found")
        return applicants
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Failed to list applicants: %s", e)
        raise HTTPException(status_code=500, detail=f"Database error: {e}")


# -------------------------
# POST /api/v1/applicants/applicants/bulk-applicants
# Bulk upload resumes + optional metadata
# -------------------------
@router.post("/bulk-applicants", status_code=status.HTTP_201_CREATED)
async def bulk_applicants(
    resumes: List[UploadFile] = File(...),
    job_id: int = Form(...),
    source: str = Form(...),
    application_status: str = Form(...),
    expected_ctc: Optional[float] = Form(None),
    notice_period_days: Optional[int] = Form(None),
    assigned_hr: Optional[int] = Form(None),
    assigned_manager: Optional[int] = Form(None),
    comments: Optional[str] = Form(None),
    skills: Optional[str] = Form(None),           # optional skills applied to all files
    metadata_json: Optional[str] = Form(None),    # optional per-file metadata JSON
    db: Session = Depends(get_db)
):
    """
    Bulk upload multiple resume files. Supports:
      - `skills` (applies to all files unless overridden in metadata_json)
      - `metadata_json` (JSON array of PerFileMetadata objects for per-file overrides)
    Each file will be processed by service.create_applicant_from_pdf with override arguments.
    """
    if not resumes:
        raise HTTPException(status_code=400, detail="No resumes uploaded")

    per_file_meta_map: Dict[str, PerFileMetadata] = {}
    if metadata_json:
        try:
            parsed = json.loads(metadata_json)
            if not isinstance(parsed, list):
                raise ValueError("metadata_json must be a JSON array")
            for item in parsed:
                # Use pydantic model to validate each metadata entry
                meta_obj = PerFileMetadata.model_validate(item) if hasattr(PerFileMetadata, "model_validate") else PerFileMetadata(**item)
                per_file_meta_map[meta_obj.filename] = meta_obj
        except Exception as e:
            logger.exception("Failed to parse metadata_json")
            raise HTTPException(status_code=400, detail=f"Invalid metadata_json: {e}")

    results: List[Dict[str, Any]] = []
    errors: List[Dict[str, Any]] = []

    for idx, f in enumerate(resumes):
        filename = getattr(f, "filename", f"file_{idx}")
        meta = per_file_meta_map.get(filename)

        # Compose override kwargs - prefer per-file metadata, otherwise fall back to bulk `skills`
        override_kwargs = {
            "override_first_name": getattr(meta, "first_name", None) if meta else None,
            "override_last_name": getattr(meta, "last_name", None) if meta else None,
            "override_email": getattr(meta, "email", None) if meta else None,
            "override_experience_years": getattr(meta, "experience_years", None) if meta else None,
            # pass skills argument name expected by service (service accepts 'skills' param)
            "skills": getattr(meta, "skills", None) if meta else skills
        }

        try:
            result = service.create_applicant_from_pdf(
                db=db,
                pdf_file=f,
                job_id=job_id,
                source=source,
                expected_ctc=expected_ctc,
                notice_period_days=notice_period_days,
                application_status=application_status,
                assigned_hr=assigned_hr,
                assigned_manager=assigned_manager,
                comments=comments,
                **override_kwargs
            )
            results.append({"file": filename, "result": result})
        except HTTPException as he:
            logger.exception("Processing failed for file %s", filename)
            errors.append({"file": filename, "error": str(he.detail)})
        except Exception as e:
            logger.exception("Unhandled exception for file %s", filename)
            errors.append({"file": filename, "error": str(e)})

    summary = {
        "message": "Bulk upload processed",
        "total": len(resumes),
        "successful": len(results),
        "failed": len(errors),
        "results": results,
        "errors": errors
    }

    if len(results) == 0 and len(errors) > 0:
        # If everything failed, return detailed 500
        raise HTTPException(status_code=500, detail=summary)

    return summary


# -------------------------
# GET /api/v1/applicants/applicants/{applicant_id}/resume
# Streams applicant resume file (inline)
# -------------------------
@router.get("/{applicant_id}/resume", summary="Stream applicant resume PDF")
async def stream_applicant_resume(applicant_id: int, db: Session = Depends(get_db)):
    try:
        resume_rel = get_resume_posix_path_by_applicant_id(db, applicant_id)
    except Exception as e:
        logger.exception("DB lookup failed for resume path")
        raise HTTPException(status_code=500, detail=f"DB lookup failed: {str(e)}")

    if not resume_rel:
        raise HTTPException(status_code=404, detail=f"Resume not found for applicant_id={applicant_id}")

    fs_path = Path.cwd() / Path(resume_rel.lstrip("/"))
    logger.debug("Streaming resume for applicant_id=%s from %s", applicant_id, fs_path)

    if not fs_path.exists() or not fs_path.is_file():
        raise HTTPException(status_code=404, detail=f"Resume file missing on disk: {fs_path}")

    file_size = fs_path.stat().st_size
    if file_size == 0:
        raise HTTPException(status_code=404, detail=f"Resume file is empty: {fs_path}")

    content_type, _ = mimetypes.guess_type(str(fs_path))
    if content_type is None:
        content_type = "application/octet-stream"

    file_handle = open(fs_path, "rb")
    headers = {
        "Content-Length": str(file_size),
        "Content-Disposition": f'inline; filename="{fs_path.name}"',
    }
    return StreamingResponse(file_handle, media_type=content_type, headers=headers)


# -------------------------
# GET /api/v1/applicants/applicants/{applicant_id}/resume-url
# Returns absolute resume URL (helpful for frontend)
# -------------------------
@router.get("/{applicant_id}/resume-url", summary="Get absolute resume URL for applicant")
async def get_applicant_resume_url(applicant_id: int, request: Request, db: Session = Depends(get_db)):
    try:
        resume_rel = get_resume_posix_path_by_applicant_id(db, applicant_id)
    except Exception as e:
        logger.exception("DB lookup failed for resume-url")
        raise HTTPException(status_code=500, detail=f"DB lookup failed: {str(e)}")

    if not resume_rel:
        raise HTTPException(status_code=404, detail=f"Resume not found for applicant_id={applicant_id}")

    base = str(request.base_url).rstrip("/")  # e.g. "http://host:port"
    rel_path = resume_rel if resume_rel.startswith("/") else "/" + resume_rel
    absolute = f"{base}{rel_path}"

    # also include fs path for debugging
    fs_path = Path.cwd() / Path(rel_path.lstrip("/"))
    logger.debug("resume-url built for applicant_id=%s: absolute='%s', fs_path='%s'", applicant_id, absolute, fs_path)

    return {"applicant_id": applicant_id, "resume_url": absolute, "fs_path_checked": str(fs_path)}


# -------------------------
# GET /api/v1/applicants/applicants/job/{job_id}
# Return job details (single row). Uses SELECT * to be robust against schema diffs.
# -------------------------
@router.get("/job/{job_id}", summary="Get job details")
async def get_job_details(job_id: int, db: Session = Depends(get_db)):
    """
    Return the job row as a dict. Uses SELECT * to avoid failing when optional columns are missing.
    """
    if job_id <= 0:
        raise HTTPException(status_code=400, detail="Invalid job_id")

    try:
        row = db.execute(text("SELECT * FROM jobs WHERE job_id = :job_id"), {"job_id": job_id}).mappings().fetchone()
        if not row:
            raise HTTPException(status_code=404, detail=f"No job found for job_id {job_id}")

        job = dict(row)
        # Convert datetime-like values for JSON serialization
        for k, v in list(job.items()):
            try:
                if hasattr(v, "isoformat"):
                    job[k] = v.isoformat()
            except Exception:
                pass

        return job
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Failed to fetch job details for job_id=%s: %s", job_id, e)
        raise HTTPException(status_code=500, detail=f"Database connection error: 500: Failed to fetch job details: {e}")


# -------------------------
# GET /api/v1/applicants/applicants/job/{job_id}/applicants
# Return applicants for the given job_id (keeps listing-by-job behavior)
# -------------------------
@router.get("/job/{job_id}/applicants", response_model=List[dict], summary="Get applicants for job")
async def get_applicants_for_job(job_id: int, db: Session = Depends(get_db)):
    if job_id <= 0:
        raise HTTPException(status_code=400, detail="Invalid job_id")

    try:
        applicants = get_applicants_by_job(db, job_id)
        if not applicants:
            # Return 404 to match previous behavior
            raise HTTPException(status_code=404, detail=f"No applicants found for job_id {job_id}")
        return applicants
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Failed to fetch applicants for job_id=%s: %s", job_id, e)
        raise HTTPException(status_code=500, detail=f"Database error fetching applicants: {e}")
