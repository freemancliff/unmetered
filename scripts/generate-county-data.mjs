/**
 * Generates county-level sample data for states in our dataset.
 * Distributes state totals across counties using seeded pseudo-random weights
 * so the distribution is consistent across runs but looks realistic.
 * All values are PLACEHOLDER estimates — no historical claim is made.
 */

import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { feature } from "topojson-client";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load state sample data as source of truth for state totals
const stateData = JSON.parse(
  readFileSync(join(__dirname, "../data/sample/states-sample.json"), "utf8")
);

// Load US Atlas TopoJSON to extract county FIPS codes
const topoRaw = JSON.parse(
  readFileSync(join(__dirname, "../public/topojson/counties-10m.json"), "utf8")
);
const countiesGeo = feature(topoRaw, topoRaw.objects.counties);

// Target state FIPS codes (states that have state-level data)
const STATE_FIPS_SET = new Set([
  "01", "05", "09", "10", "12", "13", "21", "22",
  "24", "28", "29", "34", "36", "37", "42", "45",
  "47", "48", "51",
]);

// Map: stateFips → list of countyFips
const countiesByState = {};
for (const geo of countiesGeo.features) {
  const fips = String(geo.id).padStart(5, "0");
  const stateFips = fips.slice(0, 2);
  if (!STATE_FIPS_SET.has(stateFips)) continue;
  if (!countiesByState[stateFips]) countiesByState[stateFips] = [];
  countiesByState[stateFips].push(fips);
}

// Simple seeded hash for deterministic pseudo-random weights
function hashWeight(fips) {
  let h = 0;
  for (let i = 0; i < fips.length; i++) {
    h = ((h << 5) - h + fips.charCodeAt(i)) | 0;
  }
  // Map to 0.2–2.5 range — higher weight = more populous/labor-intensive county
  return 0.2 + (Math.abs(h) % 1000) / 433;
}

// Build weight map: stateFips → { countyFips: normalizedWeight }
const weightsByState = {};
for (const [stateFips, counties] of Object.entries(countiesByState)) {
  const raw = {};
  let total = 0;
  for (const fips of counties) {
    raw[fips] = hashWeight(fips);
    total += raw[fips];
  }
  weightsByState[stateFips] = {};
  for (const fips of counties) {
    weightsByState[stateFips][fips] = raw[fips] / total;
  }
}

// State abbr → FIPS lookup
const ABBR_TO_FIPS = {
  AL: "01", AR: "05", CT: "09", DE: "10", FL: "12", GA: "13",
  KY: "21", LA: "22", MD: "24", MS: "28", MO: "29", NC: "37",
  NJ: "34", NY: "36", PA: "42", SC: "45", TN: "47", TX: "48", VA: "51",
};

// County name lookup from geo properties
const countyNames = {};
for (const geo of countiesGeo.features) {
  const fips = String(geo.id).padStart(5, "0");
  countyNames[fips] = geo.properties?.name ?? `County ${fips}`;
}

// State name lookup from state data
const stateNames = {};
for (const d of stateData) {
  stateNames[d.state] = d.state_name;
}

// Build records
const records = [];

for (const stateRow of stateData) {
  const stateFips = ABBR_TO_FIPS[stateRow.state];
  if (!stateFips) continue;
  const weights = weightsByState[stateFips];
  if (!weights) continue;

  for (const [countyFips, weight] of Object.entries(weights)) {
    const productive = Math.round(stateRow.energy_kwh.productive * weight);
    const resistance = Math.round(stateRow.energy_kwh.resistance * weight);
    const conflict   = Math.round(stateRow.energy_kwh.conflict   * weight);
    const foreclosed = Math.round(stateRow.energy_kwh.foreclosed * weight);
    const pop        = Math.round(stateRow.population_enslaved   * weight);

    records.push({
      county_fips: countyFips,
      county_name: countyNames[countyFips] ?? `County ${countyFips}`,
      state: stateRow.state,
      state_name: stateRow.state_name,
      year: stateRow.year,
      energy_kwh: { productive, resistance, conflict, foreclosed },
      population_estimate: pop,
      confidence: "estimated",
      sources: [
        "SAMPLE DATA — NOT HISTORICALLY VALIDATED",
        "Distributed proportionally from state-level estimates",
      ],
      methodology_note:
        "SAMPLE DATA. County energy = state total × county weight (seeded hash). " +
        "Real county-level historical data requires per-county Census slave schedules, " +
        "plantation records, and USCT muster rolls — Phase 5 work.",
    });
  }
}

// Group by state and write one file per state into public/data/counties/
import { mkdirSync } from "fs";
const outDir = join(__dirname, "../public/data/counties");
mkdirSync(outDir, { recursive: true });

const byState = {};
for (const r of records) {
  if (!byState[r.state]) byState[r.state] = [];
  byState[r.state].push(r);
}

let totalBytes = 0;
for (const [abbr, rows] of Object.entries(byState)) {
  const json = JSON.stringify(rows);
  writeFileSync(join(outDir, `${abbr}.json`), json);
  totalBytes += json.length;
  console.log(`  ${abbr}: ${rows.length} records (${(json.length / 1024).toFixed(0)} KB)`);
}
console.log(`\nTotal: ${records.length} records, ${(totalBytes / 1024 / 1024).toFixed(1)} MB across ${Object.keys(byState).length} files`);
