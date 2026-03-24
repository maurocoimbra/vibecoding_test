from datetime import datetime
from decimal import Decimal
from enum import Enum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ExpenseStatusSchema(str, Enum):
    pending = "pending"
    accepted = "accepted"
    rejected = "rejected"


class Expense(BaseModel):
    model_config = ConfigDict(from_attributes=True, use_enum_values=True)

    id: UUID
    name: str
    amount: Decimal
    description: str
    status: ExpenseStatusSchema
    user_id: UUID
    manager_id: UUID | None
    manager_notes: str | None
    created_at: datetime
    updated_at: datetime


class ExpenseCreate(BaseModel):
    user_id: UUID
    name: str
    amount: Decimal = Field(gt=0)
    description: str = ""


class ExpenseDecisionStatus(str, Enum):
    accepted = "accepted"
    rejected = "rejected"


class ExpenseDecision(BaseModel):
    manager_id: UUID
    status: ExpenseDecisionStatus
    manager_notes: str | None = None
