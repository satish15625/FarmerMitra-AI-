from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import Crop, CropCycle, Farm, User
from app.schemas.farm import (
    CropCycleCreate, CropCycleResponse, CropResponse,
    FarmCreate, FarmResponse, FarmUpdate,
)

router = APIRouter(tags=["farms and crops"])


@router.get("/farms", response_model=list[FarmResponse])
def list_farms(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list(db.scalars(select(Farm).where(Farm.owner_id == user.id).order_by(Farm.created_at.desc())))


@router.post("/farms", response_model=FarmResponse, status_code=status.HTTP_201_CREATED)
def create_farm(payload: FarmCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = Farm(owner_id=user.id, **payload.model_dump())
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return farm


def get_owned_farm(farm_id: UUID, user: User, db: Session) -> Farm:
    farm = db.scalar(select(Farm).where(Farm.id == farm_id, Farm.owner_id == user.id))
    if farm is None:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm


@router.get("/farms/{farm_id}", response_model=FarmResponse)
def get_farm(farm_id: UUID, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return get_owned_farm(farm_id, user, db)


@router.patch("/farms/{farm_id}", response_model=FarmResponse)
def update_farm(farm_id: UUID, payload: FarmUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_owned_farm(farm_id, user, db)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(farm, key, value)
    db.commit()
    db.refresh(farm)
    return farm


@router.delete("/farms/{farm_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_farm(farm_id: UUID, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_owned_farm(farm_id, user, db)
    db.delete(farm)
    db.commit()


@router.get("/crops", response_model=list[CropResponse])
def list_crops(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list(db.scalars(select(Crop).order_by(Crop.name)))


@router.post("/farms/{farm_id}/crop-cycles", response_model=CropCycleResponse, status_code=201)
def create_crop_cycle(farm_id: UUID, payload: CropCycleCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    get_owned_farm(farm_id, user, db)
    if db.get(Crop, payload.crop_id) is None:
        raise HTTPException(status_code=404, detail="Crop not found")
    cycle = CropCycle(farm_id=farm_id, **payload.model_dump())
    db.add(cycle)
    db.commit()
    db.refresh(cycle)
    return cycle


@router.get("/farms/{farm_id}/crop-cycles", response_model=list[CropCycleResponse])
def list_crop_cycles(farm_id: UUID, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    get_owned_farm(farm_id, user, db)
    return list(db.scalars(select(CropCycle).where(CropCycle.farm_id == farm_id)))
