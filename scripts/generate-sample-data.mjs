/**
 * Generates state-level sample data every 5 years from 1615 to 1865.
 * All values are PLACEHOLDER estimates for development/demonstration only.
 * No historical claim is made by this data.
 */

import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Population anchors by state. Colonial-era figures (pre-1790) are rough
// historical estimates from colonial records, Berlin (2003), and Morgan (1998).
// Post-1790 figures are anchored to US Census Slave Schedules.
// ALL VALUES ARE SAMPLE DATA — for development only.
const POPULATION_ANCHORS = {
  // Virginia: first documented Africans 1619; enslaved population grew rapidly
  VA: {
    1615: 0, 1620: 30, 1630: 200, 1640: 900, 1650: 1700,
    1660: 2200, 1670: 2000, 1680: 3000, 1690: 9000,
    1700: 16000, 1710: 23000, 1720: 26000, 1730: 30000,
    1740: 60000, 1750: 100000, 1760: 140000, 1770: 188000, 1780: 220000,
    1790: 292627, 1800: 345796, 1810: 392518, 1820: 425153,
    1830: 469757, 1840: 448987, 1850: 472528, 1860: 490865, 1865: 0,
  },
  // Maryland: enslaved labor codified 1664; significant colonial plantation economy
  MD: {
    1640: 0, 1650: 300, 1660: 800, 1670: 1700, 1680: 4200,
    1690: 7000, 1700: 10000, 1710: 15000, 1720: 12499,
    1730: 24000, 1740: 48000, 1750: 40000, 1760: 49000, 1770: 64000, 1780: 83000,
    1790: 103036, 1800: 105635, 1810: 111502, 1820: 107397,
    1830: 102994, 1840: 89737, 1850: 90368, 1860: 87189, 1865: 0,
  },
  // South Carolina: founded 1670; enslaved majority by 1710
  SC: {
    1670: 0, 1680: 200, 1690: 1500, 1700: 3000, 1710: 4100,
    1720: 12000, 1730: 20000, 1740: 40000, 1750: 58000,
    1760: 57334, 1770: 75178, 1780: 97000,
    1790: 107094, 1800: 146151, 1810: 196365, 1820: 258475,
    1830: 315401, 1840: 327038, 1850: 384984, 1860: 402406, 1865: 0,
  },
  // North Carolina: separated from SC 1712; slower growth
  NC: {
    1665: 0, 1680: 500, 1700: 1000, 1710: 900, 1720: 3000,
    1730: 6000, 1740: 11000, 1750: 19000, 1760: 33000, 1770: 69600, 1780: 85000,
    1790: 100572, 1800: 133296, 1810: 168824, 1820: 205017,
    1830: 245601, 1840: 245817, 1850: 288548, 1860: 331059, 1865: 0,
  },
  // Georgia: slavery banned 1733–1750, then grew rapidly
  GA: {
    1750: 340, 1760: 3578, 1770: 10625, 1780: 20000,
    1790: 29264, 1800: 59406, 1810: 105218, 1820: 149654,
    1830: 217531, 1840: 280944, 1850: 381682, 1860: 462198, 1865: 0,
  },
  // Delaware: small but persistent enslaved population
  DE: {
    1640: 0, 1660: 500, 1680: 1500, 1700: 2500, 1720: 3500,
    1740: 6000, 1760: 7000, 1770: 9000, 1780: 9000,
    1790: 8887, 1800: 6153, 1810: 4177, 1820: 4509,
    1830: 3292, 1840: 2605, 1850: 2290, 1860: 1798, 1865: 0,
  },
  // New York: Dutch colony 1626; gradual abolition 1799; full abolition 1827
  NY: {
    1625: 0, 1640: 100, 1660: 700, 1680: 2000, 1700: 2256,
    1710: 2811, 1720: 5740, 1730: 7231, 1740: 8996,
    1750: 11014, 1760: 16340, 1770: 19062, 1780: 18000,
    1790: 21193, 1800: 20613, 1810: 15017, 1820: 10088,
    1830: 75, 1840: 4, 1850: 0, 1860: 0, 1865: 0,
  },
  // New Jersey: 1664 English takeover; gradual abolition 1804
  NJ: {
    1665: 0, 1680: 600, 1700: 1500, 1720: 2385, 1740: 5354,
    1760: 6567, 1770: 8220, 1780: 8000,
    1790: 11423, 1800: 12422, 1810: 10851, 1820: 7557,
    1830: 2254, 1840: 674, 1850: 236, 1860: 18, 1865: 0,
  },
  // Connecticut: 1639; gradual abolition 1784; fully free by 1848
  CT: {
    1639: 0, 1650: 100, 1680: 300, 1700: 900, 1720: 1648,
    1740: 3587, 1760: 3783, 1770: 5101, 1780: 2648,
    1790: 2759, 1800: 951, 1810: 310, 1820: 97,
    1830: 25, 1840: 17, 1850: 0, 1860: 0, 1865: 0,
  },
  // Pennsylvania: 1685; Gradual Abolition Act 1780
  PA: {
    1685: 0, 1700: 1000, 1720: 2440, 1740: 7532,
    1760: 7500, 1770: 7000, 1780: 7000,
    1790: 3737, 1800: 1706, 1810: 795, 1820: 211,
    1830: 386, 1840: 64, 1850: 0, 1860: 0, 1865: 0,
  },
  // States primarily post-1790
  AL: { 1800: 0, 1810: 2000, 1820: 41000, 1830: 118000, 1840: 253000, 1850: 342844, 1860: 435080, 1865: 0 },
  AR: { 1810: 0, 1820: 1617, 1830: 4576, 1840: 19935, 1850: 47100, 1860: 111115, 1865: 0 },
  FL: { 1830: 15501, 1840: 25717, 1850: 39310, 1860: 61745, 1865: 0 },
  KY: { 1790: 12430, 1800: 40343, 1810: 80561, 1820: 126732, 1830: 165213, 1840: 182258, 1850: 210981, 1860: 225483, 1865: 0 },
  LA: { 1810: 34660, 1820: 69064, 1830: 109588, 1840: 168452, 1850: 244809, 1860: 331726, 1865: 0 },
  MS: { 1800: 3489, 1810: 17088, 1820: 32814, 1830: 65659, 1840: 195211, 1850: 309878, 1860: 436631, 1865: 0 },
  MO: { 1820: 10222, 1830: 25091, 1840: 58240, 1850: 87422, 1860: 114931, 1865: 0 },
  TN: { 1790: 3417, 1800: 13584, 1810: 44535, 1820: 80107, 1830: 141603, 1840: 183059, 1850: 239459, 1860: 275719, 1865: 0 },
  TX: { 1850: 58161, 1860: 182566, 1865: 0 },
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

const PRODUCTIVE_RATE = 1200;
const RESISTANCE_RATE = 4;

const conflictRate = (year) => {
  if (year < 1860) return 0.5;
  if (year === 1860) return 2;
  if (year === 1865) return 18;
  return 6;
};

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
for (let y = 1615; y <= 1865; y += 5) YEARS.push(y);

const records = [];

for (const [abbr, meta] of Object.entries(STATE_META)) {
  const anchors = POPULATION_ANCHORS[abbr];
  if (!anchors) continue;

  for (const year of YEARS) {
    const pop = interpolate(anchors, year);
    if (pop === null || pop < 0) continue;
    if (pop === 0 && year > 1830) continue;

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
        "Colonial anchors: Berlin (2003), Morgan (1998), US Census Slave Schedules (1790–1860)",
      ],
      methodology_note:
        "SAMPLE DATA. Productive energy: population × ~1,200 kWh/person/year (metabolic labor estimate). " +
        "Colonial-era population figures (pre-1790) are rough estimates from secondary sources — " +
        "no reliable per-county data exists for this period. Real data integration is Phase 5.",
    });
  }
}

const outPath = join(__dirname, "../data/sample/states-sample.json");
writeFileSync(outPath, JSON.stringify(records, null, 2));
console.log(`Wrote ${records.length} records to ${outPath}`);
