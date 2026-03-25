from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class BudgetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    category: str
    amount: Decimal
    threshold_percent: float
    user_id: UUID
    created_at: datetime
    updated_at: datetime


class BudgetCreate(BaseModel):
    category: str = Field(min_length=1, max_length=128)
    amount: Decimal = Field(gt=0, decimal_places=2)
    threshold_percent: float = Field(ge=0, le=100)


class BudgetUpdate(BaseModel):
    category: str | None = Field(default=None, min_length=1, max_length=128)
    amount: Decimal | None = Field(default=None, gt=0, decimal_places=2)
    threshold_percent: float | None = Field(default=None, ge=0, le=100)
