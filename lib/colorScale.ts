import { scaleSequential } from "d3-scale";
import { interpolateYlOrBr } from "d3-scale-chromatic";

// All color mapping is relative to the max value in the current view.
// This means national → state → county drill-down always shows the full
// brown spectrum regardless of absolute values.

export function getColor(value: number | null | undefined, maxValue: number): string {
  if (value == null || value === 0 || maxValue === 0) return "#f5f0e8";
  const scale = scaleSequential(interpolateYlOrBr).domain([0, maxValue]);
  return scale(Math.min(value, maxValue));
}

export function getLegendTicks(maxValue: number, count = 5): number[] {
  return Array.from({ length: count }, (_, i) => Math.round((i / (count - 1)) * maxValue));
}

export function formatKwh(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B kWh`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M kWh`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K kWh`;
  return `${value} kWh`;
}
