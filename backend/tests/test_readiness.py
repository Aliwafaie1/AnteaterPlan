
import pytest

from fastapi.testclient import TestClient

from app.config import Settings

from app.main import create_app

from app.services import readiness


@pytest.fixture
def settings():

    return Settings(
        environment="production",
        cors_origins=(),
        enable_docs=False,
        enable_saved_plans=False,
        database_url=None,
    )


@pytest.fixture
def client(settings):

    with TestClient(
        create_app(settings)
    ) as test_client:

        yield test_client


def test_readiness_returns_success(client):

    response = client.get("/ready")

    assert response.status_code == 200

    assert response.json()["status"] == "ready"


def test_readiness_checks_course_catalog(client):

    response = client.get("/ready")

    assert (
        response.json()["checks"]["course_catalog"]
        is True
    )


def test_readiness_checks_degree_catalog(client):

    response = client.get("/ready")

    assert (
        response.json()["checks"]["degree_catalog"]
        is True
    )


def test_public_demo_does_not_require_database(client):

    response = client.get("/ready")

    assert (
        "database"
        not in response.json()["checks"]
    )


def test_missing_course_catalog(
    client,
    monkeypatch,
):

    def unavailable(*args, **kwargs):

        raise FileNotFoundError(
            "Catalog unavailable"
        )

    monkeypatch.setattr(
        readiness.CourseCatalog,
        "from_json",
        unavailable,
    )

    response = client.get("/ready")

    assert response.status_code == 503

    assert (
        response.json()["status"]
        == "unavailable"
    )

    assert (
        response.json()["checks"]["course_catalog"]
        is False
    )


def test_missing_degree_catalog(
    client,
    monkeypatch,
):

    def unavailable(*args, **kwargs):

        raise FileNotFoundError(
            "Degree catalog unavailable"
        )

    monkeypatch.setattr(
        readiness.DegreeCatalog,
        "from_directory",
        unavailable,
    )

    response = client.get("/ready")

    assert response.status_code == 503

    assert (
        response.json()["checks"]["degree_catalog"]
        is False
    )


def test_readiness_does_not_expose_internal_errors(
    client,
    monkeypatch,
):

    def unavailable(*args, **kwargs):

        raise RuntimeError(
            "Internal server information"
        )

    monkeypatch.setattr(
        readiness.CourseCatalog,
        "from_json",
        unavailable,
    )

    response = client.get("/ready")

    assert response.status_code == 503

    assert (
        "Internal server information"
        not in response.text
    )


def test_liveness_independent_of_readiness(
    client,
    monkeypatch,
):

    def unavailable(*args, **kwargs):

        raise RuntimeError(
            "Catalog unavailable"
        )

    monkeypatch.setattr(
        readiness.CourseCatalog,
        "from_json",
        unavailable,
    )

    assert client.get("/ready").status_code == 503

    assert client.get("/health").status_code == 200
