"use client";

import { useState, useMemo, useEffect } from "react";
import type { DisplayCategory, StateDataPoint, CountyDataPoint } from "@/data/types";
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

function snapYear(year: number) {
  return AVAILABLE_YEARS.reduce((prev, y) =>
    Math.abs(y - year) < Math.abs(prev - year) ? y : prev
  );
}

export default function HomePage() {
  const [year, setYear] = useState(1850);
  const [category, setCategory] = useState<DisplayCategory>("total");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [topoData, setTopoData] = useState<any>(null);

  // National view: selected state opens StatePanel (not county drill-down)
  const [selectedStateForPanel, setSelectedStateForPanel] = useState<{ abbr: string; name: string } | null>(null);

  // County view: after clicking "View counties" in StatePanel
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

  const dataByState = useMemo<Map<string, StateDataPoint>>(() => {
    return new Map(
      ALL_DATA.filter((d) => d.year === snappedYear).map((d) => [d.state, d])
    );
  }, [snappedYear]);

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

  // Click state in national view → open StatePanel
  function handleStateClick(abbr: string) {
    const name = stateNames.get(abbr) ?? abbr;
    setSelectedStateForPanel({ abbr, name });
  }

  // "View counties →" button in StatePanel → drill to county view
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

  function handleYearChange(y: number) {
    setYear(y);
  }

  const showCountyView = !!selectedState;
  const showStatePanel = !showCountyView && !!selectedStateForPanel;
  const showCountyPanel = showCountyView && !!selectedCounty;

  const statePanelData = showStatePanel
    ? dataByState.get(selectedStateForPanel!.abbr) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#0e0a04] text-amber-100 flex flex-col">
      <SampleDataBanner />

      <header className="px-6 py-5 border-b border-amber-900/30">
        <div className="max-w-7xl mx-auto flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-amber-100">Unmetered</h1>
            <p className="text-sm text-amber-700/70 mt-1 max-w-2xl">
              Estimating the energy extracted from enslaved Africans in building the United States —
              by county, by year, across four dimensions.{" "}
              <span className="text-amber-800/50">A project of the Young People&apos;s Project.</span>
            </p>
          </div>
          <button
            onClick={() => setMethodologyOpen(true)}
            className="flex-shrink-0 mt-1 px-3 py-1.5 rounded border border-amber-800/40 bg-amber-950/20 text-xs text-amber-600/80 hover:border-amber-600/60 hover:text-amber-400 transition-colors font-mono uppercase tracking-wider"
          >
            Methodology
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-7xl mx-auto w-full px-4 py-4 gap-4">
        {/* Controls */}
        <CategoryToggle value={category} onChange={setCategory} />

        {/* Stats bar */}
        <div className="flex gap-4 flex-wrap">
          {showCountyView ? (
            <StatCard
              label={`${selectedState!.name} · ${CATEGORY_LABELS[category]} · ${snappedYear}`}
              value="county view"
              sub="click any county to see its breakdown"
            />
          ) : (
            <>
              <StatCard
                label={`${CATEGORY_LABELS[category]} — ${snappedYear}`}
                value={formatKwh(nationalTotals.total)}
                sub="estimated across all states in sample"
              />
              <StatCard
                label="Enslaved population (sample states)"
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
                  selectedStateAbbr={selectedStateForPanel?.abbr ?? null}
                  onStateClick={handleStateClick}
                />
              )
            ) : (
              <div className="flex items-center justify-center h-80 text-amber-800/50 text-sm">
                Loading map…
              </div>
            )}
          </div>

          {/* State panel (national view) */}
          {showStatePanel && statePanelData && (
            <div className="w-80 flex-shrink-0">
              <StatePanel
                state={statePanelData}
                category={category}
                year={snappedYear}
                onDrillDown={handleDrillDown}
                onClose={() => setSelectedStateForPanel(null)}
              />
            </div>
          )}

          {/* County detail panel (county view) */}
          {showCountyPanel && selectedCounty && (
            <div className="w-80 flex-shrink-0">
              <CountyPanel
                county={selectedCounty}
                category={category}
                year={snappedYear}
                onClose={() => { setSelectedCounty(null); setSelectedCountyFips(null); }}
              />
            </div>
          )}
        </div>

        {/* Year slider */}
        <div className="rounded-lg border border-amber-900/30 bg-[#120d05]">
          <YearSlider year={year} onChange={handleYearChange} />
        </div>

        {/* Footnotes */}
        <div className="text-[10px] text-amber-900/60 border-t border-amber-900/20 pt-3 space-y-1">
          <p>
            <strong className="text-amber-800/60">Historical boundaries:</strong> This map uses
            modern boundaries. County/state lines changed significantly 1790–1865. Historical
            boundary crosswalk is planned for a later phase.
          </p>
          <p>
            <strong className="text-amber-800/60">Modeling rubric:</strong> Productive energy =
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
      <div className="text-[10px] text-amber-700/60 font-mono uppercase tracking-wider mb-1">
        {label}
      </div>
      <div className="text-xl font-bold font-mono text-amber-200 tabular-nums">{value}</div>
      <div className="text-[10px] text-amber-800/50 mt-0.5">{sub}</div>
    </div>
  );
}
