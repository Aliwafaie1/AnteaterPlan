
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)

URL = "/api/v1/degrees/cs-intelligent-systems/plan"


def test_generate_degree_plan():

    response = client.post(
        URL,
        json={
            "completed_courses": [
                "ICS 31",
                "ICS 6B",
            ]
        },
    )

    assert response.status_code == 200

    result = response.json()

    assert result["plan"]["total_units"] == 18

    assert result["plan"]["is_complete"]

    assert result["projected_audit"]["is_complete"]

    assert result["current_audit"][
        "satisfied_requirements"
    ] == 1


def test_projected_degree_completion():

    response = client.post(
        URL,
        json={
            "completed_courses": [
                "ICS 31",
                "ICS 6B",
            ]
        },
    )

    result = response.json()

    assert result["projected_audit"][
        "progress_percentage"
    ] == 100


def test_limited_quarters():

    response = client.post(
        URL,
        json={
            "completed_courses": [
                "ICS 31",
                "ICS 6B",
            ],
            "max_quarters": 1,
        },
    )

    assert response.status_code == 200

    result = response.json()

    assert not result["plan"]["is_complete"]

    assert not result["projected_audit"][
        "is_complete"
    ]


def test_completed_degree():

    response = client.post(
        URL,
        json={
            "completed_courses": [
                "ICS 31",
                "ICS 32",
                "ICS 33",
                "ICS 45C",
                "ICS 51",
                "ICS 6B",
            ]
        },
    )

    assert response.status_code == 200

    result = response.json()

    assert result["target_courses"] == []

    assert result["plan"]["total_units"] == 0

    assert result["projected_audit"]["is_complete"]


def test_unknown_program():

    response = client.post(
        "/api/v1/degrees/unknown/plan",
        json={},
    )

    assert response.status_code == 404


def test_missing_required_course():

    response = client.post(
        URL,
        json={
            "completed_courses": [],
        },
    )

    assert response.status_code == 400


def test_invalid_unit_limit():

    response = client.post(
        URL,
        json={"max_units": 0},
    )

    assert response.status_code == 422
