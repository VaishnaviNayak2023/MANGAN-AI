import { useEffect, useState } from "react";
import { getRealSources, getSatellite } from "../api";
import { SatelliteGrid } from "../components/SatelliteGrid";
import type { Dashboard, RealSources, Satellite } from "../types";
import { formatNumber } from "../utils";

const SUMMARY_ROWS = [
  { key: "ndvi", label: "NDVI", unit: "", digits: 3 },
  { key: "ndmi", label: "NDMI", unit: "", digits: 3 },
  { key: "rainfall_mm", label: "Rainfall", unit: " mm", digits: 1 },
  { key: "soil_moisture", label: "Soil moisture", unit: "", digits: 3 },
  { key: "land_surface_temp_c", label: "Land surface temp", unit: " °C", digits: 1 },
  { key: "elevation_m", label: "Elevation", unit: " m", digits: 0 },
  { key: "slope_deg", label: "Slope", unit: "°", digits: 1 },
];

interface SatelliteProps {
  data: Dashboard;
  onNavigate: (page: string) => void;
}

export function Satellite({ data, onNavigate }: SatelliteProps) {
  const [sat, setSat] = useState<Satellite>(data.satellite);
  const [real, setReal] = useState<RealSources | null>(null);
  const [busy, setBusy] = useState(false);
  const [realLoading, setRealLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [realNotice, setRealNotice] = useState("");

  useEffect(() => {
    let active = true;
    getRealSources()
      .then((next) => {
        if (active) setReal(next);
      })
      .catch(() => {
        if (active) setRealNotice("Live sources could not be loaded.");
      })
      .finally(() => {
        if (active) setRealLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function refresh() {
    setBusy(true);
    setNotice("");
    setRealNotice("");
    try {
      const [nextReal, nextSat] = await Promise.all([
        getRealSources(true),
        getSatellite(),
      ]);
      setReal(nextReal);
      setSat(nextSat);
      setRealNotice("Live sources refreshed.");
      setNotice("Prototype satellite grid refreshed.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Satellite refresh failed.");
    } finally {
      setBusy(false);
    }
  }

  const s2 = real?.sources.sentinel2 as any;
  const srtm = real?.sources.srtm as any;
  const nasa = real?.sources.nasa_power as any;
  const s2Grid = (s2?.grid ?? []).map((cell: any) => ({
    ...cell,
    rainfall_mm: 0,
    soil_moisture: 0,
    land_surface_temp_c: 0,
    elevation_m: 0,
    slope_deg: 0,
    cloud_cover_pct: 0,
    swir: cell.swir16,
  }));

  return (
    <>
      <section className="card">
        <div className="card-head">
          <div>
            <h2>Real satellite &amp; terrain</h2>
            <p className="card-sub">
              Sentinel-2 L2A, SRTM 30m, and NASA POWER for the mine bounding box.
            </p>
          </div>
          <div className="card-head-actions">
            <span className="pill">Live public data</span>
            <button type="button" className="link-button" onClick={() => onNavigate("sources")}>
              Real sources
            </button>
          </div>
        </div>
        <div className="card-body">
          {realLoading ? (
            <p className="notice">
              Loading live Sentinel-2, SRTM, and NASA POWER data. The first request can
              take up to about 30 seconds.
            </p>
          ) : null}
          {real && s2 ? (
            <>
              <div className="source-kv">
                <span>Sentinel-2 scene</span>
                <strong>{s2.scene_id ?? "—"}</strong>
                <span>Acquisition</span>
                <strong>{s2.date ?? "—"}</strong>
                <span>Cloud cover</span>
                <strong>{s2.cloud_cover_pct ?? "—"}%</strong>
                <span>SRTM mean</span>
                <strong>{srtm?.summary.mean_m ?? "—"} m</strong>
                <span>Recent 30-day rain</span>
                <strong>{nasa?.summary.recent_30d_rainfall_mm ?? "—"} mm</strong>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>NDVI mean</span>
                  <strong>{s2?.summary.ndvi.mean ?? "—"}</strong>
                </div>
                <div className="metric">
                  <span>NDMI mean</span>
                  <strong>{s2?.summary.ndmi.mean ?? "—"}</strong>
                </div>
                <div className="metric">
                  <span>SRTM min / max</span>
                  <strong>
                    {srtm?.summary.min_m ?? "—"} / {srtm?.summary.max_m ?? "—"} m
                  </strong>
                </div>
                <div className="metric">
                  <span>SRTM points</span>
                  <strong>{srtm?.point_count ?? "—"}</strong>
                </div>
              </div>
              <div className="source-subhead">Sentinel-2 64-point NDVI / NDMI</div>
              <SatelliteGrid grid={s2Grid} />
              <p className="note">
                Real scene data. NDVI/NDMI are environmental indicators, not proof of
                subsurface grade or reserve tonnage.
              </p>
            </>
          ) : null}
          {!realLoading && !real ? (
            <p className="notice">
              Live source data is unavailable. The synthetic grid below remains
              available as a labelled fallback.
            </p>
          ) : null}
          {realNotice ? <p className="notice">{realNotice}</p> : null}
          {notice ? <p className="notice">{notice}</p> : null}
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Synthetic prototype grid</h2>
            <p className="card-sub">
              {sat.date} · {sat.location}
            </p>
          </div>
          <div className="card-head-actions">
            <span className="pill">Synthetic fallback</span>
            <button type="button" onClick={refresh} disabled={busy}>
              {busy ? "Refreshing..." : "Refresh sources"}
            </button>
          </div>
        </div>
        <div className="card-body">
          <SatelliteGrid grid={sat.grid} />
          <div className="legend-row">
            <span><i className="legend-swatch low" />Low NDVI</span>
            <span><i className="legend-swatch medium" />Moderate</span>
            <span><i className="legend-swatch high" />High NDVI</span>
            <span className="legend-note">8 × 8 grid · grayscale display</span>
          </div>
          <p className="note">{sat.note}</p>
          {notice ? <p className="notice">{notice}</p> : null}
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Synthetic summary statistics</h2>
              <p className="card-sub">Area-level indicators for the fallback grid</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Indicator</th>
                  <th>Mean</th>
                  <th>Min</th>
                  <th>Max</th>
                </tr>
              </thead>
              <tbody>
                {SUMMARY_ROWS.map((row) => {
                  const values = sat.summary[row.key];
                  return (
                    <tr key={row.key}>
                      <td>
                        {row.label}
                        {row.unit ? <span className="muted"> ({row.unit.trim()})</span> : null}
                      </td>
                      <td>{formatNumber(values.mean, row.digits)}</td>
                      <td>{formatNumber(values.min, row.digits)}</td>
                      <td>{formatNumber(values.max, row.digits)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Index formulas</h2>
              <p className="card-sub">Multispectral and radar-derived context</p>
            </div>
          </div>
          <div className="card-body">
            <div className="formula">
              <span>NDVI</span>
              <code>(NIR − Red) / (NIR + Red)</code>
            </div>
            <div className="formula">
              <span>NDMI</span>
              <code>(NIR − SWIR) / (NIR + SWIR)</code>
            </div>
            <p className="note">
              NDVI and NDMI are environmental indicators. They are not direct proof of
              underground manganese mineralization and cannot establish grade or reserve
              tonnage on their own. Satellite-derived evidence must be integrated with
              geological and drilling data.
            </p>
            <div className="meta-list">
              <span>
                Synthetic grid cells: <strong>{sat.grid.length}</strong>
              </span>
              <span>
                Observation date: <strong>{sat.date}</strong>
              </span>
              <span>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => onNavigate("sources")}
                >
                  Open live sources
                </button>
              </span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
