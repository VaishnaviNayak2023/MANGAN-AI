import { useState } from "react";
import type { ChangeEvent } from "react";
import { predictGeology, uploadGeology } from "../api";
import { MapView } from "../components/MapView";
import { MetricsCard } from "../components/MetricsCard";
import { RiskBadge } from "../components/RiskBadge";
import type { Dashboard, Zone } from "../types";
import { formatNumber } from "../utils";

interface ReserveMapProps {
  data: Dashboard;
  onRefresh: () => void;
}

export function ReserveMap({ data, onRefresh }: ReserveMapProps) {
  const [zones, setZones] = useState<Zone[]>(data.zones);
  const [minimum, setMinimum] = useState(0);
  const [metrics, setMetrics] = useState(data.model_metrics.prospectivity);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setUploading(true);
    setUploadMessage("");
    try {
      const result = await uploadGeology(file);
      const missing = result.missing_required.length
        ? ` Missing required columns: ${result.missing_required.join(", ")}.`
        : "";
      setUploadMessage(
        `${result.filename}: ${result.rows} rows read, ${result.valid_rows} valid.${missing} ${result.note}`,
      );
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : "CSV upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  const visible = zones.filter((zone) => zone.prospectivity_score >= minimum);
  const sorted = [...visible].sort(
    (a, b) => b.prospectivity_score - a.prospectivity_score,
  );

  async function runModel() {
    setBusy(true);
    setNotice("");
    try {
      const result = await predictGeology(minimum);
      setZones(result.zones);
      setMetrics(result.metrics);
      setNotice("Prospectivity model rerun with the selected threshold.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Model request failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="card">
        <div className="card-head">
          <div>
            <h2>Prospectivity map</h2>
            <p className="card-sub">
              {visible.length} of {zones.length} zones at or above {minimum.toFixed(0)}
            </p>
          </div>
          <div className="toolbar">
            <label>
              Minimum score
              <input
                type="range"
                min="0"
                max="100"
                value={minimum}
                onChange={(event) => setMinimum(Number(event.target.value))}
              />
              <span>{minimum.toFixed(0)}</span>
            </label>
            <button type="button" onClick={runModel} disabled={busy}>
              {busy ? "Running..." : "Run model"}
            </button>
            <label className="upload-control">
              <input type="file" accept=".csv,text/csv" onChange={handleUpload} disabled={uploading} />
              <span>{uploading ? "Uploading..." : "Upload CSV"}</span>
            </label>
          </div>
        </div>
        <MapView zones={visible} height={520} />
        <div className="legend-row">
          <span><i className="legend-swatch low" />Low</span>
          <span><i className="legend-swatch medium" />Medium</span>
          <span><i className="legend-swatch high" />High</span>
          <span className="legend-note">Prospectivity is not a reserve estimate</span>
        </div>
        {notice ? <p className="notice">{notice}</p> : null}
        {uploadMessage ? <p className="notice">{uploadMessage}</p> : null}
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Zone ranking</h2>
              <p className="card-sub">Validated drill-grid samples and synthetic assay support</p>
            </div>
            <button type="button" className="link-button" onClick={onRefresh}>
              Refresh
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Zone</th>
                  <th>Lithology</th>
                  <th>Grade</th>
                  <th>Thickness</th>
                  <th>Score</th>
                  <th>Level</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((zone) => (
                  <tr key={zone.zone_id}>
                    <td>
                      <div className="equipment-name">
                        {zone.name} <span className="muted">{zone.zone_id}</span>
                      </div>
                    </td>
                    <td>{zone.lithology}</td>
                    <td>{zone.manganese_grade.toFixed(1)}% Mn</td>
                    <td>{zone.ore_thickness.toFixed(1)} m</td>
                    <td>
                      <strong>{zone.prospectivity_score.toFixed(1)}</strong>
                    </td>
                    <td>
                      <RiskBadge level={zone.prospectivity_level} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Model metrics</h2>
              <p className="card-sub">Spatial cross-validation, not a reserve certification</p>
            </div>
          </div>
          <div className="card-body">
            <MetricsCard metrics={metrics} />
            <p className="note">
              High prospectivity indicates geological characteristics associated with
              known manganese occurrences. It does not establish resources, reserves,
              or recoverable tonnages.
            </p>
            <div className="meta-list">
              <span>
                Samples per zone: <strong>{formatNumber(zones[0]?.sample_count ?? 0, 0)}</strong>
              </span>
              <span>
                Zones: <strong>{zones.length}</strong>
              </span>
              <span>
                Threshold: <strong>{minimum.toFixed(0)}</strong>
              </span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
