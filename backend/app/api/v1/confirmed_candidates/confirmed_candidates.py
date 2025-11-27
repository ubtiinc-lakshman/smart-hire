# routers/confirmed_candidates.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List, Dict, Any, Optional
from app.db.connection import get_db
from datetime import date

router = APIRouter()


# ====================== CREATE ======================
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_confirmed_candidate(
    application_id: int,
    offer_date: Optional[date] = None,
    offer_accepted_date: Optional[date] = None,
    joining_date: Optional[date] = None,
    actual_joining_date: Optional[date] = None,
    joining_status: Optional[str] = None,
    offer_letter_url: Optional[str] = None,
    package_offered: Optional[float] = None,
    designation_offered: Optional[str] = None,
    department: Optional[str] = None,
    reporting_manager_id: Optional[int] = None,
    background_check_status: Optional[str] = None,
    preboarding_tasks_completed: bool = False,
    comments: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = text("""
        INSERT INTO confirmed_candidates (
            application_id, offer_date, offer_accepted_date, joining_date,
            actual_joining_date, joining_status, offer_letter_url,
            package_offered, designation_offered, department,
            reporting_manager_id, background_check_status,
            preboarding_tasks_completed, comments
        ) VALUES (
            :application_id, :offer_date, :offer_accepted_date, :joining_date,
            :actual_joining_date, :joining_status, :offer_letter_url,
            :package_offered, :designation_offered, :department,
            :reporting_manager_id, :background_check_status,
            :preboarding_tasks_completed, :comments
        )
    """)

    try:
        db.execute(query, {
            "application_id": application_id,
            "offer_date": offer_date,
            "offer_accepted_date": offer_accepted_date,
            "joining_date": joining_date,
            "actual_joining_date": actual_joining_date,
            "joining_status": joining_status,
            "offer_letter_url": offer_letter_url,
            "package_offered": package_offered,
            "designation_offered": designation_offered,
            "department": department,
            "reporting_manager_id": reporting_manager_id,
            "background_check_status": background_check_status,
            "preboarding_tasks_completed": int(preboarding_tasks_completed),  # bit → 0/1
            "comments": comments
        })
        db.commit()
    except Exception as e:
        db.rollback()
        if "UQ_confirmed_candidates_application" in str(e) or "unique" in str(e).lower():
            raise HTTPException(
                status_code=400,
                detail="Application ID already exists. Only one confirmed candidate per application allowed."
            )
        if "foreign key" in str(e).lower():
            raise HTTPException(status_code=400, detail="Invalid application_id or reporting_manager_id.")
        raise HTTPException(status_code=400, detail="Failed to create confirmed candidate.")

    # Return the newly created record
    return get_confirmed_candidate_by_application_id(application_id, db)


# ====================== READ ALL ======================
@router.get("/", response_model=List[Dict[str, Any]])
def get_confirmed_candidates(db: Session = Depends(get_db)):
    query = text("""  
SELECT CC.*,concat(APN.first_name,' ',APN.last_name) as Name FROM confirmed_candidates CC
        join applications on CC.application_id=applications.application_id
        join applicants APN on applications.applicant_id=APN.applicant_id
        ORDER BY created_at DESC
    """)
    result = db.execute(query).mappings().fetchall()
    return [dict(row) for row in result]


# ====================== READ ONE (by confirm_id) ======================
@router.get("/{confirm_id}", response_model=Dict[str, Any])
def get_confirmed_candidate(confirm_id: int, db: Session = Depends(get_db)):
    query = text("SELECT * FROM confirmed_candidates WHERE confirm_id = :confirm_id")
    result = db.execute(query, {"confirm_id": confirm_id}).mappings().first()

    if not result:
        raise HTTPException(status_code=404, detail="Confirmed candidate not found")
    
    return dict(result)


# ====================== Helper: Get by application_id ======================
def get_confirmed_candidate_by_application_id(application_id: int, db: Session):
    query = text("SELECT * FROM confirmed_candidates WHERE application_id = :application_id")
    result = db.execute(query, {"application_id": application_id}).mappings().first()
    return dict(result) if result else None

# ====================== UPDATE ======================
@router.put("/{confirm_id}")
def update_confirmed_candidate(
    confirm_id: int,
    application_id: Optional[int] = None,
    offer_date: Optional[date] = None,
    offer_accepted_date: Optional[date] = None,
    joining_date: Optional[date] = None,
    actual_joining_date: Optional[date] = None,
    joining_status: Optional[str] = None,
    offer_letter_url: Optional[str] = None,
    package_offered: Optional[float] = None,
    designation_offered: Optional[str] = None,
    department: Optional[str] = None,
    reporting_manager_id: Optional[int] = None,
    background_check_status: Optional[str] = None,
    preboarding_tasks_completed: Optional[bool] = None,
    comments: Optional[str] = None,
    db: Session = Depends(get_db)
):
    existing = db.execute(
        text("SELECT confirm_id FROM confirmed_candidates WHERE confirm_id = :id"),
        {"id": confirm_id}
    ).fetchone()

    if not existing:
        raise HTTPException(status_code=404, detail="Confirmed candidate not found")

    base_query = """
        UPDATE confirmed_candidates SET
            updated_at = GETDATE()
            {assignments}
        WHERE confirm_id = :confirm_id
    """

    assignments = []
    params = {"confirm_id": confirm_id}

    if application_id is not None:
        assignments.append("application_id = :application_id")
        params["application_id"] = application_id
    if offer_date is not None:
        assignments.append("offer_date = :offer_date")
        params["offer_date"] = offer_date
    if offer_accepted_date is not None:
        assignments.append("offer_accepted_date = :offer_accepted_date")
        params["offer_accepted_date"] = offer_accepted_date
    if joining_date is not None:
        assignments.append("joining_date = :joining_date")
        params["joining_date"] = joining_date
    if actual_joining_date is not None:
        assignments.append("actual_joining_date = :actual_joining_date")
        params["actual_joining_date"] = actual_joining_date
    if joining_status is not None:
        assignments.append("joining_status = :joining_status")
        params["joining_status"] = joining_status
    if offer_letter_url is not None:
        assignments.append("offer_letter_url = :offer_letter_url")
        params["offer_letter_url"] = offer_letter_url
    if package_offered is not None:
        assignments.append("package_offered = :package_offered")
        params["package_offered"] = package_offered
    if designation_offered is not None:
        assignments.append("designation_offered = :designation_offered")
        params["designation_offered"] = designation_offered
    if department is not None:
        assignments.append("department = :department")
        params["department"] = department
    if reporting_manager_id is not None:
        assignments.append("reporting_manager_id = :reporting_manager_id")
        params["reporting_manager_id"] = reporting_manager_id
    if background_check_status is not None:
        assignments.append("background_check_status = :background_check_status")
        params["background_check_status"] = background_check_status
    if preboarding_tasks_completed is not None:
        assignments.append("preboarding_tasks_completed = :preboarding_tasks_completed")
        params["preboarding_tasks_completed"] = int(preboarding_tasks_completed)
    if comments is not None:
        assignments.append("comments = :comments")
        params["comments"] = comments

    if not assignments:
        raise HTTPException(status_code=400, detail="No fields provided to update")

    # ✅ FIX: add comma before dynamic assignments
    assignments_clause = ", " + ", ".join(assignments)
    final_query = text(base_query.format(assignments=assignments_clause))

    try:
        db.execute(final_query, params)
        db.commit()
    except Exception as e:
        db.rollback()
        if "UQ_confirmed_candidates_application" in str(e):
            raise HTTPException(
                status_code=400,
                detail="This application_id is already used by another candidate."
            )
        # for debugging you can temporarily expose e:
        raise HTTPException(status_code=400, detail=f"Update failed: {e}")

    return get_confirmed_candidate(confirm_id, db)

# ====================== DELETE ======================
@router.delete("/{confirm_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_confirmed_candidate(confirm_id: int, db: Session = Depends(get_db)):
    check_query = text("SELECT confirm_id FROM confirmed_candidates WHERE confirm_id = :confirm_id")
    exists = db.execute(check_query, {"confirm_id": confirm_id}).fetchone()

    if not exists:
        raise HTTPException(status_code=404, detail="Confirmed candidate not found")

    delete_query = text("DELETE FROM confirmed_candidates WHERE confirm_id = :confirm_id")
    db.execute(delete_query, {"confirm_id": confirm_id})
    db.commit()
    return None
