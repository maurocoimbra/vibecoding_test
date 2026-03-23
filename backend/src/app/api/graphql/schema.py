from datetime import datetime
from typing import List
from uuid import UUID

import strawberry
from fastapi import Depends
from sqlalchemy.orm import Session
from strawberry.types import Info

from ...database.session import get_session
from ...models.expense import Expense as ExpenseModel
from ...models.message import Message as MessageModel
from ...models.team import Team as TeamModel
from ...models.user import User as UserModel


@strawberry.type
class Message:
    id: UUID
    content: str
    created_at: datetime


@strawberry.input
class CreateMessageInput:
    content: str


@strawberry.type
class Team:
    id: UUID
    name: str
    budget: float
    created_at: datetime


@strawberry.type
class User:
    id: UUID
    name: str
    team_id: UUID
    created_at: datetime


@strawberry.type
class Expense:
    id: UUID
    name: str
    value: float
    user_id: UUID
    created_at: datetime


@strawberry.input
class CreateTeamInput:
    name: str
    budget: float


@strawberry.input
class CreateUserInput:
    name: str
    team_id: UUID


@strawberry.input
class CreateExpenseInput:
    name: str
    value: float
    user_id: UUID


async def get_context(db: Session = Depends(get_session)):
    return {"db": db}


@strawberry.type
class Query:
    @strawberry.field
    def latest_messages(self, info: Info, limit: int = 10) -> List[Message]:
        db: Session = info.context["db"]
        safe_limit = max(1, min(limit, 100))
        return (
            db.query(MessageModel)
            .order_by(MessageModel.created_at.desc())
            .limit(safe_limit)
            .all()
        )

    @strawberry.field
    def latest_teams(self, info: Info, limit: int = 10) -> List[Team]:
        db: Session = info.context["db"]
        safe_limit = max(1, min(limit, 100))
        return db.query(TeamModel).order_by(TeamModel.created_at.desc()).limit(safe_limit).all()

    @strawberry.field
    def latest_users(self, info: Info, limit: int = 10) -> List[User]:
        db: Session = info.context["db"]
        safe_limit = max(1, min(limit, 100))
        return db.query(UserModel).order_by(UserModel.created_at.desc()).limit(safe_limit).all()

    @strawberry.field
    def latest_expenses(self, info: Info, limit: int = 10) -> List[Expense]:
        db: Session = info.context["db"]
        safe_limit = max(1, min(limit, 100))
        return (
            db.query(ExpenseModel)
            .order_by(ExpenseModel.created_at.desc())
            .limit(safe_limit)
            .all()
        )


@strawberry.type
class Mutation:
    @strawberry.field
    def create_message(self, info: Info, input: CreateMessageInput) -> Message:
        db: Session = info.context["db"]
        message = MessageModel(content=input.content.strip())
        db.add(message)
        db.commit()
        db.refresh(message)
        return message

    @strawberry.field
    def create_team(self, info: Info, input: CreateTeamInput) -> Team:
        db: Session = info.context["db"]
        team = TeamModel(name=input.name.strip(), budget=input.budget)
        db.add(team)
        db.commit()
        db.refresh(team)
        return team

    @strawberry.field
    def create_user(self, info: Info, input: CreateUserInput) -> User:
        db: Session = info.context["db"]
        team = db.get(TeamModel, input.team_id)
        if not team:
            raise ValueError("Team not found")
        user = UserModel(name=input.name.strip(), team_id=input.team_id)
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @strawberry.field
    def create_expense(self, info: Info, input: CreateExpenseInput) -> Expense:
        db: Session = info.context["db"]
        user = db.get(UserModel, input.user_id)
        if not user:
            raise ValueError("User not found")
        team = db.get(TeamModel, user.team_id)
        if not team:
            raise ValueError("Team not found")
        if input.value <= 0:
            raise ValueError("Expense value must be greater than zero")
        if team.budget < input.value:
            raise ValueError("Insufficient team budget")

        team.budget -= input.value
        expense = ExpenseModel(
            name=input.name.strip(),
            value=input.value,
            user_id=input.user_id,
        )
        db.add(expense)
        db.commit()
        db.refresh(expense)
        return expense


schema = strawberry.Schema(query=Query, mutation=Mutation)
