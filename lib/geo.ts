// FIPS → state abbreviation lookup
export const FIPS_TO_ABBR: Record<string, string> = {
  "01": "AL", "02": "AK", "04": "AZ", "05": "AR", "06": "CA",
  "08": "CO", "09": "CT", "10": "DE", "11": "DC", "12": "FL",
  "13": "GA", "15": "HI", "16": "ID", "17": "IL", "18": "IN",
  "19": "IA", "20": "KS", "21": "KY", "22": "LA", "23": "ME",
  "24": "MD", "25": "MA", "26": "MI", "27": "MN", "28": "MS",
  "29": "MO", "30": "MT", "31": "NE", "32": "NV", "33": "NH",
  "34": "NJ", "35": "NM", "36": "NY", "37": "NC", "38": "ND",
  "39": "OH", "40": "OK", "41": "OR", "42": "PA", "44": "RI",
  "45": "SC", "46": "SD", "47": "TN", "48": "TX", "49": "UT",
  "50": "VT", "51": "VA", "53": "WA", "54": "WV", "55": "WI",
  "56": "WY", "72": "PR",
};

export const ABBR_TO_FIPS: Record<string, string> = Object.fromEntries(
  Object.entries(FIPS_TO_ABBR).map(([fips, abbr]) => [abbr, fips])
);

// Historical boundary note: county and state lines changed significantly
// between 1790 and 1865, especially in the South and along the frontier.
// This app uses modern boundaries as an approximation.
// A future data-layer crosswalk is needed for precise historical accuracy.
export const BOUNDARY_CAVEAT =
  "Note: This map uses modern county/state boundaries. Historical boundary " +
  "changes (splits, renames, mergers) between 1790–1865 are not yet reflected. " +
  "Some geographic attribution may be approximate.";

export const TERRITORIES = [
  { id: "PR", name: "Puerto Rico", abbr: "PR" },
  { id: "VI", name: "U.S. Virgin Islands", abbr: "USVI" },
  { id: "GU", name: "Guam", abbr: "GU" },
  { id: "AS", name: "American Samoa", abbr: "AS" },
  { id: "MP", name: "N. Mariana Islands", abbr: "CNMI" },
] as const;
