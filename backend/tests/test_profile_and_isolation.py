def test_farmer_profile_is_created_and_can_be_updated(client, auth_headers):
    initial = client.get("/api/v1/farmers/me", headers=auth_headers)
    assert initial.status_code == 200
    assert initial.json()["preferred_units"] == "acre"

    updated = client.patch(
        "/api/v1/farmers/me",
        headers=auth_headers,
        json={"village": "Dankaur", "district": "Gautam Buddha Nagar", "state": "Uttar Pradesh"},
    )
    assert updated.status_code == 200
    assert updated.json()["village"] == "Dankaur"


def test_farmer_cannot_access_another_farm(client, auth_headers):
    farm_response = client.post(
        "/api/v1/farms",
        headers=auth_headers,
        json={"name": "Private Farm", "area": 1.0, "area_unit": "acre"},
    )
    assert farm_response.status_code == 201
    farm_id = farm_response.json()["id"]

    second = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Other Farmer",
            "phone": "9123456780",
            "password": "another-strong-password",
        },
    )
    assert second.status_code == 201
    other_headers = {"Authorization": f"Bearer {second.json()['access_token']}"}

    response = client.get(f"/api/v1/farms/{farm_id}", headers=other_headers)
    assert response.status_code == 404

    update = client.patch(
        f"/api/v1/farms/{farm_id}",
        headers=other_headers,
        json={"name": "Hijacked Farm"},
    )
    assert update.status_code == 404
