import enum
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import DateTime, Enum as SAEnum, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base

if TYPE_CHECKING:
    from .manager import Manager
    from .user import User


class ExpenseStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class Expense(Base):
    __tablename__ = "expenses"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    description: Mapped[str] = mapped_column(String(500), nullable=False)
    status: Mapped[ExpenseStatus] = mapped_column(
        SAEnum(
            ExpenseStatus,
            native_enum=False,
            values_callable=lambda x: [e.value for e in x],
        ),
        default=ExpenseStatus.pending,
        nullable=False,
    )
    decision_note: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    reviewed_by_manager_id: Mapped[UUID | None] = mapped_column(
        ForeignKey("managers.id"), nullable=True, index=True
    )
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    user: Mapped["User"] = relationship(
        "User", back_populates="expenses", foreign_keys=[user_id]
    )
    reviewed_by_manager: Mapped["Manager | None"] = relationship(
        "Manager", back_populates="reviewed_expenses", foreign_keys=[reviewed_by_manager_id]
    )
