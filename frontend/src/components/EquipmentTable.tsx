import type { Equipment } from "../types";
import { RiskBadge } from "./RiskBadge";

export function EquipmentTable({ items }: { items: Equipment[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Equipment</th>
            <th>Downtime risk</th>
            <th>Signals</th>
            <th>Maintenance</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.equipment_id}>
              <td>
                <div className="equipment-name">{item.name}</div>
                <div className="muted small">
                  {item.equipment_type.replace(/_/g, " ")} · {item.age_years} yrs
                </div>
              </td>
              <td>
                <div className="risk-row">
                  <span className="risk-score">{item.downtime_risk_score.toFixed(1)}</span>
                  <div className="risk-track">
                    <div
                      className="risk-fill"
                      style={{ width: `${Math.min(100, item.downtime_risk_score)}%` }}
                    />
                  </div>
                </div>
                <RiskBadge level={item.downtime_risk_level} />
              </td>
              <td>
                <div className="signal-list">
                  {item.issues.slice(0, 2).join(" · ")}
                </div>
              </td>
              <td>
                {item.maintenance_alert ? (
                  <span className="alert-text">Alert</span>
                ) : (
                  <span className="ok-text">OK</span>
                )}
                <div className="muted small">
                  {item.downtime_hours.toFixed(0)} h downtime
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
