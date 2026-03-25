from fastapi import FastAPI
from strawberry.fastapi import GraphQLRouter

from .api.rest import budgets, dashboard, expenses, messages
from .api.graphql.schema import get_context, schema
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
app.include_router(budgets.router, prefix="/api")
app.include_router(expenses.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")

graphql_app = GraphQLRouter(schema, context_getter=get_context)
app.include_router(graphql_app, prefix="/graphql")