
import pytest

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


@pytest.fixture
def production_client():

    settings = Settings(
        environment="production",
        cors_origins=("https://example.com",),
        enable_docs=False,
        enable_saved_plans=False,
        database_url=None,
    )

    with TestClient(create_app(settings)) as client:

        yield client


@pytest.fixture
def development_client():

    settings = Settings(
        environment="development",
        cors_origins=(),
        enable_docs=True,
        enable_saved_plans=False,
        database_url=None,
    )

    with TestClient(create_app(settings)) as client:

        yield client


@pytest.mark.parametrize(
    "header, expected",
    [
        (
            "X-Content-Type-Options",
            "nosniff",
        ),
        (
            "X-Frame-Options",
            "DENY",
        ),
        (
            "Referrer-Policy",
            "strict-origin-when-cross-origin",
        ),
        (
            "Permissions-Policy",
            "camera=(), microphone=(), geolocation=()",
        ),
        (
            "Strict-Transport-Security",
            "max-age=31536000",
        ),
        (
            "Cache-Control",
            "no-store",
        ),
    ],
)
def test_production_security_headers(
    production_client,
    header,
    expected,
):

    response = production_client.get("/health")

    assert response.status_code == 200

    assert response.headers[header] == expected


def test_development_does_not_enforce_hsts(
    development_client,
):

    response = development_client.get("/health")

    assert (
        "Strict-Transport-Security"
        not in response.headers
    )


def test_development_retains_basic_security_headers(
    development_client,
):

    response = development_client.get("/health")

    assert (
        response.headers["X-Content-Type-Options"]
        == "nosniff"
    )


def test_security_headers_on_not_found(
    production_client,
):

    response = production_client.get(
        "/nonexistent"
    )

    assert response.status_code == 404

    assert (
        response.headers["X-Frame-Options"]
        == "DENY"
    )


def test_security_headers_on_catalog(
    production_client,
):

    response = production_client.get(
        "/api/v1/courses"
    )

    assert response.status_code == 200

    assert (
        response.headers["Cache-Control"]
        == "no-store"
    )


def test_security_headers_preserve_cors(
    production_client,
):

    response = production_client.options(
        "/api/v1/courses",
        headers={
            "Origin": "https://example.com",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code == 200

    assert (
        response.headers["Access-Control-Allow-Origin"]
        == "https://example.com"
    )

    assert (
        response.headers["X-Content-Type-Options"]
        == "nosniff"
    )


def test_security_headers_preserve_response_body(
    production_client,
):

    response = production_client.get("/health")

    assert response.json() == {
        "status": "healthy"
    }
