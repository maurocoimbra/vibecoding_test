from decimal import Decimal
from uuid import UUID

from ..models.expense import Expense, ExpenseStatus
from ..models.manager import Manager
from ..models.message import Message as MessageModel
from ..models.user import User
from .session import get_session

# Stable IDs for landing links and frontend defaults (must match frontend/src/lib/seed-ids.ts)
SEED_USER_ID = UUID("00000000-0000-4000-8000-000000000001")
SEED_MANAGER_ID = UUID("00000000-0000-4000-8000-000000000002")


def seed_database():
    for session in get_session():
        session.add(MessageModel(content="First message on DB"))
        session.add(
            User(
                id=SEED_USER_ID,
                name="Alex Employee",
                email="alex.employee@example.com",
            )
        )
        session.add(
            Manager(
                id=SEED_MANAGER_ID,
                name="Jordan Manager",
                email="jordan.manager@example.com",
            )
        )
        session.flush()
        session.add(
            Expense(
                user_id=SEED_USER_ID,
                amount=Decimal("42.50"),
                description="Team lunch (seed)",
                status=ExpenseStatus.pending,
            )
        )
        session.commit()
