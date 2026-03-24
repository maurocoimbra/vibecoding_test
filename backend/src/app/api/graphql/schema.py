import enum
from datetime import datetime
from decimal import Decimal
from typing import List
from uuid import UUID

import strawberry
from fastapi import Depends
from graphql import GraphQLError
from sqlalchemy.orm import Session
from strawberry.types import Info

from ...database.session import get_session
from ...models.expense import Expense as ExpenseModel
from ...models.expense import ExpenseStatus
from ...models.manager import Manager as ManagerModel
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


ExpenseStatusGql = strawberry.enum(ExpenseStatus)


class ExpenseDecisionStatusGql(enum.Enum):
    accepted = "accepted"
    rejected = "rejected"


ExpenseDecisionGql = strawberry.enum(ExpenseDecisionStatusGql)


@strawberry.type
class Team:
    id: UUID
    name: str
    created_at: datetime
    updated_at: datetime


@strawberry.type
class User:
    id: UUID
    name: str
    email: str
    team_id: UUID
    created_at: datetime
    updated_at: datetime


@strawberry.type
class Manager:
    id: UUID
    name: str
    email: str
    team_id: UUID
    created_at: datetime
    updated_at: datetime


@strawberry.type
class Expense:
    id: UUID
    name: str
    amount: float
    description: str
    status: ExpenseStatusGql
    user_id: UUID
    manager_id: UUID | None
    manager_notes: str | None
    created_at: datetime
    updated_at: datetime


def _expense_from_model(row: ExpenseModel) -> Expense:
    return Expense(
        id=row.id,
        name=row.name,
        amount=float(row.amount),
        description=row.description,
        status=row.status,
        user_id=row.user_id,
        manager_id=row.manager_id,
        manager_notes=row.manager_notes,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


@strawberry.input
class CreateExpenseInput:
    user_id: UUID
    name: str
    amount: float
    description: str = ""


@strawberry.input
class DecideExpenseInput:
    manager_id: UUID
    status: ExpenseDecisionGql
    manager_notes: str | None = None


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
    def teams(self, info: Info) -> List[Team]:
        db: Session = info.context["db"]
        return db.query(TeamModel).order_by(TeamModel.name.asc()).all()

    @strawberry.field
    def users(self, info: Info) -> List[User]:
        db: Session = info.context["db"]
        return db.query(UserModel).order_by(UserModel.name.asc()).all()

    @strawberry.field
    def managers(self, info: Info) -> List[Manager]:
        db: Session = info.context["db"]
        return db.query(ManagerModel).order_by(ManagerModel.name.asc()).all()

    @strawberry.field
    def expenses_for_user(self, info: Info, user_id: UUID) -> List[Expense]:
        db: Session = info.context["db"]
        user = db.get(UserModel, user_id)
        if not user:
            raise GraphQLError("User not found")
        rows = (
            db.query(ExpenseModel)
            .filter(ExpenseModel.user_id == user_id)
            .order_by(ExpenseModel.created_at.desc())
            .all()
        )
        return [_expense_from_model(r) for r in rows]

    @strawberry.field
    def expenses_for_manager(self, info: Info, manager_id: UUID) -> List[Expense]:
        db: Session = info.context["db"]
        manager = db.get(ManagerModel, manager_id)
        if not manager:
            raise GraphQLError("Manager not found")
        rows = (
            db.query(ExpenseModel)
            .join(UserModel, ExpenseModel.user_id == UserModel.id)
            .filter(UserModel.team_id == manager.team_id)
            .order_by(ExpenseModel.created_at.desc())
            .all()
        )
        return [_expense_from_model(r) for r in rows]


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
    def create_expense(self, info: Info, input: CreateExpenseInput) -> Expense:
        db: Session = info.context["db"]
        user = db.get(UserModel, input.user_id)
        if not user:
            raise GraphQLError("User not found")
        if input.amount <= 0:
            raise GraphQLError("Amount must be greater than zero")
        row = ExpenseModel(
            name=input.name.strip(),
            amount=Decimal(str(input.amount)),
            description=(input.description or "").strip(),
            user_id=input.user_id,
        )
        db.add(row)
        db.commit()
        db.refresh(row)
        return _expense_from_model(row)

    @strawberry.field
    def decide_expense(
        self, info: Info, expense_id: UUID, input: DecideExpenseInput
    ) -> Expense:
        db: Session = info.context["db"]
        expense = db.get(ExpenseModel, expense_id)
        if not expense:
            raise GraphQLError("Expense not found")
        if expense.status != ExpenseStatus.pending:
            raise GraphQLError("Expense is not pending")
        manager = db.get(ManagerModel, input.manager_id)
        if not manager:
            raise GraphQLError("Manager not found")
        submitter = db.get(UserModel, expense.user_id)
        if not submitter:
            raise GraphQLError("Submitting user not found")
        if submitter.team_id != manager.team_id:
            raise GraphQLError("Manager is not responsible for this user's team")
        if input.status == ExpenseDecisionStatusGql.accepted:
            expense.status = ExpenseStatus.accepted
        else:
            expense.status = ExpenseStatus.rejected
        expense.manager_id = input.manager_id
        notes = (input.manager_notes or "").strip()
        expense.manager_notes = notes or None
        db.commit()
        db.refresh(expense)
        return _expense_from_model(expense)


schema = strawberry.Schema(query=Query, mutation=Mutation)
