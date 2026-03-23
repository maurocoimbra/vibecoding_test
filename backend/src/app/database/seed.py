from .session import get_session
from ..models.expense import Expense as ExpenseModel
from ..models.message import Message as MessageModel
from ..models.team import Team as TeamModel
from ..models.user import User as UserModel


def seed_database():
    for session in get_session():
        new_message = MessageModel(content="First message on DB")
        default_team = TeamModel(name="Finance Team", budget=900.0)
        default_user = UserModel(name="Alice", team=default_team)
        default_expense = ExpenseModel(
            name="Office Supplies",
            value=100.0,
            user=default_user,
        )

        session.add_all([new_message, default_team, default_user, default_expense])
        session.commit()