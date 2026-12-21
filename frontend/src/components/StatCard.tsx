interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  dark?: boolean;
}

export function StatCard({ label, value, hint, dark }: StatCardProps) {
  return (
    <div className={`kpi${dark ? " dark" : ""}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {hint ? <div className="kpi-hint">{hint}</div> : null}
    </div>
  );
}
