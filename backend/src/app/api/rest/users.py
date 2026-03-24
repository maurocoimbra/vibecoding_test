from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ...database.session import get_session
from ...models.user import User as UserModel
from ...schemas.user import UserCreate, UserResponse, UserUpdate

router = APIRouter(prefix="/users")


@router.get("/", response_model=List[UserResponse])
def list_users(
    limit: int = Query(default=50, ge=1, le=200),
    session: Session = Depends(get_session),
):
    return session.query(UserModel).order_by(UserModel.created_at.desc()).limit(limit).all()


@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: UUID, session: Session = Depends(get_session)):
    user = session.get(UserModel, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.post("/", response_model=UserResponse, status_code=201)
def create_user(payload: UserCreate, session: Session = Depends(get_session)):
    existing = session.query(UserModel).filter(UserModel.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="Email already in use")
    user = UserModel(**payload.model_dump())
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


@router.patch("/{user_id}", response_model=UserResponse)
def update_user(user_id: UUID, payload: UserUpdate, session: Session = Depends(get_session)):
    user = session.get(UserModel, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    updates = payload.model_dump(exclude_unset=True)
    if "email" in updates:
        conflict = session.query(UserModel).filter(UserModel.email == updates["email"], UserModel.id != user_id).first()
        if conflict:
            raise HTTPException(status_code=409, detail="Email already in use")
    for field, value in updates.items():
        setattr(user, field, value)
    session.commit()
    session.refresh(user)
    return user
