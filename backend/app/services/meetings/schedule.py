from typing import List, Dict, Any, Optional
from sqlalchemy import text
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from datetime import datetime, time, timedelta
import logging

from app.api.v1.meetings.schema import ScheduleWithApplicationResponse

logger = logging.getLogger(__name__)


def _parse_interviewer_ids(raw: Any) -> List[int]:
    if raw is None:
        return []
    if isinstance(raw, (list, tuple)):
        out: List[int] = []
        for x in raw:
            if x is None:
                continue
            try:
                out.append(int(x))
            except Exception:
                continue
        return out
    s = str(raw).strip()
    if s == "":
        return []
    parts = [p.strip() for p in s.split(",") if p.strip() != ""]
    out: List[int] = []
    for p in parts:
        try:
            out.append(int(p))
        except Exception:
            continue
    return out


def _minutes_to_time(minutes: Optional[int]) -> Optional[time]:
    if minutes is None:
        return None
    try:
        mins = int(minutes)
    except Exception:
        return None
    total_seconds = (mins % (24 * 60)) * 60
    td = timedelta(seconds=total_seconds)
    hrs = td.seconds // 3600
    rem = td.seconds % 3600
    mins = rem // 60
    secs = rem % 60
    return time(hour=hrs, minute=mins, second=secs)


def _coerce_to_time(value: Any) -> Optional[time]:
    if value is None:
        return None
    try:
        if isinstance(value, time):
            return value
    except Exception:
        pass
    try:
        if isinstance(value, datetime):
            return value.time()
    except Exception:
        pass
    s = str(value).strip()
    if not s:
        return None
    s = s.split(" ")[-1].split(".")[0]
    parts = s.split(":")
    try:
        if len(parts) >= 2:
            hh = int(parts[0]) % 24
            mm = int(parts[1])
            ss = int(parts[2]) if len(parts) >= 3 else 0
            return time(hour=hh, minute=mm, second=ss)
    except Exception:
        return None
    return None


def _detect_duration_column(db: Session, schema: str, table: str) -> Optional[str]:
    check_sql = text(
        """
        SELECT COLUMN_NAME
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table
          AND COLUMN_NAME IN ('duration_time', 'duration_minutes')
        """
    )
    try:
        rows = db.execute(check_sql, {"schema": schema, "table": table}).fetchall()
    except Exception:
        return None
    cols = []
    for row in rows:
        if hasattr(row, "_mapping"):
            cols.append(row._mapping.get("COLUMN_NAME"))
        elif isinstance(row, dict):
            cols.append(row.get("COLUMN_NAME"))
        else:
            cols.append(row[0])
    if "duration_time" in cols:
        return "duration_time"
    if "duration_minutes" in cols:
        return "duration_minutes"
    return None


def _row_to_full_dict(row: Any, duration_col_name: Optional[str]) -> Dict[str, Any]:
    """
    Convert a joined row (schedule + application + job + applicant aliased columns)
    to nested dict compatible with ScheduleWithApplicationResponse.
    """
    r = getattr(row, "_mapping", row)

    interviewer_raw = r.get("interviewer_ids")
    if duration_col_name == "duration_minutes":
        duration_time_obj = _minutes_to_time(r.get("duration_minutes"))
    elif duration_col_name == "duration_time":
        duration_time_obj = _coerce_to_time(r.get("duration_time"))
    else:
        duration_time_obj = None

    schedule_dict = {
        "schedule_id": r.get("schedule_id"),
        "application_id": r.get("application_id"),
        "round_number": r.get("round_number"),
        "round_type": r.get("round_type"),
        "scheduled_date": r.get("scheduled_date"),
        "interviewer_ids": _parse_interviewer_ids(interviewer_raw),
        "manager_id": r.get("manager_id"),
        "meeting_link": r.get("meeting_link"),
        "location": r.get("location"),
        "schedule_status": r.get("schedule_status"),
        "remarks": r.get("remarks"),
        "created_at": r.get("created_at"),
        "updated_at": r.get("updated_at"),
        "duration_time": duration_time_obj,
    }

    # Build nested application if available
    app_id = r.get("app_application_id")
    if app_id is None:
        schedule_dict["application"] = None
    else:
        app_dict = {
            "application_id": app_id,
            "job_id": r.get("app_job_id"),
            "applicant_id": r.get("app_applicant_id"),
            # applicant first name (may be None)
            "applicant_firstname": r.get("app_applicant_firstname"),
            "applied_date": r.get("app_applied_date"),
            "source": r.get("app_source"),
            "skills_matching_score": r.get("app_skills_matching_score"),
            "jd_matching_score": r.get("app_jd_matching_score"),
            "resume_overall_score": r.get("app_resume_overall_score"),
            "application_status": r.get("app_application_status"),
            "assigned_hr": r.get("app_assigned_hr"),
            "assigned_manager": r.get("app_assigned_manager"),
            "comments": r.get("app_comments"),
            "updated_at": r.get("app_updated_at"),
            "job": None,
        }

        job_id = r.get("job_job_id")
        if job_id is None:
            app_dict["job"] = None
        else:
            job_dict = {
                "job_id": job_id,
                "created_by": r.get("job_created_by"),
                "title": r.get("job_title"),
                "job_code": r.get("job_job_code"),
                "department": r.get("job_department"),
                "location": r.get("job_location"),
                "employment_type": r.get("job_employment_type"),
                "experience_required": r.get("job_experience_required"),
                "salary_range": r.get("job_salary_range"),
                "jd": r.get("job_jd"),
                "key_skills": r.get("job_key_skills"),
                "additional_skills": r.get("job_additional_skills"),
                "openings": r.get("job_openings"),
                "posted_date": r.get("job_posted_date"),
                "closing_date": r.get("job_closing_date"),
                "status": r.get("job_status"),
                "approved_by": r.get("job_approved_by"),
                "approved_date": r.get("job_approved_date"),
                "jd_id": r.get("job_jd_id"),
            }
            app_dict["job"] = job_dict

        schedule_dict["application"] = app_dict

    return schedule_dict


def get_schedules_for_username(db: Session, username: str) -> List[ScheduleWithApplicationResponse]:
    """
    Query schedules where the given username (users.username) is manager or appears in interviewer_ids.
    Uses ap.first_name from dbo.applicants as app_applicant_firstname.
    """
    # Resolve emp_id
    get_emp_sql = text("SELECT TOP 1 emp_id FROM users WHERE username = :username")
    try:
        emp_row = db.execute(get_emp_sql, {"username": username}).fetchone()
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                            detail=f"Database connection error while resolving user: {str(e)}")

    if not emp_row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"User with username '{username}' not found")

    if hasattr(emp_row, "_mapping"):
        emp_id = emp_row._mapping.get("emp_id") or emp_row._mapping.get(0)
    elif isinstance(emp_row, dict):
        emp_id = emp_row.get("emp_id")
    else:
        emp_id = emp_row[0]

    try:
        emp_id = int(emp_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                            detail="Invalid emp_id value fetched from users table")

    # detect schema for interview_schedule
    schema = "dbo"
    table = "interview_schedule"
    schema_check = text("SELECT TOP 1 TABLE_SCHEMA FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = :table")
    try:
        sch_row = db.execute(schema_check, {"table": table}).fetchone()
        if sch_row:
            schema = (sch_row[0] if not hasattr(sch_row, "_mapping") else sch_row._mapping.get("TABLE_SCHEMA")) or schema
    except Exception:
        schema = schema

    duration_col = _detect_duration_column(db, schema=schema, table=table)
    if duration_col == "duration_minutes":
        duration_select = "s.duration_minutes"
    elif duration_col == "duration_time":
        duration_select = "s.duration_time"
    else:
        duration_select = "NULL AS duration_time"

    # direct select of first_name (you confirmed applicants.first_name exists)
    applicant_firstname_select = "ap.first_name AS app_applicant_firstname,"

    schedules_sql = text(
        f"""
        SELECT
            s.schedule_id,
            s.application_id,
            s.round_number,
            s.round_type,
            s.scheduled_date,
            s.interviewer_ids,
            s.manager_id,
            s.meeting_link,
            s.location,
            s.schedule_status,
            s.remarks,
            s.created_at,
            s.updated_at,
            {duration_select} AS duration_time,

            -- application columns alias with app_ prefix
            a.application_id AS app_application_id,
            a.job_id AS app_job_id,
            a.applicant_id AS app_applicant_id,
            {applicant_firstname_select}
            a.applied_date AS app_applied_date,
            a.source AS app_source,
            a.skills_matching_score AS app_skills_matching_score,
            a.jd_matching_score AS app_jd_matching_score,
            a.resume_overall_score AS app_resume_overall_score,
            a.application_status AS app_application_status,
            a.assigned_hr AS app_assigned_hr,
            a.assigned_manager AS app_assigned_manager,
            a.comments AS app_comments,
            a.updated_at AS app_updated_at,

            -- job columns alias with job_ prefix
            j.job_id AS job_job_id,
            j.created_by AS job_created_by,
            j.title AS job_title,
            j.job_code AS job_job_code,
            j.department AS job_department,
            j.location AS job_location,
            j.employment_type AS job_employment_type,
            j.experience_required AS job_experience_required,
            j.salary_range AS job_salary_range,
            j.jd AS job_jd,
            j.key_skills AS job_key_skills,
            j.additional_skills AS job_additional_skills,
            j.openings AS job_openings,
            j.posted_date AS job_posted_date,
            j.closing_date AS job_closing_date,
            j.status AS job_status,
            j.approved_by AS job_approved_by,
            j.approved_date AS job_approved_date,
            j.jd_id AS job_jd_id

        FROM {schema}.interview_schedule s
        LEFT JOIN dbo.applications a ON s.application_id = a.application_id
        LEFT JOIN dbo.jobs j ON a.job_id = j.job_id
        LEFT JOIN dbo.applicants ap ON a.applicant_id = ap.applicant_id
        WHERE s.manager_id = :emp_id
           OR CONCAT(',', COALESCE(CAST(s.interviewer_ids AS varchar(max)), ''), ',')
               LIKE '%,' + CONVERT(varchar(20), :emp_id) + ',%'
        ORDER BY s.scheduled_date DESC
        """
    )

    logger.info("Executing schedules query for emp_id=%s", emp_id)
    logger.debug("Schedules SQL preview (first 400 chars): %s", str(schedules_sql)[:400])

    try:
        result = db.execute(schedules_sql, {"emp_id": emp_id})
    except Exception as e:
        logger.exception("Database error while fetching schedules")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                            detail=f"Database error while fetching schedules: {str(e)}")

    rows = result.mappings().all()
    out: List[ScheduleWithApplicationResponse] = []
    for r in rows:
        full = _row_to_full_dict(r, duration_col_name=duration_col)
        try:
            out.append(ScheduleWithApplicationResponse(**full))
        except Exception as e:
            sid = full.get("schedule_id", "<unknown>")
            logger.exception("Failed to serialize schedule_id=%s", sid)
            raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR,
                                detail=f"Failed to serialize schedule_id={sid}: {str(e)}")

    return out
