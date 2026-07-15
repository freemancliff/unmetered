"use client";

import { useState } from "react";

interface Props {
  energyWh: number;
  initialTimeMinutes?: number;
  initialWatts?: number;
  onComplete: (timeMinutes: number, watts: number) => void;
}

const REFERENCE_TABLE = [
  { activity: "Sitting at a desk", watts: "~80 W" },
  { activity: "Walking", watts: "~200–300 W" },
  { activity: "Running", watts: "~400–600 W" },
  { activity: "Heavy field labor", watts: "~500 W" },
  { activity: "Charging a phone", watts: "~20 W" },
  { activity: "A modern LED TV", watts: "~80–150 W" },
];

function diagnoseWatts(entered: number, energyWh: number, timeMinutes: number): string {
  const expectedWatts = energyWh / (timeMinutes / 60);
  // Divided by minutes instead of hours
  const ifDividedByMinutes = energyWh / timeMinutes;
  if (Math.abs(entered - ifDividedByMinutes) / ifDividedByMinutes < 0.05) {
    return `It looks like you divided by minutes instead of hours. Convert your time first: ${timeMinutes} min ÷ 60 = ${(timeMinutes / 60).toFixed(3)} hours, then divide your energy by that.`;
  }
  // Multiplied instead of divided
  const ifMultiplied = energyWh * (timeMinutes / 60);
  if (Math.abs(entered - ifMultiplied) / ifMultiplied < 0.05) {
    return `Looks like you multiplied instead of divided. Power = Energy ÷ Time, so ${energyWh} ÷ ${(timeMinutes / 60).toFixed(3)} hours.`;
  }
  return `Not quite. The formula is ${energyWh} Wh ÷ ${(timeMinutes / 60).toFixed(3)} hours = ${Math.round(expectedWatts)} W. Check your division.`;
}

export default function Phase3({ energyWh, initialTimeMinutes, initialWatts, onComplete }: Props) {
  const [minutes, setMinutes] = useState(initialTimeMinutes != null ? String(initialTimeMinutes) : "");
  const [wattsInput, setWattsInput] = useState(initialWatts != null ? String(Math.round(initialWatts)) : "");
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(
    initialWatts != null ? { correct: true, message: `Previously recorded: ${Math.round(initialWatts)} W` } : null
  );

  const parsedMinutes = parseFloat(minutes);

  function handleCheck() {
    const mins = parsedMinutes;
    const w = parseFloat(wattsInput);

    if (isNaN(mins) || minutes.trim() === "") {
      setFeedback({ correct: false, message: "Enter how long your walk took in minutes." });
      return;
    }
    if (mins <= 0) {
      setFeedback({ correct: false, message: "Time must be greater than zero." });
      return;
    }
    if (isNaN(w) || wattsInput.trim() === "") {
      setFeedback({ correct: false, message: "Enter your power output in watts." });
      return;
    }

    const expectedWatts = energyWh / (mins / 60);
    // Accept within ±5% of expected to allow for intermediate rounding
    const tolerance = Math.max(expectedWatts * 0.05, 10);
    if (Math.abs(w - expectedWatts) <= tolerance) {
      setFeedback({ correct: true, message: `Correct! ${energyWh} Wh ÷ ${(mins / 60).toFixed(3)} hours = ${Math.round(expectedWatts)} W. Use the button below to continue.` });
      onComplete(mins, w);
    } else {
      setFeedback({ correct: false, message: diagnoseWatts(w, energyWh, mins) });
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3 text-stone-700 leading-relaxed">
        <p>
          You now know how much energy your walk produced, measured in watt-hours. But{" "}
          <strong>energy</strong> and <strong>power</strong> are not the same thing. We need one
          more idea before we can answer our big question.
        </p>
        <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-2">
          <p>
            <strong>Power</strong> is how fast energy is being produced or used. The unit is the{" "}
            <strong>watt (W)</strong>.
          </p>
          <p className="font-mono text-sm bg-white border border-stone-200 rounded-lg px-3 py-2">
            Power (watts) = Energy (watt-hours) ÷ Time (hours)
          </p>
          <p className="text-sm text-stone-600">
            A TV rated at 150 watts uses 150 Wh every hour. Watch for 2 hours → 300 Wh consumed.
            The same math works for your walk.
          </p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 font-mono text-sm space-y-1">
        <p className="text-stone-600">
          MY_ENERGY_Wh = <span className="text-amber-700 font-bold">{energyWh} Wh</span>
        </p>
        <p className="text-stone-600">
          MY_WATTS = MY_ENERGY_Wh ÷ (MY_TIME_minutes ÷ 60)
        </p>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-stone-700">
            How long did your walk take?
          </label>
          <div className="flex gap-3 items-center">
            <input
              type="number"
              min="1"
              step="1"
              value={minutes}
              onChange={(e) => { setMinutes(e.target.value); setFeedback(null); }}
              placeholder="e.g. 20"
              disabled={feedback?.correct}
              className="w-32 border border-stone-300 rounded-lg px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-500 font-mono text-lg disabled:bg-stone-50 disabled:text-stone-400"
            />
            <span className="text-stone-500 font-mono text-sm">minutes</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-stone-700">
            Your power output
          </label>
          <div className="flex gap-3 items-center">
            <input
              type="number"
              step="1"
              value={wattsInput}
              onChange={(e) => { setWattsInput(e.target.value); setFeedback(null); }}
              onKeyDown={(e) => e.key === "Enter" && handleCheck()}
              placeholder="e.g. 250"
              disabled={feedback?.correct}
              className="w-36 border border-stone-300 rounded-lg px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-500 font-mono text-lg disabled:bg-stone-50 disabled:text-stone-400"
            />
            <span className="text-stone-500 font-mono text-sm">watts</span>
          </div>
        </div>

        {feedback ? (
          <div
            className={[
              "rounded-xl px-4 py-3 text-sm leading-snug flex items-start justify-between gap-3",
              feedback.correct
                ? "bg-green-50 border border-green-300 text-green-800"
                : "bg-red-50 border border-red-200 text-red-700",
            ].join(" ")}
          >
            <span>{feedback.correct ? "✓ " : ""}{feedback.message}</span>
            {feedback.correct ? (
              <button
                onClick={() => { setFeedback(null); setMinutes(""); setWattsInput(""); }}
                className="text-xs underline underline-offset-2 opacity-70 hover:opacity-100 flex-shrink-0"
              >
                Edit
              </button>
            ) : null}
          </div>
        ) : null}

        {!feedback?.correct ? (
          <button
            onClick={handleCheck}
            className="bg-amber-600 hover:bg-amber-700 text-white font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            Check my answer →
          </button>
        ) : null}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-stone-600">Reference: typical power levels</p>
        <div className="overflow-hidden border border-stone-200 rounded-xl">
          <table className="w-full text-sm">
            <tbody>
              {REFERENCE_TABLE.map((row, i) => (
                <tr key={row.activity} className={i % 2 === 0 ? "bg-white" : "bg-stone-50"}>
                  <td className="px-4 py-2.5 text-stone-700">{row.activity}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-stone-600">{row.watts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
