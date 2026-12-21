import type { SatelliteCell } from "../types";

export function SatelliteGrid({ grid }: { grid: SatelliteCell[] }) {
  return (
    <div
      className="satellite-grid"
      role="img"
      aria-label="Synthetic NDVI grid for the mine area"
    >
      {grid.map((cell, index) => (
        <div
          key={`${cell.latitude}-${cell.longitude}-${index}`}
          className="satellite-cell"
          style={{
            background: `rgba(0, 0, 0, ${0.08 + cell.ndvi * 0.62})`,
          }}
          title={`NDVI ${cell.ndvi.toFixed(3)} · NDMI ${cell.ndmi.toFixed(3)}`}
        />
      ))}
    </div>
  );
}
