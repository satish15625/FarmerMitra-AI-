from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class FarmCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    area: float = Field(gt=0)
    area_unit: Literal["acre", "hectare", "bigha"] = "acre"
    soil_type: str | None = None
    irrigation_source: str | None = None
    village: str | None = None
    district: str | None = None
    state: str = "Uttar Pradesh"
    notes: str | None = None


class FarmUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    area: float | None = Field(default=None, gt=0)
    area_unit: Literal["acre", "hectare", "bigha"] | None = None
    soil_type: str | None = None
    irrigation_source: str | None = None
    village: str | None = None
    district: str | None = None
    state: str | None = None
    notes: str | None = None


class FarmResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    area: float
    area_unit: str
    soil_type: str | None
    irrigation_source: str | None
    village: str | None
    district: str | None
    state: str
    notes: str | None


class CropResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    name_hi: str | None
    category: str | None


class CropCycleCreate(BaseModel):
    crop_id: UUID
    season: str = Field(min_length=2, max_length=40)
    sowing_date: datetime | None = None
    expected_harvest_date: datetime | None = None
    status: Literal["planned", "active", "completed", "cancelled"] = "planned"
    notes: str | None = None


class CropCycleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    farm_id: UUID
    crop_id: UUID
    season: str
    sowing_date: datetime | None
    expected_harvest_date: datetime | None
    status: str
    notes: str | None
