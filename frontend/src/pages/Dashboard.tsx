import type { Dashboard } from "../types";
import { EquipmentTable } from "../components/EquipmentTable";
import { FactorList } from "../components/FactorList";
import { MapView } from "../components/MapView";
import { OptimizationPanel } from "../components/OptimizationPanel";
import { ProductionChart } from "../components/ProductionChart";
import { RecommendationsPanel } from "../components/RecommendationsPanel";
import { StatCard } from "../components/StatCard";
import { formatPercent, formatTonnes } from "../utils";

interface DashboardProps {
  data: Dashboard;
  onRefresh: () => void;
  onRegenerate: () => void;
  onNavigate: (page: string) => void;
}

export function Dashboard({
  data,
  onRefresh,
  onRegenerate,
  onNavigate,
}: DashboardProps) {
  const forecast = data.production.forecast;
  const topZones = [...data.zones]
    .sort((a, b) => b.prospectivity_score - a.prospectivity_score)
    .slice(0, 5);
  const factors = data.production.factors.slice(0, 4);
  const achievement = forecast.forecast_production / forecast.target_production;

  return (
    <>
      <section className="kpi-grid">
        <StatCard
          label="Forecast production"
          value={`${formatTonnes(forecast.forecast_production)} t`}
          hint={`Target ${formatTonnes(forecast.target_production)} t`}
        />
        <StatCard
          label="Shortfall"
          value={`${formatTonnes(forecast.shortfall_tonnes)} t`}
          hint={`${forecast.shortfall_percent.toFixed(1)}% below plan`}
        />
        <StatCard
          label="Target achievement"
          value={formatPercent(achievement)}
          hint="Forecast vs monthly target"
        />
        <StatCard
          label="Risk level"
          value={forecast.risk_level}
          hint="Shortfall classification"
          dark
        />
        <StatCard
          label="High-risk equipment"
          value={String(data.overview.high_risk_equipment)}
          hint="Assets above risk threshold"
        />
        <StatCard
          label="High-prospectivity zones"
          value={String(data.overview.high_prospectivity_zones)}
          hint={`Of ${data.overview.monitored_zones} monitored zones`}
        />
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Mineral prospectivity</h2>
              <p className="card-sub">Synthetic drill-grid zones · exploration targeting only</p>
            </div>
            <button type="button" className="link-button" onClick={() => onNavigate("reserve")}>
              Open map
            </button>
          </div>
          <MapView zones={data.zones} height={350} />
          <div className="legend-row">
            <span><i className="legend-swatch low" />Low</span>
            <span><i className="legend-swatch medium" />Medium</span>
            <span><i className="legend-swatch high" />High</span>
            <span className="legend-note">Circle fill reflects prospectivity score</span>
          </div>
          <div className="mini-zone-list">
            {topZones.map((zone) => (
              <div className="mini-zone" key={zone.zone_id}>
                <div>
                  <strong>{zone.name}</strong>
                  <span className="muted">
                    {zone.zone_id} · {zone.lithology}
                  </span>
                </div>
                <div className="mini-zone-score">
                  <span>{zone.prospectivity_score.toFixed(1)}</span>
                  <div className="mini-track">
                    <div style={{ width: `${zone.prospectivity_score}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Production vs plan</h2>
              <p className="card-sub">Last 12 months plus next-month forecast</p>
            </div>
            <button type="button" className="link-button" onClick={() => onNavigate("production")}>
              Forecast
            </button>
          </div>
          <ProductionChart history={data.production.history} forecast={forecast} />
          <div className="factor-block">
            <div className="factor-head">
              <span>Contributing factors</span>
              <button type="button" className="link-button" onClick={onRefresh}>
                Refresh
              </button>
            </div>
            <FactorList factors={factors} />
          </div>
        </section>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Priority recommendations</h2>
              <p className="card-sub">Operational actions with expected scenario impact</p>
            </div>
            <div className="card-head-actions">
              <button type="button" className="link-button" onClick={onRegenerate}>
                Regenerate
              </button>
              <button type="button" className="link-button" onClick={() => onNavigate("recommendations")}>
                View all
              </button>
            </div>
          </div>
          <RecommendationsPanel items={data.recommendations.slice(0, 3)} />
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Equipment risk</h2>
              <p className="card-sub">Downtime and maintenance signals</p>
            </div>
            <button type="button" className="link-button" onClick={() => onNavigate("equipment")}>
              Inspect
            </button>
          </div>
          <EquipmentTable items={data.equipment.slice(0, 4)} />
        </section>
      </div>

      <OptimizationPanel
        key={`${data.optimization.baseline_production}-${data.optimization.proposed_production}`}
        initial={data.optimization}
      />

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Satellite context</h2>
            <p className="card-sub">
              {data.satellite.date} · {data.satellite.location}
            </p>
          </div>
          <button type="button" className="link-button" onClick={() => onNavigate("satellite")}>
            Open satellite
          </button>
        </div>
        <div className="satellite-kpis">
          <div>
            <span>NDVI mean</span>
            <strong>{data.satellite.summary.ndvi.mean.toFixed(3)}</strong>
            <em>Vegetation / land cover</em>
          </div>
          <div>
            <span>NDMI mean</span>
            <strong>{data.satellite.summary.ndmi.mean.toFixed(3)}</strong>
            <em>Vegetation moisture</em>
          </div>
          <div>
            <span>Rainfall mean</span>
            <strong>{data.satellite.summary.rainfall_mm.mean.toFixed(1)} mm</strong>
            <em>Weather-related risk</em>
          </div>
          <div>
            <span>Soil moisture mean</span>
            <strong>{data.satellite.summary.soil_moisture.mean.toFixed(3)}</strong>
            <em>Ground wetness</em>
          </div>
        </div>
        <p className="note">{data.meta.satellite_note}</p>
      </section>
    </>
  );
}
