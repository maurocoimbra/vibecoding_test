from fastapi import APIRouter, Depends, HTTPException, Query
from ...models.message import Message as MessageModel
from ...schemas.message import Message, MessageCreate
from ...database.session import get_session
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

router = APIRouter(prefix="/messages")

@router.post("/", response_model=Message)
def create_message(payload: MessageCreate, session: Session = Depends(get_session)):
    new_message = MessageModel(content=payload.content)
    print(new_message.content)
    session.add(new_message)
    session.commit()
    session.refresh(new_message)
    return new_message

@router.get("/latest/", response_model=List[Message])
def get_latest_messages(
    limit: int = Query(default=10, ge=1),
    session: Session = Depends(get_session),
):
    messages = (
        session.query(MessageModel)
        .order_by(MessageModel.created_at.desc())
        .limit(limit)
        .all()
    )
    return messages

@router.get("/{message_id}", response_model=Message)
def get_message_by_id(message_id: UUID, session: Session = Depends(get_session)):
    message = session.get(MessageModel, message_id)
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    return message

@router.get("/", response_model=List[Message])
def get_messages(session: Session = Depends(get_session)):
    messages = session.query(MessageModel).all()
    return messages