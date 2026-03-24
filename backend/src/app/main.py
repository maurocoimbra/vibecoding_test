from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from strawberry.fastapi import GraphQLRouter

from . import models as _models  # noqa: F401 — register ORM tables on Base.metadata
from .api.rest import expenses, managers, messages, teams, users
from .api.graphql.schema import get_context, schema
from .database.session import create_db_and_tables
from .database.seed import seed_database

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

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
app.include_router(teams.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(managers.router, prefix="/api")
app.include_router(expenses.router, prefix="/api")

graphql_app = GraphQLRouter(schema, context_getter=get_context)
app.include_router(graphql_app, prefix="/graphql")