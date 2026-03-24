from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ...database.session import get_session
from ...models.expense import Expense as ExpenseModel
from ...models.expense import ExpenseStatus
from ...models.manager import Manager as ManagerModel
from ...models.user import User as UserModel
from ...schemas.expense import ExpenseCreate, ExpenseResponse, ExpenseReview

router = APIRouter(prefix="/expenses")


@router.post("/", response_model=ExpenseResponse, status_code=201)
def create_expense(payload: ExpenseCreate, session: Session = Depends(get_session)):
    user = session.get(UserModel, payload.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    expense = ExpenseModel(
        user_id=payload.user_id,
        amount=payload.amount,
        description=payload.description.strip(),
        status=ExpenseStatus.pending,
    )
    session.add(expense)
    session.commit()
    session.refresh(expense)
    return expense


@router.get("/", response_model=list[ExpenseResponse])
def list_expenses(
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    q = session.query(ExpenseModel)
    if user_id is not None:
        q = q.filter(ExpenseModel.user_id == user_id)
    return q.order_by(ExpenseModel.created_at.desc()).all()


@router.patch("/{expense_id}", response_model=ExpenseResponse)
def review_expense(
    expense_id: UUID,
    payload: ExpenseReview,
    session: Session = Depends(get_session),
):
    expense = session.get(ExpenseModel, expense_id)
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    if expense.status != ExpenseStatus.pending:
        raise HTTPException(
            status_code=409,
            detail="Only pending expenses can be reviewed",
        )
    manager = session.get(ManagerModel, payload.manager_id)
    if not manager:
        raise HTTPException(status_code=404, detail="Manager not found")

    expense.status = payload.status
    expense.decision_note = payload.decision_note.strip()
    expense.reviewed_by_manager_id = payload.manager_id
    expense.reviewed_at = datetime.utcnow()
    session.commit()
    session.refresh(expense)
    return expense
