def execute_graphql(client, query: str, variables: dict | None = None):
    payload = {"query": query}
    if variables:
        payload["variables"] = variables
    return client.post("/graphql", json=payload)


def test_graphql_create_message_mutation(client):
    mutation = """
    mutation CreateMessage($content: String!) {
      createMessage(input: { content: $content }) {
        id
        content
      }
    }
    """

    response = execute_graphql(client, mutation, {"content": "hello graphql"})

    assert response.status_code == 200
    body = response.json()
    assert "errors" not in body
    assert body["data"]["createMessage"]["content"] == "hello graphql"
    assert body["data"]["createMessage"]["id"]


def test_graphql_latest_messages_query(client):
    create_mutation = """
    mutation CreateMessage($content: String!) {
      createMessage(input: { content: $content }) {
        id
        content
      }
    }
    """
    execute_graphql(client, create_mutation, {"content": "one"})
    latest = execute_graphql(client, create_mutation, {"content": "two"}).json()

    query = """
    query LatestMessages($limit: Int!) {
      latestMessages(limit: $limit) {
        id
        content
      }
    }
    """
    response = execute_graphql(client, query, {"limit": 1})

    assert response.status_code == 200
    body = response.json()
    assert "errors" not in body
    assert len(body["data"]["latestMessages"]) == 1
    assert (
        body["data"]["latestMessages"][0]["id"]
        == latest["data"]["createMessage"]["id"]
    )
    assert body["data"]["latestMessages"][0]["content"] == "two"
