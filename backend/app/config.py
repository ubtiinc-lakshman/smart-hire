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

    # Base directory where resume PDF files are stored (relative or absolute).
    # Example: "/srv/app/resumes" or "./resumes"
    RESUME_BASE_DIR: str = "./uploads/resumes"

    # === Microsoft Graph ===
    TENANT_ID: Optional[str] = None
    CLIENT_ID: Optional[str] = None
    CLIENT_SECRET: Optional[str] = None
    MS_GRAPH_USER_ID: Optional[str] = None
    GRAPH_SCOPES: str = ".default"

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
