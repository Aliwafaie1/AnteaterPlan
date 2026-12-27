
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)

PROGRAM_ID = "cs-intelligent-systems"


def test_list_degree_programs():

    response = client.get("/api/v1/degrees")

    assert response.status_code == 200

    assert any(
        program["id"] == PROGRAM_ID
        for program in response.json()
    )


def test_get_degree_program():

    response = client.get(
        f"/api/v1/degrees/{PROGRAM_ID}"
    )

    assert response.status_code == 200
    assert response.json()["id"] == PROGRAM_ID


def test_unknown_degree_program():

    response = client.get(
        "/api/v1/degrees/unknown-program"
    )

    assert response.status_code == 404


def test_degree_audit():

    response = client.post(
        f"/api/v1/degrees/{PROGRAM_ID}/audit",
        json={
            "completed_courses": [
                "ICS 31",
                "ICS 32",
                "ICS 33",
                "ICS 6B",
            ]
        },
    )

    assert response.status_code == 200

    result = response.json()

    assert result["satisfied_requirements"] == 2
    assert result["total_requirements"] == 3
    assert result["progress_percentage"] == 66.67
    assert not result["is_complete"]


def test_empty_degree_audit():

    response = client.post(
        f"/api/v1/degrees/{PROGRAM_ID}/audit",
        json={"completed_courses": []},
    )

    assert response.status_code == 200
    assert response.json()["progress_percentage"] == 0


def test_unknown_degree_audit():

    response = client.post(
        "/api/v1/degrees/unknown-program/audit",
        json={"completed_courses": []},
    )

    assert response.status_code == 404


def test_invalid_audit_request():

    response = client.post(
        f"/api/v1/degrees/{PROGRAM_ID}/audit",
        json={"completed_courses": 123},
    )

    assert response.status_code == 422
