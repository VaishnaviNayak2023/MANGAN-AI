import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { getRealSources } from "../api";
import type { RealSources } from "../types";
import { SatelliteGrid } from "../components/SatelliteGrid";
import { formatNumber } from "../utils";

function statusText(status: string): string {
  if (status === "live") return "Live";
  if (status === "catalog_only") return "Catalog only";
  if (status === "access_controlled") return "Access controlled";
  if (status === "unavailable") return "Unavailable";
  return "Error";
}

function statusClass(status: string): string {
  if (status === "live") return "live";
  if (status === "catalog_only") return "catalog";
  if (status === "access_controlled") return "access";
  return "unavailable";
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`source-status ${statusClass(status)}`}>{statusText(status)}</span>;
}

interface SourceCardProps {
  title: string;
  provider: string;
  status: string;
  note?: string;
  children: ReactNode;
}

function SourceCard({ title, provider, status, note, children }: SourceCardProps) {
  return (
    <section className="card source-card">
      <div className="card-head">
        <div>
          <h3>{title}</h3>
          <p className="card-sub">{provider}</p>
        </div>
        <StatusBadge status={status} />
      </div>
      <div className="card-body">
        {children}
        {note ? <p className="note">{note}</p> : null}
      </div>
    </section>
  );
}

export function RealSources() {
  const [data, setData] = useState<RealSources | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  async function load(force = false) {
    if (force) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError("");
    try {
      const next = await getRealSources(force);
      setData(next);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load real sources.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void load(false);
  }, []);

  const sources = data?.sources ?? {};
  const nasa = sources.nasa_power as any;
  const srtm = sources.srtm as any;
  const sentinel2 = sources.sentinel2 as any;
  const sentinel1 = sources.sentinel1 as any;
  const bhuvan = sources.bhuvan as any;
  const gsi = sources.gsi as any;
  const ibm = sources.ibm as any;

  const liveCount = Object.values(sources).filter((source) => source.status === "live").length;
  const s2Grid = (sentinel2?.grid ?? []).map((cell: any) => ({
    ...cell,
    rainfall_mm: 0,
    soil_moisture: 0,
    land_surface_temp_c: 0,
    elevation_m: 0,
    slope_deg: 0,
    cloud_cover_pct: 0,
    swir: cell.swir16,
  }));
  const srtmElevation = (srtm?.grid ?? [])
    .map((cell: any) => cell.elevation_m)
    .filter((value: number | null) => value !== null && value !== undefined) as number[];
  const srtmMin = srtmElevation.length ? Math.min(...srtmElevation) : 0;
  const srtmMax = srtmElevation.length ? Math.max(...srtmElevation) : 1;

  return (
    <>
      <section className="card">
        <div className="card-head">
          <div>
            <h2>Real-world sources</h2>
            <p className="card-sub">
              Live public data requests for the mine coordinate, with source status and provenance.
            </p>
          </div>
          <button type="button" onClick={() => load(true)} disabled={refreshing}>
            {refreshing ? "Refreshing..." : "Refresh live"}
          </button>
        </div>
        <div className="card-body">
          <div className="source-summary">
            <span>
              <strong>{liveCount}</strong> live source{liveCount === 1 ? "" : "s"}
            </span>
            <span>
              Updated:{" "}
              {data ? new Date(data.generated_at).toLocaleString("en-IN") : "waiting..."}
            </span>
            <span>{data?.bbox.join(", ")}</span>
          </div>
          {loading && !data ? (
            <p className="notice">
              Live sources are queried in parallel. The first load can take up to about
              30 seconds because some services are slow or access-controlled.
            </p>
          ) : null}
          {error ? <p className="notice">{error}</p> : null}
        </div>
      </section>

      {data ? (
        <>
          <div className="source-grid">
            <SourceCard
              title="NASA POWER weather"
              provider="NASA POWER Agroclimatology (AG) daily"
              status={nasa?.status ?? "unavailable"}
              note={nasa?.note}
            >
              <div className="metric-grid">
                <div className="metric">
                  <span>Mean temperature</span>
                  <strong>{nasa?.summary.temperature_mean_c ?? "—"} °C</strong>
                </div>
                <div className="metric">
                  <span>Rainfall total</span>
                  <strong>{nasa?.summary.rainfall_total_mm ?? "—"} mm</strong>
                </div>
                <div className="metric">
                  <span>Recent 30 days</span>
                  <strong>{nasa?.summary.recent_30d_rainfall_mm ?? "—"} mm</strong>
                </div>
                <div className="metric">
                  <span>Mean radiation</span>
                  <strong>{nasa?.summary.radiation_mean_wm2 ?? "—"} W/m²</strong>
                </div>
              </div>
              <div className="source-subhead">Monthly rainfall, 2026</div>
              <div className="chip-row">
                {Object.entries(nasa?.monthly_rainfall_2026 ?? {}).map(([month, value]) => (
                  <span className="chip" key={month}>
                    {month.slice(0, 4)}-{month.slice(4, 6)} · {Number(value).toFixed(1)} mm
                  </span>
                ))}
              </div>
              <div className="source-subhead">Recent observations</div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Temp °C</th>
                      <th>Rain mm</th>
                      <th>Radiation W/m²</th>
                      <th>Humidity %</th>
                      <th>Wind m/s</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...(nasa?.recent_days ?? [])]
                      .slice(-10)
                      .reverse()
                      .map((day: any) => (
                        <tr key={day.date}>
                          <td>{day.date}</td>
                          <td>{formatNumber(day.temperature_c, 2)}</td>
                          <td>{formatNumber(day.rainfall_mm, 1)}</td>
                          <td>{formatNumber(day.radiation_wm2, 0)}</td>
                          <td>{formatNumber(day.humidity_pct, 1)}</td>
                          <td>{formatNumber(day.wind_ms, 2)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </SourceCard>

            <SourceCard
              title="SRTM elevation"
              provider="OpenTopoData · SRTM 30m"
              status={srtm?.status ?? "unavailable"}
              note={srtm?.note}
            >
              <div className="metric-grid">
                <div className="metric">
                  <span>Minimum</span>
                  <strong>{srtm?.summary.min_m ?? "—"} m</strong>
                </div>
                <div className="metric">
                  <span>Mean</span>
                  <strong>{srtm?.summary.mean_m ?? "—"} m</strong>
                </div>
                <div className="metric">
                  <span>Maximum</span>
                  <strong>{srtm?.summary.max_m ?? "—"} m</strong>
                </div>
                <div className="metric">
                  <span>Sample points</span>
                  <strong>{srtm?.point_count ?? "—"}</strong>
                </div>
              </div>
              <div className="elevation-grid">
                {(srtm?.grid ?? []).map((cell: any, index: number) => {
                  const value = Number(cell.elevation_m);
                  const ratio =
                    srtmMax === srtmMin ? 0.5 : (value - srtmMin) / (srtmMax - srtmMin);
                  return (
                    <div
                      key={`${cell.latitude}-${cell.longitude}-${index}`}
                      className="elevation-cell"
                      style={{
                        background: `rgba(0, 0, 0, ${0.08 + Math.max(0, Math.min(1, ratio)) * 0.62})`,
                      }}
                      title={`${cell.latitude}, ${cell.longitude}: ${value} m`}
                    />
                  );
                })}
              </div>
            </SourceCard>

            <SourceCard
              title="Sentinel-2 surface reflectance"
              provider="Earth Search · Sentinel-2 L2A COGs"
              status={sentinel2?.status ?? "unavailable"}
              note={sentinel2?.note}
            >
              <div className="source-kv">
                <span>Scene</span>
                <strong>{sentinel2?.scene_id ?? "—"}</strong>
                <span>Acquisition</span>
                <strong>{sentinel2?.date ?? "—"}</strong>
                <span>Cloud cover</span>
                <strong>{sentinel2?.cloud_cover_pct ?? "—"}%</strong>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>NDVI mean</span>
                  <strong>{sentinel2?.summary.ndvi.mean ?? "—"}</strong>
                </div>
                <div className="metric">
                  <span>NDVI median</span>
                  <strong>{sentinel2?.summary.ndvi.median ?? "—"}</strong>
                </div>
                <div className="metric">
                  <span>NDMI mean</span>
                  <strong>{sentinel2?.summary.ndmi.mean ?? "—"}</strong>
                </div>
                <div className="metric">
                  <span>NDMI median</span>
                  <strong>{sentinel2?.summary.ndmi.median ?? "—"}</strong>
                </div>
              </div>
              {sentinel2?.thumbnail ? (
                <img
                  className="source-image"
                  src={sentinel2.thumbnail}
                  alt="Sentinel-2 true-colour thumbnail"
                />
              ) : null}
              <div className="source-subhead">64-point NDVI / NDMI grid</div>
              <SatelliteGrid grid={s2Grid} />
            </SourceCard>

            <SourceCard
              title="Sentinel-1 SAR scene"
              provider="Earth Search · Sentinel-1 GRD"
              status={sentinel1?.status ?? "unavailable"}
              note={sentinel1?.note}
            >
              <div className="source-kv">
                <span>Scene</span>
                <strong>{sentinel1?.scene_id ?? "—"}</strong>
                <span>Acquisition</span>
                <strong>{sentinel1?.date ?? "—"}</strong>
                <span>Polarizations</span>
                <strong>{sentinel1?.polarizations?.join(", ") ?? "—"}</strong>
                <span>Resolution</span>
                <strong>{sentinel1?.resolution_range_m ?? "—"} m</strong>
                <span>Requester pays</span>
                <strong>{sentinel1?.requester_pays ? "Yes" : "No"}</strong>
              </div>
              <p className="note">
                The scene is real and catalogued. Pixel-level backscatter is not
                reported because GRD calibration and georeferencing validation are
                outside this prototype's quick-fetch path.
              </p>
            </SourceCard>

            <SourceCard
              title="Bhuvan WMS"
              provider="ISRO / NRSC Bhuvan"
              status={bhuvan?.status ?? "unavailable"}
              note={bhuvan?.note}
            >
              <div className="source-kv">
                <span>Layer directory</span>
                <strong>{bhuvan?.layer_count ?? "—"} layers</strong>
                <span>WMS layer</span>
                <strong>{bhuvan?.wms_layer ?? "—"}</strong>
              </div>
              <div className="chip-row">
                {(bhuvan?.selected_layers ?? []).slice(0, 12).map((layer: string) => (
                  <span className="chip" key={layer}>
                    {layer}
                  </span>
                ))}
              </div>
              {bhuvan?.wms_getmap_url ? (
                <img
                  className="source-image"
                  src={bhuvan.wms_getmap_url}
                  alt="Bhuvan WMS map for the mine bounding box"
                />
              ) : null}
            </SourceCard>

            <SourceCard
              title="GSI Bhukosh / NGDR"
              provider="Geological Survey of India"
              status={gsi?.status ?? "unavailable"}
              note={gsi?.note ?? "No data returned."}
            >
              <div className="source-kv">
                <span>Endpoint</span>
                <strong>{gsi_endpoint(gsi)}</strong>
              </div>
              {gsi?.status === "live" ? (
                <p className="note">
                  Services directory returned {gsi.service_count} services.
                </p>
              ) : null}
            </SourceCard>

            <SourceCard
              title="Indian Bureau of Mines"
              provider="Indian Bureau of Mines"
              status={ibm?.status ?? "access_controlled"}
              note={ibm?.note}
            >
              <p className="note">
                NMI and statistical publications require subscription/registration.
                Validated CSV exports can be ingested through the prototype upload
                path when that capability is enabled.
              </p>
            </SourceCard>
          </div>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>Provenance and limitations</h2>
                <p className="card-sub">What is live, what is catalog-only, and what remains synthetic</p>
              </div>
            </div>
            <div className="card-body">
              <div className="source-legend">
                <span><i className="source-dot live" /> Live public API/WMS/COG</span>
                <span><i className="source-dot catalog" /> Catalog metadata only</span>
                <span><i className="source-dot access" /> Access-controlled/subscription</span>
                <span><i className="source-dot unavailable" /> Unreachable/unavailable</span>
              </div>
              <p className="note">
                NASA POWER weather, SRTM elevations, Sentinel-2 reflectance, and the
                Bhuvan WMS are fetched live for the mine bbox. Sentinel-1 is a real
                scene catalog entry. GSI and IBM services are access-controlled or
                did not respond. Production, geological-zone, equipment, and
                optimization data remain synthetic unless validated datasets are
                ingested through the upload path.
              </p>
              <ul className="provenance-list">
                {data.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </section>
        </>
      ) : (
        <section className="card">
          <div className="card-body">
            <p className="note">
              {loading ? "Loading live source data..." : "No source data available."}
            </p>
          </div>
        </section>
      )}
    </>
  );
}

function gsi_endpoint(source: any): string {
  return typeof source?.endpoint === "string" ? source.endpoint : "—";
}
