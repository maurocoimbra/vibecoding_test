from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from ..models.budget_alert import AlertStatus


class BudgetAlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    budget_id: UUID
    status: AlertStatus
    created_at: datetime
    updated_at: datetime
