from decimal import Decimal
from uuid import UUID

from .session import get_session
from ..models.expense import Expense as ExpenseModel
from ..models.expense import ExpenseStatus
from ..models.manager import Manager as ManagerModel
from ..models.message import Message as MessageModel
from ..models.team import Team as TeamModel
from ..models.user import User as UserModel

# Stable IDs for deep links (?userId= / ?managerId=) and manual testing.
TEAM_NORTH_ID = UUID("a0000001-0001-4000-8000-000000000001")
TEAM_SOUTH_ID = UUID("a0000001-0001-4000-8000-000000000002")

USER_ALICE_ID = UUID("b0000001-0001-4000-8000-000000000001")
USER_BOB_ID = UUID("b0000001-0001-4000-8000-000000000002")

MANAGER_NORTH_ID = UUID("c0000001-0001-4000-8000-000000000001")
MANAGER_SOUTH_ID = UUID("c0000001-0001-4000-8000-000000000002")

EXPENSE_ALICE_ID = UUID("d0000001-0001-4000-8000-000000000001")
EXPENSE_BOB_ID = UUID("d0000001-0001-4000-8000-000000000002")


def seed_database():
    for session in get_session():
        session.add_all(
            [
                TeamModel(id=TEAM_NORTH_ID, name="North GTM"),
                TeamModel(id=TEAM_SOUTH_ID, name="South Platform"),
            ]
        )
        session.add_all(
            [
                UserModel(
                    id=USER_ALICE_ID,
                    name="Alice Chen",
                    email="alice.chen@example.com",
                    team_id=TEAM_NORTH_ID,
                ),
                UserModel(
                    id=USER_BOB_ID,
                    name="Bob Rivera",
                    email="bob.rivera@example.com",
                    team_id=TEAM_SOUTH_ID,
                ),
            ]
        )
        session.add_all(
            [
                ManagerModel(
                    id=MANAGER_NORTH_ID,
                    name="Jordan Lee",
                    email="jordan.lee@example.com",
                    team_id=TEAM_NORTH_ID,
                ),
                ManagerModel(
                    id=MANAGER_SOUTH_ID,
                    name="Sam Okonkwo",
                    email="sam.okonkwo@example.com",
                    team_id=TEAM_SOUTH_ID,
                ),
            ]
        )
        session.add_all(
            [
                ExpenseModel(
                    id=EXPENSE_ALICE_ID,
                    name="Client dinner",
                    amount=Decimal("142.50"),
                    description="Quarterly partner dinner, 4 attendees",
                    status=ExpenseStatus.pending,
                    user_id=USER_ALICE_ID,
                ),
                ExpenseModel(
                    id=EXPENSE_BOB_ID,
                    name="Conference ticket",
                    amount=Decimal("499.00"),
                    description="Early bird for platform summit",
                    status=ExpenseStatus.pending,
                    user_id=USER_BOB_ID,
                ),
            ]
        )
        session.add(MessageModel(content="First message on DB"))
        session.commit()
