from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import FarmerProfile, User

router = APIRouter(prefix="/farmers", tags=["farmer profile"])


class FarmerProfileUpdate(BaseModel):
    village: str | None = None
    district: str | None = None
    state: str | None = None
    pincode: str | None = None
    preferred_units: str | None = None


class FarmerProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    village: str | None
    district: str | None
    state: str
    pincode: str | None
    preferred_units: str


@router.get("/me", response_model=FarmerProfileResponse)
def get_profile(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    profile = db.query(FarmerProfile).filter(FarmerProfile.user_id == user.id).first()
    if profile is None:
        raise HTTPException(status_code=404, detail="Farmer profile not found")
    return profile


@router.patch("/me", response_model=FarmerProfileResponse)
def update_profile(payload: FarmerProfileUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    profile = db.query(FarmerProfile).filter(FarmerProfile.user_id == user.id).first()
    if profile is None:
        profile = FarmerProfile(user_id=user.id)
        db.add(profile)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, key, value)
    db.commit()
    db.refresh(profile)
    return profile
