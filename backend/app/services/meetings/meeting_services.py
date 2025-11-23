# app/services/meetings/meeting_services.py

from typing import Optional, List
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import text
from fastapi import HTTPException

# Microsoft Graph
from msgraph.graph_service_client import GraphServiceClient
from msgraph.generated.models.event import Event
from msgraph.generated.models.item_body import ItemBody
from msgraph.generated.models.body_type import BodyType
from msgraph.generated.models.date_time_time_zone import DateTimeTimeZone
from msgraph.generated.models.location import Location
from msgraph.generated.models.attendee import Attendee
from msgraph.generated.models.attendee_type import AttendeeType
from msgraph.generated.models.email_address import EmailAddress
from msgraph.generated.models.online_meeting_provider_type import OnlineMeetingProviderType
from msgraph.generated.models.online_meeting import OnlineMeeting
from kiota_abstractions.base_request_configuration import RequestConfiguration
from msgraph.generated.users.item.online_meetings.online_meetings_request_builder import OnlineMeetingsRequestBuilder

# Local schemas
from app.api.v1.meetings.schema import OnlineMeetingRequest, OnlineMeetingResponse, ParticipantDetails

import logging

logger = logging.getLogger(__name__)


class OnlineMeetingService:
    def __init__(self, graph_client: GraphServiceClient, user_id: str, db: Session):
        """
        graph_client: Graph client initialized with client-credentials (service account)
        user_id: service account identifier (recommended to be UPN/email so DB lookup works)
        db: SQLAlchemy Session
        """
        self.graph_client = graph_client
        self.user_id = user_id
        self.db = db

    async def create_meeting(self, model: OnlineMeetingRequest) -> OnlineMeetingResponse:
        """
        Create a Teams meeting as the service account (self.user_id) and persist participants:
          - manager_id: emp_id of manager (if provided or inferred)
          - interviewer_ids: CSV of emp_id for internal interviewers (excluding manager)
        Note: created_by is NOT recorded (column removed).
        """

        # Convert datetimes to UTC for Graph (Graph prefers date_time + time_zone)
        start_dt_utc = model.start_date_time.astimezone(timezone.utc)
        end_dt_utc = model.end_date_time.astimezone(timezone.utc)

        # Build Graph Event request body
        request_body = Event(
            subject=model.subject,
            body=ItemBody(content_type=BodyType.Html, content=model.message_body or ""),
            start=DateTimeTimeZone(
                date_time=start_dt_utc.strftime("%Y-%m-%dT%H:%M:%S"),
                time_zone="UTC"
            ),
            end=DateTimeTimeZone(
                date_time=end_dt_utc.strftime("%Y-%m-%dT%H:%M:%S"),
                time_zone="UTC"
            ),
            location=Location(display_name=model.meeting_location or "Microsoft Teams Meeting"),
            attendees=[
                Attendee(
                    email_address=EmailAddress(address=p.upn),
                    type=AttendeeType.Required,
                )
                for p in model.attendees
                if p.enable_email_invite and p.upn
            ],
            is_online_meeting=True,
            online_meeting_provider=OnlineMeetingProviderType.TeamsForBusiness,
            allow_new_time_proposals=False,
        )

        # Post event as service account user
        event_result = await self.graph_client.users.by_user_id(self.user_id).events.post(request_body)
        join_url = getattr(event_result.online_meeting, "join_url", None)
        if not join_url:
            raise HTTPException(status_code=500, detail="Teams meeting link not generated")

        # Retrieve meeting details (to get id, creation timestamp, etc.)
        query_params = OnlineMeetingsRequestBuilder.OnlineMeetingsRequestBuilderGetQueryParameters(
            filter=f"JoinWebUrl eq '{join_url}'"
        )
        config = RequestConfiguration(query_parameters=query_params)
        meeting_info = await self.graph_client.users.by_user_id(self.user_id).online_meetings.get(request_configuration=config)
        current_meeting = meeting_info.value[0] if meeting_info and meeting_info.value else None
        if not current_meeting:
            raise HTTPException(status_code=500, detail="Failed to retrieve meeting from Graph")

        response = self._convert_to_response(current_meeting)

        # -----------------------------
        # DB: map participants -> emp_id and insert schedule row
        # -----------------------------
        try:
            # compute duration in minutes (kept for reference; we are NOT storing it in DB)
            duration_minutes = int((model.end_date_time - model.start_date_time).total_seconds() // 60)

            # compute meeting start time as a SQL TIME-compatible string "HH:MM:SS"
            # We use the original model.start_date_time's wall-clock time (preserves timezone offset provided).
            start_time_str = model.start_date_time.time().strftime("%H:%M:%S")

            # helper to fetch emp_id for an email / upn
            def get_emp_id(upn_or_email: str) -> Optional[int]:
                if not upn_or_email:
                    return None
                result = self.db.execute(
                    text("SELECT emp_id FROM users WHERE email = :email OR username = :email"),
                    {"email": upn_or_email}
                ).scalar()
                return int(result) if result is not None else None

            # helper: check if UPN/email is internal (company domain)
            def _is_internal_upn(upn_or_email: Optional[str]) -> bool:
                if not upn_or_email:
                    return False
                return str(upn_or_email).strip().lower().endswith("@ubtiinc.com")

            # --- manager lookup ---
            manager_emp_id: Optional[int] = None
            if model.manager_upn:
                # Only attempt to resolve manager_upn if it's an internal email
                if _is_internal_upn(model.manager_upn):
                    manager_emp_id = get_emp_id(model.manager_upn)
                    # If manager_upn is internal but not found, keep behavior: error
                    if manager_emp_id is None:
                        raise HTTPException(status_code=400, detail=f"Manager {model.manager_upn} not found in users table")
                else:
                    # external manager_upn -> ignore for DB mapping (do not error)
                    manager_emp_id = None

            # fallback: infer manager by role from attendees (only internal participants)
            if manager_emp_id is None:
                for p in model.attendees:
                    role_lower = (p.role or "").lower()
                    if "manager" in role_lower:
                        # only consider internal UPNs for manager inference
                        if _is_internal_upn(p.upn):
                            emp = get_emp_id(p.upn)
                            if emp:
                                manager_emp_id = emp
                                break
                        # if manager role but external, ignore and continue searching
                        continue

            # --- interviewer emp ids (exclude manager) ---
            interviewer_emp_ids: List[str] = []
            missing_internal: List[str] = []

            for p in model.attendees:
                if not p.upn:
                    continue

                # only try to map internal users (company domain). Ignore externals.
                if not _is_internal_upn(p.upn):
                    # skip external participants when building interviewer_ids
                    continue

                emp = get_emp_id(p.upn)
                role_lower = (p.role or "").lower()
                is_candidate = "candidate" in role_lower

                if emp is None:
                    # For internal interviewers/managers missing in users -> collect and error
                    # Internal candidates (rare) we treat like other internal users — if missing, count as missing
                    if is_candidate:
                        # if candidate is internal but missing, still treat as missing_internal (consistent with prior behavior)
                        missing_internal.append(p.upn)
                        continue
                    missing_internal.append(p.upn)
                    continue

                # Skip manager if same emp
                if manager_emp_id and emp == manager_emp_id:
                    continue

                # Add interviewer emp_id
                interviewer_emp_ids.append(str(emp))

            if missing_internal:
                raise HTTPException(
                    status_code=400,
                    detail=f"The following attendees are expected to be internal users but were not found in users table: {', '.join(missing_internal)}"
                )

            interviewer_ids_csv = ",".join(interviewer_emp_ids) if interviewer_emp_ids else None

            # Insert into interview_schedule (column `duration_time` is SQL TIME — write "HH:MM:SS")
            insert_sql = text("""
                INSERT INTO interview_schedule (
                    application_id, round_number, round_type, scheduled_date,
                    duration_time, interviewer_ids, manager_id, meeting_link,
                    location, schedule_status, remarks,
                    created_at, updated_at
                ) VALUES (
                    :application_id, :round_number, :round_type, :scheduled_date,
                    :duration_time, :interviewer_ids, :manager_id, :meeting_link,
                    :location, 'scheduled', :remarks,
                    GETUTCDATE(), GETUTCDATE()
                )
            """)

            self.db.execute(insert_sql, {
                "application_id": model.application_id,
                "round_number": model.round_number,
                "round_type": model.round_type,
                "scheduled_date": model.start_date_time,
                # pass the HH:MM:SS string so it maps to SQL Server TIME
                "duration_time": start_time_str,
                "interviewer_ids": interviewer_ids_csv,
                "manager_id": manager_emp_id,
                "meeting_link": response.join_web_url,
                "location": model.meeting_location or "Microsoft Teams Meeting",
                "remarks": model.message_body or "",
            })

            # ---- NEW: update applications.status to the round_number for this application_id ----
            # If your applications.status column expects a string, convert to string; otherwise store numeric.
            # Here we attempt to store as the numeric round_number. If this should be a string like "Round 1",
            # change the value accordingly (e.g., f"Round {model.round_number}").
            update_sql = text("""
                UPDATE applications
                SET application_status = :status, updated_at = GETUTCDATE()
                WHERE application_id = :application_id
            """)
            # Use the numeric round_number; adjust if your schema uses text.
            self.db.execute(update_sql, {
                "status": model.round_number,
                "application_id": model.application_id
            })

            # Commit both changes together
            self.db.commit()

        except HTTPException:
            # preserve known HTTP errors
            self.db.rollback()
            raise
        except Exception as e:
            self.db.rollback()
            logger.exception("Error creating meeting or saving schedule: %s", e)
            raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

        return response

    async def get_meeting(self, meeting_id: str) -> Optional[OnlineMeetingResponse]:
        meeting = await self.graph_client.users.by_user_id(self.user_id)\
            .online_meetings.by_online_meeting_id(meeting_id).get()
        return self._convert_to_response(meeting) if meeting else None

    def _convert_to_response(self, online_meeting: OnlineMeeting) -> OnlineMeetingResponse:
        participants: List[ParticipantDetails] = []
        if online_meeting.participants and online_meeting.participants.attendees:
            for attendee in online_meeting.participants.attendees:
                upn = ""
                if getattr(attendee, "identity", None) and getattr(attendee.identity, "user", None):
                    user = attendee.identity.user
                    upn = (getattr(user, "mail", "") or getattr(user, "user_principal_name", "") or "").strip()
                participants.append(ParticipantDetails(upn=upn or "", enable_email_invite=True))

        return OnlineMeetingResponse(
            id=online_meeting.id,
            creation_date_time=online_meeting.creation_date_time,
            start_date_time=online_meeting.start_date_time,
            end_date_time=online_meeting.end_date_time,
            join_web_url=online_meeting.join_web_url,
            subject=online_meeting.subject,
            participants=participants
        )
