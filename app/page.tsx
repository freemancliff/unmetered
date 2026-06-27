"use client";

import { useState, useMemo, useEffect } from "react";
import type { Topology } from "topojson-specification";
import type { DisplayCategory, StateDataPoint } from "@/data/types";
import { getCategoryValue, CATEGORY_LABELS, CATEGORY_DESCRIPTIONS } from "@/data/types";
import NationalMap from "@/components/map/NationalMap";
import YearSlider from "@/components/controls/YearSlider";
import CategoryToggle from "@/components/controls/CategoryToggle";
import SampleDataBanner from "@/components/SampleDataBanner";
import { formatKwh } from "@/lib/colorScale";
import sampleData from "@/data/sample/states-sample.json";

const ALL_DATA = sampleData as StateDataPoint[];
const AVAILABLE_YEARS = [...new Set(ALL_DATA.map((d) => d.year))].sort((a, b) => a - b);

export default function HomePage() {
  const [year, setYear] = useState(1850);
  const [category, setCategory] = useState<DisplayCategory>("total");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [topoData, setTopoData] = useState<any>(null);

  useEffect(() => {
    fetch("/topojson/states-10m.json")
      .then((r) => r.json())
      .then(setTopoData);
  }, []);

  const dataByState = useMemo<Map<string, StateDataPoint>>(() => {
    const snapped = AVAILABLE_YEARS.reduce((prev, y) =>
      Math.abs(y - year) < Math.abs(prev - year) ? y : prev
    );
    return new Map(
      ALL_DATA.filter((d) => d.year === snapped).map((d) => [d.state, d])
    );
  }, [year]);

  const nationalTotals = useMemo(() => {
    const entries = [...dataByState.values()];
    return {
      total: entries.reduce((s, d) => s + getCategoryValue(d.energy_kwh, category), 0),
      population: entries.reduce((s, d) => s + d.population_enslaved, 0),
      stateCount: entries.length,
    };
  }, [dataByState, category]);

  return (
    <div className="min-h-screen bg-[#0e0a04] text-amber-100 flex flex-col">
      <SampleDataBanner />

      <header className="px-6 py-5 border-b border-amber-900/30">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold tracking-tight text-amber-100">Unmetered</h1>
          <p className="text-sm text-amber-700/70 mt-1 max-w-2xl">
            Estimating the energy extracted from enslaved Africans in building the United States —
            by county, by year, across four dimensions.{" "}
            <span className="text-amber-800/50">A project of the Young People&apos;s Project.</span>
          </p>
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-6xl mx-auto w-full px-4 py-4 gap-4">
        <div className="flex flex-col sm:flex-row gap-6 sm:items-start">
          <div className="flex-1 min-w-0">
            <CategoryToggle value={category} onChange={setCategory} />
          </div>
        </div>

        <div className="flex gap-4 flex-wrap">
          <StatCard
            label={`${CATEGORY_LABELS[category]} — ${year}`}
            value={formatKwh(nationalTotals.total)}
            sub="estimated across all states in sample"
          />
          <StatCard
            label="Enslaved population (sample states)"
            value={nationalTotals.population.toLocaleString()}
            sub={`${nationalTotals.stateCount} states with data`}
          />
        </div>

        <div className="rounded-lg border border-amber-900/30 bg-[#120d05] overflow-hidden">
          {topoData ? (
            <NationalMap
              topoData={topoData}
              dataByState={dataByState}
              category={category}
              year={year}
            />
          ) : (
            <div className="flex items-center justify-center h-80 text-amber-800/50 text-sm">
              Loading map…
            </div>
          )}
        </div>

        <div className="rounded-lg border border-amber-900/30 bg-[#120d05]">
          <YearSlider year={year} onChange={setYear} />
        </div>

        <div className="text-[10px] text-amber-900/60 border-t border-amber-900/20 pt-3 space-y-1">
          <p>
            <strong className="text-amber-800/60">Historical boundaries:</strong> This map uses
            modern state boundaries. County/state lines changed significantly between 1790–1865.
            County drill-down with proper historical boundaries is Phase 2–3.
          </p>
          <p>
            <strong className="text-amber-800/60">Modeling rubric:</strong> Productive energy =
            population × ~1,200 kWh/person/year (sustained manual labor metabolic rate). Foreclosed
            energy = mortality above baseline × years lost × average annual output. All rates are
            provisional — the rubric itself is part of the deliverable.
          </p>
        </div>
      </main>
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
