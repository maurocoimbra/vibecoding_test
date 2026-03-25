from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    category: str
    amount: Decimal
    description: str | None
    user_id: UUID
    budget_id: UUID
    created_at: datetime
    updated_at: datetime


class ExpenseCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    category: str = Field(min_length=1, max_length=128)
    amount: Decimal = Field(gt=0, decimal_places=2)
    description: str | None = None
    budget_id: UUID


class ExpenseUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    category: str | None = Field(default=None, min_length=1, max_length=128)
    amount: Decimal | None = Field(default=None, gt=0, decimal_places=2)
    description: str | None = None
    budget_id: UUID | None = None
