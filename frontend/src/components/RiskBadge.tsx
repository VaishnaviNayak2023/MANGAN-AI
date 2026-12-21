const NORMALIZED: Record<string, string> = {
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low",
};

export function RiskBadge({ level }: { level: string }) {
  const key = NORMALIZED[level.toLowerCase()] ?? "low";
  return <span className={`risk-badge risk-${key}`}>{level}</span>;
}
