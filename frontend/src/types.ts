export interface Zone {
  zone_id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius_km: number;
  lithology: string;
  alteration_index: number;
  structural_score: number;
  proximity_km: number;
  manganese_grade: number;
  ore_thickness: number;
  bulk_density: number;
  sample_count: number;
  drilling_success: number;
  prospectivity_score: number;
  prospectivity_level: string;
  confidence: number;
}

export interface Factor {
  feature: string;
  label: string;
  contribution: number;
  direction: string;
}

export interface Forecast {
  inputs: Record<string, number>;
  target_production: number;
  forecast_production: number;
  shortfall_tonnes: number;
  shortfall_percent: number;
  risk_level: string;
  model_risk_score: number;
  model_risk_level: string;
  contributing_factors: Factor[];
  production_model: string;
  shortfall_model: string;
}

export interface ProductionRecord {
  date: string;
  planned_production: number;
  actual_production: number;
  equipment_availability: number;
  rainfall_mm: number;
  blasting_delay_hours: number;
  ore_availability: number;
  downtime_hours: number;
  maintenance_events: number;
}

export interface Equipment {
  equipment_id: string;
  name: string;
  equipment_type: string;
  operating_hours: number;
  downtime_hours: number;
  maintenance_overdue: number;
  failure_history: number;
  utilization_rate: number;
  age_years: number;
  last_maintenance_days: number;
  downtime_risk_score: number;
  downtime_risk_level: string;
  issues: string[];
  maintenance_alert: boolean;
}

export interface Recommendation {
  id: string;
  title: string;
  issue: string;
  action: string;
  expected_impact_tonnes: number;
  priority: string;
  status: string;
  owner: string;
  requires_approval: boolean;
  rationale: string;
}

export interface OptimizationAction {
  id: string;
  label: string;
  gain_tonnes: number;
  constraint: string;
  allocated_gain_tonnes: number;
}

export interface ConstraintCheck {
  constraint: string;
  status: string;
  note: string;
}

export interface Optimization {
  baseline_production: number;
  proposed_production: number;
  target_production: number;
  gain_tonnes: number;
  shortfall_tonnes: number;
  utilization_before: number;
  utilization_after: number;
  target_achievement_before: number;
  target_achievement_after: number;
  actions: OptimizationAction[];
  constraints_checked: ConstraintCheck[];
  assumptions: string[];
  decision_support_note: string;
  requires_approval: boolean;
}

export interface SatelliteCell {
  latitude: number;
  longitude: number;
  red: number;
  nir: number;
  swir: number;
  ndvi: number;
  ndmi: number;
  rainfall_mm: number;
  soil_moisture: number;
  land_surface_temp_c: number;
  elevation_m: number;
  slope_deg: number;
  cloud_cover_pct: number;
}

export interface SatelliteSummary {
  mean: number;
  min: number;
  max: number;
}

export interface Satellite {
  date: string;
  location: string;
  grid: SatelliteCell[];
  summary: Record<string, SatelliteSummary>;
  note: string;
}

export interface Dashboard {
  meta: {
    name: string;
    version: string;
    demo_mode: boolean;
    generated_at: string;
    data_note: string;
    satellite_note: string;
  };
  overview: {
    mine: {
      mine_id: string;
      name: string;
      location: string;
      latitude: number;
      longitude: number;
      commissioned: string;
    };
    target_production: number;
    forecast_production: number;
    shortfall_tonnes: number;
    shortfall_percent: number;
    risk_level: string;
    target_achievement: number;
    equipment_availability: number;
    high_risk_equipment: number;
    monitored_zones: number;
    high_prospectivity_zones: number;
  };
  zones: Zone[];
  production: {
    history: ProductionRecord[];
    forecast: Forecast;
    factors: Factor[];
  };
  equipment: Equipment[];
  satellite: Satellite;
  recommendations: Recommendation[];
  optimization: Optimization;
  model_metrics: Record<string, Record<string, number | null>>;
}

export interface RealSources {
  generated_at: string;
  mine: {
    name: string;
    location: string;
    latitude: number;
    longitude: number;
  };
  bbox: number[];
  sources: Record<string, RealSource>;
  notes: string[];
}

export interface RealSource {
  status: string;
  provider: string;
  [key: string]: unknown;
}

export interface ForecastInput {
  planned_production: number;
  equipment_availability: number;
  rainfall_mm: number;
  blasting_delay_hours: number;
  ore_availability: number;
  downtime_hours: number;
  maintenance_events: number;
}

export interface OptimizationInput {
  planned_production: number;
  forecast_production: number;
  target_production: number;
  include_backup_equipment?: boolean;
  shift_alternate_zone?: boolean;
  extend_night_shift?: boolean;
  resequence_blasting?: boolean;
}
