from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class Team(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    budget: float
    created_at: datetime


class TeamCreate(BaseModel):
    name: str
    budget: float


class TeamBudgetPatch(BaseModel):
    amount: float
