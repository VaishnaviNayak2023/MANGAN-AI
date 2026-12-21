import { useState } from "react";
import { predictEquipment } from "../api";
import { EquipmentTable } from "../components/EquipmentTable";
import { MetricsCard } from "../components/MetricsCard";
import type { Dashboard } from "../types";

interface EquipmentProps {
  data: Dashboard;
  onRefresh: () => void;
}

export function Equipment({ data, onRefresh }: EquipmentProps) {
  const [items, setItems] = useState(data.equipment);
  const [metrics, setMetrics] = useState(data.model_metrics.equipment);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function runModel() {
    setBusy(true);
    setNotice("");
    try {
      const result = await predictEquipment();
      setItems(result.equipment);
      setNotice("Equipment risk model rerun on current asset records.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Equipment prediction failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="card">
        <div className="card-head">
          <div>
            <h2>Equipment intelligence</h2>
            <p className="card-sub">Downtime risk, maintenance alerts, and operating signals</p>
          </div>
          <div className="card-head-actions">
            <button type="button" onClick={runModel} disabled={busy}>
              {busy ? "Running..." : "Predict equipment risk"}
            </button>
            <button type="button" className="link-button" onClick={onRefresh}>
              Refresh
            </button>
          </div>
        </div>
        <EquipmentTable items={items} />
        <div className="card-body">
          {notice ? <p className="notice">{notice}</p> : null}
          <div className="meta-list">
            <span>
              Assets: <strong>{items.length}</strong>
            </span>
            <span>
              High-risk: <strong>{items.filter((item) => item.downtime_risk_level === "High").length}</strong>
            </span>
            <span>
              Maintenance alerts:{" "}
              <strong>{items.filter((item) => item.maintenance_alert).length}</strong>
            </span>
          </div>
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Model metrics</h2>
              <p className="card-sub">Hold-out classification performance</p>
            </div>
          </div>
          <div className="card-body">
            <MetricsCard metrics={metrics} />
            <p className="note">
              Risk scores support maintenance planning and equipment allocation. They do
              not replace condition monitoring, inspection, or engineering judgment.
            </p>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Asset records</h2>
              <p className="card-sub">Operating hours, downtime, failures, and maintenance status</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Hours</th>
                  <th>Downtime</th>
                  <th>Overdue</th>
                  <th>Failures</th>
                  <th>Utilization</th>
                  <th>Last service</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.equipment_id}>
                    <td>{item.equipment_id}</td>
                    <td>{item.equipment_type.replace(/_/g, " ")}</td>
                    <td>{item.operating_hours.toLocaleString("en-IN")}</td>
                    <td>{item.downtime_hours.toFixed(0)} h</td>
                    <td>{item.maintenance_overdue ? "Yes" : "No"}</td>
                    <td>{item.failure_history}</td>
                    <td>{(item.utilization_rate * 100).toFixed(1)}%</td>
                    <td>{item.last_maintenance_days} days</td>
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
