"use client";

import { useState } from "react";
import { VALID } from "./types";

export interface Phase4State {
  tvWatts: string;
  episodes: string;
  episodeMinutes: string;
  miles: string;
  submitted: boolean;
  classmateValues: number[];
}

interface Props {
  energyWh: number;
  state: Phase4State;
  onChange: (patch: Partial<Phase4State>) => void;
}

interface StepFeedback {
  correct: boolean;
  message: string;
}

function DotPlot({ myValue, classmateValues }: { myValue: number; classmateValues: number[] }) {
  const all = [myValue, ...classmateValues];
  const max = Math.max(30, ...all) + 2;
  const width = 600;
  const height = 80;
  const padding = 24;
  const plotWidth = width - padding * 2;

  function xPos(val: number) {
    return padding + (val / max) * plotWidth;
  }

  const ticks = Array.from({ length: Math.floor(max / 5) + 1 }, (_, i) => i * 5);

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-xl">
        <line x1={padding} y1={50} x2={width - padding} y2={50} stroke="#d6d3d1" strokeWidth={1.5} />
        {ticks.map((i) => (
          <g key={i}>
            <line x1={xPos(i)} y1={48} x2={xPos(i)} y2={54} stroke="#a8a29e" strokeWidth={1} />
            <text x={xPos(i)} y={68} textAnchor="middle" fontSize={10} fill="#78716c" fontFamily="monospace">{i}</text>
          </g>
        ))}
        {classmateValues.map((v, i) => (
          <circle key={i} cx={xPos(v)} cy={32} r={7} fill="#d6d3d1" stroke="#a8a29e" strokeWidth={1} />
        ))}
        <circle cx={xPos(myValue)} cy={32} r={8} fill="#d97706" stroke="#92400e" strokeWidth={1.5} />
        <text x={xPos(myValue)} y={18} textAnchor="middle" fontSize={10} fill="#92400e" fontFamily="monospace" fontWeight="bold">you</text>
      </svg>
      <p className="text-xs text-stone-500 mt-1">Amber = you · Gray = classmates · Number line = miles</p>
    </div>
  );
}

export default function Phase4({ energyWh, state, onChange }: Props) {
  const [classmateInput, setClassmateInput] = useState("");
  const [showClassmates, setShowClassmates] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<StepFeedback | null>(null);

  const { tvWatts, episodes, episodeMinutes, miles, submitted, classmateValues } = state;

  const parsedTvWatts = parseFloat(tvWatts);
  const parsedEpisodes = parseFloat(episodes);
  const parsedEpisodeMinutes = parseFloat(episodeMinutes);

  const totalHours =
    !isNaN(parsedEpisodes) && !isNaN(parsedEpisodeMinutes)
      ? (parsedEpisodes * parsedEpisodeMinutes) / 60
      : null;

  const totalTvEnergy =
    totalHours !== null && !isNaN(parsedTvWatts) && tvWatts !== ""
      ? parsedTvWatts * totalHours
      : null;

  function set(patch: Partial<Phase4State>) {
    setError(null);
    setFeedback(null);
    onChange(patch);
  }

  function handleSubmit() {
    const tv = parseFloat(tvWatts);
    if (isNaN(tv) || tvWatts.trim() === "") { setError("Enter your TV's wattage above."); return; }
    if (tv < VALID.tvWatts.min || tv > VALID.tvWatts.max) {
      setError(`${tv} W is outside the expected range for a TV (${VALID.tvWatts.min}–${VALID.tvWatts.max} W).`);
      return;
    }
    if (isNaN(parsedEpisodes) || episodes.trim() === "" || parsedEpisodes <= 0) {
      setError("Enter the number of episodes.");
      return;
    }
    if (isNaN(parsedEpisodeMinutes) || episodeMinutes.trim() === "" || parsedEpisodeMinutes <= 0) {
      setError("Enter the episode length in minutes.");
      return;
    }
    const enteredMiles = parseFloat(miles);
    if (isNaN(enteredMiles) || miles.trim() === "" || enteredMiles <= 0) {
      setError("Enter your calculated number of miles.");
      return;
    }

    const expectedMiles = (tv * ((parsedEpisodes * parsedEpisodeMinutes) / 60)) / energyWh;
    const tolerance = Math.max(expectedMiles * 0.1, 0.5);

    if (Math.abs(enteredMiles - expectedMiles) <= tolerance) {
      setFeedback({ correct: true, message: `Correct! ${Math.round(totalTvEnergy!)} Wh ÷ ${energyWh} Wh/mile ≈ ${enteredMiles} miles.` });
      onChange({ submitted: true });
    } else {
      const direction = enteredMiles > expectedMiles ? "high" : "low";
      setFeedback({
        correct: false,
        message: `Your answer looks ${direction}. Try: ${Math.round(totalTvEnergy!)} Wh (TV energy) ÷ ${energyWh} Wh/mile = ${expectedMiles.toFixed(1)} miles.`,
      });
    }
  }

  function addClassmate() {
    const v = parseFloat(classmateInput);
    if (isNaN(v) || v <= 0) return;
    onChange({ classmateValues: [...classmateValues, v] });
    setClassmateInput("");
  }

  return (
    <div className="space-y-8">
      {/* Big question */}
      <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-6 text-center">
        <p className="text-xs font-mono uppercase tracking-wider text-amber-700 mb-3">
          The question you've been working toward
        </p>
        <p className="text-xl font-bold text-stone-800 leading-snug">
          How many miles do you need to walk in order to watch one month of Love Island?
        </p>
      </div>

      {/* TV watts */}
      <div className="space-y-3">
        <p className="font-medium text-stone-800">Your TV</p>
        <div className="flex gap-3 items-center">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Active wattage</label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                step="0.1"
                value={tvWatts}
                onChange={(e) => set({ tvWatts: e.target.value })}
                placeholder="e.g. 56.8"
                disabled={submitted}
                className="w-32 border border-stone-300 rounded-lg px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-500 font-mono disabled:bg-stone-50 disabled:text-stone-400"
              />
              <span className="text-stone-500 font-mono text-sm">W</span>
            </div>
          </div>
        </div>
      </div>

      {/* Show info */}
      <div className="space-y-3">
        <p className="font-medium text-stone-800">The show</p>
        <div className="flex gap-4 flex-wrap">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Episodes in one month</label>
            <input
              type="number"
              step="1"
              min="1"
              value={episodes}
              onChange={(e) => set({ episodes: e.target.value })}
              placeholder="e.g. 30"
              disabled={submitted}
              className="w-32 border border-stone-300 rounded-lg px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-500 font-mono disabled:bg-stone-50 disabled:text-stone-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Episode length</label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                step="1"
                min="1"
                value={episodeMinutes}
                onChange={(e) => set({ episodeMinutes: e.target.value })}
                placeholder="e.g. 60"
                disabled={submitted}
                className="w-28 border border-stone-300 rounded-lg px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-500 font-mono disabled:bg-stone-50 disabled:text-stone-400"
              />
              <span className="text-stone-500 font-mono text-sm">min</span>
            </div>
          </div>
        </div>
      </div>

      {/* Calculation chain */}
      <div className="space-y-3">
        <p className="font-medium text-stone-800">The calculation</p>

        {/* Total watch time */}
        <div className="border border-stone-200 rounded-xl p-4 space-y-1">
          <p className="text-sm font-medium text-stone-700">Total watch time</p>
          <p className="font-mono text-sm text-stone-500">TOTAL_HOURS = episodes × minutes ÷ 60</p>
          {totalHours !== null ? (
            <p className="font-mono text-sm bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-700">
              {parsedEpisodes} × {parsedEpisodeMinutes} ÷ 60 = <strong>{totalHours.toFixed(2)} hours</strong>
            </p>
          ) : (
            <p className="font-mono text-sm text-stone-400 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2">
              enter episodes and episode length above
            </p>
          )}
        </div>

        {/* Total TV energy */}
        <div className="border border-stone-200 rounded-xl p-4 space-y-1">
          <p className="text-sm font-medium text-stone-700">Total TV energy for the month</p>
          <p className="font-mono text-sm text-stone-500">TV_ENERGY_Wh = TV_WATTS × TOTAL_HOURS</p>
          {totalTvEnergy !== null ? (
            <p className="font-mono text-sm bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-amber-800">
              {parsedTvWatts} W × {totalHours!.toFixed(2)} hrs = <strong>{totalTvEnergy.toFixed(1)} Wh</strong>
            </p>
          ) : (
            <p className="font-mono text-sm text-stone-400 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2">
              fill in TV watts, episodes, and episode length above
            </p>
          )}
        </div>

        {/* Walk energy reference */}
        <div className="border border-stone-200 rounded-xl p-4 space-y-1">
          <p className="text-sm font-medium text-stone-700">Your energy per mile</p>
          <p className="text-xs text-stone-500">Calculated in Phase 2</p>
          <p className="font-mono text-sm bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-amber-800">
            MY_WALK_ENERGY_Wh = <strong>{energyWh} Wh per mile</strong>
          </p>
        </div>

        {/* Miles to walk — student answers */}
        <div className="border border-stone-200 rounded-xl p-4 space-y-2">
          <p className="text-sm font-medium text-stone-700">Miles you need to walk</p>
          <p className="font-mono text-sm text-stone-500">MILES = TV_ENERGY_Wh ÷ MY_WALK_ENERGY_Wh</p>
          {totalTvEnergy !== null ? (
            <p className="font-mono text-sm text-stone-400">
              {totalTvEnergy.toFixed(1)} ÷ {energyWh} = ?
            </p>
          ) : null}
          <div className="flex gap-2 items-center">
            <input
              type="number"
              step="0.5"
              min="0"
              value={miles}
              onChange={(e) => set({ miles: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="your answer"
              disabled={submitted}
              className="w-36 border border-stone-300 rounded-lg px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-500 font-mono text-lg disabled:bg-stone-50 disabled:text-stone-400"
            />
            <span className="text-stone-500 font-mono text-sm">miles</span>
          </div>
        </div>
      </div>

      {error ? <p className="text-sm text-red-600 leading-snug">{error}</p> : null}

      {feedback ? (
        <div className={[
          "rounded-xl px-4 py-3 text-sm leading-snug",
          feedback.correct
            ? "bg-green-50 border border-green-300 text-green-800"
            : "bg-red-50 border border-red-200 text-red-700",
        ].join(" ")}>
          {feedback.correct ? "✓ " : ""}{feedback.message}
        </div>
      ) : null}

      <div className="flex items-center gap-4">
        {!submitted ? (
          <button
            onClick={handleSubmit}
            className="bg-amber-600 hover:bg-amber-700 text-white font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            Submit my answer →
          </button>
        ) : null}
        {submitted ? (
          <button
            onClick={() => { onChange({ submitted: false }); setFeedback(null); setError(null); }}
            className="text-sm text-stone-500 underline underline-offset-2 hover:text-stone-800 transition-colors"
          >
            Edit my answers
          </button>
        ) : null}
      </div>

      {/* Post-submission content */}
      {submitted ? (
        <div className="space-y-6 border-t border-stone-200 pt-6">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-1">
            <p className="font-medium text-green-800">
              Your answer: <span className="font-mono text-lg">{miles} miles</span>
            </p>
            <p className="text-sm text-green-700">
              {parsedEpisodes} episodes × {parsedEpisodeMinutes} min = {totalHours?.toFixed(1)} hrs of TV.
              At {parsedTvWatts} W, that's {totalTvEnergy?.toFixed(0)} Wh — or <strong>{miles} miles of walking</strong>.
            </p>
          </div>

          {/* Classmate comparison — optional */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-medium text-stone-800">
                Compare with classmates{" "}
                <span className="text-xs font-normal text-stone-400">(optional)</span>
              </p>
              {!showClassmates ? (
                <button
                  onClick={() => setShowClassmates(true)}
                  className="text-sm text-amber-700 underline underline-offset-2 hover:text-amber-900"
                >
                  Add classmate data
                </button>
              ) : null}
            </div>

            {showClassmates ? (
              <div className="space-y-3">
                <p className="text-sm text-stone-600">
                  Ask a classmate for their miles answer and add it below. Different TVs, episode counts, and body sizes will produce different answers.
                </p>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={classmateInput}
                    onChange={(e) => setClassmateInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addClassmate()}
                    placeholder="Classmate's miles"
                    className="w-44 border border-stone-300 rounded-lg px-3 py-2 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-500 font-mono"
                  />
                  <button
                    onClick={addClassmate}
                    className="border border-stone-300 text-stone-700 hover:bg-stone-50 font-medium px-4 py-2 rounded-lg transition-colors text-sm"
                  >
                    Add
                  </button>
                  {classmateValues.length > 0 ? (
                    <button
                      onClick={() => onChange({ classmateValues: [] })}
                      className="text-stone-400 hover:text-stone-600 text-sm px-2"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
                {classmateValues.length > 0 ? (
                  <DotPlot myValue={parseFloat(miles)} classmateValues={classmateValues} />
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-2">
            <p className="text-stone-700 leading-relaxed">
              You just used your own body as a measuring instrument. You took a physical
              experience, translated it into a unit, and used it to answer a question about the
              world around you.
            </p>
            <p className="text-stone-700 leading-relaxed">
              That's called a <strong>Fermi estimation</strong> — making a reasonable, defensible
              approximation from things you can observe and measure.
            </p>
            <p className="text-stone-600 text-sm leading-relaxed mt-2">
              In the next simulation, you'll use the same skill to ask a much bigger question about
              a much longer period of time.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
