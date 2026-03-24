from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from uuid import UUID

from ...database.session import get_session
from ...models.expense import Expense as ExpenseModel
from ...models.expense import ExpenseStatus
from ...models.manager import Manager as ManagerModel
from ...models.user import User as UserModel
from ...schemas.expense import Expense, ExpenseCreate, ExpenseDecision
from ...schemas.expense import ExpenseDecisionStatus

router = APIRouter(prefix="/expenses")


@router.post("/", response_model=Expense, status_code=201)
def create_expense(payload: ExpenseCreate, session: Session = Depends(get_session)):
    user = session.get(UserModel, payload.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    row = ExpenseModel(
        name=payload.name.strip(),
        amount=payload.amount,
        description=payload.description.strip(),
        user_id=payload.user_id,
        status=ExpenseStatus.pending,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return row


@router.get("/", response_model=List[Expense])
def list_expenses(
    session: Session = Depends(get_session),
    user_id: UUID | None = Query(default=None),
    manager_id: UUID | None = Query(default=None),
):
    if user_id is not None and manager_id is not None:
        raise HTTPException(
            status_code=422,
            detail="Provide only one of user_id or manager_id",
        )
    if user_id is None and manager_id is None:
        raise HTTPException(
            status_code=422,
            detail="Provide user_id or manager_id",
        )

    if user_id is not None:
        user = session.get(UserModel, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return (
            session.query(ExpenseModel)
            .filter(ExpenseModel.user_id == user_id)
            .order_by(ExpenseModel.created_at.desc())
            .all()
        )

    manager = session.get(ManagerModel, manager_id)
    if not manager:
        raise HTTPException(status_code=404, detail="Manager not found")
    return (
        session.query(ExpenseModel)
        .join(UserModel, ExpenseModel.user_id == UserModel.id)
        .filter(UserModel.team_id == manager.team_id)
        .order_by(ExpenseModel.created_at.desc())
        .all()
    )


@router.patch("/{expense_id}", response_model=Expense)
def decide_expense(
    expense_id: UUID,
    payload: ExpenseDecision,
    session: Session = Depends(get_session),
):
    expense = session.get(ExpenseModel, expense_id)
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")

    if expense.status != ExpenseStatus.pending:
        raise HTTPException(
            status_code=409,
            detail="Expense is not pending",
        )

    manager = session.get(ManagerModel, payload.manager_id)
    if not manager:
        raise HTTPException(status_code=404, detail="Manager not found")

    submitter = session.get(UserModel, expense.user_id)
    if not submitter:
        raise HTTPException(status_code=404, detail="Submitting user not found")

    if submitter.team_id != manager.team_id:
        raise HTTPException(
            status_code=422,
            detail="Manager is not responsible for this user's team",
        )

    if payload.status == ExpenseDecisionStatus.accepted:
        expense.status = ExpenseStatus.accepted
    else:
        expense.status = ExpenseStatus.rejected

    expense.manager_id = payload.manager_id
    notes = (payload.manager_notes or "").strip()
    expense.manager_notes = notes or None

    session.commit()
    session.refresh(expense)
    return expense
