from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    value: float
    category: str
    date: datetime
    user_id: UUID
    created_at: datetime
    updated_at: datetime


class ExpenseCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    value: float = Field(gt=0)
    category: str = Field(min_length=1, max_length=100)
    date: Optional[datetime] = None
    user_id: UUID
