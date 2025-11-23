from typing import Dict, Any, List
import asyncio

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.services.meetings.deps import get_online_meeting_service
from app.services.meetings.meeting_services import OnlineMeetingService
from app.services.meetings.schedule import get_schedules_for_username

from .schema import (
    CreateMeetingResponse,
    OnlineMeetingResponse,
    OnlineMeetingRequest,
    FeedbackCreate,
    ScheduleWithApplicationResponse,
)

from app.db.connection import get_db

router = APIRouter()


@router.post("/create", response_model=CreateMeetingResponse)
async def create_meeting(
    meeting_request: OnlineMeetingRequest,
    meeting_service: OnlineMeetingService = Depends(get_online_meeting_service),
):
    """
    Create a new online meeting
    """
    try:
        meeting_response = await meeting_service.create_meeting(meeting_request)
        return CreateMeetingResponse(
            success=True,
            data=meeting_response,
            message="Meeting created successfully",
        )
    except HTTPException:
        # Preserve known HTTP errors (400/401/404 etc.)
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create meeting: {str(e)}",
        )


@router.get("/{meeting_id}", response_model=OnlineMeetingResponse)
async def get_meeting(
    meeting_id: str,
    meeting_service: OnlineMeetingService = Depends(get_online_meeting_service),
):
    """
    Retrieve an online meeting by its ID
    """
    try:
        meeting_response = await meeting_service.get_meeting(meeting_id)
        if meeting_response is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found"
            )
        return meeting_response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                            detail=f"Failed to retrieve meeting: {str(e)}")
    



@router.post("/feedback/create")
async def create_feedback(
    payload: FeedbackCreate,
    db: Session = Depends(get_db),
):
    """
    Create performance feedback
    """
    from app.services.meetings.feedback import create_interview_performance

    try:
        # Run sync DB function in thread to avoid blocking
        result = await asyncio.to_thread(create_interview_performance, db, payload.model_dump())

        return {
            "success": True,
            "data": result,
            "message": "Interview performance saved successfully"
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to save interview feedback: {e}"
        )

@router.get(
    "/schedules/by-user",
    response_model=List[ScheduleWithApplicationResponse],
    summary="Get schedules where the given username is an interviewer or manager (includes application & job)",
)
async def schedules_by_username(
    username: str = Query(..., description="Username to lookup in users table"),
    db: Session = Depends(get_db),
):
    try:
        schedules = await asyncio.to_thread(get_schedules_for_username, db, username)
        return schedules
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                            detail=f"Failed to fetch schedules: {str(e)}")




@router.get("/performances/by-schedule/{schedule_id}", summary="Get all interview_performance rows for a schedule_id")
async def get_performances_by_schedule(
    schedule_id: int,
    db: Session = Depends(get_db),
):
    """
    Return all columns from interview_performance for the given schedule_id.
    Response: { "success": True, "data": [ { ..performance row.. }, ... ] }
    """
    import asyncio

    def _fetch(sid: int):
        # ensure schedule exists (optional, but helpful for clearer errors)
        sched = db.execute(
            text("SELECT schedule_id FROM interview_schedule WHERE schedule_id = :id"),
            {"id": sid},
        ).mappings().fetchone()
        if not sched:
            raise HTTPException(status_code=404, detail=f"Schedule {sid} not found")

        rows = db.execute(
            text("SELECT * FROM interview_performance WHERE schedule_id = :sid ORDER BY created_at ASC"),
            {"sid": sid},
        ).mappings().fetchall()
        return [dict(r) for r in rows] if rows else []

    try:
        performances = await asyncio.to_thread(_fetch, schedule_id)
        return {"success": True, "data": performances}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch performances: {e}")


# ---------------------------
# New endpoint requested:
# GET schedules for a given application_id. If include_performances=true, attach performances.
# Example: GET /schedules/by-application?application_id=13&include_performances=true
# ---------------------------
@router.get(
    "/schedules/by-application",
    summary="Get interview_schedule rows for an application_id. Optionally include interview_performance rows.",
)
async def schedules_by_application(
    application_id: int = Query(..., description="Application ID to fetch schedules for"),
    include_performances: bool = Query(False, description="If true, include interview_performance rows for each schedule"),
    db: Session = Depends(get_db),
):
    """
    Returns schedules for the given application_id. When include_performances is true,
    each schedule dict will include a 'performances' key with a list of interview_performance rows.
    Response format:
    {
      "success": True,
      "data": [
         {
           ...schedule fields...,
           "performances": [ {..}, {...} ]    # only present if include_performances is true
         },
         ...
      ]
    }
    """
    def _fetch(app_id: int, with_perf: bool):
        # fetch schedules for the application
        schedules = db.execute(
            text("SELECT * FROM interview_schedule WHERE application_id = :app_id ORDER BY scheduled_date ASC, schedule_id ASC"),
            {"app_id": app_id},
        ).mappings().fetchall()
        schedule_list = [dict(r) for r in schedules] if schedules else []

        if not with_perf:
            return schedule_list

        # fetch all performances for this application in one query, then group by schedule_id
        perf_rows = db.execute(
            text("SELECT * FROM interview_performance WHERE application_id = :app_id ORDER BY created_at ASC"),
            {"app_id": app_id},
        ).mappings().fetchall()
        perf_list = [dict(r) for r in perf_rows] if perf_rows else []

        # group performances by schedule_id
        perf_by_schedule: Dict[int, List[Dict[str, Any]]] = {}
        for p in perf_list:
            sid = p.get("schedule_id")
            if sid is None:
                continue
            perf_by_schedule.setdefault(sid, []).append(p)

        # attach performances to each schedule
        for s in schedule_list:
            s_id = s.get("schedule_id")
            s["performances"] = perf_by_schedule.get(s_id, [])

        return schedule_list

    try:
        schedules = await asyncio.to_thread(_fetch, application_id, include_performances)
        return {"success": True, "data": schedules}
    except HTTPException:
        raise
    except Exception as e:
        # don't leak DB internals; return helpful message
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch schedules for application {application_id}: {str(e)}",
        )
