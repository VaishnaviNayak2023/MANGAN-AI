import { useMemo, useState } from "react";
import type { Optimization, OptimizationInput } from "../types";
import { simulateOptimization } from "../api";
import { formatPercent, formatTonnes } from "../utils";

interface OptimizationPanelProps {
  initial: Optimization;
}

export function OptimizationPanel({ initial }: OptimizationPanelProps) {
  const [data, setData] = useState<Optimization>(initial);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const gain = useMemo(
    () => data.proposed_production - data.baseline_production,
    [data.proposed_production, data.baseline_production],
  );

  async function runScenario() {
    setBusy(true);
    setNotice("");
    const payload: OptimizationInput = {
      planned_production: data.target_production,
      forecast_production: data.baseline_production,
      target_production: data.target_production,
    };

    try {
      const result = await simulateOptimization(payload);
      setData(result);
      setNotice("Scenario refreshed with the current forecast.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Simulation failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>Production optimization scenario</h2>
          <p className="card-sub">Constraint-checked allocation and before-and-after simulation</p>
        </div>
        <button type="button" onClick={runScenario} disabled={busy}>
          {busy ? "Running..." : "Run scenario"}
        </button>
      </div>

      <div className="opt-body">
        <div className="opt-compare">
          <div>
            <span>Before</span>
            <strong>{formatTonnes(data.baseline_production)} t</strong>
            <em>{(data.target_achievement_before * 100).toFixed(1)}% of target</em>
          </div>
          <div className="opt-arrow">→</div>
          <div>
            <span>After scenario</span>
            <strong>{formatTonnes(data.proposed_production)} t</strong>
            <em>{(data.target_achievement_after * 100).toFixed(1)}% of target</em>
          </div>
        </div>

        <div className="opt-bars">
          <div>
            <span>Baseline</span>
            <div className="opt-track">
              <div
                className="opt-fill"
                style={{
                  width: `${Math.min(100, (data.baseline_production / data.target_production) * 100)}%`,
                }}
              />
            </div>
          </div>
          <div>
            <span>Proposed</span>
            <div className="opt-track">
              <div
                className="opt-fill proposed"
                style={{
                  width: `${Math.min(100, (data.proposed_production / data.target_production) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="opt-metrics">
          <div>
            <span>Equipment utilization</span>
            <strong>
              {formatPercent(data.utilization_before)} → {formatPercent(data.utilization_after)}
            </strong>
          </div>
          <div>
            <span>Target achievement</span>
            <strong>
              {formatPercent(data.target_achievement_before)} →{" "}
              {formatPercent(data.target_achievement_after)}
            </strong>
          </div>
          <div>
            <span>Expected gain</span>
            <strong>+{formatTonnes(gain)} t</strong>
          </div>
        </div>

        <div className="opt-columns">
          <div>
            <h3>Actions</h3>
            <ul>
              {data.actions.map((action) => (
                <li key={action.id}>
                  <span>{action.label}</span>
                  <strong>+{formatTonnes(action.allocated_gain_tonnes)} t</strong>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Constraints checked</h3>
            <ul>
              {data.constraints_checked.map((constraint) => (
                <li key={constraint.constraint}>
                  <span className="status-dot" />
                  <span>
                    {constraint.constraint}
                    <small>{constraint.note}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="opt-foot">
          <p className="note">{data.decision_support_note}</p>
          {notice ? <p className="notice">{notice}</p> : null}
        </div>
      </div>
    </section>
  );
}
