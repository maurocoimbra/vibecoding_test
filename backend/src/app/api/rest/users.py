from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ...database.session import get_session
from ...models.user import User as UserModel
from ...schemas.user import User

router = APIRouter(prefix="/users")


@router.get("/", response_model=List[User])
def list_users(session: Session = Depends(get_session)):
    return session.query(UserModel).order_by(UserModel.name.asc()).all()
