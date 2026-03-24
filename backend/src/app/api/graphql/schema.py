from datetime import datetime
from decimal import Decimal, InvalidOperation
from typing import List
from uuid import UUID

import strawberry
from fastapi import Depends
from sqlalchemy.orm import Session
from strawberry.types import Info

from ...database.session import get_session
from ...models.expense import Expense as ExpenseModel
from ...models.expense import ExpenseStatus
from ...models.manager import Manager as ManagerModel
from ...models.message import Message as MessageModel
from ...models.user import User as UserModel


@strawberry.type
class Message:
    id: UUID
    content: str
    created_at: datetime


@strawberry.input
class CreateMessageInput:
    content: str


ExpenseStatusGql = strawberry.enum(ExpenseStatus, name="ExpenseStatus")


@strawberry.type(name="User")
class UserType:
    id: UUID
    name: str
    email: str
    created_at: datetime
    updated_at: datetime


@strawberry.type(name="Manager")
class ManagerType:
    id: UUID
    name: str
    email: str
    created_at: datetime
    updated_at: datetime


@strawberry.type(name="Expense")
class ExpenseType:
    id: UUID
    user_id: UUID
    amount: str
    description: str
    status: ExpenseStatusGql
    decision_note: str | None
    reviewed_by_manager_id: UUID | None
    reviewed_at: datetime | None
    created_at: datetime
    updated_at: datetime


@strawberry.input
class CreateExpenseInput:
    user_id: UUID
    amount: str
    description: str


@strawberry.input
class ReviewExpenseInput:
    expense_id: UUID
    status: ExpenseStatusGql
    decision_note: str
    manager_id: UUID


def _expense_to_gql(row: ExpenseModel) -> ExpenseType:
    return ExpenseType(
        id=row.id,
        user_id=row.user_id,
        amount=str(row.amount),
        description=row.description,
        status=row.status,
        decision_note=row.decision_note,
        reviewed_by_manager_id=row.reviewed_by_manager_id,
        reviewed_at=row.reviewed_at,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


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
    def expenses(
        self,
        info: Info,
        user_id: UUID | None = None,
        limit: int = 50,
    ) -> List[ExpenseType]:
        db: Session = info.context["db"]
        safe_limit = max(1, min(limit, 100))
        q = db.query(ExpenseModel)
        if user_id is not None:
            q = q.filter(ExpenseModel.user_id == user_id)
        rows = q.order_by(ExpenseModel.created_at.desc()).limit(safe_limit).all()
        return [_expense_to_gql(r) for r in rows]

    @strawberry.field
    def user_by_id(self, info: Info, user_id: UUID) -> UserType | None:
        db: Session = info.context["db"]
        u = db.get(UserModel, user_id)
        if not u:
            return None
        return UserType(
            id=u.id,
            name=u.name,
            email=u.email,
            created_at=u.created_at,
            updated_at=u.updated_at,
        )

    @strawberry.field
    def manager_by_id(self, info: Info, manager_id: UUID) -> ManagerType | None:
        db: Session = info.context["db"]
        m = db.get(ManagerModel, manager_id)
        if not m:
            return None
        return ManagerType(
            id=m.id,
            name=m.name,
            email=m.email,
            created_at=m.created_at,
            updated_at=m.updated_at,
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
    def create_expense(self, info: Info, input: CreateExpenseInput) -> ExpenseType:
        db: Session = info.context["db"]
        user = db.get(UserModel, input.user_id)
        if not user:
            raise ValueError("User not found")
        desc = input.description.strip()
        if not desc or len(desc) > 500:
            raise ValueError("description must be 1–500 characters")
        raw = input.amount.strip()
        try:
            parsed = Decimal(raw)
        except InvalidOperation as e:
            raise ValueError("amount must be a valid decimal") from e
        if parsed <= 0:
            raise ValueError("amount must be positive")
        amount = parsed.quantize(Decimal("0.01"))
        if amount != parsed:
            raise ValueError("amount must have at most 2 decimal places")

        row = ExpenseModel(
            user_id=input.user_id,
            amount=amount,
            description=desc,
            status=ExpenseStatus.pending,
        )
        db.add(row)
        db.commit()
        db.refresh(row)
        return _expense_to_gql(row)

    @strawberry.field
    def review_expense(self, info: Info, input: ReviewExpenseInput) -> ExpenseType:
        db: Session = info.context["db"]
        if input.status not in (ExpenseStatus.approved, ExpenseStatus.rejected):
            raise ValueError("status must be approved or rejected")
        note = input.decision_note.strip()
        if not note:
            raise ValueError("decision_note is required")

        row = db.get(ExpenseModel, input.expense_id)
        if not row:
            raise ValueError("Expense not found")
        if row.status != ExpenseStatus.pending:
            raise ValueError("Only pending expenses can be reviewed")

        manager = db.get(ManagerModel, input.manager_id)
        if not manager:
            raise ValueError("Manager not found")

        row.status = input.status
        row.decision_note = note
        row.reviewed_by_manager_id = input.manager_id
        row.reviewed_at = datetime.utcnow()
        db.commit()
        db.refresh(row)
        return _expense_to_gql(row)


schema = strawberry.Schema(query=Query, mutation=Mutation)
