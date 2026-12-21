import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Forecast, ProductionRecord } from "../types";

interface ProductionChartProps {
  history: ProductionRecord[];
  forecast: Forecast;
}

export function ProductionChart({ history, forecast }: ProductionChartProps) {
  const data = history.slice(-12).map((row) => ({
    name: row.date,
    planned: row.planned_production / 1000,
    actual: row.actual_production / 1000,
    forecast: null as number | null,
  }));

  data.push({
    name: "Next",
    planned: forecast.target_production / 1000,
    actual: null,
    forecast: forecast.forecast_production / 1000,
  });

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={330}>
        <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e3e3e3" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#555" }} minTickGap={18} />
          <YAxis
            tick={{ fontSize: 11, fill: "#555" }}
            label={{
              value: "Thousand tonnes",
              angle: -90,
              position: "insideLeft",
              fontSize: 11,
              fill: "#555",
            }}
          />
          <Tooltip
            formatter={(value: number | string, name: string) => [
              `${Number(value).toFixed(1)}k t`,
              name,
            ]}
          />
          <Legend />
          <Bar dataKey="planned" name="Planned" fill="#d6d6d6" />
          <Bar dataKey="actual" name="Actual" fill="#111" />
          <Line
            type="monotone"
            dataKey="forecast"
            name="Forecast"
            stroke="#111"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
