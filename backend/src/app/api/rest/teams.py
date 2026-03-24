from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ...database.session import get_session
from ...models.team import Team as TeamModel
from ...schemas.team import Team

router = APIRouter(prefix="/teams")


@router.get("/", response_model=List[Team])
def list_teams(session: Session = Depends(get_session)):
    return session.query(TeamModel).order_by(TeamModel.name.asc()).all()
