from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine

from ..models.base import Base

# Register ORM tables on Base.metadata
from ..models import budget as _budget  # noqa: F401
from ..models import expense as _expense  # noqa: F401
from ..models import message as _message  # noqa: F401
from ..models import user as _user  # noqa: F401

SQLALCHEMY_DATABASE_URL = "sqlite:///./dummy.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_session():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()

def create_db_and_tables():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(engine)