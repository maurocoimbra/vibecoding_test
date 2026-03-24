import enum
from uuid import UUID, uuid4

from sqlalchemy import Enum, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base


class AlertStatus(enum.Enum):
    active = "active"
    inactive = "inactive"
    dismissed = "dismissed"


class BudgetAlert(Base):
    __tablename__ = "budget_alerts"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    budget_id: Mapped[UUID] = mapped_column(ForeignKey("budgets.id"), nullable=False, index=True)
    status: Mapped[AlertStatus] = mapped_column(Enum(AlertStatus), default=AlertStatus.active, nullable=False)

    budget = relationship("Budget", back_populates="alerts")
