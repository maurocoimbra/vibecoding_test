from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ...database.session import get_session
from ...models.budget import Budget as BudgetModel
from ...models.user import User as UserModel
from ...schemas.budget import BudgetCreate, BudgetResponse, BudgetUpdate

router = APIRouter(prefix="/budgets")


@router.get("/", response_model=List[BudgetResponse])
def list_budgets(
    user_id: Optional[UUID] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    session: Session = Depends(get_session),
):
    query = session.query(BudgetModel)
    if user_id:
        query = query.filter(BudgetModel.user_id == user_id)
    return query.order_by(BudgetModel.created_at.desc()).limit(limit).all()


@router.get("/{budget_id}", response_model=BudgetResponse)
def get_budget(budget_id: UUID, session: Session = Depends(get_session)):
    budget = session.get(BudgetModel, budget_id)
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    return budget


@router.post("/", response_model=BudgetResponse, status_code=201)
def create_budget(payload: BudgetCreate, session: Session = Depends(get_session)):
    user = session.get(UserModel, payload.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    budget = BudgetModel(**payload.model_dump())
    session.add(budget)
    session.commit()
    session.refresh(budget)
    return budget


@router.patch("/{budget_id}", response_model=BudgetResponse)
def update_budget(budget_id: UUID, payload: BudgetUpdate, session: Session = Depends(get_session)):
    budget = session.get(BudgetModel, budget_id)
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(budget, field, value)
    session.commit()
    session.refresh(budget)
    return budget
