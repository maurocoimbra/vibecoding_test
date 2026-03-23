import os
from pathlib import Path

from dotenv import load_dotenv


def _build_database_url() -> str:
    user = os.getenv("POSTGRES_USER", "")
    password = os.getenv("POSTGRES_PASSWORD", "")
    host = os.getenv("POSTGRES_HOST", "localhost")
    port = os.getenv("POSTGRES_PORT", "5432")
    db = os.getenv("POSTGRES_DB", "")
    return f"postgresql+psycopg2://{user}:{password}@{host}:{port}/{db}"


load_dotenv()

class Settings:
    POSTGRES_USER = os.getenv("POSTGRES_USER", "")
    POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD", "")
    POSTGRES_DB = os.getenv("POSTGRES_DB", "")
    POSTGRES_PORT = int(os.getenv("POSTGRES_PORT", "5432"))
    POSTGRES_HOST = os.getenv("POSTGRES_HOST", "localhost")
    DATABASE_URL = os.getenv("DATABASE_URL") or _build_database_url()

settings = Settings()
