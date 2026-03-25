from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from .budget import BudgetResponse


class DashboardBudgetRowResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    budget: BudgetResponse
    spent: Decimal
    usage_percent: float
    alert_triggered: bool
    over_budget: bool


class DashboardResponse(BaseModel):
    user_id: UUID
    total_spent: Decimal
    total_budgeted: Decimal
    rows: list[DashboardBudgetRowResponse]
