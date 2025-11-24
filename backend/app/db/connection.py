from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.engine import URL
from fastapi import HTTPException
from app.config import settings
import urllib.parse

# Build the ODBC connection string
odbc_connection_string = (
    "DRIVER={ODBC Driver 18 for SQL Server};"
    f"SERVER={settings.DB_SERVER},{settings.DB_PORT};"
    f"DATABASE={settings.DB_NAME};"
    f"UID={settings.DB_USER};"
    f"PWD={settings.DB_PASSWORD};"
    "Encrypt=yes;"
    "TrustServerCertificate=no;"
    "Connection Timeout=60;"
)

# URL-encode the ODBC connection string
quoted_odbc_string = urllib.parse.quote_plus(odbc_connection_string)

# Create a SQLAlchemy URL object using odbc_connect
connection_url = URL.create(
    "mssql+pyodbc",
    query={"odbc_connect": quoted_odbc_string},
)

# Create SQLAlchemy engine
engine = create_engine(
    connection_url,
    echo=True,
    fast_executemany=True,
)

# Session maker
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Dependency for FastAPI
def get_db():
  try:
      db = SessionLocal()
      yield db
  except Exception as e:
      # Handle any database connection error and raise an HTTPException
      raise HTTPException(
          status_code=500,
          detail=f"Database connection error: {str(e)}",
      )
  finally:
      db.close()
