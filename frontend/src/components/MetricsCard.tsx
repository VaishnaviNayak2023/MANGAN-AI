import { formatNumber } from "../utils";

export function MetricsCard({
  metrics,
}: {
  metrics: Record<string, number | null>;
}) {
  const entries = Object.entries(metrics);
  if (entries.length === 0) {
    return <p className="note">No evaluation metrics available.</p>;
  }

  return (
    <div className="metric-grid">
      {entries.map(([key, value]) => (
        <div className="metric" key={key}>
          <span>{key.replace(/_/g, " ")}</span>
          <strong>{formatNumber(value, Math.abs(value) < 10 ? 3 : 1)}</strong>
        </div>
      ))}
    </div>
  );
}
