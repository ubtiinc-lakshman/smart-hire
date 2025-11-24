from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.engine import URL
from fastapi import HTTPException
from app.config import settings
import urllib.parse



# Simple pymssql connection string - no ODBC driver needed
connection_string = (
    f"mssql+pymssql://{settings.DB_USER}:{urllib.parse.quote_plus(settings.DB_PASSWORD)}"
    f"@{settings.DB_SERVER}:{settings.DB_PORT}/{settings.DB_NAME}"
)
# URL-encode the ODBC connection string
quoted_odbc_string = urllib.parse.quote_plus(connection_string)


# Create SQLAlchemy engine with pymssql
engine = create_engine(
    connection_string,
    echo=True,
    pool_pre_ping=True,  # Better than fast_executemany for pymssql
    connect_args={
        "login_timeout": 60,
        "timeout": 60,
    }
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
