
from uuid import uuid4

from app.db.models import SavedPlan


def create_plan(client):

    response = client.post(
        "/api/v1/saved-plans",
        json={
            "name": "Test Graduation Plan",
            "request": {
                "completed_courses": [
                    "ICS 31", "ICS 6B"
                ],
                "max_units": 16
            }
        }
    )

    assert response.status_code == 201

    return response.json()


def test_create_saved_plan(db_client):

    plan = create_plan(db_client)

    assert plan["name"] == "Test Graduation Plan"
    assert plan["id"]
    assert plan["created_at"]
    assert plan["plan_data"]["is_complete"]


def test_plan_exists_in_database(
    db_client, db_session
):

    from uuid import UUID

    plan = create_plan(db_client)

    record = db_session.get(
        SavedPlan, UUID(plan["id"])
    )

    assert record is not None
    assert record.name == plan["name"]


def test_list_saved_plans(db_client):

    plan = create_plan(db_client)

    response = db_client.get(
        "/api/v1/saved-plans"
    )

    assert response.status_code == 200

    assert any(
        item["id"] == plan["id"]
        for item in response.json()
    )


def test_get_saved_plan(db_client):

    plan = create_plan(db_client)

    response = db_client.get(
        f"/api/v1/saved-plans/{plan['id']}"
    )

    assert response.status_code == 200
    assert response.json()["id"] == plan["id"]


def test_update_saved_plan(db_client):

    plan = create_plan(db_client)

    response = db_client.patch(
        f"/api/v1/saved-plans/{plan['id']}",
        json={"name": "Updated Plan"}
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Plan"


def test_regenerate_saved_plan(db_client):

    plan = create_plan(db_client)

    response = db_client.patch(
        f"/api/v1/saved-plans/{plan['id']}",
        json={
            "name": "Regenerated Plan",
            "request": {
                "completed_courses": [
                    "ICS 31", "ICS 6B"
                ],
                "max_units": 8
            }
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["request_data"]["max_units"] == 8

    assert all(
        quarter["total_units"] <= 8
        for quarter in data["plan_data"]["quarters"]
    )


def test_delete_saved_plan(db_client):

    plan = create_plan(db_client)

    response = db_client.delete(
        f"/api/v1/saved-plans/{plan['id']}"
    )

    assert response.status_code == 204

    response = db_client.get(
        f"/api/v1/saved-plans/{plan['id']}"
    )

    assert response.status_code == 404


def test_saved_plan_not_found(db_client):

    response = db_client.get(
        f"/api/v1/saved-plans/{uuid4()}"
    )

    assert response.status_code == 404


def test_invalid_plan_uuid(db_client):

    response = db_client.get(
        "/api/v1/saved-plans/invalid-id"
    )

    assert response.status_code == 422


def test_invalid_plan_name(db_client):

    response = db_client.post(
        "/api/v1/saved-plans",
        json={
            "name": "",
            "request": {}
        }
    )

    assert response.status_code == 422
