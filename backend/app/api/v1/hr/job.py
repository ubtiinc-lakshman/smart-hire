from fastapi import APIRouter, Depends, HTTPException, Query, Body, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.db.connection import get_db
from app.api.v1.hr.schemas import (
    JobCreate,
    JobResponse,
    JobRequestCreate,
    JobRequestResponse,
    JobRequestUpdate,
)
from app.services.job_service import (
    # Jobs
    create_job,
    get_active_jobs,
    get_job_by_id,
    close_job,
    # Job requests
    create_job_request,
    get_job_request_by_id,
    list_job_requests,
    list_job_requests_by_username,
    update_job_request_approval,
    delete_job_request,
    update_job_request,
    get_all_approved_requests,
)

router = APIRouter(tags=["HR Jobs & Job Requests"])


# ==============================
#      JOB REQUEST ENDPOINTS
# ==============================

@router.post("/request", response_model=JobRequestResponse, status_code=201)
def add_job_request(payload: JobRequestCreate, db: Session = Depends(get_db)):
    """
    Create a new Job Request (in Job_Request table).
    """
    try:
        return create_job_request(db, payload)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.get("/request", response_model=List[JobRequestResponse])
def get_job_requests(
    approved: Optional[bool] = Query(None, description="Filter by approval: true/false/null"),
    db: Session = Depends(get_db)
):
    """
    Return job requests; optional filter by `approved`.
    Example: /request?approved=true
    """
    try:
        return list_job_requests(db, approved)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.get("/request/approved", response_model=List[JobRequestResponse])
def get_approved_requests(
    management_approval: Optional[bool] = Query(
        None,
        description="Filter by management_approval. Pass `true` to fetch approved, `false` for not approved. Omit to fetch all."
    ),
    db: Session = Depends(get_db),
):
    """
    GET /request/approved
    Return job requests filtered by management_approval when provided.
    Examples:
     - /request/approved?management_approval=true
     - /request/approved?management_approval=false
     - /request/approved           -> returns all
    """
    try:
        return get_all_approved_requests(db, management_approval)
    except HTTPException:
        raise
    except Exception as exc:
        # preserve stack for debugging while returning 500 to client
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)) from exc


@router.get("/request/by-username", response_model=List[JobRequestResponse])
def list_requests_by_username(
    username: str = Query(..., description="username or full_name of the manager"),
    approved: Optional[bool] = Query(None, description="optional filter by approval"),
    db: Session = Depends(get_db),
):
    """
    Return job requests submitted by a particular manager (lookup by username or full_name).
    Example: GET /api/v1/hr/jobs/request/by-username?username=sailesh.s
    """
    try:
        rows = list_job_requests_by_username(db, username, approved)
        return rows
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# Per-JD dynamic endpoints (kept after list/filter routes to avoid collision)
@router.get("/request/{jd_id}", response_model=JobRequestResponse)
def read_job_request(jd_id: int, db: Session = Depends(get_db)):
    """Fetch a single job request by JD_ID."""
    try:
        return get_job_request_by_id(db, jd_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.patch("/request/{jd_id}/approve", response_model=JobRequestResponse)
def approve_job_request(jd_id: int, approve: bool = Body(..., embed=True), db: Session = Depends(get_db)):
    """
    Set management_approval to true/false for JD.
    Body: { "approve": true } or { "approve": false }
    """
    try:
        return update_job_request_approval(db, jd_id, approve)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.delete("/request/{jd_id}", status_code=200)
def remove_job_request(jd_id: int, db: Session = Depends(get_db)):
    """Delete a job request."""
    try:
        return delete_job_request(db, jd_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.put("/request/{jd_id}", response_model=JobRequestResponse)
def edit_job_request(jd_id: int, payload: JobRequestUpdate, db: Session = Depends(get_db)):
    """Full/partial update for a job request (fields optional)."""
    try:
        return update_job_request(db, jd_id, payload)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ==============================
#        JOB POSTING ENDPOINTS
# ==============================

@router.post("/", status_code=201)
def add_job(
    job: JobCreate,
    jd_id: int = Body(..., embed=True),  # Required: sent from frontend
    db: Session = Depends(get_db)
):
    """Create job posting and link to JD via jd_id"""
    try:
        return create_job(db, job, jd_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to create job: {str(exc)}") from exc


@router.get("/", response_model=Dict[str, Any])
def list_active_jobs(db: Session = Depends(get_db)):
    """List all active (open) job postings."""
    try:
        jobs = get_active_jobs(db)
        return {"active_jobs": jobs}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# Dynamic job-status / close / read endpoints are placed after the static endpoints
@router.get("/status/{jd_id}")
def get_job_status(jd_id: int, db: Session = Depends(get_db)):
    """
    Returns the current status of a job by jd_id
    If no job exists → returns {"status": "not_posted"}
    """
    try:
        query = text("""
            SELECT status, closing_date
            FROM jobs
            WHERE jd_id = :jd_id
        """)
        result = db.execute(query, {"jd_id": jd_id}).mappings().fetchone()

        if not result:
            return {"status": "not_posted", "closing_date": None}

        status_val = result["status"]
        closing_date = result["closing_date"]

        # If status is open but closing_date passed → treat as closed
        if status_val == "open" and closing_date and closing_date <= datetime.now():
            return {"status": "closed", "closing_date": str(closing_date)}

        return {
            "status": status_val if status_val in ["open", "closed"] else "not_posted",
            "closing_date": str(closing_date) if closing_date else None
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.patch("/{jd_id}/close")
def close_job_route(
    jd_id: int,
    closing_date: datetime = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    """Close job using JD_ID (not job_id)"""
    try:
        close_job(db, jd_id, closing_date)
        return {"message": "Job closed successfully", "status": "closed"}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.get("/{job_id}", response_model=JobResponse)
def read_job(job_id: int, db: Session = Depends(get_db)):
    """
    Get a single job posting by ID.
    Example: GET /api/v1/hr/jobs/2
    """
    try:
        job = get_job_by_id(db, job_id)
        return job
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Database error: {str(exc)}") from exc
    





       