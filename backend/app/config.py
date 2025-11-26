# app/config.py
from pydantic_settings import BaseSettings
from typing import List, Optional


class Settings(BaseSettings):
    PROJECT_NAME: str = "UBTI Hiring Portal"
    
    DB_SERVER: str
    DB_PORT: int = 1433
    DB_NAME: str
    DB_USER: str
    DB_PASSWORD: str

    BACKEND_CORS_ORIGINS: str = ""

    # Base directory where resume PDF files are stored (legacy/local).
    # You can ignore this once Blob is fully in use, but keep it for compatibility.
    RESUME_BASE_DIR: str = "./uploads/resumes"

    # === Microsoft Graph ===
    TENANT_ID: Optional[str] = None
    CLIENT_ID: Optional[str] = None
    CLIENT_SECRET: Optional[str] = None
    MS_GRAPH_USER_ID: Optional[str] = None
    GRAPH_SCOPES: str = ".default"

    # === Azure Blob Storage for resumes ===
    # Either use CONNECTION STRING, or ACCOUNT_NAME + ACCOUNT_KEY + BASE_URL.
    AZURE_BLOB_CONNECTION_STRING: Optional[str] = None
    AZURE_BLOB_CONTAINER_NAME: str = "resumes"
    AZURE_BLOB_ACCOUNT_NAME: Optional[str] = None
    AZURE_BLOB_ACCOUNT_KEY: Optional[str] = None
    # Example: "https://ubtihiringportal.blob.core.windows.net"
    AZURE_BLOB_BASE_URL: Optional[str] = None

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

    def get_cors_origins(self) -> List[str] | str:
        """
        If BACKEND_CORS_ORIGINS is '*', allow all origins.
        Otherwise split the CSV string into list.
        """
        if self.BACKEND_CORS_ORIGINS.strip() == "*":
            return "*"

        if not self.BACKEND_CORS_ORIGINS:
            return []

        return [origin.strip() for origin in self.BACKEND_CORS_ORIGINS.split(",") if origin.strip()]


settings = Settings()
