"use client";

import { useState, useEffect, useCallback } from "react";
import { Slider } from "@/components/ui/slider";
import { useAssumptions } from "@/contexts/AssumptionsContext";
import {
  type Assumptions,
  DEFAULT_ASSUMPTIONS,
  DEFAULT_POPULATION_ANCHORS,
  STATE_META,
  BASE_LABOR_WATTS,
  WEEKS_PER_YEAR,
  computeProductiveRate,
} from "@/data/assumptions";

interface Props {
  open: boolean;
  onClose: () => void;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface RateRowProps {
  label: string;
  description: string;
  unit: string;
  value: number;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}

function RateRow({ label, description, unit, value, defaultValue, min, max, step, onChange }: RateRowProps) {
  const [draft, setDraft] = useState(String(value));
  const changed = value !== defaultValue;

  useEffect(() => { setDraft(String(value)); }, [value]);

  function applyDraft() {
    const n = parseFloat(draft);
    if (!isNaN(n) && n >= min && n <= max) {
      onChange(Number(n.toFixed(4)));
    } else {
      setDraft(String(value));
    }
  }

  return (
    <div className="space-y-1.5 pb-4 border-b border-amber-900/20 last:border-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className={`text-sm font-medium ${changed ? "text-amber-300" : "text-amber-200"}`}>
            {label}
            {changed && (
              <span className="ml-2 text-xs text-amber-600/70 line-through font-normal">{defaultValue}</span>
            )}
          </div>
          <div className="text-xs text-amber-500/60 mt-0.5 leading-relaxed">{description}</div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0 mt-0.5">
          <input
            type="number"
            value={draft}
            min={min}
            max={max}
            step={step}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={applyDraft}
            onKeyDown={(e) => e.key === "Enter" && applyDraft()}
            className="w-20 px-2 py-1 rounded border border-amber-800/40 bg-amber-950/40 text-amber-200 text-sm font-mono text-right focus:outline-none focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/20"
          />
          <span className="text-xs text-amber-500/60 whitespace-nowrap">{unit}</span>
        </div>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(vals) => onChange(Array.isArray(vals) ? vals[0] : vals)}
      />
    </div>
  );
}

interface ConflictInputProps {
  label: string;
  description: string;
  value: number;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}

function ConflictInput({ label, description, value, defaultValue, min, max, step, onChange }: ConflictInputProps) {
  const [draft, setDraft] = useState(String(value));
  const changed = value !== defaultValue;

  useEffect(() => { setDraft(String(value)); }, [value]);

  function applyDraft() {
    const n = parseFloat(draft);
    if (!isNaN(n) && n >= min && n <= max) {
      onChange(Number(n.toFixed(4)));
    } else {
      setDraft(String(value));
    }
  }

  return (
    <div className="flex items-center gap-3 py-1.5">
      <div className="flex-1 min-w-0">
        <div className={`text-sm ${changed ? "text-amber-300" : "text-amber-300/80"}`}>
          {label}
          {changed && (
            <span className="ml-2 text-xs text-amber-600/70 line-through">{defaultValue}</span>
          )}
        </div>
        <div className="text-xs text-amber-500/50 leading-snug">{description}</div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <input
          type="number"
          value={draft}
          min={min}
          max={max}
          step={step}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={applyDraft}
          onKeyDown={(e) => e.key === "Enter" && applyDraft()}
          className="w-16 px-2 py-1 rounded border border-amber-800/40 bg-amber-950/40 text-amber-200 text-sm font-mono text-right focus:outline-none focus:border-amber-500/60"
        />
        <span className="text-xs text-amber-500/60">kWh/pp/yr</span>
      </div>
    </div>
  );
}

interface StateAccordionProps {
  abbr: string;
  stateName: string;
  defaultAnchors: Record<number, number>;
  activeAnchors: Record<number, number>;
  onChangeAnchor: (abbr: string, year: number, value: number) => void;
}

function StateAccordion({ abbr, stateName, defaultAnchors, activeAnchors, onChangeAnchor }: StateAccordionProps) {
  const [open, setOpen] = useState(false);

  const years = Object.keys(defaultAnchors).map(Number).sort((a, b) => a - b);
  const hasChanges = years.some((y) => (activeAnchors[y] ?? defaultAnchors[y]) !== defaultAnchors[y]);

  return (
    <div className="border-b border-amber-900/20 last:border-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-2 text-sm text-left hover:text-amber-200 transition-colors"
      >
        <span className={hasChanges ? "text-amber-300" : "text-amber-400/80"}>
          {stateName}
          {hasChanges && <span className="ml-2 text-xs text-amber-500/70">· modified</span>}
        </span>
        <span className="text-amber-700/60 text-xs ml-2">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="pb-3">
          <div className="grid grid-cols-3 gap-x-2 mb-1 px-1">
            <span className="text-xs text-amber-600/60 font-mono">Year</span>
            <span className="text-xs text-amber-600/60 font-mono text-right">Default</span>
            <span className="text-xs text-amber-600/60 font-mono text-right">Current</span>
          </div>
          {years.map((year) => {
            const defaultVal = defaultAnchors[year];
            const activeVal = activeAnchors[year] ?? defaultVal;
            const changed = activeVal !== defaultVal;
            return (
              <AnchorRow
                key={year}
                year={year}
                defaultVal={defaultVal}
                activeVal={activeVal}
                changed={changed}
                onChange={(v) => onChangeAnchor(abbr, year, v)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function AnchorRow({
  year,
  defaultVal,
  activeVal,
  changed,
  onChange,
}: {
  year: number;
  defaultVal: number;
  activeVal: number;
  changed: boolean;
  onChange: (v: number) => void;
}) {
  const [draft, setDraft] = useState(String(activeVal));

  useEffect(() => { setDraft(String(activeVal)); }, [activeVal]);

  function applyDraft() {
    const n = parseInt(draft, 10);
    if (!isNaN(n) && n >= 0) onChange(n);
    else setDraft(String(activeVal));
  }

  return (
    <div className={`grid grid-cols-3 gap-x-2 items-center py-0.5 px-1 rounded ${changed ? "bg-amber-900/10" : ""}`}>
      <span className="text-xs font-mono text-amber-500/70">{year}</span>
      <span className={`text-xs font-mono text-right ${changed ? "text-amber-600/60 line-through" : "text-amber-500/60"}`}>
        {defaultVal.toLocaleString()}
      </span>
      <input
        type="number"
        value={draft}
        min={0}
        step={100}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={applyDraft}
        onKeyDown={(e) => e.key === "Enter" && applyDraft()}
        className={`text-xs font-mono text-right px-1.5 py-0.5 rounded border bg-amber-950/40 focus:outline-none focus:border-amber-500/60 w-full
          ${changed
            ? "border-amber-600/40 text-amber-300"
            : "border-amber-900/30 text-amber-400/80"
          }`}
      />
    </div>
  );
}

// ─── Main panel ──────────────────────────────────────────────────────────────

type Tab = "rates" | "conflict" | "population";

export default function TuningPanel({ open, onClose }: Props) {
  const { assumptions, setAssumptions, resetAssumptions, modified, exportJSON, importJSON } = useAssumptions();
  const [tab, setTab] = useState<Tab>("rates");
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const setRate = useCallback((key: keyof Omit<Assumptions, "conflictRates" | "populationAnchors">, v: number) => {
    setAssumptions({ ...assumptions, [key]: v });
  }, [assumptions, setAssumptions]);

  const derivedProductiveRate = computeProductiveRate(assumptions);

  const setConflictRate = useCallback((key: keyof Assumptions["conflictRates"], v: number) => {
    setAssumptions({
      ...assumptions,
      conflictRates: { ...assumptions.conflictRates, [key]: v },
    });
  }, [assumptions, setAssumptions]);

  const handleChangeAnchor = useCallback((abbr: string, year: number, value: number) => {
    setAssumptions({
      ...assumptions,
      populationAnchors: {
        ...assumptions.populationAnchors,
        [abbr]: { ...assumptions.populationAnchors[abbr], [year]: value },
      },
    });
  }, [assumptions, setAssumptions]);

  function handleExport() {
    const json = exportJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "unmetered-assumptions.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportApply() {
    const result = importJSON(importText);
    if (result.ok) {
      setShowImport(false);
      setImportText("");
      setImportError(null);
    } else {
      setImportError(result.error ?? "Unknown error");
    }
  }

  if (!open) return null;

  const statesSorted = Object.entries(STATE_META).sort((a, b) =>
    a[1].name.localeCompare(b[1].name)
  );

  const dc = DEFAULT_ASSUMPTIONS.conflictRates;

  return (
    <div className="fixed right-4 top-16 z-50 flex flex-col w-[420px] max-h-[calc(100vh-5rem)] rounded-xl border border-amber-700/40 bg-[#0d0905] shadow-2xl opacity-40 hover:opacity-100 transition-opacity duration-150">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-amber-900/30 flex-shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 font-mono uppercase tracking-wider">
            Assumption Tuning
          </h2>
          <p className="text-xs text-amber-500/60 mt-0.5">Changes re-render the map immediately</p>
        </div>
        <button
          onClick={onClose}
          className="text-amber-600/70 hover:text-amber-300 text-xl leading-none transition-colors ml-4"
          aria-label="Close tuning panel"
        >
          ×
        </button>
      </div>

      {/* Modified badge */}
      {modified && (
        <div className="flex items-center justify-between px-4 py-2 bg-amber-900/20 border-b border-amber-800/30 flex-shrink-0">
          <span className="text-xs text-amber-400/90 font-mono">⚙ Custom assumptions active</span>
          <button
            onClick={resetAssumptions}
            className="text-xs text-amber-600/80 hover:text-amber-400 underline underline-offset-2 transition-colors"
          >
            Reset to defaults
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-amber-900/30 flex-shrink-0">
        {(["rates", "conflict", "population"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={[
              "flex-1 py-2 text-xs font-mono uppercase tracking-wider transition-colors",
              tab === t
                ? "text-amber-300 border-b-2 border-amber-500"
                : "text-amber-600/70 hover:text-amber-400",
            ].join(" ")}
          >
            {t === "rates" ? "Rates" : t === "conflict" ? "Conflict" : "Population"}
          </button>
        ))}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">

        {tab === "rates" && (
          <div className="space-y-4">
            <p className="text-xs text-amber-500/60 leading-relaxed">
              Per-person annual energy rates applied to the enslaved population to compute kWh totals.
              Productive rate is derived from hours × days × {BASE_LABOR_WATTS}W metabolic load.
            </p>

            {/* Productive rate — broken into its components */}
            <div className="rounded-lg border border-amber-800/30 bg-amber-950/10 p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-500/80">Productive Labor</span>
                <span className={`text-xs font-mono tabular-nums ${derivedProductiveRate !== computeProductiveRate(DEFAULT_ASSUMPTIONS) ? "text-amber-300" : "text-amber-500/60"}`}>
                  = {derivedProductiveRate.toFixed(0)} kWh/pp/yr
                  {derivedProductiveRate !== computeProductiveRate(DEFAULT_ASSUMPTIONS) && (
                    <span className="ml-1 text-amber-600/60 line-through">{computeProductiveRate(DEFAULT_ASSUMPTIONS).toFixed(0)}</span>
                  )}
                </span>
              </div>
              <RateRow
                label="Hours per day"
                description={`Daily labor hours. ${assumptions.hoursPerDay}hr/day × ${BASE_LABOR_WATTS}W × ${assumptions.daysPerWeek} days/wk × ${WEEKS_PER_YEAR} wks = ${derivedProductiveRate.toFixed(0)} kWh/yr`}
                unit="hr/day"
                value={assumptions.hoursPerDay}
                defaultValue={DEFAULT_ASSUMPTIONS.hoursPerDay}
                min={4}
                max={20}
                step={0.5}
                onChange={(v) => setRate("hoursPerDay", v)}
              />
              <RateRow
                label="Days per week"
                description={`Working days per week. ${assumptions.daysPerWeek} days/wk × ${WEEKS_PER_YEAR} working weeks = ${assumptions.daysPerWeek * WEEKS_PER_YEAR} days/year.`}
                unit="days/wk"
                value={assumptions.daysPerWeek}
                defaultValue={DEFAULT_ASSUMPTIONS.daysPerWeek}
                min={1}
                max={7}
                step={1}
                onChange={(v) => setRate("daysPerWeek", v)}
              />
            </div>

            <RateRow
              label="Resistance Rate"
              description="Escapes, revolts, sabotage, slowdowns. Structurally under-counted in records."
              unit="kWh/pp/yr"
              value={assumptions.resistanceRate}
              defaultValue={DEFAULT_ASSUMPTIONS.resistanceRate}
              min={0}
              max={50}
              step={0.5}
              onChange={(v) => setRate("resistanceRate", v)}
            />
            <RateRow
              label="Foreclosed Rate"
              description="Energy lost to premature death — years of life cut short × avg annual output."
              unit="kWh/pp/yr"
              value={assumptions.foreclosedRate}
              defaultValue={DEFAULT_ASSUMPTIONS.foreclosedRate}
              min={0}
              max={200}
              step={1}
              onChange={(v) => setRate("foreclosedRate", v)}
            />
          </div>
        )}

        {tab === "conflict" && (
          <div className="space-y-1">
            <p className="text-xs text-amber-500/60 leading-relaxed mb-3">
              Conflict energy uses a step function by year. Combat metabolic rate estimated at ~150W sustained.
              Applies primarily to USCT formations post-1862.
            </p>
            <ConflictInput
              label="Pre-1860"
              description="Years before 1860 — militia service, early conflict"
              value={assumptions.conflictRates.pre1860}
              defaultValue={dc.pre1860}
              min={0}
              max={10}
              step={0.1}
              onChange={(v) => setConflictRate("pre1860", v)}
            />
            <ConflictInput
              label="Year 1860"
              description="War escalation year"
              value={assumptions.conflictRates.year1860}
              defaultValue={dc.year1860}
              min={0}
              max={20}
              step={0.5}
              onChange={(v) => setConflictRate("year1860", v)}
            />
            <ConflictInput
              label="1861–1864 (wartime)"
              description="Civil War years, general wartime rate"
              value={assumptions.conflictRates.wartime}
              defaultValue={dc.wartime}
              min={0}
              max={50}
              step={0.5}
              onChange={(v) => setConflictRate("wartime", v)}
            />
            <ConflictInput
              label="Year 1865"
              description="Peak USCT service year — highest conflict energy"
              value={assumptions.conflictRates.year1865}
              defaultValue={dc.year1865}
              min={0}
              max={100}
              step={1}
              onChange={(v) => setConflictRate("year1865", v)}
            />
          </div>
        )}

        {tab === "population" && (
          <div className="space-y-1">
            <p className="text-xs text-amber-500/60 leading-relaxed mb-3">
              Population anchors by state. Pre-1790 figures are rough estimates from secondary sources.
              Post-1790 figures are anchored to US Census Slave Schedules. Missing year-state combinations are interpolated.
            </p>
            {statesSorted.map(([abbr, meta]) => (
              <StateAccordion
                key={abbr}
                abbr={abbr}
                stateName={meta.name}
                defaultAnchors={DEFAULT_POPULATION_ANCHORS[abbr] ?? {}}
                activeAnchors={assumptions.populationAnchors[abbr] ?? DEFAULT_POPULATION_ANCHORS[abbr] ?? {}}
                onChangeAnchor={handleChangeAnchor}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer: export / import / reset */}
      <div className="flex-shrink-0 px-4 py-3 border-t border-amber-900/30 space-y-3">
        {showImport && (
          <div className="space-y-2">
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='Paste exported JSON here…'
              rows={5}
              className="w-full px-3 py-2 rounded border border-amber-800/40 bg-amber-950/40 text-amber-200 text-xs font-mono resize-none focus:outline-none focus:border-amber-500/60"
            />
            {importError && (
              <p className="text-xs text-red-400/80">{importError}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={handleImportApply}
                className="px-3 py-1.5 rounded border border-amber-600/50 bg-amber-900/20 text-xs text-amber-300 hover:border-amber-500 hover:text-amber-200 transition-colors font-mono"
              >
                Apply
              </button>
              <button
                onClick={() => { setShowImport(false); setImportText(""); setImportError(null); }}
                className="px-3 py-1.5 rounded border border-amber-900/40 text-xs text-amber-500/80 hover:text-amber-400 transition-colors font-mono"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={handleExport}
            className="px-3 py-1.5 rounded border border-amber-800/40 bg-amber-950/20 text-xs text-amber-400/80 hover:border-amber-600/60 hover:text-amber-300 transition-colors font-mono"
          >
            Export JSON
          </button>
          <button
            onClick={() => { setShowImport((v) => !v); setImportError(null); }}
            className="px-3 py-1.5 rounded border border-amber-800/40 bg-amber-950/20 text-xs text-amber-400/80 hover:border-amber-600/60 hover:text-amber-300 transition-colors font-mono"
          >
            Import JSON
          </button>
          {modified && (
            <button
              onClick={resetAssumptions}
              className="px-3 py-1.5 rounded border border-red-900/40 bg-red-950/10 text-xs text-red-400/70 hover:border-red-700/50 hover:text-red-300 transition-colors font-mono ml-auto"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
