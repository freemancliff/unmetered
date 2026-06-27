/**
 * Generates state-level sample data every 5 years from 1790 to 1865.
 * All values are PLACEHOLDER estimates for development/demonstration only.
 * No historical claim is made by this data.
 */

import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Census-anchored enslaved population counts by state (from historical records)
// Interpolated linearly between Census years for off-year estimates
const POPULATION_ANCHORS = {
  AL: { 1800: 0, 1810: 2000, 1820: 41000, 1830: 118000, 1840: 253000, 1850: 342844, 1860: 435080, 1865: 0 },
  AR: { 1810: 0, 1820: 1617, 1830: 4576, 1840: 19935, 1850: 47100, 1860: 111115, 1865: 0 },
  DE: { 1790: 8887, 1800: 6153, 1810: 4177, 1820: 4509, 1830: 3292, 1840: 2605, 1850: 2290, 1860: 1798, 1865: 0 },
  FL: { 1830: 15501, 1840: 25717, 1850: 39310, 1860: 61745, 1865: 0 },
  GA: { 1790: 29264, 1800: 59406, 1810: 105218, 1820: 149654, 1830: 217531, 1840: 280944, 1850: 381682, 1860: 462198, 1865: 0 },
  KY: { 1790: 12430, 1800: 40343, 1810: 80561, 1820: 126732, 1830: 165213, 1840: 182258, 1850: 210981, 1860: 225483, 1865: 0 },
  LA: { 1810: 34660, 1820: 69064, 1830: 109588, 1840: 168452, 1850: 244809, 1860: 331726, 1865: 0 },
  MD: { 1790: 103036, 1800: 105635, 1810: 111502, 1820: 107397, 1830: 102994, 1840: 89737, 1850: 90368, 1860: 87189, 1865: 0 },
  MS: { 1800: 3489, 1810: 17088, 1820: 32814, 1830: 65659, 1840: 195211, 1850: 309878, 1860: 436631, 1865: 0 },
  MO: { 1820: 10222, 1830: 25091, 1840: 58240, 1850: 87422, 1860: 114931, 1865: 0 },
  NC: { 1790: 100572, 1800: 133296, 1810: 168824, 1820: 205017, 1830: 245601, 1840: 245817, 1850: 288548, 1860: 331059, 1865: 0 },
  SC: { 1790: 107094, 1800: 146151, 1810: 196365, 1820: 258475, 1830: 315401, 1840: 327038, 1850: 384984, 1860: 402406, 1865: 0 },
  TN: { 1790: 3417, 1800: 13584, 1810: 44535, 1820: 80107, 1830: 141603, 1840: 183059, 1850: 239459, 1860: 275719, 1865: 0 },
  TX: { 1850: 58161, 1860: 182566, 1865: 0 },
  VA: { 1790: 292627, 1800: 345796, 1810: 392518, 1820: 425153, 1830: 469757, 1840: 448987, 1850: 472528, 1860: 490865, 1865: 0 },
  // Smaller enslaved populations in border/northern states
  NJ: { 1790: 11423, 1800: 12422, 1810: 10851, 1820: 7557, 1830: 2254, 1840: 674, 1850: 236, 1860: 18, 1865: 0 },
  NY: { 1790: 21193, 1800: 20613, 1810: 15017, 1820: 10088, 1830: 75, 1840: 4, 1850: 0, 1860: 0, 1865: 0 },
  CT: { 1790: 2759, 1800: 951, 1810: 310, 1820: 97, 1830: 25, 1840: 17, 1850: 0, 1860: 0, 1865: 0 },
  PA: { 1790: 3737, 1800: 1706, 1810: 795, 1820: 211, 1830: 386, 1840: 64, 1850: 0, 1860: 0, 1865: 0 },
};

const STATE_META = {
  AL: { fips: "01", name: "Alabama" },
  AR: { fips: "05", name: "Arkansas" },
  CT: { fips: "09", name: "Connecticut" },
  DE: { fips: "10", name: "Delaware" },
  FL: { fips: "12", name: "Florida" },
  GA: { fips: "13", name: "Georgia" },
  KY: { fips: "21", name: "Kentucky" },
  LA: { fips: "22", name: "Louisiana" },
  MD: { fips: "24", name: "Maryland" },
  MS: { fips: "28", name: "Mississippi" },
  MO: { fips: "29", name: "Missouri" },
  NC: { fips: "37", name: "North Carolina" },
  NJ: { fips: "34", name: "New Jersey" },
  NY: { fips: "36", name: "New York" },
  PA: { fips: "42", name: "Pennsylvania" },
  SC: { fips: "45", name: "South Carolina" },
  TN: { fips: "47", name: "Tennessee" },
  TX: { fips: "48", name: "Texas" },
  VA: { fips: "51", name: "Virginia" },
};

// Energy rates per enslaved person per year (kWh) — PLACEHOLDER ESTIMATES
// Productive: ~3500 kcal/day labor × 300 working days / 860 kcal per kWh
// = ~1221 kWh/person/year — rounded to 1200
const PRODUCTIVE_RATE = 1200;
// Resistance: rough estimate based on historical record density
const RESISTANCE_RATE = 4;
// Conflict: near-zero before Civil War, rises 1860-1865 with USCT formation
const conflictRate = (year) => {
  if (year < 1860) return 0.5;
  if (year === 1860) return 2;
  if (year === 1865) return 18; // ~180k USCT soldiers
  return 6;
};
// Foreclosed: average mortality above baseline × lost productive years × avg annual output
// Rough: ~2% excess mortality × 20 years lost × 1200 kWh/year / population_base
const FORECLOSED_RATE = 28;

function interpolate(anchors, year) {
  const years = Object.keys(anchors).map(Number).sort((a, b) => a - b);
  if (year < years[0] || year > years[years.length - 1]) return null;
  const lo = years.filter((y) => y <= year).pop();
  const hi = years.filter((y) => y >= year).shift();
  if (lo === hi) return anchors[lo];
  const t = (year - lo) / (hi - lo);
  return Math.round(anchors[lo] + t * (anchors[hi] - anchors[lo]));
}

const YEARS = [];
for (let y = 1790; y <= 1865; y += 5) YEARS.push(y);

const records = [];

for (const [abbr, meta] of Object.entries(STATE_META)) {
  const anchors = POPULATION_ANCHORS[abbr];
  if (!anchors) continue;

  for (const year of YEARS) {
    const pop = interpolate(anchors, year);
    if (pop === null || pop < 0) continue;
    if (pop === 0 && year > 1830) continue; // skip truly empty years

    const productive = Math.round(pop * PRODUCTIVE_RATE);
    const resistance = Math.round(pop * RESISTANCE_RATE);
    const conflict = Math.round(pop * conflictRate(year));
    const foreclosed = Math.round(pop * FORECLOSED_RATE);

    records.push({
      state_fips: meta.fips,
      state: abbr,
      state_name: meta.name,
      year,
      energy_kwh: { productive, resistance, conflict, foreclosed },
      population_enslaved: pop,
      confidence: "estimated",
      sources: [
        "SAMPLE DATA — NOT HISTORICALLY VALIDATED",
        "Population anchors: US Census Slave Schedules (1790–1860)",
      ],
      methodology_note:
        "SAMPLE DATA. Productive energy: population × ~1,200 kWh/person/year (metabolic labor estimate). " +
        "Resistance, Conflict, Foreclosed: rough per-capita rates for placeholder visualization. " +
        "These numbers are for development purposes only. Real data integration is Phase 5.",
    });
  }
}

const outPath = join(__dirname, "../data/sample/states-sample.json");
writeFileSync(outPath, JSON.stringify(records, null, 2));
console.log(`Wrote ${records.length} records to ${outPath}`);
