from pathlib import Path
import sys
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from src.app.database.session import get_session
from src.app.main import app
from src.app.models.base import Base
from src.app.models.message import Message


@pytest.fixture(scope="session")
def test_engine(tmp_path_factory: pytest.TempPathFactory):
    db_dir: Path = tmp_path_factory.mktemp("db")
    db_path = db_dir / "test.sqlite3"
    engine = create_engine(
        f"sqlite:///{db_path}",
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture(scope="session")
def testing_session_local(test_engine):
    return sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture()
def db_session(testing_session_local) -> Generator[Session, None, None]:
    session = testing_session_local()
    session.query(Message).delete()
    session.commit()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(testing_session_local, db_session) -> Generator[TestClient, None, None]:
    def override_get_session():
        db = testing_session_local()
        try:
            yield db
        finally:
            db.close()

    original_startup = list(app.router.on_startup)
    original_shutdown = list(app.router.on_shutdown)
    app.router.on_startup = []
    app.router.on_shutdown = []
    app.dependency_overrides[get_session] = override_get_session

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    app.router.on_startup = original_startup
    app.router.on_shutdown = original_shutdown
