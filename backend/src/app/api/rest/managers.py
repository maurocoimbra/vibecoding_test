from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ...database.session import get_session
from ...models.manager import Manager as ManagerModel
from ...schemas.manager import ManagerResponse

router = APIRouter(prefix="/managers")


@router.get("/{manager_id}", response_model=ManagerResponse)
def get_manager(manager_id: UUID, session: Session = Depends(get_session)):
    manager = session.get(ManagerModel, manager_id)
    if not manager:
        raise HTTPException(status_code=404, detail="Manager not found")
    return manager
