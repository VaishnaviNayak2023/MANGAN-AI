from __future__ import annotations

import csv
import io
import math
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, File, HTTPException, UploadFile

from .ml import initialize_models
from .real_sources import fetch_real
from .schemas import (
    EquipmentRequest,
    ForecastRequest,
    GeologyRequest,
    OptimizationRequest,
    RecommendationsRequest,
)
from .services import build_forecast, build_recommendations, simulate_optimization

router = APIRouter(prefix="/api")
STATE: dict[str, Any] = {}


def prepare() -> None:
    if not STATE:
        STATE.update(initialize_models())


def _ensure() -> None:
    prepare()


def _current_forecast() -> dict[str, Any]:
    _ensure()
    data = STATE["data"]
    return build_forecast(
        data["demo_inputs"],
        STATE["production"],
        STATE["shortfall"],
    )


def _current_zones() -> list[dict[str, Any]]:
    _ensure()
    return STATE["prospectivity"].predict_zones(STATE["data"]["zones"])


def _current_equipment() -> list[dict[str, Any]]:
    _ensure()
    return STATE["equipment"].predict(STATE["data"]["equipment_current"])


def _current_optimization(forecast: dict[str, Any]) -> dict[str, Any]:
    _ensure()
    target = float(forecast["target_production"])
    return simulate_optimization(
        forecast,
        target,
        {
            "include_backup_equipment": True,
            "shift_alternate_zone": True,
            "extend_night_shift": True,
            "resequence_blasting": True,
        },
    )


@router.get("/health")
def health() -> dict[str, Any]:
    _ensure()
    return {
        "status": "ok",
        "service": "MANGAN-AI",
        "demo_mode": True,
        "models_loaded": [
            "prospectivity",
            "production",
            "shortfall",
            "equipment",
        ],
    }


@router.get("/dashboard")
def dashboard() -> dict[str, Any]:
    _ensure()
    data = STATE["data"]
    forecast = _current_forecast()
    zones = _current_zones()
    equipment = _current_equipment()
    optimization = _current_optimization(forecast)
    recommendations = build_recommendations(
        forecast, equipment, zones
    )

    target = float(forecast["target_production"])
    baseline = float(forecast["forecast_production"])

    return {
        "meta": {
            "name": "MANGAN-AI",
            "version": "1.0.0",
            "demo_mode": True,
            "generated_at": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
            "data_note": (
                "Synthetic demonstration data. Figures are not MOIL operational records."
            ),
            "satellite_note": data["satellite"]["note"],
        },
        "overview": {
            "mine": data["mine"],
            "target_production": forecast["target_production"],
            "forecast_production": forecast["forecast_production"],
            "shortfall_tonnes": forecast["shortfall_tonnes"],
            "shortfall_percent": forecast["shortfall_percent"],
            "risk_level": forecast["risk_level"],
            "target_achievement": round(baseline / target, 4) if target else 0,
            "equipment_availability": round(
                float(data["demo_inputs"]["equipment_availability"]), 4
            ),
            "high_risk_equipment": sum(
                1 for item in equipment if item["downtime_risk_level"] == "High"
            ),
            "monitored_zones": len(zones),
            "high_prospectivity_zones": sum(
                1 for zone in zones if zone["prospectivity_level"] == "High"
            ),
        },
        "zones": zones,
        "production": {
            "history": data["production_history"][-18:],
            "forecast": forecast,
            "factors": forecast["contributing_factors"],
        },
        "equipment": equipment,
        "satellite": data["satellite"],
        "recommendations": recommendations,
        "optimization": optimization,
        "model_metrics": {
            "prospectivity": STATE["prospectivity"].metrics,
            "production": STATE["production"].metrics,
            "shortfall": STATE["shortfall"].metrics,
            "equipment": STATE["equipment"].metrics,
        },
    }


@router.get("/sources/real")
def sources_real(refresh: bool = False) -> dict[str, Any]:
    return fetch_real(force=refresh)


@router.post("/geology/upload")
async def geology_upload(file: UploadFile = File(...)) -> dict[str, Any]:
    content = await file.read()
    if len(content) > 2_000_000:
        raise HTTPException(status_code=413, detail="CSV exceeds the 2 MB prototype limit.")

    text = content.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    columns = reader.fieldnames or []
    rows = list(reader)
    missing_required = sorted({"latitude", "longitude"} - set(columns))
    errors: list[dict[str, Any]] = []
    valid_rows = 0

    for index, row in enumerate(rows, start=2):
        try:
            latitude = float(row.get("latitude", ""))
            longitude = float(row.get("longitude", ""))
            if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
                raise ValueError("coordinates out of range")
            grade = row.get("manganese_grade") or row.get("grade")
            if grade not in (None, "") and not math.isfinite(float(grade)):
                raise ValueError("manganese grade is not numeric")
            valid_rows += 1
        except Exception as error:
            errors.append({"row": index, "error": str(error)})

    return {
        "filename": file.filename,
        "rows": len(rows),
        "columns": columns,
        "valid_rows": valid_rows,
        "missing_required": missing_required,
        "errors": errors[:20],
        "note": (
            "CSV validation and preview only. The demo models are not retrained "
            "automatically; ingest validated data through the production pipeline."
        ),
    }


@router.post("/geology/predict")
def geology_predict(request: GeologyRequest) -> dict[str, Any]:
    _ensure()
    zones = _current_zones()
    zones = [
        zone for zone in zones if zone["prospectivity_score"] >= request.minimum_score
    ]
    return {
        "zones": zones,
        "metrics": STATE["prospectivity"].metrics,
    }


@router.post("/production/forecast")
def production_forecast(request: ForecastRequest) -> dict[str, Any]:
    _ensure()
    return build_forecast(
        request.model_dump(),
        STATE["production"],
        STATE["shortfall"],
    )


@router.get("/production/history")
def production_history() -> dict[str, Any]:
    _ensure()
    return {"history": STATE["data"]["production_history"]}


@router.post("/equipment/predict")
def equipment_predict(request: EquipmentRequest) -> dict[str, Any]:
    _ensure()
    assets = STATE["data"]["equipment_current"]
    if request.equipment_id:
        assets = [
            asset for asset in assets if asset["equipment_id"] == request.equipment_id
        ]
    return {"equipment": STATE["equipment"].predict(assets)}


@router.get("/equipment")
def equipment() -> dict[str, Any]:
    _ensure()
    return {"equipment": _current_equipment()}


@router.get("/satellite/indicators")
def satellite_indicators() -> dict[str, Any]:
    _ensure()
    return STATE["data"]["satellite"]


@router.post("/recommendations/generate")
def recommendations_generate(
    request: RecommendationsRequest,
) -> dict[str, Any]:
    _ensure()
    forecast = _current_forecast()
    zones = _current_zones()
    equipment = _current_equipment()
    optimization = _current_optimization(forecast)
    recommendations = build_recommendations(
        forecast, equipment, zones
    )
    return {
        "forecast": forecast,
        "equipment": equipment,
        "zones": zones,
        "optimization": optimization,
        "recommendations": recommendations,
    }


@router.post("/optimization/simulate")
def optimization_simulate(request: OptimizationRequest) -> dict[str, Any]:
    _ensure()
    forecast = _current_forecast()
    target = float(request.target_production or forecast["target_production"])

    if request.forecast_production is not None:
        forecast["forecast_production"] = round(float(request.forecast_production))
        forecast["shortfall_tonnes"] = round(max(0.0, target - forecast["forecast_production"]))
        forecast["shortfall_percent"] = round(
            forecast["shortfall_tonnes"] / target * 100, 1
        )
        if forecast["shortfall_percent"] >= 15:
            forecast["risk_level"] = "High"
        elif forecast["shortfall_percent"] >= 5:
            forecast["risk_level"] = "Medium"
        else:
            forecast["risk_level"] = "Low"

    flags = {
        "include_backup_equipment": request.include_backup_equipment,
        "shift_alternate_zone": request.shift_alternate_zone,
        "extend_night_shift": request.extend_night_shift,
        "resequence_blasting": request.resequence_blasting,
    }
    return simulate_optimization(forecast, target, flags)
