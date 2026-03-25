from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ...constants import DEFAULT_USER_ID
from ...database.session import get_session
from ...schemas.budget import BudgetResponse
from ...schemas.dashboard import DashboardBudgetRowResponse, DashboardResponse
from ...services.dashboard import build_dashboard_rows, user_total_budgeted, user_total_spent

router = APIRouter(prefix="/dashboard")


def resolve_user_id(user_id: UUID | None) -> UUID:
    return user_id if user_id is not None else DEFAULT_USER_ID


@router.get("/", response_model=DashboardResponse)
def get_dashboard(
    user_id: UUID | None = Query(default=None),
    session: Session = Depends(get_session),
):
    uid = resolve_user_id(user_id)
    rows_data = build_dashboard_rows(session, uid)
    rows = [
        DashboardBudgetRowResponse(
            budget=BudgetResponse.model_validate(r.budget),
            spent=r.spent,
            usage_percent=r.usage_percent,
            alert_triggered=r.alert_triggered,
            over_budget=r.over_budget,
        )
        for r in rows_data
    ]
    return DashboardResponse(
        user_id=uid,
        total_spent=user_total_spent(session, uid),
        total_budgeted=user_total_budgeted(session, uid),
        rows=rows,
    )
