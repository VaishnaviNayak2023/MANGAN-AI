from __future__ import annotations

from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client() -> TestClient:
    with TestClient(app) as test_client:
        yield test_client


def test_health(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["demo_mode"] is True


def test_dashboard_is_complete(client: TestClient) -> None:
    response = client.get("/api/dashboard")
    assert response.status_code == 200
    payload: dict[str, Any] = response.json()

    assert len(payload["zones"]) == 12
    assert len(payload["equipment"]) == 6
    assert len(payload["recommendations"]) == 5
    assert len(payload["production"]["history"]) == 18

    forecast = payload["production"]["forecast"]
    assert forecast["forecast_production"] < forecast["target_production"]
    assert forecast["shortfall_tonnes"] > 0
    assert forecast["risk_level"] == "High"
    assert forecast["contributing_factors"]

    optimization = payload["optimization"]
    assert optimization["proposed_production"] > optimization["baseline_production"]
    assert optimization["proposed_production"] == 93_000

    assert payload["model_metrics"]["production"]["mape"] is not None
    assert payload["satellite"]["grid"]
    assert payload["satellite"]["summary"]["ndvi"]["mean"] > 0


def test_production_forecast_api(client: TestClient) -> None:
    response = client.post(
        "/api/production/forecast",
        json={
            "planned_production": 100_000,
            "equipment_availability": 0.87,
            "rainfall_mm": 260,
            "blasting_delay_hours": 12,
            "ore_availability": 2,
            "downtime_hours": 6,
            "maintenance_events": 0,
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert 75_000 < payload["forecast_production"] < 90_000
    assert payload["shortfall_tonnes"] > 0
    assert payload["risk_level"] == "High"


def test_equipment_prediction_filter(client: TestClient) -> None:
    response = client.post("/api/equipment/predict", json={"equipment_id": "EX-001"})
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["equipment"]) == 1
    assert payload["equipment"][0]["equipment_id"] == "EX-001"
    assert payload["equipment"][0]["downtime_risk_score"] > 50


def test_geology_filter(client: TestClient) -> None:
    response = client.post("/api/geology/predict", json={"minimum_score": 80})
    assert response.status_code == 200
    payload = response.json()
    assert payload["zones"]
    assert all(
        zone["prospectivity_score"] >= 80 for zone in payload["zones"]
    )


def test_optimization_simulation(client: TestClient) -> None:
    response = client.post(
        "/api/optimization/simulate",
        json={
            "planned_production": 100_000,
            "forecast_production": 80_000,
            "target_production": 100_000,
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["proposed_production"] > payload["baseline_production"]
    assert all(
        action["allocated_gain_tonnes"] >= 0 for action in payload["actions"]
    )
    assert payload["constraints_checked"]


def test_geology_upload(client: TestClient) -> None:
    response = client.post(
        "/api/geology/upload",
        files={
            "file": (
                "samples.csv",
                b"latitude,longitude,manganese_grade\n20.5,84.1,40\n20.6,84.2,not-a-number\n",
                "text/csv",
            )
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["rows"] == 2
    assert payload["valid_rows"] == 1
    assert len(payload["errors"]) == 1
    assert payload["missing_required"] == []


def test_satellite_indicators(client: TestClient) -> None:
    response = client.get("/api/satellite/indicators")
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["grid"]) == 64
    assert "ndvi" in payload["summary"]
    assert "synthetic" in payload["note"].lower()
