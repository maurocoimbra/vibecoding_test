from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class User(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    team_id: UUID
    created_at: datetime


class UserCreate(BaseModel):
    name: str
    team_id: UUID
