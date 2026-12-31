
import pytest

from fastapi.testclient import TestClient

from app.config import (
    Settings,
    read_bool,
    read_origins,
)

from app.main import create_app


@pytest.fixture
def production_settings():

    return Settings(
        environment="production",
        cors_origins=(
            "https://anteaterplan.example",
        ),
        enable_docs=False,
        enable_saved_plans=False,
        database_url=None,
    )


@pytest.fixture
def production_client(
    production_settings,
):

    with TestClient(
        create_app(production_settings)
    ) as client:

        yield client


def test_production_health_endpoint(
    production_client,
):

    response = production_client.get(
        "/health"
    )

    assert response.status_code == 200

    assert response.json() == {
        "status": "healthy"
    }


def test_production_catalog_available(
    production_client,
):

    response = production_client.get(
        "/api/v1/courses"
    )

    assert response.status_code == 200


def test_production_degree_programs_available(
    production_client,
):

    response = production_client.get(
        "/api/v1/degrees"
    )

    assert response.status_code == 200


@pytest.mark.parametrize(
    "endpoint",
    [
        "/docs",
        "/redoc",
        "/openapi.json",
    ],
)
def test_production_documentation_disabled(
    production_client,
    endpoint,
):

    response = production_client.get(
        endpoint
    )

    assert response.status_code == 404


@pytest.mark.parametrize(
    "method, endpoint",
    [
        ("GET", "/api/v1/saved-plans"),
        ("POST", "/api/v1/saved-plans"),
        (
            "GET",
            "/api/v1/saved-plans/"
            "00000000-0000-0000-0000-000000000000",
        ),
        (
            "PATCH",
            "/api/v1/saved-plans/"
            "00000000-0000-0000-0000-000000000000",
        ),
        (
            "DELETE",
            "/api/v1/saved-plans/"
            "00000000-0000-0000-0000-000000000000",
        ),
    ],
)
def test_production_saved_plans_disabled(
    production_client,
    method,
    endpoint,
):

    response = production_client.request(
        method,
        endpoint,
    )

    assert response.status_code == 404


def test_public_configuration(
    production_client,
):

    response = production_client.get(
        "/api/v1/config"
    )

    assert response.status_code == 200

    assert response.json() == {
        "saved_plans_enabled": False
    }


def test_allowed_cors_origin(
    production_client,
):

    response = production_client.options(
        "/api/v1/courses",
        headers={
            "Origin":
                "https://anteaterplan.example",
            "Access-Control-Request-Method":
                "GET",
        },
    )

    assert response.status_code == 200

    assert (
        response.headers[
            "access-control-allow-origin"
        ]
        == "https://anteaterplan.example"
    )


def test_disallowed_cors_origin(
    production_client,
):

    response = production_client.options(
        "/api/v1/courses",
        headers={
            "Origin":
                "https://untrusted.example",
            "Access-Control-Request-Method":
                "GET",
        },
    )

    assert response.status_code == 400

    assert (
        "access-control-allow-origin"
        not in response.headers
    )


def test_production_cannot_enable_saved_plans():

    settings = Settings(
        environment="production",
        cors_origins=(),
        enable_docs=False,
        enable_saved_plans=True,
        database_url=None,
    )

    with pytest.raises(ValueError):

        create_app(settings)


@pytest.mark.parametrize(
    "value",
    ["true", "1", "yes"],
)
def test_boolean_true(
    monkeypatch,
    value,
):

    monkeypatch.setenv(
        "TEST_FLAG",
        value,
    )

    assert read_bool(
        "TEST_FLAG",
        False,
    )


@pytest.mark.parametrize(
    "value",
    ["false", "0", "no"],
)
def test_boolean_false(
    monkeypatch,
    value,
):

    monkeypatch.setenv(
        "TEST_FLAG",
        value,
    )

    assert not read_bool(
        "TEST_FLAG",
        True,
    )


def test_boolean_default(
    monkeypatch,
):

    monkeypatch.delenv(
        "TEST_FLAG",
        raising=False,
    )

    assert read_bool(
        "TEST_FLAG",
        True,
    )


def test_invalid_boolean(
    monkeypatch,
):

    monkeypatch.setenv(
        "TEST_FLAG",
        "invalid",
    )

    with pytest.raises(ValueError):

        read_bool(
            "TEST_FLAG",
            False,
        )


def test_cors_origin_normalization():

    origins = read_origins(
        "https://example.com/,"
        "https://example.com,"
        "http://localhost:5173"
    )

    assert origins == (
        "https://example.com",
        "http://localhost:5173",
    )


@pytest.mark.parametrize(
    "origin",
    [
        "*",
        "https://*.example.com",
        "example.com",
        "ftp://example.com",
        "https://example.com/path",
        "https://user:password@example.com",
    ],
)
def test_invalid_cors_origins(origin):

    with pytest.raises(ValueError):

        read_origins(origin)


def test_production_defaults(
    monkeypatch,
):

    monkeypatch.setenv(
        "APP_ENV",
        "production",
    )

    for key in [
        "ENABLE_DOCS",
        "ENABLE_SAVED_PLANS",
        "CORS_ORIGINS",
        "DATABASE_URL",
    ]:

        monkeypatch.delenv(
            key,
            raising=False,
        )

    settings = Settings.from_env()

    assert settings.is_production

    assert not settings.enable_docs

    assert not settings.enable_saved_plans

    assert settings.database_url is None

    assert settings.cors_origins == ()


def test_production_rejects_persistence_flag(
    monkeypatch,
):

    monkeypatch.setenv(
        "APP_ENV",
        "production",
    )

    monkeypatch.setenv(
        "ENABLE_SAVED_PLANS",
        "true",
    )

    with pytest.raises(ValueError):

        Settings.from_env()


def test_invalid_environment(
    monkeypatch,
):

    monkeypatch.setenv(
        "APP_ENV",
        "invalid",
    )

    with pytest.raises(ValueError):

        Settings.from_env()
