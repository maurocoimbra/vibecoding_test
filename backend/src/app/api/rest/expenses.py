from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ...constants import DEFAULT_USER_ID
from ...database.session import get_session
from ...models.expense import Expense as ExpenseModel
from ...schemas.expense import ExpenseCreate, ExpenseResponse, ExpenseUpdate
from ...services.budget_expense import get_budget_for_user

router = APIRouter(prefix="/expenses")


def resolve_user_id(user_id: UUID | None) -> UUID:
    return user_id if user_id is not None else DEFAULT_USER_ID


@router.get("/", response_model=list[ExpenseResponse])
def list_expenses(
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    return (
        session.query(ExpenseModel)
        .filter(ExpenseModel.user_id == uid)
        .order_by(ExpenseModel.created_at.desc())
        .all()
    )


@router.post("/", response_model=ExpenseResponse, status_code=201)
def create_expense(
    payload: ExpenseCreate,
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    budget = get_budget_for_user(session, payload.budget_id, uid)
    if not budget:
        raise HTTPException(
            status_code=422,
            detail="budget_id must belong to the current user",
        )
    expense = ExpenseModel(
        name=payload.name.strip(),
        category=payload.category.strip(),
        amount=payload.amount,
        description=payload.description,
        user_id=uid,
        budget_id=payload.budget_id,
    )
    session.add(expense)
    session.commit()
    session.refresh(expense)
    return expense


@router.get("/{expense_id}", response_model=ExpenseResponse)
def get_expense(
    expense_id: UUID,
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    expense = session.get(ExpenseModel, expense_id)
    if not expense or expense.user_id != uid:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense


@router.patch("/{expense_id}", response_model=ExpenseResponse)
def update_expense(
    expense_id: UUID,
    payload: ExpenseUpdate,
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    expense = session.get(ExpenseModel, expense_id)
    if not expense or expense.user_id != uid:
        raise HTTPException(status_code=404, detail="Expense not found")
    data = payload.model_dump(exclude_unset=True)
    new_budget_id = data.get("budget_id", expense.budget_id)
    if new_budget_id != expense.budget_id or "budget_id" in data:
        budget = get_budget_for_user(session, new_budget_id, uid)
        if not budget:
            raise HTTPException(
                status_code=422,
                detail="budget_id must belong to the current user",
            )
    if "name" in data and data["name"] is not None:
        data["name"] = data["name"].strip()
    if "category" in data and data["category"] is not None:
        data["category"] = data["category"].strip()
    for key, value in data.items():
        setattr(expense, key, value)
    session.commit()
    session.refresh(expense)
    return expense


@router.delete("/{expense_id}", status_code=204)
def delete_expense(
    expense_id: UUID,
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    expense = session.get(ExpenseModel, expense_id)
    if not expense or expense.user_id != uid:
        raise HTTPException(status_code=404, detail="Expense not found")
    session.delete(expense)
    session.commit()
    return None
