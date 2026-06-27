import { scaleSequential, scaleLinear } from "d3-scale";
import { interpolateYlOrBr } from "d3-scale-chromatic";
import type { DisplayCategory } from "@/data/types";

// Category-specific domain maxima (kWh) — tuned to sample data ranges
// These will need calibration when real data comes in
const DOMAIN_MAX: Record<DisplayCategory, number> = {
  total: 700_000_000,
  productive: 600_000_000,
  resistance: 2_000_000,
  conflict: 10_000_000,
  foreclosed: 15_000_000,
};

export function getColorScale(category: DisplayCategory) {
  return scaleSequential(interpolateYlOrBr).domain([0, DOMAIN_MAX[category]]);
}

export function getColor(value: number | null | undefined, category: DisplayCategory): string {
  if (value == null || value === 0) return "#f5f0e8"; // off-white for no data
  const scale = getColorScale(category);
  return scale(Math.min(value, DOMAIN_MAX[category]));
}

// Legend tick values for the color scale
export function getLegendTicks(category: DisplayCategory, count = 5): number[] {
  const max = DOMAIN_MAX[category];
  return Array.from({ length: count }, (_, i) => Math.round((i / (count - 1)) * max));
}

export function formatKwh(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B kWh`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M kWh`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K kWh`;
  return `${value} kWh`;
}
