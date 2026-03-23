import uuid


def test_create_message(client):
    response = client.post("/api/messages/", json={"content": "hello rest"})

    assert response.status_code == 200
    body = response.json()
    assert body["content"] == "hello rest"
    assert "id" in body
    assert "created_at" in body


def test_get_messages_returns_created_rows(client):
    client.post("/api/messages/", json={"content": "first"})
    client.post("/api/messages/", json={"content": "second"})

    response = client.get("/api/messages/")

    assert response.status_code == 200
    body = response.json()
    assert len(body) == 2
    assert {item["content"] for item in body} == {"first", "second"}


def test_get_latest_messages_applies_limit(client):
    client.post("/api/messages/", json={"content": "older"})
    latest = client.post("/api/messages/", json={"content": "newer"}).json()

    response = client.get("/api/messages/latest/?limit=1")

    assert response.status_code == 200
    body = response.json()
    assert len(body) == 1
    assert body[0]["id"] == latest["id"]
    assert body[0]["content"] == "newer"


def test_get_message_by_id(client):
    created = client.post("/api/messages/", json={"content": "target"}).json()

    response = client.get(f"/api/messages/{created['id']}")

    assert response.status_code == 200
    body = response.json()
    assert body["id"] == created["id"]
    assert body["content"] == "target"


def test_get_message_by_id_not_found(client):
    response = client.get(f"/api/messages/{uuid.uuid4()}")

    assert response.status_code == 404
    assert response.json() == {"detail": "Message not found"}
