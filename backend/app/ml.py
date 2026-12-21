from __future__ import annotations

from typing import Any

import numpy as np
import xgboost as xgb
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.model_selection import KFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

try:
    import shap
except Exception:
    shap = None

from .synthetic_data import build_dataset


def _classification_metrics(
    y_true: np.ndarray, y_pred: np.ndarray, y_prob: np.ndarray
) -> dict[str, float | None]:
    metrics: dict[str, float | None] = {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision": round(
            float(precision_score(y_true, y_pred, zero_division=0)), 4
        ),
        "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
        "roc_auc": None,
    }
    if len(np.unique(y_true)) > 1:
        metrics["roc_auc"] = round(float(roc_auc_score(y_true, y_prob)), 4)
    return metrics


def _regression_metrics(
    y_true: np.ndarray, y_pred: np.ndarray
) -> dict[str, float | None]:
    errors = y_pred - y_true
    mae = float(np.mean(np.abs(errors)))
    rmse = float(np.sqrt(np.mean(np.square(errors))))
    mask = np.abs(y_true) > 1e-9
    mape = (
        float(np.mean(np.abs(errors[mask] / y_true[mask])) * 100)
        if np.any(mask)
        else None
    )
    return {
        "mae": round(mae, 2),
        "rmse": round(rmse, 2),
        "mape": round(mape, 2) if mape is not None else None,
    }


class ProspectivityModel:
    FEATURES = (
        "alteration_index",
        "structural_score",
        "proximity_km",
        "manganese_grade",
        "ore_thickness",
        "bulk_density",
        "sample_count",
        "drilling_success",
    )

    def __init__(self) -> None:
        self.model: RandomForestClassifier | None = None
        self.metrics: dict[str, Any] = {}

    def _matrix(self, samples: list[dict[str, Any]]) -> np.ndarray:
        return np.asarray(
            [[sample[f] for f in self.FEATURES] for sample in samples], dtype=float
        )

    def fit(
        self, samples: list[dict[str, Any]], groups: list[str]
    ) -> None:
        X = self._matrix(samples)
        y = np.asarray([sample["high_prospectivity"] for sample in samples])
        group_array = np.asarray(groups)

        n_splits = min(3, len(set(group_array)))
        if n_splits >= 2:
            try:
                splitter = StratifiedGroupKFold(
                    n_splits=n_splits, shuffle=True, random_state=7
                )
                splits = list(splitter.split(X, y, group_array))
            except Exception:
                splitter = KFold(n_splits=n_splits, shuffle=True, random_state=7)
                splits = list(splitter.split(X, y))

            oof_pred = np.zeros(len(y), dtype=int)
            oof_prob = np.zeros(len(y))
            for train_index, test_index in splits:
                model = RandomForestClassifier(
                    n_estimators=350,
                    max_depth=5,
                    min_samples_leaf=8,
                    class_weight="balanced",
                    random_state=7,
                    n_jobs=1,
                )
                model.fit(X[train_index], y[train_index])
                oof_pred[test_index] = model.predict(X[test_index])
                probabilities = model.predict_proba(X[test_index])
                classes = list(model.classes_)
                positive_index = classes.index(1) if 1 in classes else 0
                oof_prob[test_index] = probabilities[:, positive_index]

            self.metrics = _classification_metrics(y, oof_pred, oof_prob)

        self.model = RandomForestClassifier(
            n_estimators=450,
            max_depth=5,
            min_samples_leaf=8,
            class_weight="balanced",
            random_state=7,
            n_jobs=1,
        )
        self.model.fit(X, y)

    def predict_zones(self, zones: list[dict[str, Any]]) -> list[dict[str, Any]]:
        if self.model is None:
            return [dict(zone, prospectivity_score=50.0, prospectivity_level="Medium") for zone in zones]

        X = np.asarray(
            [[zone[f] for f in self.FEATURES] for zone in zones], dtype=float
        )
        probabilities = self.model.predict_proba(X)[:, 1]
        results: list[dict[str, Any]] = []

        for zone, probability in zip(zones, probabilities):
            item = dict(zone)
            item["prospectivity_score"] = round(float(probability) * 100, 1)
            item["prospectivity_level"] = (
                "High" if probability >= 0.75 else "Medium" if probability >= 0.40 else "Low"
            )
            item["confidence"] = round(float(max(probability, 1 - probability)) * 100, 1)
            results.append(item)

        return results


def production_row(inputs: dict[str, Any]) -> np.ndarray:
    return np.asarray(
        [
            float(inputs.get("planned_production", 100_000)),
            float(np.clip(inputs.get("equipment_availability", 0.87), 0, 1)),
            float(max(0.0, inputs.get("rainfall_mm", 260))),
            float(max(0.0, inputs.get("blasting_delay_hours", 2))),
            int(np.clip(inputs.get("ore_availability", 2), 1, 3)),
            float(max(0.0, inputs.get("downtime_hours", 6))),
            int(max(0, inputs.get("maintenance_events", 0))),
        ],
        dtype=float,
    )


class ProductionModel:
    FEATURES = (
        "planned_production",
        "equipment_availability",
        "rainfall_mm",
        "blasting_delay_hours",
        "ore_availability",
        "downtime_hours",
        "maintenance_events",
    )

    FEATURE_LABELS = {
        "planned_production": "Planned production",
        "equipment_availability": "Equipment availability",
        "rainfall_mm": "Rainfall",
        "blasting_delay_hours": "Blasting delay",
        "ore_availability": "Ore availability",
        "downtime_hours": "Downtime hours",
        "maintenance_events": "Maintenance events",
    }

    def __init__(self) -> None:
        self.model: xgb.XGBRegressor | None = None
        self.means: np.ndarray | None = None
        self.metrics: dict[str, float | None] = {}

    def _row(self, inputs: dict[str, Any]) -> np.ndarray:
        return production_row(inputs)

    def _matrix(self, rows: list[dict[str, Any]]) -> np.ndarray:
        return np.asarray([self._row(row) for row in rows], dtype=float)

    def fit(self, history: list[dict[str, Any]]) -> None:
        X = self._matrix(history)
        y = np.asarray([row["actual_production"] for row in history], dtype=float)
        split = int(len(X) * 0.8)

        if split >= 2 and split < len(X):
            model = xgb.XGBRegressor(
                n_estimators=350,
                max_depth=4,
                learning_rate=0.04,
                subsample=0.9,
                colsample_bytree=0.9,
                random_state=7,
                objective="reg:squarederror",
            )
            model.fit(X[:split], y[:split])
            predictions = model.predict(X[split:])
            self.metrics = _regression_metrics(y[split:], predictions)

        self.model = xgb.XGBRegressor(
            n_estimators=450,
            max_depth=4,
            learning_rate=0.04,
            subsample=0.9,
            colsample_bytree=0.9,
            random_state=7,
            objective="reg:squarederror",
        )
        self.model.fit(X, y)
        self.means = X.mean(axis=0)

    def forecast(self, inputs: dict[str, Any]) -> float:
        if self.model is None:
            return float(inputs.get("planned_production", 100_000)) * 0.85
        return float(self.model.predict(self._row(inputs).reshape(1, -1))[0])

    def explain(self, inputs: dict[str, Any]) -> list[dict[str, Any]]:
        if self.model is None:
            return []

        row = self._row(inputs).reshape(1, -1)
        contributions: np.ndarray | None = None

        if shap is not None:
            try:
                explainer = shap.TreeExplainer(self.model)
                values = explainer.shap_values(row)
                if isinstance(values, list):
                    values = values[0]
                values = np.asarray(values)
                if values.ndim == 2:
                    values = values[0] if values.shape[0] == 1 else values.flatten()
                if values.size == len(self.FEATURES):
                    contributions = values.flatten()
            except Exception:
                contributions = None

        if contributions is None or contributions.size != len(self.FEATURES):
            if self.means is None:
                return []
            contributions = self.model.feature_importances_ * (row[0] - self.means)

        factors = [
            {
                "feature": feature,
                "label": self.FEATURE_LABELS.get(feature, feature),
                "contribution": round(float(value), 1),
                "direction": "increases" if value >= 0 else "decreases",
            }
            for feature, value in zip(self.FEATURES, contributions)
        ]
        factors.sort(key=lambda factor: abs(factor["contribution"]), reverse=True)
        return factors[:6]


class ShortfallModel:
    FEATURES = ProductionModel.FEATURES

    def __init__(self) -> None:
        self.model: Pipeline | None = None
        self.metrics: dict[str, float | None] = {}

    def _row(self, inputs: dict[str, Any]) -> np.ndarray:
        return production_row(inputs)

    def _matrix(self, rows: list[dict[str, Any]]) -> np.ndarray:
        return np.asarray([self._row(row) for row in rows], dtype=float)

    def fit(self, history: list[dict[str, Any]]) -> None:
        X = self._matrix(history)
        y = np.asarray(
            [
                int(row["actual_production"] < row["planned_production"] * 0.90)
                for row in history
            ]
        )
        split = int(len(X) * 0.8)

        if split >= 2 and split < len(X):
            model = Pipeline(
                [
                    ("scaler", StandardScaler()),
                    (
                        "classifier",
                        LogisticRegression(
                            max_iter=2_000,
                            C=50,
                            class_weight="balanced",
                        ),
                    ),
                ]
            )
            model.fit(X[:split], y[:split])
            predictions = model.predict(X[split:])
            probabilities = model.predict_proba(X[split:])
            classes = list(model.classes_)
            positive_index = classes.index(1) if 1 in classes else 0
            self.metrics = _classification_metrics(
                y[split:], predictions, probabilities[:, positive_index]
            )

        self.model = Pipeline(
            [
                ("scaler", StandardScaler()),
                (
                    "classifier",
                    LogisticRegression(
                        max_iter=2_000,
                        C=50,
                        class_weight="balanced",
                    ),
                ),
            ]
        )
        self.model.fit(X, y)

    def risk(self, inputs: dict[str, Any]) -> dict[str, float | str]:
        if self.model is None:
            return {"risk_score": 0.5, "risk_level": "Medium"}
        probability = float(self.model.predict_proba(self._row(inputs).reshape(1, -1))[0, 1])
        return {
            "risk_score": round(probability, 4),
            "risk_level": "High" if probability >= 0.66 else "Medium" if probability >= 0.40 else "Low",
        }


class EquipmentModel:
    FEATURES = (
        "equipment_type_code",
        "operating_hours",
        "downtime_hours",
        "maintenance_overdue",
        "failure_history",
        "utilization_rate",
        "age_years",
        "last_maintenance_days",
    )

    def __init__(self) -> None:
        self.model: RandomForestClassifier | None = None
        self.metrics: dict[str, float | None] = {}

    def _matrix(self, assets: list[dict[str, Any]]) -> np.ndarray:
        return np.asarray(
            [[asset[f] for f in self.FEATURES] for asset in assets], dtype=float
        )

    def fit(self, samples: list[dict[str, Any]]) -> None:
        X = self._matrix(samples)
        y = np.asarray([sample["high_downtime_risk"] for sample in samples])
        split = int(len(X) * 0.8)

        if split >= 2 and split < len(X):
            model = RandomForestClassifier(
                n_estimators=350,
                max_depth=7,
                min_samples_leaf=2,
                class_weight="balanced",
                random_state=7,
                n_jobs=1,
            )
            model.fit(X[:split], y[:split])
            predictions = model.predict(X[split:])
            probabilities = model.predict_proba(X[split:])
            classes = list(model.classes_)
            positive_index = classes.index(1) if 1 in classes else 0
            self.metrics = _classification_metrics(
                y[split:], predictions, probabilities[:, positive_index]
            )

        self.model = RandomForestClassifier(
            n_estimators=450,
            max_depth=8,
            min_samples_leaf=2,
            class_weight="balanced",
            random_state=7,
            n_jobs=1,
        )
        self.model.fit(X, y)

    def predict(self, assets: list[dict[str, Any]]) -> list[dict[str, Any]]:
        if self.model is None:
            return [dict(asset, downtime_risk_score=50.0, downtime_risk_level="Medium") for asset in assets]

        X = self._matrix(assets)
        probabilities = self.model.predict_proba(X)[:, 1]
        results: list[dict[str, Any]] = []

        for asset, probability in zip(assets, probabilities):
            item = dict(asset)
            item["downtime_risk_score"] = round(float(probability) * 100, 1)
            item["downtime_risk_level"] = (
                "High" if probability >= 0.65 else "Medium" if probability >= 0.40 else "Low"
            )
            issues: list[str] = []
            if asset["maintenance_overdue"]:
                issues.append("Maintenance overdue")
            if asset["failure_history"] >= 3:
                issues.append("Multiple failures in 12 months")
            if asset["operating_hours"] >= 7_000:
                issues.append("High operating hours")
            if asset["downtime_hours"] >= 12:
                issues.append("Elevated downtime")
            if not issues:
                issues.append("No major anomalies detected")

            item["issues"] = issues
            item["maintenance_alert"] = bool(
                asset["maintenance_overdue"]
                or asset["failure_history"] >= 3
                or asset["downtime_hours"] >= 12
            )
            results.append(item)

        return sorted(results, key=lambda item: item["downtime_risk_score"], reverse=True)


def initialize_models() -> dict[str, Any]:
    data = build_dataset()

    prospectivity = ProspectivityModel()
    prospectivity.fit(
        data["zone_samples"],
        [sample["zone_id"] for sample in data["zone_samples"]],
    )

    production = ProductionModel()
    production.fit(data["production_history"])

    shortfall = ShortfallModel()
    shortfall.fit(data["production_history"])

    equipment = EquipmentModel()
    equipment.fit(data["equipment_samples"])

    return {
        "data": data,
        "prospectivity": prospectivity,
        "production": production,
        "shortfall": shortfall,
        "equipment": equipment,
    }
