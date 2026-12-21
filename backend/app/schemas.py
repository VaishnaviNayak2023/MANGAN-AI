from __future__ import annotations

from pydantic import BaseModel, Field


class ForecastRequest(BaseModel):
    planned_production: float = Field(100_000, gt=0)
    equipment_availability: float = Field(0.87, ge=0, le=1)
    rainfall_mm: float = Field(260, ge=0)
    blasting_delay_hours: float = Field(2, ge=0)
    ore_availability: int = Field(2, ge=1, le=3)
    downtime_hours: float = Field(6, ge=0)
    maintenance_events: int = Field(0, ge=0)


class GeologyRequest(BaseModel):
    minimum_score: float = Field(0.0, ge=0, le=100)


class EquipmentRequest(BaseModel):
    equipment_id: str | None = None


class OptimizationRequest(BaseModel):
    planned_production: float = Field(100_000, gt=0)
    forecast_production: float | None = None
    target_production: float | None = None
    include_backup_equipment: bool = True
    shift_alternate_zone: bool = True
    extend_night_shift: bool = True
    resequence_blasting: bool = True


class RecommendationsRequest(BaseModel):
    pass
