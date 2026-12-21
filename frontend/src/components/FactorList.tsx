import type { Factor } from "../types";

export function FactorList({ factors }: { factors: Factor[] }) {
  const max = Math.max(...factors.map((factor) => Math.abs(factor.contribution)), 1);

  return (
    <div className="factor-list">
      {factors.map((factor) => (
        <div className="factor-row" key={factor.feature}>
          <span>{factor.label}</span>
          <div className="factor-track">
            <div
              className={`factor-fill ${factor.direction}`}
              style={{
                width: `${Math.min(100, (Math.abs(factor.contribution) / max) * 100)}%`,
              }}
            />
          </div>
          <span className={factor.direction}>
            {factor.direction === "increases" ? "+" : "−"}
            ${Math.abs(factor.contribution).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}
