"use client";

import { useState } from "react";
import { INITIAL_STATE, PHASES, type Sim01State } from "./types";
import Phase1 from "./Phase1";
import Phase2 from "./Phase2";
import Phase3 from "./Phase3";
import Phase4, { type Phase4State } from "./Phase4";

// ── Data panel ────────────────────────────────────────────────────────────────

function DataPanel({ state }: { state: Sim01State }) {
  const chips: { label: string; value: string; unit: string }[] = [];

  if (state.calories !== null)
    chips.push({ label: "MY_CALORIES", value: String(state.calories), unit: "kcal" });
  if (state.energyWh !== null)
    chips.push({ label: "MY_ENERGY_Wh", value: String(state.energyWh), unit: "Wh" });
  if (state.timeMinutes !== null)
    chips.push({ label: "MY_TIME", value: String(state.timeMinutes), unit: "min" });
  if (state.watts !== null)
    chips.push({ label: "MY_WATTS", value: String(Math.round(state.watts)), unit: "W" });
  if (state.p4TvWatts !== "")
    chips.push({ label: "TV_WATTS", value: state.p4TvWatts, unit: "W" });
  if (state.p4Submitted && state.p4Miles !== "")
    chips.push({ label: "MILES_TO_WALK", value: state.p4Miles, unit: "miles" });

  if (chips.length === 0) return null;

  return (
    <div className="bg-stone-50 border border-stone-200 rounded-xl p-3">
      <p className="text-xs font-mono uppercase tracking-wider text-stone-400 mb-2">My data</p>
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <div key={chip.label} className="bg-white border border-stone-200 rounded-lg px-3 py-1.5 min-w-[110px]">
            <p className="text-xs font-mono text-stone-400 leading-none mb-0.5">{chip.label}</p>
            <p className="font-mono font-bold text-stone-800 leading-none">
              {chip.value}{" "}
              <span className="text-stone-400 text-xs font-normal">{chip.unit}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Phase progress indicator ──────────────────────────────────────────────────

function PhaseIndicator({ current }: { current: Sim01State["phase"] }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {PHASES.map((p, i) => {
        const isComplete = p.num < current;
        const isCurrent = p.num === current;
        return (
          <div key={p.num} className="flex items-center gap-2">
            <div
              className={[
                "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors",
                isCurrent
                  ? "bg-amber-600 text-white"
                  : isComplete
                    ? "bg-stone-200 text-stone-500"
                    : "bg-stone-100 text-stone-400",
              ].join(" ")}
            >
              <span className="font-mono">{p.num}</span>
              <span className="hidden sm:inline">{p.label}</span>
            </div>
            {i < PHASES.length - 1 ? (
              <span className="text-stone-300 text-xs">→</span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

// ── Bottom nav bar ────────────────────────────────────────────────────────────

function NavBar({
  phase,
  canAdvance,
  onBack,
  onNext,
}: {
  phase: Sim01State["phase"];
  canAdvance: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  const isLast = phase === 4;

  return (
    <div className="sticky bottom-0 bg-white border-t-2 border-stone-200 mt-12 -mx-4 px-4 py-4 flex items-center justify-between gap-4">
      {phase > 1 ? (
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-stone-300 text-stone-700 font-semibold text-sm hover:border-stone-400 hover:bg-stone-50 transition-colors"
        >
          ← Back
        </button>
      ) : (
        <div />
      )}

      {!isLast ? (
        <button
          onClick={onNext}
          disabled={!canAdvance}
          className={[
            "flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors",
            canAdvance
              ? "bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-200"
              : "bg-stone-100 text-stone-400 cursor-not-allowed",
          ].join(" ")}
        >
          {canAdvance ? "Next Phase →" : "Complete this phase to continue"}
        </button>
      ) : (
        <div />
      )}
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function p4StateFrom(s: Sim01State): Phase4State {
  return {
    tvWatts: s.p4TvWatts,
    episodes: s.p4Episodes,
    episodeMinutes: s.p4EpisodeMinutes,
    miles: s.p4Miles,
    submitted: s.p4Submitted,
    classmateValues: s.p4ClassmateValues,
  };
}

function isPhaseComplete(state: Sim01State): boolean {
  switch (state.phase) {
    case 1: return state.calories !== null;
    case 2: return state.energyWh !== null;
    case 3: return state.watts !== null;
    case 4: return true;
  }
}

// ── Orchestrator ──────────────────────────────────────────────────────────────

export default function Sim01() {
  const [state, setState] = useState<Sim01State>(INITIAL_STATE);

  function patch(update: Partial<Sim01State>) {
    setState((s) => ({ ...s, ...update }));
  }

  // Phase handlers store values only — NavBar handles advancing
  function handlePhase1Complete(calories: number) {
    patch({ calories });
  }

  function handlePhase2Complete(energyWh: number) {
    patch({ energyWh, mcRevealed: true });
  }

  function handlePhase3Complete(timeMinutes: number, watts: number) {
    patch({ timeMinutes, watts });
  }

  function handleP4Change(update: Partial<Phase4State>) {
    setState((s) => ({
      ...s,
      p4TvWatts: update.tvWatts ?? s.p4TvWatts,
      p4Episodes: update.episodes ?? s.p4Episodes,
      p4EpisodeMinutes: update.episodeMinutes ?? s.p4EpisodeMinutes,
      p4Miles: update.miles ?? s.p4Miles,
      p4Submitted: update.submitted ?? s.p4Submitted,
      p4ClassmateValues: update.classmateValues ?? s.p4ClassmateValues,
    }));
  }

  function goBack() {
    if (state.phase > 1) {
      patch({ phase: (state.phase - 1) as Sim01State["phase"] });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function goNext() {
    if (state.phase < 4 && isPhaseComplete(state)) {
      patch({ phase: (state.phase + 1) as Sim01State["phase"] });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const phaseTitle = PHASES.find((p) => p.num === state.phase)?.label ?? "";

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <PhaseIndicator current={state.phase} />

      <DataPanel state={state} />

      <div className="border-b border-stone-200 pb-4">
        <p className="text-xs font-mono uppercase tracking-wider text-amber-700 mb-1">
          SIM 01 · The Walk · Phase {state.phase} of {PHASES.length}
        </p>
        <h2 className="text-2xl font-bold text-stone-900">{phaseTitle}</h2>
      </div>

      {state.phase === 1 ? (
        <Phase1
          initialCalories={state.calories ?? undefined}
          onComplete={handlePhase1Complete}
        />
      ) : state.phase === 2 && state.calories !== null ? (
        <Phase2
          calories={state.calories}
          initialEnergyWh={state.energyWh ?? undefined}
          initialRevealed={state.mcRevealed}
          onComplete={handlePhase2Complete}
        />
      ) : state.phase === 3 && state.energyWh !== null ? (
        <Phase3
          energyWh={state.energyWh}
          initialTimeMinutes={state.timeMinutes ?? undefined}
          initialWatts={state.watts ?? undefined}
          onComplete={handlePhase3Complete}
        />
      ) : state.phase === 4 && state.energyWh !== null ? (
        <Phase4
          energyWh={state.energyWh}
          state={p4StateFrom(state)}
          onChange={handleP4Change}
        />
      ) : null}

      <NavBar
        phase={state.phase}
        canAdvance={isPhaseComplete(state)}
        onBack={goBack}
        onNext={goNext}
      />
    </div>
  );
}
