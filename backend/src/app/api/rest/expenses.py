from fastapi import APIRouter, Depends, HTTPException, Query
from ...models.expense import Expense as ExpenseModel
from ...models.team import Team as TeamModel
from ...models.user import User as UserModel
from ...schemas.expense import Expense, ExpenseCreate
from ...database.session import get_session
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

router = APIRouter(prefix="/expenses")


@router.post("/", response_model=Expense)
def create_expense(payload: ExpenseCreate, session: Session = Depends(get_session)):
    user = session.get(UserModel, payload.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    team = session.get(TeamModel, user.team_id)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    if payload.value <= 0:
        raise HTTPException(status_code=400, detail="Expense value must be greater than zero")
    if team.budget < payload.value:
        raise HTTPException(status_code=409, detail="Insufficient team budget")

    team.budget -= payload.value

    new_expense = ExpenseModel(
        name=payload.name,
        value=payload.value,
        user_id=payload.user_id,
    )
    session.add(new_expense)
    session.commit()
    session.refresh(new_expense)
    return new_expense


@router.get("/latest/", response_model=List[Expense])
def get_latest_expenses(
    limit: int = Query(default=10, ge=1),
    session: Session = Depends(get_session),
):
    expenses = (
        session.query(ExpenseModel)
        .order_by(ExpenseModel.created_at.desc())
        .limit(limit)
        .all()
    )
    return expenses


@router.get("/{expense_id}", response_model=Expense)
def get_expense_by_id(expense_id: UUID, session: Session = Depends(get_session)):
    expense = session.get(ExpenseModel, expense_id)
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense


@router.get("/", response_model=List[Expense])
def get_expenses(session: Session = Depends(get_session)):
    expenses = session.query(ExpenseModel).all()
    return expenses
