"use client";

import { useState } from "react";

interface Props {
  initialCalories?: number;
  onComplete: (calories: number) => void;
}

export default function Phase1({ initialCalories, onComplete }: Props) {
  const [value, setValue] = useState(initialCalories != null ? String(initialCalories) : "");
  const [recorded, setRecorded] = useState(initialCalories != null);
  const [error, setError] = useState<string | null>(null);

  function handleRecord() {
    const n = parseFloat(value);
    if (isNaN(n) || n <= 0 || value.trim() === "") {
      setError("Please enter the calorie number from your fitness app.");
      return;
    }
    setError(null);
    setRecorded(true);
    onComplete(n);
  }

  return (
    <div className="space-y-8">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
        <p className="text-xs font-mono uppercase tracking-wider text-amber-700 mb-2">
          Before you open this screen — group discussion
        </p>
        <p className="text-stone-700 italic">
          "Look around your group. Does everyone have the same calorie count? Why not? What does
          that tell you about the relationship between your body and energy?"
        </p>
      </div>

      <div className="space-y-4">
        <p className="text-stone-700 leading-relaxed">
          Open your iPhone Health app (or whichever fitness app tracked your walk) and find the
          calorie count for the one-mile walk you just completed. This is the number of calories
          your body burned during that specific mile.
        </p>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-stone-700">
            Calories burned on your walk (kcal)
          </label>
          <div className="flex gap-3 items-start">
            <div className="flex-1">
              <input
                type="number"
                min="1"
                step="1"
                value={value}
                onChange={(e) => { setValue(e.target.value); setError(null); setRecorded(false); }}
                onKeyDown={(e) => e.key === "Enter" && handleRecord()}
                placeholder="e.g. 85"
                className="w-full border border-stone-300 rounded-lg px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-500 font-mono text-lg"
              />
              {error ? <p className="mt-2 text-sm text-red-600 leading-snug">{error}</p> : null}
            </div>
            <span className="mt-2.5 text-stone-500 font-mono text-sm">kcal</span>
          </div>
        </div>

        <p className="text-sm text-stone-500">
          Your number will vary from your classmates — that's expected. Body size, pace, and age
          all affect how many calories a walk burns.
        </p>
      </div>

      {recorded ? (
        <div className="flex items-center gap-2 rounded-xl bg-green-50 border border-green-300 px-4 py-3 text-sm text-green-800">
          <span className="font-bold">✓</span>
          <span>
            Recorded <span className="font-mono font-bold">{value} kcal</span>. Use the button
            below to continue to Phase 2.
          </span>
        </div>
      ) : (
        <button
          onClick={handleRecord}
          className="bg-amber-600 hover:bg-amber-700 text-white font-medium px-5 py-2.5 rounded-lg transition-colors"
        >
          Record my calories
        </button>
      )}
    </div>
  );
}
