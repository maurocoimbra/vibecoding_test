from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine

from ..models.base import Base
from ..config import settings

engine = create_engine(settings.DATABASE_URL)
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