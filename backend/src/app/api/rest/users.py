from fastapi import APIRouter, Depends, HTTPException, Query
from ...models.user import User as UserModel
from ...schemas.user import User, UserCreate
from ...database.session import get_session
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

router = APIRouter(prefix="/users")


@router.post("/", response_model=User)
def create_user(payload: UserCreate, session: Session = Depends(get_session)):
    new_user = UserModel(name=payload.name, team_id=payload.team_id)
    session.add(new_user)
    session.commit()
    session.refresh(new_user)
    return new_user


@router.get("/latest/", response_model=List[User])
def get_latest_users(
    limit: int = Query(default=10, ge=1),
    session: Session = Depends(get_session),
):
    users = (
        session.query(UserModel).order_by(UserModel.created_at.desc()).limit(limit).all()
    )
    return users


@router.get("/{user_id}", response_model=User)
def get_user_by_id(user_id: UUID, session: Session = Depends(get_session)):
    user = session.get(UserModel, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.get("/", response_model=List[User])
def get_users(session: Session = Depends(get_session)):
    users = session.query(UserModel).all()
    return users
