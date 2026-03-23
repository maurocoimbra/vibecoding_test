from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import Float, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base

if TYPE_CHECKING:
    from .user import User


class Team(Base):
    __tablename__ = "teams"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    budget: Mapped[float] = mapped_column(Float, nullable=False)

    users: Mapped[list["User"]] = relationship(back_populates="team")
