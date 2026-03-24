from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ...database.session import get_session
from ...models.manager import Manager as ManagerModel
from ...schemas.manager import Manager

router = APIRouter(prefix="/managers")


@router.get("/", response_model=List[Manager])
def list_managers(session: Session = Depends(get_session)):
    return session.query(ManagerModel).order_by(ManagerModel.name.asc()).all()
