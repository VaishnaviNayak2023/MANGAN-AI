import { useState } from "react";
import type { FormEvent } from "react";
import { forecastProduction } from "../api";
import { FactorList } from "../components/FactorList";
import { MetricsCard } from "../components/MetricsCard";
import { ProductionChart } from "../components/ProductionChart";
import { RiskBadge } from "../components/RiskBadge";
import type { Dashboard, Forecast, ForecastInput } from "../types";
import { formatPercent, formatTonnes } from "../utils";

interface ProductionProps {
  data: Dashboard;
  onRefresh: () => void;
}

const EMPTY_FORM: ForecastInput = {
  planned_production: 100_000,
  equipment_availability: 0.87,
  rainfall_mm: 260,
  blasting_delay_hours: 12,
  ore_availability: 2,
  downtime_hours: 6,
  maintenance_events: 0,
};

export function Production({ data, onRefresh }: ProductionProps) {
  const [form, setForm] = useState<ForecastInput>({
    ...EMPTY_FORM,
    ...data.production.forecast.inputs,
  });
  const [forecast, setForecast] = useState<Forecast>(data.production.forecast);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  function updateField<K extends keyof ForecastInput>(key: K, value: number) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function runForecast() {
    setBusy(true);
    setNotice("");

    try {
      const result = await forecastProduction({
        planned_production: Number(form.planned_production),
        equipment_availability: Number(form.equipment_availability),
        rainfall_mm: Number(form.rainfall_mm),
        blasting_delay_hours: Number(form.blasting_delay_hours),
        ore_availability: Number(form.ore_availability),
        downtime_hours: Number(form.downtime_hours),
        maintenance_events: Number(form.maintenance_events),
      });
      setForecast(result);
      setNotice("Forecast generated with the current inputs.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Forecast request failed.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runForecast();
  }

  return (
    <>
      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Forecast inputs</h2>
              <p className="card-sub">Adjust operating conditions and run the production model</p>
            </div>
          </div>
          <form className="card-body form-grid" onSubmit={submit}>
            <label>
              Planned production (t)
              <input
                type="number"
                min="1"
                step="1000"
                value={form.planned_production}
                onChange={(event) => updateField("planned_production", Number(event.target.value))}
              />
            </label>
            <label>
              Equipment availability
              <input
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={form.equipment_availability}
                onChange={(event) => updateField("equipment_availability", Number(event.target.value))}
              />
            </label>
            <label>
              Rainfall (mm)
              <input
                type="number"
                min="0"
                step="1"
                value={form.rainfall_mm}
                onChange={(event) => updateField("rainfall_mm", Number(event.target.value))}
              />
            </label>
            <label>
              Blasting delay (hours)
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.blasting_delay_hours}
                onChange={(event) => updateField("blasting_delay_hours", Number(event.target.value))}
              />
            </label>
            <label>
              Ore availability
              <select
                value={form.ore_availability}
                onChange={(event) => updateField("ore_availability", Number(event.target.value))}
              >
                <option value={1}>Low</option>
                <option value={2}>Medium</option>
                <option value={3}>High</option>
              </select>
            </label>
            <label>
              Downtime hours
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.downtime_hours}
                onChange={(event) => updateField("downtime_hours", Number(event.target.value))}
              />
            </label>
            <label className="span-2">
              Maintenance events
              <input
                type="number"
                min="0"
                step="1"
                value={form.maintenance_events}
                onChange={(event) => updateField("maintenance_events", Number(event.target.value))}
              />
            </label>
            <div className="form-actions span-2">
              <button type="button" onClick={runForecast} disabled={busy}>
                {busy ? "Forecasting..." : "Forecast production"}
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setForm({ ...EMPTY_FORM, ...data.production.forecast.inputs });
                  setForecast(data.production.forecast);
                  setNotice("Demo inputs restored.");
                }}
              >
                Reset demo
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Forecast result</h2>
              <p className="card-sub">Production forecast and shortfall risk</p>
            </div>
            <RiskBadge level={forecast.risk_level} />
          </div>
          <div className="card-body">
            <div className="result-grid">
              <div>
                <span>Forecast production</span>
                <strong>{formatTonnes(forecast.forecast_production)} t</strong>
                <em>Target {formatTonnes(forecast.target_production)} t</em>
              </div>
              <div>
                <span>Shortfall</span>
                <strong>{formatTonnes(forecast.shortfall_tonnes)} t</strong>
                <em>{forecast.shortfall_percent.toFixed(1)}% of plan</em>
              </div>
              <div>
                <span>Model risk score</span>
                <strong>{forecast.model_risk_score.toFixed(3)}</strong>
                <em>{forecast.model_risk_level} classifier output</em>
              </div>
              <div>
                <span>Target achievement</span>
                <strong>{formatPercent(forecast.forecast_production / forecast.target_production)}</strong>
                <em>Monthly plan</em>
              </div>
            </div>

            <div className="factor-block">
              <div className="factor-head">
                <span>Contributing factors</span>
              </div>
              <FactorList factors={forecast.contributing_factors} />
            </div>

            <div className="meta-list">
              <span>
                Production model: <strong>{forecast.production_model}</strong>
              </span>
              <span>
                Shortfall model: <strong>{forecast.shortfall_model}</strong>
              </span>
            </div>
            {notice ? <p className="notice">{notice}</p> : null}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Production history and forecast</h2>
            <p className="card-sub">Actual output, plan, and the current forecast scenario</p>
          </div>
          <button type="button" className="link-button" onClick={onRefresh}>
            Refresh dashboard
          </button>
        </div>
        <ProductionChart history={data.production.history} forecast={forecast} />
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Model metrics</h2>
              <p className="card-sub">Temporal hold-out evaluation</p>
            </div>
          </div>
          <div className="card-body">
            <MetricsCard metrics={data.model_metrics.production} />
            <MetricsCard metrics={data.model_metrics.shortfall} />
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Historical records</h2>
              <p className="card-sub">Latest 24 months</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Planned</th>
                  <th>Actual</th>
                  <th>Availability</th>
                  <th>Rainfall</th>
                  <th>Delay</th>
                  <th>Ore</th>
                  <th>Downtime</th>
                </tr>
              </thead>
              <tbody>
                {data.production.history.slice(-24).map((row) => (
                  <tr key={row.date}>
                    <td>{row.date}</td>
                    <td>{formatTonnes(row.planned_production)}</td>
                    <td>{formatTonnes(row.actual_production)}</td>
                    <td>{(row.equipment_availability * 100).toFixed(1)}%</td>
                    <td>{row.rainfall_mm.toFixed(0)} mm</td>
                    <td>{row.blasting_delay_hours.toFixed(1)} h</td>
                    <td>{row.ore_availability}</td>
                    <td>{row.downtime_hours.toFixed(1)} h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
