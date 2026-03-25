from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ...constants import DEFAULT_USER_ID
from ...database.session import get_session
from ...models.budget import Budget as BudgetModel
from ...schemas.budget import BudgetCreate, BudgetResponse, BudgetUpdate
from ...services.budget_expense import expense_count_for_budget

router = APIRouter(prefix="/budgets")


def resolve_user_id(user_id: UUID | None) -> UUID:
    return user_id if user_id is not None else DEFAULT_USER_ID


@router.get("/", response_model=list[BudgetResponse])
def list_budgets(
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    return session.query(BudgetModel).filter(BudgetModel.user_id == uid).order_by(BudgetModel.category).all()


@router.post("/", response_model=BudgetResponse, status_code=201)
def create_budget(
    payload: BudgetCreate,
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    budget = BudgetModel(
        category=payload.category.strip(),
        amount=payload.amount,
        threshold_percent=payload.threshold_percent,
        user_id=uid,
    )
    session.add(budget)
    session.commit()
    session.refresh(budget)
    return budget


@router.get("/{budget_id}", response_model=BudgetResponse)
def get_budget(
    budget_id: UUID,
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    budget = session.get(BudgetModel, budget_id)
    if not budget or budget.user_id != uid:
        raise HTTPException(status_code=404, detail="Budget not found")
    return budget


@router.patch("/{budget_id}", response_model=BudgetResponse)
def update_budget(
    budget_id: UUID,
    payload: BudgetUpdate,
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    budget = session.get(BudgetModel, budget_id)
    if not budget or budget.user_id != uid:
        raise HTTPException(status_code=404, detail="Budget not found")
    data = payload.model_dump(exclude_unset=True)
    if "category" in data and data["category"] is not None:
        data["category"] = data["category"].strip()
    for key, value in data.items():
        setattr(budget, key, value)
    session.commit()
    session.refresh(budget)
    return budget


@router.delete("/{budget_id}", status_code=204)
def delete_budget(
    budget_id: UUID,
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    budget = session.get(BudgetModel, budget_id)
    if not budget or budget.user_id != uid:
        raise HTTPException(status_code=404, detail="Budget not found")
    if expense_count_for_budget(session, budget_id) > 0:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete a budget that still has expenses. Remove or reassign expenses first.",
        )
    session.delete(budget)
    session.commit()
    return None
