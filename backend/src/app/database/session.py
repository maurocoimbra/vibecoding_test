from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine

from ..models.base import Base
from ..models.expense import Expense  # noqa: F401
from ..models.manager import Manager  # noqa: F401
from ..models.message import Message  # noqa: F401
from ..models.user import User  # noqa: F401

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