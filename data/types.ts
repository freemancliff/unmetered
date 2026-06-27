export type EnergyCategory = "productive" | "resistance" | "conflict" | "foreclosed";
export type DisplayCategory = "total" | EnergyCategory;

export type ConfidenceLevel = "recorded" | "estimated" | "modeled";

export interface EnergyBreakdown {
  productive: number; // kWh
  resistance: number;
  conflict: number;
  foreclosed: number;
}

export interface StateDataPoint {
  state_fips: string;
  state: string;
  state_name: string;
  year: number;
  energy_kwh: EnergyBreakdown;
  population_enslaved: number;
  confidence: ConfidenceLevel;
  sources: string[];
  methodology_note: string;
}

export interface CountyDataPoint {
  county_fips: string;
  county_name: string;
  state: string;
  state_name: string;
  year: number;
  energy_kwh: EnergyBreakdown;
  population_estimate: number;
  confidence: ConfidenceLevel;
  sources: string[];
  methodology_note: string;
}

export function totalEnergy(e: EnergyBreakdown): number {
  return e.productive + e.resistance + e.conflict + e.foreclosed;
}

export function getCategoryValue(e: EnergyBreakdown, category: DisplayCategory): number {
  if (category === "total") return totalEnergy(e);
  return e[category];
}

export const CATEGORY_LABELS: Record<DisplayCategory, string> = {
  total: "Total Energy",
  productive: "Productive",
  resistance: "Resistance",
  conflict: "Conflict",
  foreclosed: "Foreclosed",
};

export const CATEGORY_DESCRIPTIONS: Record<DisplayCategory, string> = {
  total: "All four categories combined",
  productive: "Direct labor: clearing, planting, harvesting, construction, domestic & caregiving work",
  resistance: "Escape attempts, revolts, sabotage, maroon communities",
  conflict: "Military service and combat exertion (e.g., USCT regiments)",
  foreclosed: "Energy lost to premature death — years of life cut short by violence",
};
