from datetime import datetime
from typing import List
from uuid import UUID

import strawberry
from fastapi import Depends
from sqlalchemy.orm import Session
from strawberry.types import Info

from ...database.session import get_session
from ...models.message import Message as MessageModel


@strawberry.type
class Message:
    id: UUID
    content: str
    created_at: datetime
    updated_at: datetime


@strawberry.input
class CreateMessageInput:
    content: str


async def get_context(db: Session = Depends(get_session)):
    return {"db": db}


@strawberry.type
class Query:
    @strawberry.field
    def latest_messages(self, info: Info, limit: int = 10) -> List[Message]:
        db: Session = info.context["db"]
        safe_limit = max(1, min(limit, 100))
        return (
            db.query(MessageModel)
            .order_by(MessageModel.created_at.desc())
            .limit(safe_limit)
            .all()
        )


@strawberry.type
class Mutation:
    @strawberry.field
    def create_message(self, info: Info, input: CreateMessageInput) -> Message:
        db: Session = info.context["db"]
        message = MessageModel(content=input.content.strip())
        db.add(message)
        db.commit()
        db.refresh(message)
        return message


schema = strawberry.Schema(query=Query, mutation=Mutation)
