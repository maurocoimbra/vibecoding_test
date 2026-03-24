from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from strawberry.fastapi import GraphQLRouter

from .api.rest import messages, users, expenses, budgets, budget_alerts
from .api.graphql.schema import get_context, schema
from .database.session import create_db_and_tables
from .database.seed import seed_database

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    create_db_and_tables()
    seed_database()


@app.get("/")
def root():
    return {"message": "Expense Tracker API"}


app.include_router(messages.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(expenses.router, prefix="/api")
app.include_router(budgets.router, prefix="/api")
app.include_router(budget_alerts.router, prefix="/api")

graphql_app = GraphQLRouter(schema, context_getter=get_context)
app.include_router(graphql_app, prefix="/graphql")