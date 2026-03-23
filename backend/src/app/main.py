from fastapi import FastAPI
from .api import messages
from .database.session import create_db_and_tables
from .database.seed import seed_database

app = FastAPI()

@app.on_event("startup")
def on_startup():
    create_db_and_tables()
    seed_database()

@app.get("/")
def root():
    return {
        "message": "Hello World"
    }

app.include_router(messages.router, prefix="/api")