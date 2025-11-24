# app/api/v1/applicants/router.py

import logging
import json
from pathlib import Path
from typing import List, Optional, Dict, Any

from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Form,
    HTTPException,
    status,
    Request,
)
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
# -------------------------
@router.get("/", response_model=List[dict])
async def get_applicants(db: Session = Depends(get_db)):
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
    skills: Optional[str] = Form(None),
    metadata_json: Optional[str] = Form(None),
    db: Session = Depends(get_db),
):
    if not resumes:
        raise HTTPException(status_code=400, detail="No resumes uploaded")

    per_file_meta_map: Dict[str, PerFileMetadata] = {}
    if metadata_json:
        try:
            parsed = json.loads(metadata_json)
            if not isinstance(parsed, list):
                raise ValueError("metadata_json must be a JSON array")
            for item in parsed:
                meta_obj = (
                    PerFileMetadata.model_validate(item)
                    if hasattr(PerFileMetadata, "model_validate")
                    else PerFileMetadata(**item)
                )
                per_file_meta_map[meta_obj.filename] = meta_obj
        except Exception as e:
            logger.exception("Failed to parse metadata_json")
            raise HTTPException(status_code=400, detail=f"Invalid metadata_json: {e}")

    results: List[Dict[str, Any]] = []
    errors: List[Dict[str, Any]] = []

    for idx, f in enumerate(resumes):
        filename = getattr(f, "filename", f"file_{idx}")
        meta = per_file_meta_map.get(filename)

        override_kwargs = {
            "override_first_name": getattr(meta, "first_name", None) if meta else None,
            "override_last_name": getattr(meta, "last_name", None) if meta else None,
            "override_email": getattr(meta, "email", None) if meta else None,
            "override_experience_years": getattr(meta, "experience_years", None) if meta else None,
            "skills": getattr(meta, "skills", None) if meta else skills,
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
                **override_kwargs,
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
        "errors": errors,
    }

    if len(results) == 0 and len(errors) > 0:
        raise HTTPException(status_code=500, detail=summary)

    return summary


# -------------------------
# GET /api/v1/applicants/applicants/{applicant_id}/resume
# Now: return JSON with Blob URL (no redirect) so Swagger is happy
# -------------------------
@router.get("/{applicant_id}/resume", summary="Get applicant resume URL (Blob URL)")
async def open_applicant_resume(applicant_id: int, db: Session = Depends(get_db)):
    try:
        resume_url = get_resume_posix_path_by_applicant_id(db, applicant_id)
    except Exception as e:
        logger.exception("DB lookup failed for resume_url")
        raise HTTPException(status_code=500, detail=f"DB lookup failed: {str(e)}")

    if not resume_url:
        raise HTTPException(status_code=404, detail=f"Resume not found for applicant_id={applicant_id}")

    # Return JSON instead of HTTP redirect, so Swagger / fetch() work cleanly
    return {
        "applicant_id": applicant_id,
        "resume_url": resume_url,
    }


# -------------------------
# GET /api/v1/applicants/applicants/{applicant_id}/resume-url
# You can keep this as a simple alias / helper
# -------------------------
@router.get("/{applicant_id}/resume-url", summary="Get stored resume URL for applicant")
async def get_applicant_resume_url(applicant_id: int, db: Session = Depends(get_db)):
    try:
        resume_url = get_resume_posix_path_by_applicant_id(db, applicant_id)
    except Exception as e:
        logger.exception("DB lookup failed for resume-url")
        raise HTTPException(status_code=500, detail=f"DB lookup failed: {str(e)}")

    if not resume_url:
        raise HTTPException(status_code=404, detail=f"Resume not found for applicant_id={applicant_id}")

    return {
        "applicant_id": applicant_id,
        "resume_url": resume_url,
    }


# -------------------------
# GET /api/v1/applicants/applicants/job/{job_id}
# -------------------------
@router.get("/job/{job_id}", summary="Get job details")
async def get_job_details(job_id: int, db: Session = Depends(get_db)):
    if job_id <= 0:
        raise HTTPException(status_code=400, detail="Invalid job_id")

    try:
        row = (
            db.execute(text("SELECT * FROM jobs WHERE job_id = :job_id"), {"job_id": job_id})
            .mappings()
            .fetchone()
        )
        if not row:
            raise HTTPException(status_code=404, detail=f"No job found for job_id {job_id}")

        job = dict(row)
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
        raise HTTPException(
            status_code=500,
            detail=f"Database connection error: 500: Failed to fetch job details: {e}",
        )


# -------------------------
# GET /api/v1/applicants/applicants/job/{job_id}/applicants
# -------------------------
@router.get("/job/{job_id}/applicants", response_model=List[dict], summary="Get applicants for job")
async def get_applicants_for_job(job_id: int, db: Session = Depends(get_db)):
    if job_id <= 0:
        raise HTTPException(status_code=400, detail="Invalid job_id")

    try:
        applicants = get_applicants_by_job(db, job_id)
        if not applicants:
            raise HTTPException(status_code=404, detail=f"No applicants found for job_id {job_id}")
        return applicants
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Failed to fetch applicants for job_id=%s: %s", job_id, e)
        raise HTTPException(status_code=500, detail=f"Database error fetching applicants: {e}")
