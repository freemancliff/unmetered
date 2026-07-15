import type { StateDataPoint, CountyDataPoint } from "@/data/types";
import {
  type Assumptions,
  DEFAULT_ASSUMPTIONS,
  STATE_META,
  YEARS,
  interpolate,
  computeProductiveRate,
} from "@/data/assumptions";

export function getConflictRate(assumptions: Assumptions, year: number): number {
  const { pre1860, year1860, wartime, year1865 } = assumptions.conflictRates;
  if (year < 1860) return pre1860;
  if (year === 1860) return year1860;
  if (year === 1865) return year1865;
  return wartime;
}

export function computeStateData(assumptions: Assumptions): StateDataPoint[] {
  const records: StateDataPoint[] = [];

  for (const [abbr, meta] of Object.entries(STATE_META)) {
    const anchors = assumptions.populationAnchors[abbr];
    if (!anchors) continue;

    for (const year of YEARS) {
      const pop = interpolate(anchors, year);
      if (pop === null || pop < 0) continue;
      if (pop === 0 && year > 1830) continue;

      const conflictRate = getConflictRate(assumptions, year);

      records.push({
        state_fips: meta.fips,
        state: abbr,
        state_name: meta.name,
        year,
        energy_kwh: {
          productive: Math.round(pop * computeProductiveRate(assumptions)),
          resistance: Math.round(pop * assumptions.resistanceRate),
          conflict: Math.round(pop * conflictRate),
          foreclosed: Math.round(pop * assumptions.foreclosedRate),
        },
        population_enslaved: pop,
        confidence: "estimated",
        sources: ["SAMPLE DATA — NOT HISTORICALLY VALIDATED"],
        methodology_note:
          `SAMPLE DATA. Productive energy: population × ${computeProductiveRate(assumptions).toFixed(0)} kWh/person/year (${assumptions.hoursPerDay}hr/day × ${assumptions.daysPerWeek} days/wk).`,
      });
    }
  }

  return records;
}

// Scales pre-generated county JSON against the active assumptions.
// County population ratios (distribution within a state) are preserved from
// the static data; only the absolute values update when rates or anchors change.
export function scaleCountyData(
  countyData: CountyDataPoint[],
  assumptions: Assumptions,
  stateAbbr: string,
): CountyDataPoint[] {
  const defaultAnchors = DEFAULT_ASSUMPTIONS.populationAnchors[stateAbbr] ?? {};
  const activeAnchors = assumptions.populationAnchors[stateAbbr] ?? defaultAnchors;

  return countyData.map((county) => {
    const { year } = county;
    const defaultPop = interpolate(defaultAnchors, year) ?? 0;
    const activePop = interpolate(activeAnchors, year) ?? 0;
    const popRatio = defaultPop > 0 ? activePop / defaultPop : 1;
    const scaledPop = Math.round(county.population_estimate * popRatio);
    const conflictRate = getConflictRate(assumptions, year);

    return {
      ...county,
      population_estimate: scaledPop,
      energy_kwh: {
        productive: Math.round(scaledPop * computeProductiveRate(assumptions)),
        resistance: Math.round(scaledPop * assumptions.resistanceRate),
        conflict: Math.round(scaledPop * conflictRate),
        foreclosed: Math.round(scaledPop * assumptions.foreclosedRate),
      },
    };
  });
}
