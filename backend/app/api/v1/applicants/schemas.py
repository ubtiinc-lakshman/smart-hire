# app/api/v1/applicants/schemas.py

from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime

"""
Schemas for Applicants and Bulk upload endpoints.

IMPORTANT:
- For multipart/form-data routes that accept files + other fields, declare the files in the route
  signature using FastAPI's UploadFile and File(...) (e.g. resumes: List[UploadFile] = File(...)).
- Pydantic models are intended for validation of JSON/form fields (not the UploadFile streams).
- If you need to send per-file metadata in a single request, use a Form field that contains JSON
  (e.g. metadata_json) and parse that JSON server-side into PerFileMetadata objects.
"""


class ApplicantBase(BaseModel):
    first_name: Optional[str] = Field(None, description="First name")
    last_name: Optional[str] = Field(None, description="Last name")
    email: Optional[EmailStr] = Field(None, description="Valid email")
    phone: Optional[str] = Field(
        None,
        pattern=r"^\+?\d{10,15}$",
        description="Phone: 10–15 digits, optional + prefix"
    )
    linkedin_url: Optional[str] = Field(None, description="Full LinkedIn URL")
    resume_url: Optional[str] = Field(None, description="Resume URL")
    experience_years: Optional[float] = Field(None, ge=0, description="Years of experience")
    education: Optional[str] = Field(None, description="Highest degree")
    current_company: Optional[str] = Field(None, description="Current company")
    current_role: Optional[str] = Field(None, description="Current role")
    expected_ctc: Optional[float] = Field(None, ge=0, description="Expected CTC (LPA or absolute based on app)")
    notice_period_days: Optional[int] = Field(None, ge=0, description="Notice period in days")
    skills: Optional[str] = Field(None, description="Comma-separated skills (e.g. 'python,react,aws')")
    location: Optional[str] = Field(None, description="Current location")


class ApplicantCreate(ApplicantBase):
    # For single-applicant creation ensure email is required (example)
    email: EmailStr = Field(..., description="Email is required for create")


class ApplicantUpdate(ApplicantBase):
    applicant_id: Optional[int] = Field(None, description="Applicant ID for update")


class PerFileMetadata(BaseModel):
    """
    Structure for per-file metadata if you choose to send per-file JSON metadata (as a separate
    'metadata_json' form field containing a JSON array of objects).
    Example element:
      {
        "filename": "john_resume.pdf",
        "first_name": "John",
        "last_name": "Doe",
        "email": "john@example.com",
        "experience_years": 5,
        "skills": "python,aws"
      }
    """
    filename: str = Field(..., description="Original filename this metadata refers to")
    first_name: Optional[str] = Field(None, description="Optional override first name for this file")
    last_name: Optional[str] = Field(None, description="Optional override last name for this file")
    email: Optional[EmailStr] = Field(None, description="Optional override email for this file")
    experience_years: Optional[float] = Field(None, description="Optional experience (years) override")
    expected_ctc: Optional[float] = Field(None, description="Optional expected CTC override")
    notice_period_days: Optional[int] = Field(None, description="Optional notice period override")
    assigned_hr: Optional[int] = Field(None, description="Optional assigned HR id")
    assigned_manager: Optional[int] = Field(None, description="Optional assigned manager id")
    comments: Optional[str] = Field(None, description="Optional comments for this file")
    skills: Optional[str] = Field(None, description="Optional comma-separated skills for this file")


class BulkApplicantCreate(BaseModel):
    """
    Documentational model describing the non-file form fields for the bulk-applicants endpoint.

    Practical route signature example (in your router):
      async def bulk_applicants(
          job_id: int = Form(...),
          source: str = Form(...),
          application_status: str = Form("pending"),
          expected_ctc: Optional[float] = Form(None),
          notice_period_days: Optional[int] = Form(None),
          assigned_hr: Optional[int] = Form(None),
          assigned_manager: Optional[int] = Form(None),
          comments: Optional[str] = Form(None),
          skills: Optional[str] = Form(None),         # applies to all files unless per-file metadata provided
          metadata_json: Optional[str] = Form(None),  # optional JSON string with per-file metadata
          resumes: List[UploadFile] = File(...)       # declare files in the route, not inside model
      )
    """
    job_id: int = Field(..., gt=0, description="Job ID (integer > 0)")
    source: str = Field(..., min_length=1, max_length=100, description="Source e.g. LinkedIn or 'Bulk Upload'")
    application_status: str = Field("pending", description="Application status to apply to these uploads (default: pending)")
    expected_ctc: Optional[float] = Field(None, ge=0, description="Optional expected CTC applied to all files")
    notice_period_days: Optional[int] = Field(None, ge=0, description="Optional notice period (days) applied to all")
    assigned_hr: Optional[int] = Field(None, gt=0, description="Optional HR user id applied to all")
    assigned_manager: Optional[int] = Field(None, gt=0, description="Optional manager id applied to all")
    comments: Optional[str] = Field(None, max_length=1000, description="Optional comments for the bulk upload")
    skills: Optional[str] = Field(None, description="Optional comma-separated skills applied to all files (e.g. 'python,aws')")
    metadata_json: Optional[str] = Field(
        None,
        description="Optional JSON string containing a list of PerFileMetadata objects to provide per-file overrides."
    )

    # Note: we do NOT put UploadFile/ File(...) here for runtime - declare the file parameter in your route function.
    # This field is present for documentation/JSON schema clarity only.
    resumes: Optional[List[str]] = Field(
        None,
        description="Documentation-only: list of filenames for docs. Provide actual files in the route (UploadFile/File)."
    )

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "job_id": 7,
                "source": "LinkedIn",
                "application_status": "applied",
                "expected_ctc": 12.5,
                "notice_period_days": 30,
                "assigned_hr": 3,
                "assigned_manager": 5,
                "comments": "Bulk upload - strong backend candidates",
                "skills": "python,aws,django"
            }
        }
    )


class ApplicantResponse(ApplicantBase):
    applicant_id: int
    evaluation_result: Dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class BulkUploadSummary(BaseModel):
    message: str
    total: int
    successful: int
    failed: int
    results: List[Dict[str, Any]] = Field(default_factory=list)
    errors: List[str] = Field(default_factory=list)






















# app/api/v1/applicants/schemas.py
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime

class ApplicantBase(BaseModel):
    first_name: Optional[str] = Field(None, description="First name")
    last_name: Optional[str] = Field(None, description="Last name")
    email: Optional[EmailStr] = Field(None, description="Valid email")
    phone: Optional[str] = Field(
        None,
        pattern=r"^\+?\d{10,15}$",
        description="Phone: 10–15 digits, optional + prefix"
    )
    linkedin_url: Optional[str] = Field(None, description="Full LinkedIn URL")
    resume_url: Optional[str] = Field(None, description="Resume URL")
    experience_years: Optional[float] = Field(None, ge=0, description="Years of experience")
    education: Optional[str] = Field(None, description="Highest degree")
    current_company: Optional[str] = Field(None, description="Current company")
    current_role: Optional[str] = Field(None, description="Current role")
    expected_ctc: Optional[float] = Field(None, ge=0, description="Expected CTC")
    notice_period_days: Optional[int] = Field(None, ge=0, description="Notice period")
    skills: Optional[str] = Field(None, description="Comma-separated skills (e.g. 'python,aws')")
    location: Optional[str] = Field(None, description="Current location")


class ApplicantCreate(ApplicantBase):
    email: EmailStr = Field(..., description="Email is required for create")


class ApplicantUpdate(ApplicantBase):
    applicant_id: Optional[int] = Field(None, description="Applicant ID for update")


class PerFileMetadata(BaseModel):
    filename: str = Field(..., description="Original filename this metadata refers to")
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    experience_years: Optional[float] = None
    expected_ctc: Optional[float] = None
    notice_period_days: Optional[int] = None
    assigned_hr: Optional[int] = None
    assigned_manager: Optional[int] = None
    comments: Optional[str] = None
    skills: Optional[str] = Field(None, description="Comma-separated skills for this file")


class BulkApplicantCreate(BaseModel):
    job_id: int = Field(..., gt=0, description="Job ID (integer > 0)")
    source: str = Field(..., min_length=1, max_length=100, description="Source e.g. LinkedIn or 'Bulk Upload'")
    application_status: str = Field("pending", description="Application status")
    expected_ctc: Optional[float] = Field(None, ge=0)
    notice_period_days: Optional[int] = Field(None, ge=0)
    assigned_hr: Optional[int] = Field(None, gt=0)
    assigned_manager: Optional[int] = Field(None, gt=0)
    comments: Optional[str] = Field(None, max_length=1000)
    skills: Optional[str] = Field(None, description="Optional comma-separated skills applied to all files")
    metadata_json: Optional[str] = Field(None, description="Optional JSON string with per-file metadata (list of PerFileMetadata)")

    # Note: actual files should be declared with UploadFile/File(...) in the route signature.
    resumes: Optional[List[str]] = Field(None, description="docs-only: list of filenames")

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "job_id": 7,
                "source": "LinkedIn",
                "application_status": "applied",
                "expected_ctc": 12.5,
                "notice_period_days": 30,
                "assigned_hr": 3,
                "assigned_manager": 5,
                "comments": "Bulk upload - strong backend candidates",
                "skills": "python,aws,django"
            }
        }
    )


class ApplicantResponse(ApplicantBase):
    applicant_id: int
    evaluation_result: Dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class BulkUploadSummary(BaseModel):
    message: str
    total: int
    successful: int
    failed: int
    results: List[Dict[str, Any]] = Field(default_factory=list)
    errors: List[Dict[str, Any]] = Field(default_factory=list)
