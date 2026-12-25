
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Welcome to AnteaterPlan"
    }


def test_health_check():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy"
    }


def test_invalid_endpoint():
    response = client.get("/nonexistent")

    assert response.status_code == 404


def test_get_courses():
    response = client.get("/api/v1/courses")

    assert response.status_code == 200
    assert len(response.json()) >= 5


def test_search_courses():
    response = client.get(
        "/api/v1/courses",
        params={"q": "ICS 31"}
    )

    assert response.status_code == 200
    assert response.json()[0]["code"] == "ICS 31"


def test_get_specific_course():
    response = client.get(
        "/api/v1/courses/ICS%2031"
    )

    assert response.status_code == 200
    assert response.json()["units"] == 4


def test_course_not_found():
    response = client.get(
        "/api/v1/courses/UNKNOWN"
    )

    assert response.status_code == 404


def test_generate_plan():
    response = client.post(
        "/api/v1/plans/generate",
        json={
            "completed_courses": [
                "ICS 31", "ICS 6B"
            ],
            "max_units": 16
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["is_complete"]
    assert data["total_units"] == 18
    assert len(data["quarters"]) == 3


def test_invalid_max_units():
    response = client.post(
        "/api/v1/plans/generate",
        json={"max_units": -1}
    )

    assert response.status_code == 422


def test_invalid_start_quarter():
    response = client.post(
        "/api/v1/plans/generate",
        json={"start_quarter": "Invalid"}
    )

    assert response.status_code == 422


def test_incomplete_api_plan():
    response = client.post(
        "/api/v1/plans/generate",
        json={
            "completed_courses": [],
            "max_quarters": 1
        }
    )

    assert response.status_code == 200
    assert not response.json()["is_complete"]
