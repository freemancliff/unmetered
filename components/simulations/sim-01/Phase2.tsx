"use client";

import { useState } from "react";

interface Props {
  calories: number;
  initialEnergyWh?: number;
  initialRevealed?: boolean;
  onComplete: (energyWh: number) => void;
}

const MC_OPTIONS = [
  { key: "A" as const, text: "A calorie is the amount of energy needed to raise 1 gram of water by 1°C." },
  { key: "B" as const, text: 'A "food calorie" (kcal) is actually 1,000 of those tiny calories.' },
  { key: "C" as const, text: "Both A and B are true." },
];

function McOption({
  option,
  selected,
  revealed,
  onClick,
}: {
  option: (typeof MC_OPTIONS)[number];
  selected: boolean;
  revealed: boolean;
  onClick: () => void;
}) {
  const isCorrect = option.key === "C";
  let className =
    "w-full text-left border rounded-xl p-4 transition-colors cursor-pointer leading-snug ";

  if (revealed) {
    if (isCorrect) {
      className += "border-green-400 bg-green-50 text-stone-800";
    } else if (selected) {
      className += "border-stone-300 bg-stone-50 text-stone-500 line-through";
    } else {
      className += "border-stone-200 bg-white text-stone-400";
    }
  } else if (selected) {
    className += "border-amber-500 bg-amber-50 text-stone-800";
  } else {
    className += "border-stone-200 bg-white text-stone-700 hover:border-amber-300";
  }

  return (
    <button className={className} onClick={onClick} disabled={revealed}>
      <span className="font-mono font-bold mr-2">{option.key}.</span>
      {option.text}
    </button>
  );
}

function diagnoseError(entered: number, calories: number, expectedWh: number): string {
  // Entered their raw calorie number without converting
  if (Math.abs(entered - calories) <= calories * 0.05) {
    return `It looks like you entered your calorie count (${calories}) without converting. Multiply by 1.163 to get watt-hours.`;
  }
  // Divided instead of multiplied
  if (Math.abs(entered - calories / 1.163) <= (calories / 1.163) * 0.05) {
    return `Looks like you divided instead of multiplied. The formula is ${calories} × 1.163, not ÷ 1.163.`;
  }
  // Used 1000 somewhere (confused calories with kcal scale)
  if (Math.abs(entered - calories * 1000 * 1.163) <= 10) {
    return `That's 1,000× too large. Your app already reports in kcal (food calories), so just multiply ${calories} × 1.163 directly.`;
  }
  return `Not quite. Check your multiplication: ${calories} × 1.163 = ${expectedWh.toFixed(2)}. Round to the nearest whole number.`;
}

export default function Phase2({ calories, initialEnergyWh, initialRevealed, onComplete }: Props) {
  const [mcChoice, setMcChoice] = useState<"A" | "B" | "C" | null>(null);
  const [revealed, setRevealed] = useState(initialRevealed ?? false);
  const [energyWh, setEnergyWh] = useState(initialEnergyWh != null ? String(initialEnergyWh) : "");
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(
    initialEnergyWh != null ? { correct: true, message: `Previously recorded: ${initialEnergyWh} Wh` } : null
  );

  const expectedWh = calories * 1.163;

  function handleReveal() {
    if (!mcChoice) return;
    setRevealed(true);
  }

  function handleCheck() {
    const n = parseFloat(energyWh);
    if (isNaN(n) || energyWh.trim() === "") {
      setFeedback({ correct: false, message: "Enter a number before checking." });
      return;
    }
    // Accept within ±2 Wh of the exact expected value (covers any rounding approach)
    if (Math.abs(n - expectedWh) <= 2) {
      setFeedback({ correct: true, message: `Correct! ${calories} kcal × 1.163 = ${n} Wh. Use the button below to continue.` });
      onComplete(n);
    } else {
      setFeedback({ correct: false, message: diagnoseError(n, calories, expectedWh) });
    }
  }

  return (
    <div className="space-y-8">
      <p className="text-stone-700 leading-relaxed">
        You just got a number from your phone. But what <em>is</em> a calorie? Your fitness app
        uses the word the same way a nutrition label does — but that's not the only meaning.
        Before we can do anything with your number, we need to understand what it's measuring.
      </p>

      {/* Multiple choice */}
      <div className="space-y-3">
        <p className="font-medium text-stone-800">
          Which of the following do you believe is true?
        </p>
        <div className="space-y-2">
          {MC_OPTIONS.map((opt) => (
            <McOption
              key={opt.key}
              option={opt}
              selected={mcChoice === opt.key}
              revealed={revealed}
              onClick={() => !revealed && setMcChoice(opt.key)}
            />
          ))}
        </div>

        {!revealed ? (
          <button
            onClick={handleReveal}
            disabled={!mcChoice}
            className="mt-2 bg-stone-800 hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            Reveal answer
          </button>
        ) : null}
      </div>

      {/* Explanation after reveal */}
      {revealed ? (
        <div className="space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-xl p-5 space-y-3">
            <p className="font-medium text-green-800">Answer: C — both are true.</p>
            <p className="text-stone-700 leading-relaxed text-sm">
              The calorie your phone measured is called a <strong>kilocalorie</strong> — one food
              calorie = 1,000 small calories. Your phone drops the "kilo" to avoid confusion. In
              physics and engineering, we write it as <strong>kcal</strong>.
            </p>
            <p className="text-stone-700 leading-relaxed text-sm">
              Here's the bridge to electricity:{" "}
              <strong className="font-mono">1 kcal = 1.163 watt-hours (Wh)</strong>. This is a
              conversion factor you can look up any time. What matters is that you understand{" "}
              <em>why</em> it exists: both kilocalories and watt-hours measure the same thing —{" "}
              <strong>energy</strong>.
            </p>
          </div>

          {/* Conversion task */}
          <div className="space-y-4">
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-1">
              <p className="text-sm font-mono text-stone-600">
                Your calories: <span className="text-amber-700 font-bold">{calories} kcal</span>
              </p>
              <p className="text-sm font-mono text-stone-600">
                Formula: <span className="font-bold">MY_ENERGY_Wh = MY_CALORIES × 1.163</span>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Your answer in watt-hours (round to the nearest whole number)
              </label>
              <div className="flex gap-3 items-center">
                <input
                  type="number"
                  step="1"
                  value={energyWh}
                  onChange={(e) => { setEnergyWh(e.target.value); setFeedback(null); }}
                  onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                  placeholder="e.g. 99"
                  disabled={feedback?.correct}
                  className="w-36 border border-stone-300 rounded-lg px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-500 font-mono text-lg disabled:bg-stone-50 disabled:text-stone-400"
                />
                <span className="text-stone-500 font-mono text-sm">Wh</span>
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
                    onClick={() => { setFeedback(null); setEnergyWh(""); }}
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
        </div>
      ) : null}
    </div>
  );
}
