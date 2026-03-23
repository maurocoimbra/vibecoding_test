from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class Expense(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    value: float
    user_id: UUID
    created_at: datetime


class ExpenseCreate(BaseModel):
    name: str
    value: float
    user_id: UUID
