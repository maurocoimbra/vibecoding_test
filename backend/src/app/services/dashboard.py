from dataclasses import dataclass
from decimal import Decimal
from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from ..models.budget import Budget as BudgetModel
from ..models.expense import Expense as ExpenseModel
from .budget_expense import budget_spent_total


@dataclass(frozen=True)
class DashboardBudgetRow:
    budget: BudgetModel
    spent: Decimal
    usage_percent: float
    alert_triggered: bool
    over_budget: bool


def build_dashboard_rows(db: Session, user_id: UUID) -> list[DashboardBudgetRow]:
    budgets = (
        db.query(BudgetModel).filter(BudgetModel.user_id == user_id).order_by(BudgetModel.category).all()
    )
    rows: list[DashboardBudgetRow] = []
    for b in budgets:
        spent = budget_spent_total(db, b.id)
        amount = Decimal(str(b.amount))
        if amount > 0:
            usage_percent = float((spent / amount) * 100)
        else:
            usage_percent = 0.0 if spent == 0 else 100.0
        threshold = float(b.threshold_percent)
        alert_triggered = usage_percent >= threshold
        over_budget = spent > amount
        rows.append(
            DashboardBudgetRow(
                budget=b,
                spent=spent,
                usage_percent=usage_percent,
                alert_triggered=alert_triggered,
                over_budget=over_budget,
            )
        )
    return rows


def user_total_spent(db: Session, user_id: UUID) -> Decimal:
    total = (
        db.query(func.coalesce(func.sum(ExpenseModel.amount), 0))
        .filter(ExpenseModel.user_id == user_id)
        .scalar()
    )
    if total is None:
        return Decimal("0")
    return Decimal(str(total))


def user_total_budgeted(db: Session, user_id: UUID) -> Decimal:
    total = (
        db.query(func.coalesce(func.sum(BudgetModel.amount), 0))
        .filter(BudgetModel.user_id == user_id)
        .scalar()
    )
    if total is None:
        return Decimal("0")
    return Decimal(str(total))
