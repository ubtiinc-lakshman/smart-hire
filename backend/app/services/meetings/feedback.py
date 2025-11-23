from typing import Any, Dict, Optional
from datetime import datetime
from sqlalchemy import text
from sqlalchemy.orm import Session
from fastapi import HTTPException, status


def _parse_interviewer_ids(raw: Optional[str]) -> Optional[int]:
    """
    Parse interviewer_ids from DB (string like '12,14' or email list).
    Return first numeric id if available, else first token.
    """
    if not raw:
        return None

    parts = [p.strip() for p in raw.split(",") if p.strip()]
    if not parts:
        return None

    # return first integer emp_id
    for p in parts:
        if p.isdigit():
            return int(p)

    # else return first non-numeric
    return parts[0]


def create_interview_performance(db: Session, payload: Dict[str, Any]) -> Dict[str, Any]:
    """
    Inserts a row into interview_performance.
    Matches EXACT DB structure:
        performance_id (IDENTITY)
        schedule_id
        application_id
        interviewer_id
        technical_score
        communication_score
        problem_solving_score
        domain_knowledge_score
        team_fit_score
        attitude_score
        final_rating (COMPUTED BY DB)
        strengths
        weaknesses
        feedback
        result
        created_at
        updated_at
    """
    schedule_id = payload.get("schedule_id")
    if not schedule_id:
        raise HTTPException(status_code=400, detail="schedule_id is required")

    try:
        # -----------------------------
        # Fetch schedule row
        # -----------------------------
        sched = db.execute(
            text("""
                SELECT schedule_id, application_id, interviewer_ids, manager_id
                FROM interview_schedule
                WHERE schedule_id = :id
            """),
            {"id": schedule_id},
        ).mappings().fetchone()

        if not sched:
            raise HTTPException(status_code=404, detail=f"Schedule {schedule_id} not found")

        application_id = sched["application_id"]
        raw_interviewer_ids = sched["interviewer_ids"]
        manager_id = sched["manager_id"]

        # -----------------------------
        # Fetch application row
        # -----------------------------
        app_row = db.execute(
            text("""
                SELECT application_id, applicant_id
                FROM applications
                WHERE application_id = :app_id
            """),
            {"app_id": application_id},
        ).mappings().fetchone()

        if not app_row:
            raise HTTPException(status_code=500, detail="Application referenced by schedule not found")

        # -----------------------------
        # Resolve interviewer_id
        # -----------------------------
        interviewer_id = payload.get("interviewer_id")

        if not interviewer_id:
            parsed = _parse_interviewer_ids(raw_interviewer_ids)

            if isinstance(parsed, int):
                interviewer_id = parsed

            elif isinstance(parsed, str):
                # resolve username/email → emp_id
                usr = db.execute(
                    text("SELECT emp_id FROM users WHERE username = :u OR email = :u"),
                    {"u": parsed},
                ).mappings().fetchone()
                if usr:
                    interviewer_id = usr["emp_id"]

        if not interviewer_id:
            interviewer_id = manager_id

        if not interviewer_id:
            raise HTTPException(status_code=400, detail="Cannot resolve interviewer_id")

        # Validate interviewer exists
        chk = db.execute(
            text("SELECT emp_id FROM users WHERE emp_id = :id"),
            {"id": interviewer_id},
        ).mappings().fetchone()

        if not chk:
            raise HTTPException(status_code=400, detail="Interviewer not found")

        # -----------------------------
        # Validate result
        # -----------------------------
        result_val = payload.get("result")
        allowed_results = {"selected", "reject", "hold"}

        if result_val and result_val not in allowed_results:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid result. Allowed values: {allowed_results}",
            )

        now = datetime.utcnow()

        # -----------------------------
        # INSERT (NO final_rating)
        # -----------------------------
        insert_q = text("""
            INSERT INTO interview_performance (
                schedule_id,
                application_id,
                interviewer_id,
                technical_score,
                communication_score,
                problem_solving_score,
                domain_knowledge_score,
                team_fit_score,
                attitude_score,
                strengths,
                weaknesses,
                feedback,
                result,
                created_at,
                updated_at
            )
            OUTPUT inserted.performance_id
            VALUES (
                :schedule_id,
                :application_id,
                :interviewer_id,
                :technical_score,
                :communication_score,
                :problem_solving_score,
                :domain_knowledge_score,
                :team_fit_score,
                :attitude_score,
                :strengths,
                :weaknesses,
                :feedback,
                :result,
                :created_at,
                :updated_at
            )
        """)

        params = {
            "schedule_id": schedule_id,
            "application_id": application_id,
            "interviewer_id": interviewer_id,
            "technical_score": payload.get("technical_score"),
            "communication_score": payload.get("communication_score"),
            "problem_solving_score": payload.get("problem_solving_score"),
            "domain_knowledge_score": payload.get("domain_knowledge_score"),
            "team_fit_score": payload.get("team_fit_score"),
            "attitude_score": payload.get("attitude_score"),
            "strengths": payload.get("strengths"),
            "weaknesses": payload.get("weaknesses"),
            "feedback": payload.get("feedback"),
            "result": result_val,
            "created_at": now,
            "updated_at": now,
        }

        result = db.execute(insert_q, params)
        row = result.fetchone()

        if not row:
            db.rollback()
            raise HTTPException(status_code=500, detail="Failed to insert performance")

        performance_id = row[0]

        # -----------------------------
        # Fetch inserted row
        # -----------------------------
        inserted = db.execute(
            text("SELECT * FROM interview_performance WHERE performance_id = :id"),
            {"id": performance_id},
        ).mappings().fetchone()

        db.commit()

        return {"performance_id": performance_id, "row": dict(inserted)}

    except HTTPException:
        try: db.rollback()
        except: pass
        raise

    except Exception as e:
        try: db.rollback()
        except: pass
        raise HTTPException(status_code=500, detail=f"Database connection error: {e}")
