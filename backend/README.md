# Start Postgres
cd ..
docker compose -f docker-compose.yml up -d

# Start the API
cd backend
uv sync
uv run uvicorn src.app.main:app --reload --port 8080
