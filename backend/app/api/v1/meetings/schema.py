from datetime import datetime, time
from typing import List, Optional, Any
from pydantic import BaseModel, Field, field_validator, ValidationInfo


# --------------------
# Participant / Meeting
# --------------------
class ParticipantDetails(BaseModel):
    upn: str = Field(
        ...,  # Required — every attendee must have an email
        description="Email address of attendee (UPN for internal, full email for external)",
        example="sailesh.s@ubtiinc.com"
    )
    enable_email_invite: bool = Field(
        default=True,
        description="Whether to send calendar invite to this person"
    )
    role: Optional[str] = Field(default="attendee", description="Role: interviewer, candidate, manager, etc.")
    is_guest: bool = Field(
        default=False,
        description="Whether this participant is a guest/external (True) or internal (False). Guests are invited but not added to interviewer lists."
    )


class OnlineMeetingRequest(BaseModel):
    # === Meeting Details ===
    subject: str = Field(..., min_length=1, max_length=200, description="Meeting title/subject")
    message_body: Optional[str] = Field(default="", description="Message body in calendar invite")
    start_date_time: datetime = Field(..., description="Start time (timezone-aware or UTC)")
    end_date_time: datetime = Field(..., description="End time (must be after start)")

    meeting_location: Optional[str] = Field(
        default="Microsoft Teams Meeting",
        description="Display location in calendar"
    )

    # === Attendees ===
    attendees: List[ParticipantDetails] = Field(
        default_factory=list,
        description="List of interviewers and candidate"
    )

    # === Schedule Table Required Fields ===
    application_id: int = Field(..., ge=1, description="Foreign key to applications table")
    round_number: str = Field(..., min_length=1, max_length=50, description="Interview round number")
    round_type: str = Field(..., min_length=1, max_length=50, description="e.g., Technical, HR, Final")

    # Use UPN/email instead of emp_id to avoid conversion errors
    manager_upn: Optional[str] = Field(
        default=None,
        description="Manager's email (e.g., hr.manager@ubtiinc.com). Will be converted to emp_id internally.",
        example="hr.manager@ubtiinc.com"
    )

    # Optional Teams settings
    record_automatically: bool = Field(default=False, description="Auto-record meeting")
    allow_meeting_chat: Optional[str] = Field(default="enabled", description="Chat permission")

    # === Validators ===
    @field_validator("subject")
    @classmethod
    def validate_subject(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Subject is required and cannot be empty")
        return v.strip()

    @field_validator("end_date_time")
    @classmethod
    def validate_end_after_start(cls, v: datetime, info: ValidationInfo) -> datetime:
        start = info.data.get("start_date_time")
        if start and v <= start:
            raise ValueError("end_date_time must be after start_date_time")
        return v

    @field_validator("attendees")
    @classmethod
    def at_least_one_attendee(cls, v: List[ParticipantDetails]) -> List[ParticipantDetails]:
        if not v:
            raise ValueError("At least one attendee is required")
        return v


class OnlineMeetingResponse(BaseModel):
    id: Optional[str] = Field(None, description="Microsoft Teams meeting ID")
    creation_date_time: Optional[datetime] = None
    start_date_time: Optional[datetime] = None
    end_date_time: Optional[datetime] = None
    join_web_url: Optional[str] = Field(None, description="Direct join link")
    subject: Optional[str] = None
    participants: List[ParticipantDetails] = Field(default_factory=list)

    model_config = {
        "json_encoders": {
            datetime: lambda v: v.replace(tzinfo=None).isoformat() + "Z" if v else None
        }
    }


class CreateMeetingResponse(BaseModel):
    success: bool = Field(True, description="Operation status")
    data: OnlineMeetingResponse = Field(..., description="Created meeting details")
    message: str = Field("Meeting created and saved successfully", description="Status message")

    model_config = {
        "json_encoders": {
            datetime: lambda v: v.replace(tzinfo=None).isoformat() + "Z" if v else None
        }
    }


# -------------------------
# Feedback model (used in router)
# -------------------------
# class FeedbackCreate(BaseModel):
#     """
#     Validates payload for creating interview feedback.
#     Use this model on endpoints that create interview_performance rows.
#     """
#     schedule_id: int = Field(..., ge=1, description="Schedule ID (FK to interview_schedule)")
#     interviewer_id: Optional[int] = Field(None, ge=1, description="Optional override interviewer emp_id")

#     # Scores on a recommended 0-10 scale. All optional; final_rating computed server-side.
#     technical_score: Optional[float] = Field(None, ge=0.0, le=10.0, description="Technical score (0-10)")
#     communication_score: Optional[float] = Field(None, ge=0.0, le=10.0, description="Communication score (0-10)")
#     problem_solving_score: Optional[float] = Field(None, ge=0.0, le=10.0, description="Problem solving score (0-10)")
#     domain_knowledge_score: Optional[float] = Field(None, ge=0.0, le=10.0, description="Domain knowledge score (0-10)")
#     team_fit_score: Optional[float] = Field(None, ge=0.0, le=10.0, description="Team fit score (0-10)")
#     attitude_score: Optional[float] = Field(None, ge=0.0, le=10.0, description="Attitude score (0-10)")

#     strengths: Optional[str] = Field(None, description="Short strengths summary")
#     weaknesses: Optional[str] = Field(None, description="Short weaknesses summary")
#     feedback: Optional[str] = Field(None, description="Short summary feedback")
#     detailed_feedback: Optional[str] = Field(None, description="Long detailed feedback")

#     recommendation: Optional[str] = Field(
#         None,
#         description="Hiring recommendation - one of 'strong_yes','yes','maybe','no'",
#         example="yes"
#     )

#     @field_validator("recommendation")
#     @classmethod
#     def validate_recommendation(cls, v: Optional[str]) -> Optional[str]:
#         if v is None:
#             return v
#         allowed = {"strong_yes", "yes", "maybe", "no"}
#         if v not in allowed:
#             raise ValueError(f"recommendation must be one of {allowed}")
#         return v

#     @field_validator("schedule_id")
#     @classmethod
#     def check_schedule_id(cls, v: int) -> int:
#         if v <= 0:
#             raise ValueError("schedule_id must be a positive integer")
#         return v

#     model_config = {
#         # Keep JSON encoder behavior consistent if you ever include datetimes here
#         "json_encoders": {
#             datetime: lambda v: v.replace(tzinfo=None).isoformat() + "Z" if v else None
#         }
#     }


# -------------------------
# Job + Application models
# -------------------------
class JobResponse(BaseModel):
    job_id: int
    created_by: Optional[int] = None
    title: Optional[str] = None
    job_code: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None
    experience_required: Optional[str] = None
    salary_range: Optional[str] = None
    jd: Optional[str] = None
    key_skills: Optional[str] = None
    additional_skills: Optional[str] = None
    openings: Optional[int] = None
    posted_date: Optional[datetime] = None
    closing_date: Optional[datetime] = None
    status: Optional[str] = None
    approved_by: Optional[int] = None
    approved_date: Optional[datetime] = None
    jd_id: Optional[int] = None

    model_config = {"from_attributes": True}


class ApplicationResponse(BaseModel):
    application_id: int
    job_id: Optional[int] = None
    applicant_id: Optional[int] = None

    # NEW: firstname from applicants table (populated by service)
    applicant_firstname: Optional[str] = None

    applied_date: Optional[datetime] = None
    source: Optional[str] = None
    skills_matching_score: Optional[float] = None
    jd_matching_score: Optional[float] = None
    resume_overall_score: Optional[float] = None
    application_status: Optional[str] = None
    assigned_hr: Optional[int] = None
    assigned_manager: Optional[int] = None
    comments: Optional[str] = None
    updated_at: Optional[datetime] = None

    # nested job (populated by service if available)
    job: Optional[JobResponse] = None

    model_config = {
        "from_attributes": True,
        "json_encoders": {
            datetime: lambda v: v.replace(tzinfo=None).isoformat() + "Z" if v else None
        }
    }


# -------------------------
# Schedule response models
# -------------------------
class ScheduleResponse(BaseModel):
    schedule_id: int
    application_id: Optional[int] = None
    # round_number as string because DB may store values like "L1"
    round_number: Optional[str] = None
    round_type: Optional[str] = None
    scheduled_date: Optional[datetime] = None

    interviewer_ids: List[int] = Field(default_factory=list, description="List of interviewer emp_ids (parsed from DB CSV or list)")
    manager_id: Optional[int] = None
    meeting_link: Optional[str] = None
    location: Optional[str] = None
    schedule_status: Optional[str] = None
    remarks: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    duration_time: Optional[time] = None

    model_config = {
        "from_attributes": True,
        "json_encoders": {datetime: lambda v: v.replace(tzinfo=None).isoformat() + "Z" if v else None}
    }

    @field_validator("interviewer_ids", mode="before")
    @classmethod
    def parse_interviewer_ids(cls, v: Any) -> List[int]:
        """
        Accepts:
          - None => []
          - list/tuple of ints/strs => cast to ints
          - comma-separated string "14,15" => [14,15]
        Ignores non-int tokens gracefully.
        """
        if v is None:
            return []
        # If it's already a list/tuple, coerce each element to int when possible
        if isinstance(v, (list, tuple)):
            out: List[int] = []
            for x in v:
                if x is None:
                    continue
                try:
                    out.append(int(x))
                except Exception:
                    continue
            return out

        # If it's a bytes/str -> split by comma
        s = str(v).strip()
        if s == "":
            return []
        parts = [p.strip() for p in s.split(",") if p.strip() != ""]
        out: List[int] = []
        for p in parts:
            try:
                out.append(int(p))
            except Exception:
                # ignore non-integer tokens
                continue
        return out


class ScheduleWithApplicationResponse(ScheduleResponse):
    # include full application (and nested job) if available
    application: Optional[ApplicationResponse] = None

    model_config = {
        "from_attributes": True,
        "json_encoders": {datetime: lambda v: v.replace(tzinfo=None).isoformat() + "Z" if v else None}
    }


# helper if you want to accept username in POST body
class UsernameRequest(BaseModel):
    username: str = Field(..., min_length=1)

    @field_validator("username")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("username is required and cannot be empty")
        return v.strip()




# -------------------------
# Feedback model
# -------------------------
class FeedbackCreate(BaseModel):
    schedule_id: int = Field(..., ge=1)

    interviewer_id: Optional[int] = Field(None, ge=1)

    technical_score: Optional[float] = Field(None, ge=0, le=10)
    communication_score: Optional[float] = Field(None, ge=0, le=10)
    problem_solving_score: Optional[float] = Field(None, ge=0, le=10)
    domain_knowledge_score: Optional[float] = Field(None, ge=0, le=10)
    team_fit_score: Optional[float] = Field(None, ge=0, le=10)
    attitude_score: Optional[float] = Field(None, ge=0, le=10)

    strengths: Optional[str] = None
    weaknesses: Optional[str] = None
    feedback: Optional[str] = None

    # Matches DB column exactly
    result: Optional[str] = Field(
        None,
        description="Final outcome: selected / reject / hold"
    )

    @field_validator("result")
    @classmethod
    def validate_result(cls, v):
        if v is None:
            return v
        allowed = {"selected", "reject", "hold"}
        if v not in allowed:
            raise ValueError(f"result must be one of {allowed}")
        return v


# -------------------------
# Job/Applicant/Schedule models (unchanged)
# -------------------------
class JobResponse(BaseModel):
    job_id: int
    title: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None

    model_config = {"from_attributes": True}


class ApplicationResponse(BaseModel):
    application_id: int
    job_id: Optional[int] = None
    applicant_id: Optional[int] = None
    applicant_firstname: Optional[str] = None
    applied_date: Optional[datetime] = None
    application_status: Optional[str] = None
    job: Optional[JobResponse] = None

    model_config = {"from_attributes": True}


class ScheduleResponse(BaseModel):
    schedule_id: int
    application_id: Optional[int] = None
    round_number: Optional[str] = None
    round_type: Optional[str] = None
    scheduled_date: Optional[datetime] = None
    interviewer_ids: List[int] = Field(default_factory=list)
    manager_id: Optional[int] = None
    meeting_link: Optional[str] = None
    remarks: Optional[str] = None

    model_config = {"from_attributes": True}

    @field_validator("interviewer_ids", mode="before")
    def parse_ids(cls, v):
        if v is None:
            return []
        if isinstance(v, str):
            return [int(x) for x in v.split(",") if x.strip().isdigit()]
        if isinstance(v, list):
            return [int(x) for x in v if x]
        return []


class ScheduleWithApplicationResponse(ScheduleResponse):
    application: Optional[ApplicationResponse] = None