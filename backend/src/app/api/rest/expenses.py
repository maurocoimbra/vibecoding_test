from datetime import datetime
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from ...database.session import get_session
from ...models.budget import Budget as BudgetModel
from ...models.budget_alert import AlertStatus, BudgetAlert as BudgetAlertModel
from ...models.expense import Expense as ExpenseModel
from ...models.user import User as UserModel
from ...schemas.expense import ExpenseCreate, ExpenseResponse

router = APIRouter(prefix="/expenses")


def _check_and_trigger_alerts(session: Session, user_id: UUID, category: str):
    """After an expense is created, check if any budget threshold is breached."""
    total_spend = (
        session.query(func.coalesce(func.sum(ExpenseModel.value), 0))
        .filter(ExpenseModel.user_id == user_id, ExpenseModel.category == category)
        .scalar()
    )
    budgets = (
        session.query(BudgetModel)
        .filter(BudgetModel.user_id == user_id, BudgetModel.category == category)
        .all()
    )
    for budget in budgets:
        if total_spend >= budget.amount * budget.alert_threshold:
            existing_alert = (
                session.query(BudgetAlertModel)
                .filter(BudgetAlertModel.budget_id == budget.id, BudgetAlertModel.status == AlertStatus.active)
                .first()
            )
            if not existing_alert:
                alert = BudgetAlertModel(budget_id=budget.id, status=AlertStatus.active)
                session.add(alert)
    session.commit()


@router.get("/", response_model=List[ExpenseResponse])
def list_expenses(
    user_id: Optional[UUID] = Query(default=None),
    category: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    session: Session = Depends(get_session),
):
    query = session.query(ExpenseModel)
    if user_id:
        query = query.filter(ExpenseModel.user_id == user_id)
    if category:
        query = query.filter(ExpenseModel.category == category)
    return query.order_by(ExpenseModel.date.desc()).limit(limit).all()


@router.get("/{expense_id}", response_model=ExpenseResponse)
def get_expense(expense_id: UUID, session: Session = Depends(get_session)):
    expense = session.get(ExpenseModel, expense_id)
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense


@router.post("/", response_model=ExpenseResponse, status_code=201)
def create_expense(payload: ExpenseCreate, session: Session = Depends(get_session)):
    user = session.get(UserModel, payload.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    data = payload.model_dump()
    if data["date"] is None:
        data["date"] = datetime.utcnow()
    expense = ExpenseModel(**data)
    session.add(expense)
    session.commit()
    session.refresh(expense)
    _check_and_trigger_alerts(session, expense.user_id, expense.category)
    return expense


@router.delete("/{expense_id}", status_code=204)
def delete_expense(expense_id: UUID, session: Session = Depends(get_session)):
    expense = session.get(ExpenseModel, expense_id)
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    session.delete(expense)
    session.commit()
