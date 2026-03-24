from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from ..models.expense import ExpenseStatus


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, use_enum_values=True)

    id: UUID
    user_id: UUID
    amount: Decimal
    description: str
    status: ExpenseStatus
    decision_note: str | None
    reviewed_by_manager_id: UUID | None
    reviewed_at: datetime | None
    created_at: datetime
    updated_at: datetime


class ExpenseCreate(BaseModel):
    user_id: UUID
    amount: Decimal = Field(..., gt=0)
    description: str = Field(..., min_length=1, max_length=500)

    @field_validator("amount")
    @classmethod
    def amount_two_decimals(cls, v: Decimal) -> Decimal:
        q = v.quantize(Decimal("0.01"))
        if q != v:
            raise ValueError("amount must have at most 2 decimal places")
        return q


class ExpenseReview(BaseModel):
    """Manager review: only approved/rejected from pending."""

    status: ExpenseStatus
    decision_note: str = Field(..., min_length=1, max_length=1000)
    manager_id: UUID

    @field_validator("status")
    @classmethod
    def status_must_be_decision(cls, v: ExpenseStatus) -> ExpenseStatus:
        if v not in (ExpenseStatus.approved, ExpenseStatus.rejected):
            raise ValueError("status must be approved or rejected")
        return v
