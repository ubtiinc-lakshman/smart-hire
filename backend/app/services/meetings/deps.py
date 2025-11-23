# app/services/meetings/deps.py
from msgraph.graph_service_client import GraphServiceClient
from azure.identity import ClientSecretCredential
from fastapi import Depends
from sqlalchemy.orm import Session
from app.db.connection import get_db
from app.services.meetings.meeting_services import OnlineMeetingService
from app.config import settings


def get_graph_client() -> GraphServiceClient:
    """
    Graph client using client-credentials (service account / app-only).
    Make sure settings.MS_GRAPH_USER_ID contains the service account UPN/email
    (or a value that your Graph client accepts).
    """
    credential = ClientSecretCredential(
        tenant_id=settings.TENANT_ID,
        client_id=settings.CLIENT_ID,
        client_secret=settings.CLIENT_SECRET,
    )
    return GraphServiceClient(credential)


def get_online_meeting_service(
    graph_client: GraphServiceClient = Depends(get_graph_client),
    db: Session = Depends(get_db),
) -> OnlineMeetingService:
    """
    Returns OnlineMeetingService configured to act as the service account user.
    """
    return OnlineMeetingService(
        graph_client=graph_client,
        user_id=settings.MS_GRAPH_USER_ID,
        db=db,
    )
