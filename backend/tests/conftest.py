
import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.database import Base, get_db
from app.db import models
from app.main import app


@pytest.fixture(scope="session")
def test_engine():

    database_url = os.getenv("TEST_DATABASE_URL")

    if not database_url:
        raise RuntimeError(
            "TEST_DATABASE_URL is not configured."
        )

    engine = create_engine(database_url)

    if engine.url.database != "anteaterplan_test":
        engine.dispose()
        raise RuntimeError(
            "Tests must use the dedicated test database."
        )

    Base.metadata.create_all(bind=engine)

    yield engine

    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture
def db_session(test_engine):

    connection = test_engine.connect()
    transaction = connection.begin()

    session_factory = sessionmaker(
        bind=connection,
        join_transaction_mode="create_savepoint",
        expire_on_commit=False
    )

    session = session_factory()

    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()


@pytest.fixture
def db_client(db_session):

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.pop(get_db, None)


from pathlib import Path

from app.domain.catalog import CourseCatalog
from app.domain.degree_catalog import DegreeCatalog

import app.api.courses as courses_api
import app.api.degrees as degrees_api
import app.services.planning as planning_service
import app.services.degree_planning as degree_planning_service


FIXTURES_DIR = Path(__file__).resolve().parent / "fixtures"


@pytest.fixture(autouse=True)
def isolate_academic_catalogs(monkeypatch):

    course_catalog = CourseCatalog.from_json(
        FIXTURES_DIR / "courses.json"
    )

    degree_catalog = DegreeCatalog.from_directory(
        FIXTURES_DIR / "degrees"
    )

    monkeypatch.setattr(
        courses_api,
        "catalog",
        course_catalog,
    )

    monkeypatch.setattr(
        planning_service,
        "catalog",
        course_catalog,
    )

    monkeypatch.setattr(
        degree_planning_service,
        "catalog",
        course_catalog,
    )

    monkeypatch.setattr(
        degrees_api,
        "catalog",
        degree_catalog,
    )
