from datetime import datetime
from decimal import Decimal
from typing import List
from uuid import UUID

import strawberry
from fastapi import Depends
from sqlalchemy.orm import Session
from strawberry.exceptions import GraphQLError
from strawberry.types import Info

from ...database.session import get_session
from ...models.budget import Budget as BudgetModel
from ...models.expense import Expense as ExpenseModel
from ...models.message import Message as MessageModel
from ...models.user import User as UserModel
from ...services.budget_expense import expense_count_for_budget, get_budget_for_user
from ...services.dashboard import build_dashboard_rows, user_total_budgeted, user_total_spent


# --- Message (existing demo) ---


@strawberry.type
class Message:
    id: UUID
    content: str
    created_at: datetime
    updated_at: datetime


@strawberry.input
class CreateMessageInput:
    content: str


# --- User / Budget / Expense ---


@strawberry.type
class User:
    id: UUID
    name: str
    email: str
    created_at: datetime
    updated_at: datetime


@strawberry.type
class Budget:
    id: UUID
    category: str
    amount: float
    threshold_percent: float
    user_id: UUID
    created_at: datetime
    updated_at: datetime


@strawberry.type
class Expense:
    id: UUID
    name: str
    category: str
    amount: float
    description: str | None
    user_id: UUID
    budget_id: UUID
    created_at: datetime
    updated_at: datetime


@strawberry.type
class DashboardBudgetRow:
    budget: Budget
    spent: float
    usage_percent: float
    alert_triggered: bool
    over_budget: bool


@strawberry.type
class Dashboard:
    user_id: UUID
    total_spent: float
    total_budgeted: float
    rows: List[DashboardBudgetRow]


def _budget_from_orm(b: BudgetModel) -> Budget:
    return Budget(
        id=b.id,
        category=b.category,
        amount=float(b.amount),
        threshold_percent=float(b.threshold_percent),
        user_id=b.user_id,
        created_at=b.created_at,
        updated_at=b.updated_at,
    )


def _expense_from_orm(e: ExpenseModel) -> Expense:
    return Expense(
        id=e.id,
        name=e.name,
        category=e.category,
        amount=float(e.amount),
        description=e.description,
        user_id=e.user_id,
        budget_id=e.budget_id,
        created_at=e.created_at,
        updated_at=e.updated_at,
    )


# --- Inputs ---


@strawberry.input
class BudgetCreateInput:
    category: str
    amount: float
    threshold_percent: float


@strawberry.input
class BudgetUpdateInput:
    category: str | None = None
    amount: float | None = None
    threshold_percent: float | None = None


@strawberry.input
class ExpenseCreateInput:
    name: str
    category: str
    amount: float
    budget_id: UUID
    description: str | None = None


@strawberry.input
class ExpenseUpdateInput:
    name: str | None = None
    category: str | None = None
    amount: float | None = None
    budget_id: UUID | None = None
    description: str | None = None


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
    def user(self, info: Info, user_id: UUID) -> User | None:
        db: Session = info.context["db"]
        u = db.get(UserModel, user_id)
        if not u:
            return None
        return User(
            id=u.id,
            name=u.name,
            email=u.email,
            created_at=u.created_at,
            updated_at=u.updated_at,
        )

    @strawberry.field
    def budgets(self, info: Info, user_id: UUID) -> List[Budget]:
        db: Session = info.context["db"]
        rows = (
            db.query(BudgetModel)
            .filter(BudgetModel.user_id == user_id)
            .order_by(BudgetModel.category)
            .all()
        )
        return [_budget_from_orm(b) for b in rows]

    @strawberry.field
    def expenses(self, info: Info, user_id: UUID) -> List[Expense]:
        db: Session = info.context["db"]
        rows = (
            db.query(ExpenseModel)
            .filter(ExpenseModel.user_id == user_id)
            .order_by(ExpenseModel.created_at.desc())
            .all()
        )
        return [_expense_from_orm(e) for e in rows]

    @strawberry.field
    def dashboard(self, info: Info, user_id: UUID) -> Dashboard:
        db: Session = info.context["db"]
        built = build_dashboard_rows(db, user_id)
        rows = [
            DashboardBudgetRow(
                budget=_budget_from_orm(r.budget),
                spent=float(r.spent),
                usage_percent=r.usage_percent,
                alert_triggered=r.alert_triggered,
                over_budget=r.over_budget,
            )
            for r in built
        ]
        return Dashboard(
            user_id=user_id,
            total_spent=float(user_total_spent(db, user_id)),
            total_budgeted=float(user_total_budgeted(db, user_id)),
            rows=rows,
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
    def create_budget(self, info: Info, user_id: UUID, input: BudgetCreateInput) -> Budget:
        db: Session = info.context["db"]
        if db.get(UserModel, user_id) is None:
            raise GraphQLError("User not found", extensions={"code": "NOT_FOUND"})
        budget = BudgetModel(
            category=input.category.strip(),
            amount=Decimal(str(input.amount)),
            threshold_percent=float(input.threshold_percent),
            user_id=user_id,
        )
        db.add(budget)
        db.commit()
        db.refresh(budget)
        return _budget_from_orm(budget)

    @strawberry.field
    def update_budget(
        self, info: Info, user_id: UUID, budget_id: UUID, input: BudgetUpdateInput
    ) -> Budget:
        db: Session = info.context["db"]
        budget = db.get(BudgetModel, budget_id)
        if not budget or budget.user_id != user_id:
            raise GraphQLError("Budget not found", extensions={"code": "NOT_FOUND"})
        if input.category is not None:
            budget.category = input.category.strip()
        if input.amount is not None:
            budget.amount = Decimal(str(input.amount))
        if input.threshold_percent is not None:
            budget.threshold_percent = float(input.threshold_percent)
        db.commit()
        db.refresh(budget)
        return _budget_from_orm(budget)

    @strawberry.field
    def delete_budget(self, info: Info, user_id: UUID, budget_id: UUID) -> bool:
        db: Session = info.context["db"]
        budget = db.get(BudgetModel, budget_id)
        if not budget or budget.user_id != user_id:
            raise GraphQLError("Budget not found", extensions={"code": "NOT_FOUND"})
        if expense_count_for_budget(db, budget_id) > 0:
            raise GraphQLError(
                "Cannot delete a budget that still has expenses. Remove or reassign expenses first.",
                extensions={"code": "BUDGET_HAS_EXPENSES"},
            )
        db.delete(budget)
        db.commit()
        return True

    @strawberry.field
    def create_expense(self, info: Info, user_id: UUID, input: ExpenseCreateInput) -> Expense:
        db: Session = info.context["db"]
        budget = get_budget_for_user(db, input.budget_id, user_id)
        if not budget:
            raise GraphQLError(
                "budget_id must belong to the current user",
                extensions={"code": "VALIDATION_ERROR"},
            )
        expense = ExpenseModel(
            name=input.name.strip(),
            category=input.category.strip(),
            amount=Decimal(str(input.amount)),
            description=input.description,
            user_id=user_id,
            budget_id=input.budget_id,
        )
        db.add(expense)
        db.commit()
        db.refresh(expense)
        return _expense_from_orm(expense)

    @strawberry.field
    def update_expense(
        self, info: Info, user_id: UUID, expense_id: UUID, input: ExpenseUpdateInput
    ) -> Expense:
        db: Session = info.context["db"]
        expense = db.get(ExpenseModel, expense_id)
        if not expense or expense.user_id != user_id:
            raise GraphQLError("Expense not found", extensions={"code": "NOT_FOUND"})
        new_budget_id = input.budget_id if input.budget_id is not None else expense.budget_id
        if new_budget_id != expense.budget_id or input.budget_id is not None:
            b = get_budget_for_user(db, new_budget_id, user_id)
            if not b:
                raise GraphQLError(
                    "budget_id must belong to the current user",
                    extensions={"code": "VALIDATION_ERROR"},
                )
        if input.name is not None:
            expense.name = input.name.strip()
        if input.category is not None:
            expense.category = input.category.strip()
        if input.amount is not None:
            expense.amount = Decimal(str(input.amount))
        if input.budget_id is not None:
            expense.budget_id = input.budget_id
        if input.description is not None:
            expense.description = input.description
        db.commit()
        db.refresh(expense)
        return _expense_from_orm(expense)

    @strawberry.field
    def delete_expense(self, info: Info, user_id: UUID, expense_id: UUID) -> bool:
        db: Session = info.context["db"]
        expense = db.get(ExpenseModel, expense_id)
        if not expense or expense.user_id != user_id:
            raise GraphQLError("Expense not found", extensions={"code": "NOT_FOUND"})
        db.delete(expense)
        db.commit()
        return True


schema = strawberry.Schema(query=Query, mutation=Mutation)
