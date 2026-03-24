import enum
from datetime import datetime
from typing import List, Optional
from uuid import UUID

import strawberry
from fastapi import Depends
from sqlalchemy import func
from sqlalchemy.orm import Session
from strawberry.types import Info

from ...database.session import get_session
from ...models.budget import Budget as BudgetModel
from ...models.budget_alert import AlertStatus, BudgetAlert as BudgetAlertModel
from ...models.expense import Expense as ExpenseModel
from ...models.message import Message as MessageModel
from ...models.user import User as UserModel


# --- Enums ---

@strawberry.enum
class AlertStatusGQL(enum.Enum):
    active = "active"
    inactive = "inactive"
    dismissed = "dismissed"


# --- Types ---

@strawberry.type
class Message:
    id: UUID
    content: str
    created_at: datetime


@strawberry.type
class User:
    id: UUID
    name: str
    email: str
    created_at: datetime
    updated_at: datetime


@strawberry.type
class Expense:
    id: UUID
    name: str
    value: float
    category: str
    date: datetime
    user_id: UUID
    created_at: datetime
    updated_at: datetime


@strawberry.type
class Budget:
    id: UUID
    category: str
    amount: float
    alert_threshold: float
    user_id: UUID
    created_at: datetime
    updated_at: datetime


@strawberry.type
class BudgetAlert:
    id: UUID
    budget_id: UUID
    status: AlertStatusGQL
    created_at: datetime
    updated_at: datetime


@strawberry.type
class CategorySpend:
    category: str
    total: float
    budget_amount: Optional[float]
    percentage: float


@strawberry.type
class DashboardSummary:
    total_spend: float
    expense_count: int
    budget_count: int
    active_alerts_count: int
    category_breakdown: List[CategorySpend]


# --- Inputs ---

@strawberry.input
class CreateMessageInput:
    content: str


@strawberry.input
class CreateUserInput:
    name: str
    email: str


@strawberry.input
class CreateExpenseInput:
    name: str
    value: float
    category: str
    user_id: UUID
    date: Optional[datetime] = None


@strawberry.input
class CreateBudgetInput:
    category: str
    amount: float
    user_id: UUID
    alert_threshold: float = 0.8


# --- Context ---

async def get_context(db: Session = Depends(get_session)):
    return {"db": db}


def _check_and_trigger_alerts(db: Session, user_id: UUID, category: str):
    total_spend = (
        db.query(func.coalesce(func.sum(ExpenseModel.value), 0))
        .filter(ExpenseModel.user_id == user_id, ExpenseModel.category == category)
        .scalar()
    )
    budgets = (
        db.query(BudgetModel)
        .filter(BudgetModel.user_id == user_id, BudgetModel.category == category)
        .all()
    )
    for budget in budgets:
        if total_spend >= budget.amount * budget.alert_threshold:
            existing = (
                db.query(BudgetAlertModel)
                .filter(BudgetAlertModel.budget_id == budget.id, BudgetAlertModel.status == AlertStatus.active)
                .first()
            )
            if not existing:
                db.add(BudgetAlertModel(budget_id=budget.id, status=AlertStatus.active))
    db.commit()


# --- Queries ---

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
    def users(self, info: Info, limit: int = 50) -> List[User]:
        db: Session = info.context["db"]
        return db.query(UserModel).order_by(UserModel.created_at.desc()).limit(limit).all()

    @strawberry.field
    def user(self, info: Info, user_id: UUID) -> Optional[User]:
        db: Session = info.context["db"]
        return db.get(UserModel, user_id)

    @strawberry.field
    def latest_expenses(self, info: Info, user_id: Optional[UUID] = None, category: Optional[str] = None, limit: int = 50) -> List[Expense]:
        db: Session = info.context["db"]
        query = db.query(ExpenseModel)
        if user_id:
            query = query.filter(ExpenseModel.user_id == user_id)
        if category:
            query = query.filter(ExpenseModel.category == category)
        return query.order_by(ExpenseModel.date.desc()).limit(limit).all()

    @strawberry.field
    def budgets(self, info: Info, user_id: Optional[UUID] = None, limit: int = 50) -> List[Budget]:
        db: Session = info.context["db"]
        query = db.query(BudgetModel)
        if user_id:
            query = query.filter(BudgetModel.user_id == user_id)
        return query.order_by(BudgetModel.created_at.desc()).limit(limit).all()

    @strawberry.field
    def budget_alerts(self, info: Info, user_id: Optional[UUID] = None, status: Optional[AlertStatusGQL] = None, limit: int = 50) -> List[BudgetAlert]:
        db: Session = info.context["db"]
        query = db.query(BudgetAlertModel)
        if user_id:
            budget_ids = [b.id for b in db.query(BudgetModel.id).filter(BudgetModel.user_id == user_id).all()]
            query = query.filter(BudgetAlertModel.budget_id.in_(budget_ids))
        if status:
            query = query.filter(BudgetAlertModel.status == AlertStatus(status.value))
        return query.order_by(BudgetAlertModel.created_at.desc()).limit(limit).all()

    @strawberry.field
    def dashboard_summary(self, info: Info, user_id: UUID) -> DashboardSummary:
        db: Session = info.context["db"]

        total_spend = (
            db.query(func.coalesce(func.sum(ExpenseModel.value), 0))
            .filter(ExpenseModel.user_id == user_id)
            .scalar()
        )
        expense_count = db.query(func.count(ExpenseModel.id)).filter(ExpenseModel.user_id == user_id).scalar()
        budget_count = db.query(func.count(BudgetModel.id)).filter(BudgetModel.user_id == user_id).scalar()

        user_budget_ids = [b.id for b in db.query(BudgetModel.id).filter(BudgetModel.user_id == user_id).all()]
        active_alerts_count = (
            db.query(func.count(BudgetAlertModel.id))
            .filter(BudgetAlertModel.budget_id.in_(user_budget_ids), BudgetAlertModel.status == AlertStatus.active)
            .scalar()
        ) if user_budget_ids else 0

        category_rows = (
            db.query(ExpenseModel.category, func.sum(ExpenseModel.value))
            .filter(ExpenseModel.user_id == user_id)
            .group_by(ExpenseModel.category)
            .all()
        )
        category_breakdown = []
        for cat, spend in category_rows:
            budget = db.query(BudgetModel).filter(BudgetModel.user_id == user_id, BudgetModel.category == cat).first()
            budget_amount = budget.amount if budget else None
            percentage = (spend / budget_amount * 100) if budget_amount else 0
            category_breakdown.append(CategorySpend(category=cat, total=spend, budget_amount=budget_amount, percentage=percentage))

        return DashboardSummary(
            total_spend=total_spend,
            expense_count=expense_count,
            budget_count=budget_count,
            active_alerts_count=active_alerts_count,
            category_breakdown=category_breakdown,
        )


# --- Mutations ---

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
    def create_user(self, info: Info, input: CreateUserInput) -> User:
        db: Session = info.context["db"]
        existing = db.query(UserModel).filter(UserModel.email == input.email).first()
        if existing:
            raise ValueError("Email already in use")
        user = UserModel(name=input.name.strip(), email=input.email.strip())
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
        expense = ExpenseModel(
            name=input.name.strip(),
            value=input.value,
            category=input.category.strip(),
            date=input.date or datetime.utcnow(),
            user_id=input.user_id,
        )
        db.add(expense)
        db.commit()
        db.refresh(expense)
        _check_and_trigger_alerts(db, expense.user_id, expense.category)
        return expense

    @strawberry.field
    def create_budget(self, info: Info, input: CreateBudgetInput) -> Budget:
        db: Session = info.context["db"]
        user = db.get(UserModel, input.user_id)
        if not user:
            raise ValueError("User not found")
        budget = BudgetModel(
            category=input.category.strip(),
            amount=input.amount,
            alert_threshold=input.alert_threshold,
            user_id=input.user_id,
        )
        db.add(budget)
        db.commit()
        db.refresh(budget)
        return budget

    @strawberry.field
    def dismiss_alert(self, info: Info, alert_id: UUID) -> BudgetAlert:
        db: Session = info.context["db"]
        alert = db.get(BudgetAlertModel, alert_id)
        if not alert:
            raise ValueError("Alert not found")
        alert.status = AlertStatus.dismissed
        db.commit()
        db.refresh(alert)
        return alert


schema = strawberry.Schema(query=Query, mutation=Mutation)
