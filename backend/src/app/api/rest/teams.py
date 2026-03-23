from fastapi import APIRouter, Depends, HTTPException, Query
from ...models.team import Team as TeamModel
from ...schemas.team import Team, TeamBudgetPatch, TeamCreate
from ...database.session import get_session
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

router = APIRouter(prefix="/teams")


@router.post("/", response_model=Team)
def create_team(payload: TeamCreate, session: Session = Depends(get_session)):
    new_team = TeamModel(name=payload.name, budget=payload.budget)
    session.add(new_team)
    session.commit()
    session.refresh(new_team)
    return new_team


@router.get("/latest/", response_model=List[Team])
def get_latest_teams(
    limit: int = Query(default=10, ge=1),
    session: Session = Depends(get_session),
):
    teams = (
        session.query(TeamModel).order_by(TeamModel.created_at.desc()).limit(limit).all()
    )
    return teams


@router.get("/{team_id}", response_model=Team)
def get_team_by_id(team_id: UUID, session: Session = Depends(get_session)):
    team = session.get(TeamModel, team_id)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return team


@router.get("/", response_model=List[Team])
def get_teams(session: Session = Depends(get_session)):
    teams = session.query(TeamModel).all()
    return teams


@router.patch("/{team_id}/budget", response_model=Team)
def patch_team_budget(
    team_id: UUID,
    payload: TeamBudgetPatch,
    session: Session = Depends(get_session),
):
    team = session.get(TeamModel, team_id)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    if payload.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than zero")
    if team.budget < payload.amount:
        raise HTTPException(status_code=409, detail="Insufficient team budget")

    team.budget -= payload.amount
    session.commit()
    session.refresh(team)
    return team
