from datetime import datetime, timedelta

from .session import get_session
from ..models.user import User
from ..models.expense import Expense
from ..models.budget import Budget
from ..models.budget_alert import AlertStatus, BudgetAlert


def seed_database():
    for session in get_session():
        user = User(name="Alice Johnson", email="alice@example.com")
        session.add(user)
        session.flush()

        now = datetime.utcnow()
        expenses = [
            Expense(name="Team lunch", value=85.50, category="Food", date=now - timedelta(days=1), user_id=user.id),
            Expense(name="Groceries", value=120.00, category="Food", date=now - timedelta(days=3), user_id=user.id),
            Expense(name="Coffee beans", value=24.99, category="Food", date=now - timedelta(days=5), user_id=user.id),
            Expense(name="Uber to office", value=32.00, category="Transport", date=now - timedelta(days=2), user_id=user.id),
            Expense(name="Monthly metro", value=127.00, category="Transport", date=now - timedelta(days=7), user_id=user.id),
            Expense(name="AWS bill", value=450.00, category="Software", date=now - timedelta(days=4), user_id=user.id),
            Expense(name="Figma license", value=15.00, category="Software", date=now - timedelta(days=6), user_id=user.id),
            Expense(name="Office supplies", value=67.30, category="Office", date=now - timedelta(days=2), user_id=user.id),
        ]
        session.add_all(expenses)

        food_budget = Budget(category="Food", amount=250.00, alert_threshold=0.8, user_id=user.id)
        transport_budget = Budget(category="Transport", amount=200.00, alert_threshold=0.8, user_id=user.id)
        software_budget = Budget(category="Software", amount=500.00, alert_threshold=0.9, user_id=user.id)
        office_budget = Budget(category="Office", amount=10000.00, alert_threshold=0.9, user_id=user.id)
        session.add_all([food_budget, transport_budget, software_budget, office_budget])
        session.flush()

        food_alert = BudgetAlert(budget_id=food_budget.id, status=AlertStatus.active)
        session.add(food_alert)

        session.commit()
