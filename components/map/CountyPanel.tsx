"use client";

import type { CountyDataPoint, DisplayCategory } from "@/data/types";
import { totalEnergy, CATEGORY_LABELS, CATEGORY_DESCRIPTIONS } from "@/data/types";
import { formatKwh } from "@/lib/colorScale";
import { interpolateYlOrBr } from "d3-scale-chromatic";

interface Props {
  county: CountyDataPoint;
  category: DisplayCategory;
  year: number;
  allYearsMode?: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { key: "productive" as const, color: interpolateYlOrBr(0.55) },
  { key: "resistance" as const, color: interpolateYlOrBr(0.35) },
  { key: "conflict" as const, color: interpolateYlOrBr(0.7) },
  { key: "foreclosed" as const, color: interpolateYlOrBr(0.85) },
];

const CONFIDENCE_COLORS = {
  recorded: "text-emerald-400 bg-emerald-950/40 border-emerald-700/50",
  estimated: "text-amber-400 bg-amber-950/40 border-amber-700/50",
  modeled: "text-orange-400 bg-orange-950/40 border-orange-700/50",
};

export default function CountyPanel({ county, category, year, allYearsMode, onClose }: Props) {
  const total = totalEnergy(county.energy_kwh);

  return (
    <div className="h-full flex flex-col border-l border-amber-900/30 bg-[#0e0a04] overflow-y-auto">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 border-b border-amber-900/30 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-amber-100 leading-tight">{county.county_name}</h2>
          <p className="text-sm text-amber-400/90 mt-1">
            {county.state_name} · {allYearsMode ? "1615–1865 · All Years" : year}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-amber-500/70 hover:text-amber-300 text-2xl leading-none mt-0.5 flex-shrink-0"
          aria-label="Close panel"
        >
          ×
        </button>
      </div>

      <div className="px-5 py-4 space-y-5 flex-1">
        {/* Total + confidence */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-amber-400/80 font-mono uppercase tracking-wider">
              Total estimated energy
            </div>
            <div className="text-2xl font-bold font-mono text-amber-200 tabular-nums mt-0.5">
              {formatKwh(total)}
            </div>
          </div>
          <span
            className={`text-xs font-mono uppercase tracking-wider px-2 py-1 rounded border ${
              CONFIDENCE_COLORS[county.confidence]
            }`}
          >
            {county.confidence}
          </span>
        </div>

        {/* Population */}
        <div>
          <div className="text-xs text-amber-400/80 font-mono uppercase tracking-wider mb-1">
            Estimated enslaved population
          </div>
          <div className="text-lg font-mono text-amber-300 tabular-nums">
            {county.population_estimate.toLocaleString()}
          </div>
        </div>

        {/* Category breakdown bars */}
        <div className="space-y-3">
          <div className="text-xs text-amber-400/80 font-mono uppercase tracking-wider">
            Energy breakdown
          </div>

          {CATEGORIES.map(({ key, color }) => {
            const val = county.energy_kwh[key];
            const pct = total > 0 ? (val / total) * 100 : 0;
            const isSelected = category === key || category === "total";
            const isForeclosed = key === "foreclosed";

            return (
              <div key={key} className={isSelected ? "" : "opacity-50"}>
                <div className="flex items-baseline justify-between mb-1">
                  <span className="text-sm font-medium" style={{ color }}>
                    {CATEGORY_LABELS[key]}
                    {isForeclosed && (
                      <span className="text-xs text-amber-500/70 ml-1 font-normal">
                        (potential, not output)
                      </span>
                    )}
                  </span>
                  <span className="text-xs font-mono text-amber-400/80 tabular-nums">
                    {formatKwh(val)}
                  </span>
                </div>
                <div className="relative h-2 bg-amber-950/40 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
                <p className="text-xs text-amber-500/80 italic mt-0.5">
                  {CATEGORY_DESCRIPTIONS[key]}
                </p>
              </div>
            );
          })}
        </div>

        {/* Foreclosed special note */}
        <div className="border border-amber-800/40 rounded p-3 bg-amber-950/10">
          <div className="text-xs font-mono text-amber-400/80 uppercase tracking-wider mb-1">
            On &ldquo;Foreclosed Energy&rdquo;
          </div>
          <p className="text-sm text-amber-400/70 leading-relaxed">
            This category cannot be added to the others — it represents energy the system{" "}
            <em>destroyed</em>, not captured. It is lives cut short: years of life lost ×
            average annual output. The model cannot capture creative, intellectual, or relational
            potential — only labor-energy. The limit is part of the model.
          </p>
        </div>

        {/* Sources */}
        <div>
          <div className="text-xs text-amber-400/80 font-mono uppercase tracking-wider mb-2">
            Sources
          </div>
          <ul className="space-y-1">
            {county.sources.map((s, i) => (
              <li key={i} className="text-sm text-amber-500/80 italic">
                · {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Methodology note */}
        <div>
          <div className="text-xs text-amber-400/80 font-mono uppercase tracking-wider mb-1">
            Methodology
          </div>
          <p className="text-sm text-amber-500/80 leading-relaxed">
            {county.methodology_note}
          </p>
        </div>
      </div>
    </div>
  );
}
