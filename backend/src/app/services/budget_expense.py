from decimal import Decimal
from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from ..models.budget import Budget as BudgetModel
from ..models.expense import Expense as ExpenseModel


def budget_spent_total(db: Session, budget_id: UUID) -> Decimal:
    total = (
        db.query(func.coalesce(func.sum(ExpenseModel.amount), 0))
        .filter(ExpenseModel.budget_id == budget_id)
        .scalar()
    )
    if total is None:
        return Decimal("0")
    return Decimal(str(total))


def expense_count_for_budget(db: Session, budget_id: UUID) -> int:
    return (
        db.query(func.count())
        .select_from(ExpenseModel)
        .filter(ExpenseModel.budget_id == budget_id)
        .scalar()
        or 0
    )


def get_budget_for_user(db: Session, budget_id: UUID, user_id: UUID) -> BudgetModel | None:
    budget = db.get(BudgetModel, budget_id)
    if not budget or budget.user_id != user_id:
        return None
    return budget
