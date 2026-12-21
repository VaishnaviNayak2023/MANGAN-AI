from __future__ import annotations

import math
from datetime import datetime
from typing import Any

import numpy as np

SEED = 20261215

MINE = {
    "mine_id": "M-01",
    "name": "Manganese Belt Mine",
    "location": "Bonai, Khordha, Odisha",
    "latitude": 20.48,
    "longitude": 84.12,
    "commissioned": "1988",
}

ZONE_DEFINITIONS = [
    {
        "zone_id": "Z-01",
        "name": "North Pit Block",
        "latitude": 20.52,
        "longitude": 84.09,
        "radius_km": 1.4,
        "lithology": "Laterite",
        "alteration_index": 0.82,
        "structural_score": 0.78,
        "proximity_km": 0.6,
        "manganese_grade": 44.0,
        "ore_thickness": 7.2,
        "bulk_density": 2.42,
        "sample_count": 26,
        "drilling_success": 0.88,
    },
    {
        "zone_id": "Z-02",
        "name": "East Ridge",
        "latitude": 20.51,
        "longitude": 84.15,
        "radius_km": 1.2,
        "lithology": "Laterite",
        "alteration_index": 0.74,
        "structural_score": 0.71,
        "proximity_km": 1.1,
        "manganese_grade": 38.0,
        "ore_thickness": 6.1,
        "bulk_density": 2.38,
        "sample_count": 22,
        "drilling_success": 0.82,
    },
    {
        "zone_id": "Z-03",
        "name": "South Flank",
        "latitude": 20.44,
        "longitude": 84.12,
        "radius_km": 1.6,
        "lithology": "Band Hematite",
        "alteration_index": 0.66,
        "structural_score": 0.62,
        "proximity_km": 1.8,
        "manganese_grade": 31.0,
        "ore_thickness": 5.2,
        "bulk_density": 2.33,
        "sample_count": 18,
        "drilling_success": 0.74,
    },
    {
        "zone_id": "Z-04",
        "name": "West Bench",
        "latitude": 20.46,
        "longitude": 84.05,
        "radius_km": 1.1,
        "lithology": "Quartzite",
        "alteration_index": 0.58,
        "structural_score": 0.55,
        "proximity_km": 2.4,
        "manganese_grade": 26.0,
        "ore_thickness": 4.4,
        "bulk_density": 2.29,
        "sample_count": 15,
        "drilling_success": 0.68,
    },
    {
        "zone_id": "Z-05",
        "name": "Old Quarry",
        "latitude": 20.55,
        "longitude": 84.14,
        "radius_km": 0.9,
        "lithology": "Laterite",
        "alteration_index": 0.88,
        "structural_score": 0.69,
        "proximity_km": 2.9,
        "manganese_grade": 47.0,
        "ore_thickness": 8.1,
        "bulk_density": 2.45,
        "sample_count": 30,
        "drilling_success": 0.90,
    },
    {
        "zone_id": "Z-06",
        "name": "River Terrace",
        "latitude": 20.42,
        "longitude": 84.17,
        "radius_km": 1.8,
        "lithology": "Alluvium",
        "alteration_index": 0.49,
        "structural_score": 0.52,
        "proximity_km": 1.4,
        "manganese_grade": 22.0,
        "ore_thickness": 3.8,
        "bulk_density": 2.25,
        "sample_count": 12,
        "drilling_success": 0.60,
    },
    {
        "zone_id": "Z-07",
        "name": "Hilltop",
        "latitude": 20.56,
        "longitude": 84.11,
        "radius_km": 1.3,
        "lithology": "Schist",
        "alteration_index": 0.71,
        "structural_score": 0.83,
        "proximity_km": 3.4,
        "manganese_grade": 35.0,
        "ore_thickness": 5.8,
        "bulk_density": 2.36,
        "sample_count": 20,
        "drilling_success": 0.79,
    },
    {
        "zone_id": "Z-08",
        "name": "Lowland",
        "latitude": 20.39,
        "longitude": 84.10,
        "radius_km": 2.0,
        "lithology": "Alluvium",
        "alteration_index": 0.44,
        "structural_score": 0.48,
        "proximity_km": 2.1,
        "manganese_grade": 19.0,
        "ore_thickness": 3.1,
        "bulk_density": 2.22,
        "sample_count": 10,
        "drilling_success": 0.55,
    },
    {
        "zone_id": "Z-09",
        "name": "Drill Core",
        "latitude": 20.50,
        "longitude": 84.16,
        "radius_km": 1.0,
        "lithology": "Band Hematite",
        "alteration_index": 0.79,
        "structural_score": 0.66,
        "proximity_km": 1.6,
        "manganese_grade": 41.0,
        "ore_thickness": 6.9,
        "bulk_density": 2.41,
        "sample_count": 24,
        "drilling_success": 0.85,
    },
    {
        "zone_id": "Z-10",
        "name": "New Block",
        "latitude": 20.47,
        "longitude": 84.18,
        "radius_km": 1.5,
        "lithology": "Laterite",
        "alteration_index": 0.62,
        "structural_score": 0.70,
        "proximity_km": 0.9,
        "manganese_grade": 33.0,
        "ore_thickness": 5.5,
        "bulk_density": 2.34,
        "sample_count": 16,
        "drilling_success": 0.76,
    },
    {
        "zone_id": "Z-11",
        "name": "Southern Transition",
        "latitude": 20.41,
        "longitude": 84.07,
        "radius_km": 1.7,
        "lithology": "Quartzite",
        "alteration_index": 0.55,
        "structural_score": 0.60,
        "proximity_km": 2.7,
        "manganese_grade": 27.0,
        "ore_thickness": 4.8,
        "bulk_density": 2.30,
        "sample_count": 14,
        "drilling_success": 0.70,
    },
    {
        "zone_id": "Z-12",
        "name": "North Extension",
        "latitude": 20.54,
        "longitude": 84.15,
        "radius_km": 1.2,
        "lithology": "Laterite",
        "alteration_index": 0.73,
        "structural_score": 0.76,
        "proximity_km": 1.2,
        "manganese_grade": 39.0,
        "ore_thickness": 6.4,
        "bulk_density": 2.39,
        "sample_count": 21,
        "drilling_success": 0.83,
    },
]


def _clip(value: float, low: float, high: float) -> float:
    return float(min(high, max(low, value)))


def build_zones() -> list[dict[str, Any]]:
    return [dict(zone) for zone in ZONE_DEFINITIONS]


def build_samples(zones: list[dict[str, Any]]) -> list[dict[str, Any]]:
    rng = np.random.default_rng(SEED)
    samples: list[dict[str, Any]] = []

    for zone in zones:
        for _ in range(20):
            alteration = _clip(zone["alteration_index"] + rng.normal(0, 0.05), 0, 1)
            structural = _clip(zone["structural_score"] + rng.normal(0, 0.05), 0, 1)
            proximity = _clip(max(0.1, zone["proximity_km"] + rng.normal(0, 0.15)), 0.05, 5)
            grade = _clip(zone["manganese_grade"] + rng.normal(0, 4), 5, 70)
            thickness = _clip(zone["ore_thickness"] + rng.normal(0, 0.8), 0.5, 20)
            density = _clip(zone["bulk_density"] + rng.normal(0, 0.05), 1.5, 3.2)
            count = max(1, int(round(zone["sample_count"] + rng.normal(0, 3))))
            success = _clip(zone["drilling_success"] + rng.normal(0, 0.05), 0, 1)

            score = (
                0.28 * alteration
                + 0.24 * structural
                + 0.22 * (1 - min(proximity, 3) / 3)
                + 0.16 * min(grade / 60, 1)
                + 0.10 * min(thickness / 10, 1)
                + 0.05 * success
                + rng.normal(0, 0.06)
            )

            samples.append(
                {
                    "zone_id": zone["zone_id"],
                    "alteration_index": round(alteration, 4),
                    "structural_score": round(structural, 4),
                    "proximity_km": round(proximity, 4),
                    "manganese_grade": round(grade, 3),
                    "ore_thickness": round(thickness, 3),
                    "bulk_density": round(density, 4),
                    "sample_count": count,
                    "drilling_success": round(success, 4),
                    "high_prospectivity": int(score > 0.50),
                }
            )

    return samples


def _add_months(start: datetime, months: int) -> datetime:
    month_index = start.month - 1 + months
    year = start.year + month_index // 12
    month = month_index % 12 + 1
    return datetime(year, month, 1)


def build_production() -> list[dict[str, Any]]:
    rng = np.random.default_rng(SEED + 1)
    rows: list[dict[str, Any]] = []

    for index in range(84):
        date = _add_months(datetime(2020, 1, 1), index)
        planned = int(
            round(
                (
                    100_000 * (0.94 + 0.08 * math.sin(index / 3.2))
                    + rng.normal(0, 2_500)
                )
                / 1_000
            )
            * 1_000
        )
        availability = _clip(
            0.86 + 0.05 * math.sin(index / 5) + rng.normal(0, 0.025), 0.78, 0.97
        )
        rainfall = _clip(
            180 + 90 * math.sin(index / 4.1) + rng.normal(0, 45), 30, 420
        )
        delay = _clip(
            2.2 + 1.8 * max(0.0, math.sin(index / 6)) + rng.normal(0, 1.0), 0, 6
        )
        ore = int(_clip(round(2 + rng.normal(0, 0.6)), 1, 3))
        downtime = _clip(
            8 + 18 * max(0.0, math.sin(index / 7)) + rng.normal(0, 6), 1, 60
        )
        maintenance = int(rng.integers(0, 3))

        efficiency = (
            0.66
            + 0.24 * availability
            + 0.08 * (1 - min(rainfall, 400) / 400)
            - 0.10 * (min(delay, 4) / 4)
            + 0.06 * (ore - 1) / 2
            + rng.normal(0, 0.025)
        )
        actual = int(round(planned * _clip(efficiency, 0.55, 1.05) / 100) * 100)

        rows.append(
            {
                "date": date.strftime("%Y-%m"),
                "planned_production": planned,
                "actual_production": actual,
                "equipment_availability": round(availability, 4),
                "rainfall_mm": round(rainfall, 1),
                "blasting_delay_hours": round(delay, 2),
                "ore_availability": ore,
                "downtime_hours": round(downtime, 1),
                "maintenance_events": maintenance,
            }
        )

    return rows


def build_demo_inputs() -> dict[str, Any]:
    return {
        "planned_production": 100_000,
        "equipment_availability": 0.87,
        "rainfall_mm": 260,
        "blasting_delay_hours": 12,
        "ore_availability": 2,
        "downtime_hours": 6,
        "maintenance_events": 0,
    }


EQUIPMENT_TYPE_CODES = {
    "excavator": 0,
    "dump_truck": 1,
    "hydraulic_shovel": 2,
    "drill_rig": 3,
    "loader": 4,
}

CURRENT_EQUIPMENT = [
    {
        "equipment_id": "EX-001",
        "name": "Excavator EX-001",
        "equipment_type": "excavator",
        "operating_hours": 8420,
        "downtime_hours": 18,
        "maintenance_overdue": 1,
        "failure_history": 4,
        "utilization_rate": 0.72,
        "age_years": 7,
        "last_maintenance_days": 96,
    },
    {
        "equipment_id": "DT-002",
        "name": "Dump Truck DT-002",
        "equipment_type": "dump_truck",
        "operating_hours": 6100,
        "downtime_hours": 6,
        "maintenance_overdue": 0,
        "failure_history": 1,
        "utilization_rate": 0.88,
        "age_years": 4,
        "last_maintenance_days": 32,
    },
    {
        "equipment_id": "SH-003",
        "name": "Hydraulic Shovel SH-003",
        "equipment_type": "hydraulic_shovel",
        "operating_hours": 7250,
        "downtime_hours": 11,
        "maintenance_overdue": 1,
        "failure_history": 2,
        "utilization_rate": 0.81,
        "age_years": 6,
        "last_maintenance_days": 58,
    },
    {
        "equipment_id": "DR-004",
        "name": "Drill Rig DR-004",
        "equipment_type": "drill_rig",
        "operating_hours": 3900,
        "downtime_hours": 4,
        "maintenance_overdue": 0,
        "failure_history": 0,
        "utilization_rate": 0.90,
        "age_years": 3,
        "last_maintenance_days": 14,
    },
    {
        "equipment_id": "LD-005",
        "name": "Loader LD-005",
        "equipment_type": "loader",
        "operating_hours": 5400,
        "downtime_hours": 9,
        "maintenance_overdue": 1,
        "failure_history": 2,
        "utilization_rate": 0.84,
        "age_years": 5,
        "last_maintenance_days": 47,
    },
    {
        "equipment_id": "EX-006",
        "name": "Excavator EX-006",
        "equipment_type": "excavator",
        "operating_hours": 3100,
        "downtime_hours": 3,
        "maintenance_overdue": 0,
        "failure_history": 1,
        "utilization_rate": 0.93,
        "age_years": 2,
        "last_maintenance_days": 9,
    },
]


def _equipment_risk(row: dict[str, Any]) -> float:
    return (
        0.30 * (row["operating_hours"] / 9_500)
        + 0.22 * (min(row["downtime_hours"], 80) / 80)
        + 0.20 * float(row["maintenance_overdue"])
        + 0.18 * min(row["failure_history"] / 5, 1)
        + 0.10 * (1 - row["utilization_rate"])
    )


def build_equipment() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    rng = np.random.default_rng(SEED + 2)
    samples: list[dict[str, Any]] = []

    for _ in range(72):
        equipment_type = str(rng.choice(list(EQUIPMENT_TYPE_CODES)))
        hours = float(rng.uniform(600, 9_500))
        downtime = float(_clip(rng.exponential(14), 0, 120))
        overdue = int(rng.random() < 0.35)
        failures = int(rng.poisson(1.4))
        utilization = _clip(rng.normal(0.84, 0.08), 0.55, 1.0)
        age = int(rng.integers(1, 13))
        last_maintenance = int(rng.integers(5, 181))
        risk = _equipment_risk(
            {
                "operating_hours": hours,
                "downtime_hours": downtime,
                "maintenance_overdue": overdue,
                "failure_history": failures,
                "utilization_rate": utilization,
            }
        ) + float(rng.normal(0, 0.04))

        samples.append(
            {
                "equipment_id": f"S-{len(samples) + 1:03d}",
                "name": f"Unit {len(samples) + 1}",
                "equipment_type": equipment_type,
                "equipment_type_code": EQUIPMENT_TYPE_CODES[equipment_type],
                "operating_hours": int(round(hours)),
                "downtime_hours": round(downtime, 1),
                "maintenance_overdue": overdue,
                "failure_history": failures,
                "utilization_rate": round(utilization, 4),
                "age_years": age,
                "last_maintenance_days": last_maintenance,
                "high_downtime_risk": int(risk > 0.45),
            }
        )

    current: list[dict[str, Any]] = []
    for asset in CURRENT_EQUIPMENT:
        row = dict(asset)
        row["equipment_type_code"] = EQUIPMENT_TYPE_CODES[asset["equipment_type"]]
        row["high_downtime_risk"] = int(_equipment_risk(row) > 0.45)
        current.append(row)

    return current, samples + current


def build_satellite() -> dict[str, Any]:
    rng = np.random.default_rng(SEED + 3)
    rows, cols = 8, 8
    lat0, lon0 = 20.44, 84.06
    dlat, dlon = 0.06 / rows, 0.10 / cols
    grid: list[dict[str, Any]] = []

    for row_index in range(rows):
        for col_index in range(cols):
            latitude = lat0 + (row_index + 0.5) * dlat
            longitude = lon0 + (col_index + 0.5) * dlon
            ndvi_target = _clip(
                0.74
                - 0.16 * abs(row_index - 3.5) / 4
                + 0.05 * math.sin(col_index / 1.7)
                + rng.normal(0, 0.025),
                0.35,
                0.90,
            )
            ndmi_target = _clip(
                0.34
                - 0.10 * abs(row_index - 3.5) / 4
                + rng.normal(0, 0.03),
                -0.10,
                0.70,
            )
            red = _clip(
                0.05 + (1 - ndvi_target) * 0.18 + rng.normal(0, 0.008),
                0.01,
                0.40,
            )
            nir = _clip(red + 0.24 + ndvi_target * 0.35, 0.10, 1.0)
            swir = _clip(nir * (1 - 0.35 * ndmi_target) + 0.04, 0.05, 1.0)
            ndvi = (nir - red) / (nir + red)
            ndmi = (nir - swir) / (nir + swir)

            grid.append(
                {
                    "latitude": round(latitude, 6),
                    "longitude": round(longitude, 6),
                    "red": round(red, 5),
                    "nir": round(nir, 5),
                    "swir": round(swir, 5),
                    "ndvi": round(ndvi, 4),
                    "ndmi": round(ndmi, 4),
                    "rainfall_mm": round(
                        _clip(120 + 40 * math.sin(row_index / 2) + rng.normal(0, 15), 20, 300),
                        1,
                    ),
                    "soil_moisture": round(
                        _clip(
                            0.28 + 0.12 * (1 - ndvi_target) + rng.normal(0, 0.02),
                            0.05,
                            0.70,
                        ),
                        4,
                    ),
                    "land_surface_temp_c": round(
                        _clip(
                            28 + 8 * (1 - ndvi_target) + rng.normal(0, 0.8),
                            15,
                            50,
                        ),
                        2,
                    ),
                    "elevation_m": int(
                        round(120 + 25 * abs(row_index - 3.5) + rng.normal(0, 3))
                    ),
                    "slope_deg": round(
                        _clip(
                            4 + 10 * abs(row_index - 3.5) / 4 + rng.normal(0, 1),
                            0,
                            30,
                        ),
                        2,
                    ),
                    "cloud_cover_pct": int(rng.integers(0, 35)),
                }
            )

    def summary(key: str) -> dict[str, float]:
        values = [cell[key] for cell in grid]
        return {
            "mean": round(float(np.mean(values)), 4),
            "min": round(float(np.min(values)), 4),
            "max": round(float(np.max(values)), 4),
        }

    return {
        "date": "2026-12-10",
        "location": MINE["location"],
        "grid": grid,
        "summary": {
            "ndvi": summary("ndvi"),
            "ndmi": summary("ndmi"),
            "rainfall_mm": summary("rainfall_mm"),
            "soil_moisture": summary("soil_moisture"),
            "land_surface_temp_c": summary("land_surface_temp_c"),
            "elevation_m": summary("elevation_m"),
            "slope_deg": summary("slope_deg"),
        },
        "note": "Synthetic indicators generated for the prototype. They are environmental context, not proof of subsurface manganese grade or reserve tonnage.",
    }


def build_dataset() -> dict[str, Any]:
    zones = build_zones()
    samples = build_samples(zones)
    production_history = build_production()
    demo_inputs = build_demo_inputs()
    current_equipment, equipment_samples = build_equipment()

    return {
        "mine": MINE,
        "zones": zones,
        "zone_samples": samples,
        "production_history": production_history,
        "demo_inputs": demo_inputs,
        "equipment_current": current_equipment,
        "equipment_samples": equipment_samples,
        "satellite": build_satellite(),
    }
