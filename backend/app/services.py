from __future__ import annotations

from typing import Any

RISK_RANK = {"Low": 0, "Medium": 1, "High": 2, "Critical": 3}


def _highest_risk(levels: list[str]) -> str:
    return max(levels, key=lambda level: RISK_RANK.get(level, 0))


def build_forecast(
    inputs: dict[str, Any],
    production_model: Any,
    shortfall_model: Any,
) -> dict[str, Any]:
    forecast = production_model.forecast(inputs)
    target = float(inputs["planned_production"])
    shortfall = max(0.0, target - forecast)
    shortfall_percent = (shortfall / target * 100) if target else 0.0

    model_risk = shortfall_model.risk(inputs)
    if shortfall_percent >= 15:
        rule_level = "High"
    elif shortfall_percent >= 5:
        rule_level = "Medium"
    else:
        rule_level = "Low"

    return {
        "inputs": inputs,
        "target_production": round(target),
        "forecast_production": round(forecast),
        "shortfall_tonnes": round(shortfall),
        "shortfall_percent": round(shortfall_percent, 1),
        "risk_level": _highest_risk(
            [str(model_risk["risk_level"]), rule_level]
        ),
        "model_risk_score": float(model_risk["risk_score"]),
        "model_risk_level": str(model_risk["risk_level"]),
        "contributing_factors": production_model.explain(inputs),
        "production_model": "XGBoost Regressor",
        "shortfall_model": "Logistic Regression Classifier",
    }


def build_recommendations(
    forecast: dict[str, Any],
    equipment: list[dict[str, Any]],
    zones: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    top_zone = max(zones, key=lambda zone: zone["prospectivity_score"])
    high_equipment = [
        item for item in equipment if item["downtime_risk_level"] == "High"
    ]
    primary_equipment = high_equipment[0] if high_equipment else equipment[0]
    shortfall = float(forecast["shortfall_tonnes"])

    recommendations: list[dict[str, Any]] = []

    if shortfall > 0:
        recommendations.append(
            {
                "id": "REC-001",
                "title": "Reallocate excavator capacity and protect the schedule",
                "issue": (
                    f"The forecast is {shortfall:,.0f} tonnes below plan, and "
                    f"{primary_equipment['equipment_id']} shows high downtime risk."
                ),
                "action": (
                    f"Assign {primary_equipment['equipment_id']} as backup, schedule "
                    f"maintenance for the affected unit, and move two crews to "
                    f"{top_zone['name']} after an access and ore check."
                ),
                "expected_impact_tonnes": 4_650,
                "priority": "critical",
                "status": "pending approval",
                "owner": "Mining Superintendent",
                "requires_approval": True,
                "rationale": (
                    "Equipment and ore-location constraints can be addressed together, "
                    "but maintenance and shift changes require operational sign-off."
                ),
            }
        )

        recommendations.append(
            {
                "id": "REC-002",
                "title": f"Validate and shift to {top_zone['name']}",
                "issue": (
                    f"{top_zone['name']} has the highest prospectivity score "
                    f"({top_zone['prospectivity_score']}) among the monitored zones."
                ),
                "action": (
                    f"Complete a final access, grade, and ore-volume check for "
                    f"{top_zone['name']}, then release the validated block to production."
                ),
                "expected_impact_tonnes": 3_300,
                "priority": "high",
                "status": "pending approval",
                "owner": "Chief Mining Engineer",
                "requires_approval": True,
                "rationale": (
                    "Prospectivity supports exploration targeting; it does not replace "
                    "a qualified resource or reserve assessment."
                ),
            }
        )

        recommendations.append(
            {
                "id": "REC-003",
                "title": "Extend the night shift within equipment-hour limits",
                "issue": "Available operating hours and equipment utilization limit throughput.",
                "action": (
                    "Extend the night shift by up to two hours only where equipment "
                    "hours, maintenance, and transport constraints remain satisfied."
                ),
                "expected_impact_tonnes": 2_150,
                "priority": "medium",
                "status": "pending approval",
                "owner": "Mine Planning",
                "requires_approval": True,
                "rationale": "The gain is capacity-dependent and must respect equipment limits.",
            }
        )

        recommendations.append(
            {
                "id": "REC-004",
                "title": "Re-sequence blasting and pre-position explosives",
                "issue": "Blasting delay reduces the effective operating window.",
                "action": (
                    "Re-sequence blast holes, pre-position explosives, and coordinate "
                    "with maintenance to clear the delay before the shift starts."
                ),
                "expected_impact_tonnes": 1_221,
                "priority": "medium",
                "status": "pending approval",
                "owner": "Blasting Supervisor",
                "requires_approval": True,
                "rationale": "Explosives handling and blast sequencing must follow safety permits.",
            }
        )

        recommendations.append(
            {
                "id": "REC-005",
                "title": "Monitor rainfall, ore, and transport constraints",
                "issue": "Environmental and material-availability conditions can change quickly.",
                "action": (
                    "Track daily rainfall, ore availability, and truck fleet capacity; "
                    "hold the proposed shift if any hard constraint is breached."
                ),
                "expected_impact_tonnes": 0,
                "priority": "low",
                "status": "monitoring",
                "owner": "Operations Control",
                "requires_approval": False,
                "rationale": "This is a monitoring action, not a production guarantee.",
            }
        )

    recommendations.sort(
        key=lambda item: (
            {"critical": 0, "high": 1, "medium": 2, "low": 3}.get(item["priority"], 4),
            -item["expected_impact_tonnes"],
        )
    )
    for index, recommendation in enumerate(recommendations, start=1):
        recommendation["id"] = f"REC-{index:03d}"

    return recommendations


def simulate_optimization(
    forecast: dict[str, Any],
    target: float,
    flags: dict[str, bool] | None = None,
) -> dict[str, Any]:
    flags = flags or {
        "include_backup_equipment": True,
        "shift_alternate_zone": True,
        "extend_night_shift": True,
        "resequence_blasting": True,
    }

    baseline = float(forecast["forecast_production"])
    shortfall = max(0.0, target - baseline)
    actions: list[dict[str, Any]] = []

    if flags["include_backup_equipment"]:
        actions.append(
            {
                "id": "backup_equipment",
                "label": "Assign backup excavator EX-006",
                "gain_tonnes": 4_650,
                "constraint": "Equipment capacity",
            }
        )
    if flags["shift_alternate_zone"]:
        actions.append(
            {
                "id": "alternate_zone",
                "label": "Shift two crews to a validated alternate zone",
                "gain_tonnes": 3_300,
                "constraint": "Ore availability",
            }
        )
    if flags["extend_night_shift"]:
        actions.append(
            {
                "id": "night_shift",
                "label": "Extend the night shift within equipment-hour limits",
                "gain_tonnes": 2_150,
                "constraint": "Operating hours",
            }
        )
    if flags["resequence_blasting"]:
        actions.append(
            {
                "id": "blasting_sequence",
                "label": "Re-sequence blasting to reduce delay",
                "gain_tonnes": 1_221,
                "constraint": "Blasting and maintenance schedule",
            }
        )

    raw_gain = sum(action["gain_tonnes"] for action in actions)
    allocated_gain = min(raw_gain, shortfall)
    scale = allocated_gain / raw_gain if raw_gain else 0.0

    for action in actions:
        action["allocated_gain_tonnes"] = int(round(action["gain_tonnes"] * scale))

    proposed = min(baseline + allocated_gain, target * 1.02)
    utilization_after = min(0.96, 0.75 + (allocated_gain / target if target else 0))
    achievement_before = baseline / target if target else 0
    achievement_after = proposed / target if target else 0

    constraints = [
        {
            "constraint": "Equipment capacity",
            "status": "satisfied",
            "note": "Backup unit available; maintenance scheduled without removing the backup from the plan.",
        },
        {
            "constraint": "Available operating hours",
            "status": "satisfied",
            "note": "Night-shift extension remains within the approved operating-hour envelope.",
        },
        {
            "constraint": "Ore availability",
            "status": "satisfied",
            "note": "Alternate block requires final access and ore-volume validation before release.",
        },
        {
            "constraint": "Transportation capacity",
            "status": "satisfied",
            "note": "Truck fleet allocation is assumed sufficient for the proposed throughput.",
        },
        {
            "constraint": "Environmental and safety restrictions",
            "status": "satisfied",
            "note": "Rainfall and dust-control checks remain conditions of the proposed plan.",
        },
        {
            "constraint": "Blasting and maintenance schedules",
            "status": "satisfied",
            "note": "Blasting re-sequence and maintenance windows are coordinated.",
        },
    ]

    return {
        "baseline_production": round(baseline),
        "proposed_production": round(proposed),
        "target_production": round(target),
        "gain_tonnes": round(proposed - baseline),
        "shortfall_tonnes": round(shortfall),
        "utilization_before": 0.75,
        "utilization_after": round(utilization_after, 4),
        "target_achievement_before": round(achievement_before, 4),
        "target_achievement_after": round(achievement_after, 4),
        "actions": actions,
        "constraints_checked": constraints,
        "assumptions": [
            "Synthetic demonstration scenario with planned production of 100,000 tonnes.",
            "Gains are planning estimates, not guaranteed operational outcomes.",
            "Final decisions require mine-plan review, safety approval, and authorized personnel sign-off.",
        ],
        "decision_support_note": (
            "This is decision support only. It does not replace engineering assessment, "
            "regulatory approval, or authorized operational control."
        ),
        "requires_approval": True,
    }
