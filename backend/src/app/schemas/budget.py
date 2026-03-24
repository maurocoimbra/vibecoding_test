from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class BudgetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    category: str
    amount: float
    alert_threshold: float
    user_id: UUID
    created_at: datetime
    updated_at: datetime


class BudgetCreate(BaseModel):
    category: str = Field(min_length=1, max_length=100)
    amount: float = Field(gt=0)
    alert_threshold: float = Field(default=0.8, ge=0, le=1)
    user_id: UUID


class BudgetUpdate(BaseModel):
    category: Optional[str] = Field(default=None, min_length=1, max_length=100)
    amount: Optional[float] = Field(default=None, gt=0)
    alert_threshold: Optional[float] = Field(default=None, ge=0, le=1)
