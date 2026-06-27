"use client";

import { useState, useMemo, useEffect } from "react";
import type { DisplayCategory, StateDataPoint, CountyDataPoint, EnergyBreakdown } from "@/data/types";
import { getCategoryValue, CATEGORY_LABELS } from "@/data/types";
import NationalMap from "@/components/map/NationalMap";
import CountyMap from "@/components/map/CountyMap";
import CountyPanel from "@/components/map/CountyPanel";
import StatePanel from "@/components/map/StatePanel";
import MethodologyDrawer from "@/components/map/MethodologyDrawer";
import YearSlider from "@/components/controls/YearSlider";
import CategoryToggle from "@/components/controls/CategoryToggle";
import SampleDataBanner from "@/components/SampleDataBanner";
import { formatKwh } from "@/lib/colorScale";
import sampleData from "@/data/sample/states-sample.json";

const ALL_DATA = sampleData as StateDataPoint[];
const AVAILABLE_YEARS = [...new Set(ALL_DATA.map((d) => d.year))].sort((a, b) => a - b);
const MIN_YEAR = AVAILABLE_YEARS[0];
const MAX_YEAR = AVAILABLE_YEARS[AVAILABLE_YEARS.length - 1];

function snapYear(year: number) {
  return AVAILABLE_YEARS.reduce((prev, y) =>
    Math.abs(y - year) < Math.abs(prev - year) ? y : prev
  );
}

// Aggregate all years for a state into a single synthetic StateDataPoint
function aggregateState(rows: StateDataPoint[]): StateDataPoint {
  const energy: EnergyBreakdown = { productive: 0, resistance: 0, conflict: 0, foreclosed: 0 };
  let population = 0;
  for (const r of rows) {
    energy.productive += r.energy_kwh.productive;
    energy.resistance += r.energy_kwh.resistance;
    energy.conflict += r.energy_kwh.conflict;
    energy.foreclosed += r.energy_kwh.foreclosed;
    population += r.population_enslaved;
  }
  const base = rows[rows.length - 1];
  return {
    ...base,
    energy_kwh: energy,
    population_enslaved: population,
    methodology_note: `ALL YEARS (${MIN_YEAR}–${MAX_YEAR}) cumulative total. ` + base.methodology_note,
  };
}

export default function HomePage() {
  const [year, setYear] = useState(1850);
  const [allYearsMode, setAllYearsMode] = useState(false);
  const [category, setCategory] = useState<DisplayCategory>("total");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [topoData, setTopoData] = useState<any>(null);

  const [selectedStateForPanel, setSelectedStateForPanel] = useState<{ abbr: string; name: string } | null>(null);
  const [selectedState, setSelectedState] = useState<{ abbr: string; name: string } | null>(null);
  const [selectedCounty, setSelectedCounty] = useState<CountyDataPoint | null>(null);
  const [selectedCountyFips, setSelectedCountyFips] = useState<string | null>(null);
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  useEffect(() => {
    fetch("/topojson/counties-10m.json")
      .then((r) => r.json())
      .then(setTopoData);
  }, []);

  const snappedYear = snapYear(year);

  // All-years aggregated state data (keyed by abbr)
  const allYearsDataByState = useMemo<Map<string, StateDataPoint>>(() => {
    const byAbbr = new Map<string, StateDataPoint[]>();
    for (const d of ALL_DATA) {
      const list = byAbbr.get(d.state) ?? [];
      list.push(d);
      byAbbr.set(d.state, list);
    }
    const result = new Map<string, StateDataPoint>();
    for (const [abbr, rows] of byAbbr) result.set(abbr, aggregateState(rows));
    return result;
  }, []);

  const dataByState = useMemo<Map<string, StateDataPoint>>(() => {
    if (allYearsMode) return allYearsDataByState;
    return new Map(
      ALL_DATA.filter((d) => d.year === snappedYear).map((d) => [d.state, d])
    );
  }, [snappedYear, allYearsMode, allYearsDataByState]);

  const nationalTotals = useMemo(() => {
    const entries = [...dataByState.values()];
    return {
      total: entries.reduce((s, d) => s + getCategoryValue(d.energy_kwh, category), 0),
      population: entries.reduce((s, d) => s + d.population_enslaved, 0),
      stateCount: entries.length,
    };
  }, [dataByState, category]);

  const stateNames = useMemo(() => {
    const m = new Map<string, string>();
    for (const d of ALL_DATA) m.set(d.state, d.state_name);
    return m;
  }, []);

  function handleStateClick(abbr: string) {
    const name = stateNames.get(abbr) ?? abbr;
    setSelectedStateForPanel({ abbr, name });
  }

  function handleDrillDown() {
    if (!selectedStateForPanel) return;
    setSelectedState(selectedStateForPanel);
    setSelectedStateForPanel(null);
    setSelectedCounty(null);
    setSelectedCountyFips(null);
  }

  function handleBack() {
    setSelectedState(null);
    setSelectedStateForPanel(null);
    setSelectedCounty(null);
    setSelectedCountyFips(null);
  }

  function handleCountyClick(county: CountyDataPoint) {
    setSelectedCounty(county);
    setSelectedCountyFips(county.county_fips);
  }

  function handleCountyDataUpdate(county: CountyDataPoint | null) {
    if (county) setSelectedCounty(county);
  }

  const showCountyView = !!selectedState;
  const showStatePanel = !showCountyView && !!selectedStateForPanel;
  const showCountyPanel = showCountyView && !!selectedCounty;

  const statePanelData = showStatePanel
    ? dataByState.get(selectedStateForPanel!.abbr) ?? null
    : null;

  const yearLabel = allYearsMode
    ? `${MIN_YEAR}–${MAX_YEAR}`
    : String(snappedYear);

  return (
    <div className="min-h-screen bg-[#0e0a04] text-amber-100 flex flex-col">
      <SampleDataBanner />

      <header className="px-6 py-5 border-b border-amber-900/30">
        <div className="max-w-7xl mx-auto flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-amber-100">Unmetered</h1>
            <p className="text-sm text-amber-400/80 mt-1 max-w-2xl">
              Estimating the energy extracted from enslaved Africans in building the United States —
              by county, by year, across four dimensions.{" "}
              <span className="text-amber-500/70">A project of the Young People&apos;s Project.</span>
            </p>
          </div>
          <button
            onClick={() => setMethodologyOpen(true)}
            className="flex-shrink-0 mt-1 px-3 py-1.5 rounded border border-amber-800/40 bg-amber-950/20 text-xs text-amber-400/80 hover:border-amber-600/60 hover:text-amber-300 transition-colors font-mono uppercase tracking-wider"
          >
            Methodology
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-7xl mx-auto w-full px-4 py-4 gap-4">
        <CategoryToggle value={category} onChange={setCategory} />

        {/* Stats bar */}
        <div className="flex gap-4 flex-wrap">
          {showCountyView ? (
            <StatCard
              label={`${selectedState!.name} · ${CATEGORY_LABELS[category]} · ${yearLabel}`}
              value="county view"
              sub="click any county to see its breakdown"
            />
          ) : (
            <>
              <StatCard
                label={`${CATEGORY_LABELS[category]} — ${yearLabel}`}
                value={formatKwh(nationalTotals.total)}
                sub={allYearsMode ? `cumulative ${MIN_YEAR}–${MAX_YEAR}` : "estimated across all states in sample"}
              />
              <StatCard
                label={allYearsMode ? "Enslaved population (sum, all years)" : "Enslaved population (sample states)"}
                value={nationalTotals.population.toLocaleString()}
                sub={`${nationalTotals.stateCount} states with data`}
              />
            </>
          )}
        </div>

        {/* Map + optional side panel */}
        <div
          className={`flex gap-0 rounded-lg border border-amber-900/30 bg-[#120d05] overflow-hidden ${
            showStatePanel || showCountyPanel ? "min-h-[520px]" : ""
          }`}
        >
          <div
            className={`flex-1 min-w-0 ${
              showStatePanel || showCountyPanel ? "border-r border-amber-900/30" : ""
            }`}
          >
            {topoData ? (
              showCountyView ? (
                <CountyMap
                  stateAbbr={selectedState!.abbr}
                  stateName={selectedState!.name}
                  topoData={topoData}
                  category={category}
                  year={snappedYear}
                  allYearsMode={allYearsMode}
                  selectedCountyFips={selectedCountyFips}
                  onCountyClick={handleCountyClick}
                  onCountyDataUpdate={handleCountyDataUpdate}
                  onBack={handleBack}
                />
              ) : (
                <NationalMap
                  topoData={topoData}
                  dataByState={dataByState}
                  category={category}
                  year={snappedYear}
                  allYearsMode={allYearsMode}
                  selectedStateAbbr={selectedStateForPanel?.abbr ?? null}
                  onStateClick={handleStateClick}
                />
              )
            ) : (
              <div className="flex items-center justify-center h-80 text-amber-400/60 text-sm">
                Loading map…
              </div>
            )}
          </div>

          {showStatePanel && statePanelData && (
            <div className="w-80 flex-shrink-0">
              <StatePanel
                state={statePanelData}
                category={category}
                year={snappedYear}
                allYearsMode={allYearsMode}
                onDrillDown={handleDrillDown}
                onClose={() => setSelectedStateForPanel(null)}
              />
            </div>
          )}

          {showCountyPanel && selectedCounty && (
            <div className="w-80 flex-shrink-0">
              <CountyPanel
                county={selectedCounty}
                category={category}
                year={snappedYear}
                allYearsMode={allYearsMode}
                onClose={() => { setSelectedCounty(null); setSelectedCountyFips(null); }}
              />
            </div>
          )}
        </div>

        {/* Year slider + All Years toggle */}
        <div className="rounded-lg border border-amber-900/30 bg-[#120d05]">
          <YearSlider
            year={year}
            onChange={setYear}
            allYearsMode={allYearsMode}
            onAllYearsToggle={() => setAllYearsMode((m) => !m)}
          />
        </div>

        <div className="text-sm text-amber-400/70 border-t border-amber-900/20 pt-3 space-y-1.5">
          <p>
            <strong className="text-amber-400/90">Historical boundaries:</strong> This map uses
            modern boundaries. County/state lines changed significantly 1615–1865. Historical
            boundary crosswalk is planned for a later phase.
          </p>
          <p>
            <strong className="text-amber-400/90">Modeling rubric:</strong> Productive energy =
            population × ~1,200 kWh/person/year (sustained manual labor metabolic rate). Foreclosed
            energy = mortality above baseline × years lost × average annual output. All rates are
            provisional — the rubric itself is part of the deliverable.
          </p>
        </div>
      </main>

      <MethodologyDrawer open={methodologyOpen} onClose={() => setMethodologyOpen(false)} />
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-amber-950/20 border border-amber-900/30 rounded-lg px-4 py-3 min-w-[200px]">
      <div className="text-xs text-amber-400/80 font-mono uppercase tracking-wider mb-1">
        {label}
      </div>
      <div className="text-xl font-bold font-mono text-amber-200 tabular-nums">{value}</div>
      <div className="text-sm text-amber-400/70 mt-0.5">{sub}</div>
    </div>
  );
}
