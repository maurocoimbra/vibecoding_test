from .session import get_session
from ..models.message import Message as MessageModel


def seed_database():
    for session in get_session():
        new_message = MessageModel(content="First message on DB")
        session.add(new_message)
        session.commit()
        session.refresh(new_message)