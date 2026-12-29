
def test_save_degree_program_metadata(db_client):

    response = db_client.post(
        "/api/v1/saved-plans",
        json={
            "name": "Intelligent Systems Plan",
            "request": {
                "completed_courses": [
                    "ICS 31",
                    "ICS 6B",
                ],
                "target_courses": [
                    "ICS 45C",
                ],
                "program_id": (
                    "cs-intelligent-systems"
                ),
            },
        },
    )

    assert response.status_code == 201

    saved = response.json()

    assert saved["request_data"][
        "program_id"
    ] == "cs-intelligent-systems"

    response = db_client.get(
        f"/api/v1/saved-plans/{saved['id']}"
    )

    assert response.status_code == 200

    assert response.json()["request_data"][
        "program_id"
    ] == "cs-intelligent-systems"


def test_legacy_plan_without_program(db_client):

    response = db_client.post(
        "/api/v1/saved-plans",
        json={
            "name": "Legacy Plan",
            "request": {
                "completed_courses": [],
            },
        },
    )

    assert response.status_code == 201

    assert response.json()["request_data"][
        "program_id"
    ] is None
