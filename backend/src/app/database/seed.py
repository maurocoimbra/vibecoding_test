from decimal import Decimal

from ..constants import DEFAULT_USER_ID
from ..models.budget import Budget
from ..models.expense import Expense
from ..models.message import Message as MessageModel
from ..models.user import User
from .session import get_session


def seed_database():
    for session in get_session():
        user = User(
            id=DEFAULT_USER_ID,
            name="Demo User",
            email="demo@example.com",
        )
        session.add(user)
        session.flush()

        food = Budget(
            category="Food",
            amount=Decimal("500.00"),
            threshold_percent=80,
            user_id=DEFAULT_USER_ID,
        )
        travel = Budget(
            category="Travel",
            amount=Decimal("200.00"),
            threshold_percent=50,
            user_id=DEFAULT_USER_ID,
        )
        session.add_all([food, travel])
        session.flush()

        session.add(
            Expense(
                name="Groceries",
                category="Food",
                amount=Decimal("120.00"),
                description="Weekly shop",
                user_id=DEFAULT_USER_ID,
                budget_id=food.id,
            )
        )
        session.add(
            Expense(
                name="Dining out",
                category="Food",
                amount=Decimal("340.00"),
                user_id=DEFAULT_USER_ID,
                budget_id=food.id,
            )
        )
        session.add(
            Expense(
                name="Train tickets",
                category="Travel",
                amount=Decimal("45.00"),
                user_id=DEFAULT_USER_ID,
                budget_id=travel.id,
            )
        )

        session.add(MessageModel(content="First message on DB"))
        session.commit()
