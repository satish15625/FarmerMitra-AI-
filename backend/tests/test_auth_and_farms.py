from uuid import uuid4


def test_register_and_login(client):
    payload = {
        "full_name": "Asha Farmer",
        "phone": "9876543210",
        "password": "strong-password-123",
        "preferred_language": "hi",
    }
    registered = client.post("/api/v1/auth/register", json=payload)
    assert registered.status_code == 201
    assert registered.json()["user"]["phone"] == payload["phone"]

    login = client.post(
        "/api/v1/auth/login",
        json={"phone": payload["phone"], "password": payload["password"]},
    )
    assert login.status_code == 200
    assert login.json()["access_token"]


def test_duplicate_phone_is_rejected(client, registered_user):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Second Farmer",
            "phone": "9876543210",
            "password": "strong-password-456",
        },
    )
    assert response.status_code == 409


def test_farm_endpoints_require_authentication(client):
    response = client.get("/api/v1/farms")
    assert response.status_code == 401


def test_farmer_cannot_read_another_farm(client, auth_headers):
    response = client.get(f"/api/v1/farms/{uuid4()}", headers=auth_headers)
    assert response.status_code == 404


def test_farmer_can_create_and_list_own_farm(client, auth_headers):
    created = client.post(
        "/api/v1/farms",
        headers=auth_headers,
        json={"name": "North Field", "area": 2.5, "area_unit": "acre"},
    )
    assert created.status_code == 201
    farm = created.json()
    listed = client.get("/api/v1/farms", headers=auth_headers)
    assert listed.status_code == 200
    assert [item["id"] for item in listed.json()] == [farm["id"]]
