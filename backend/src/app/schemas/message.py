from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

class Message(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    content: str
    created_at: datetime
    updated_at: datetime

class MessageCreate(BaseModel):
    content: str = Field(default="Default message")