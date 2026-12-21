import type {
  Dashboard,
  Equipment,
  Forecast,
  ForecastInput,
  Optimization,
  OptimizationInput,
  RealSources,
  Recommendation,
  Satellite,
  Zone,
} from "./types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export function getDashboard(): Promise<Dashboard> {
  return request<Dashboard>("/api/dashboard");
}

export function forecastProduction(payload: ForecastInput): Promise<Forecast> {
  return request<Forecast>("/api/production/forecast", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function predictEquipment(equipmentId?: string): Promise<{ equipment: Equipment[] }> {
  return request("/api/equipment/predict", {
    method: "POST",
    body: JSON.stringify({ equipment_id: equipmentId ?? null }),
  });
}

export interface GeologyUploadResult {
  filename: string;
  rows: number;
  columns: string[];
  valid_rows: number;
  missing_required: string[];
  errors: { row: number; error: string }[];
  note: string;
}

export async function uploadGeology(file: File): Promise<GeologyUploadResult> {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch(`${BASE_URL}/api/geology/upload`, {
    method: "POST",
    body: form,
  });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return (await response.json()) as GeologyUploadResult;
}

export function predictGeology(minimumScore: number): Promise<{
  zones: Zone[];
  metrics: Record<string, number | null>;
}> {
  return request("/api/geology/predict", {
    method: "POST",
    body: JSON.stringify({ minimum_score: minimumScore }),
  });
}

export function simulateOptimization(
  payload: OptimizationInput,
): Promise<Optimization> {
  return request("/api/optimization/simulate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getSatellite(): Promise<Satellite> {
  return request<Satellite>("/api/satellite/indicators");
}

export function getRealSources(force = false): Promise<RealSources> {
  return request<RealSources>(
    `/api/sources/real${force ? "?refresh=true" : ""}`,
  );
}

export function generateRecommendations(): Promise<{
  forecast: Forecast;
  equipment: Equipment[];
  zones: Zone[];
  optimization: Optimization;
  recommendations: Recommendation[];
}> {
  return request("/api/recommendations/generate", {
    method: "POST",
    body: "{}",
  });
}
