from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ...database.session import get_session
from ...models.budget import Budget as BudgetModel
from ...models.budget_alert import AlertStatus, BudgetAlert as BudgetAlertModel
from ...schemas.budget_alert import BudgetAlertResponse

router = APIRouter(prefix="/budget-alerts")


@router.get("/", response_model=List[BudgetAlertResponse])
def list_alerts(
    user_id: Optional[UUID] = Query(default=None),
    status: Optional[AlertStatus] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    session: Session = Depends(get_session),
):
    query = session.query(BudgetAlertModel)
    if user_id:
        budget_ids = [b.id for b in session.query(BudgetModel.id).filter(BudgetModel.user_id == user_id).all()]
        query = query.filter(BudgetAlertModel.budget_id.in_(budget_ids))
    if status:
        query = query.filter(BudgetAlertModel.status == status)
    return query.order_by(BudgetAlertModel.created_at.desc()).limit(limit).all()


@router.patch("/{alert_id}", response_model=BudgetAlertResponse)
def dismiss_alert(alert_id: UUID, session: Session = Depends(get_session)):
    alert = session.get(BudgetAlertModel, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = AlertStatus.dismissed
    session.commit()
    session.refresh(alert)
    return alert
