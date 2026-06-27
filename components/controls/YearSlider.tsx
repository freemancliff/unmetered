"use client";

import { Slider } from "@/components/ui/slider";

const MIN_YEAR = 1790;
const MAX_YEAR = 1865;
const STEP = 5;

const ERAS = [
  { year: 1790, label: "Constitutional era" },
  { year: 1808, label: "Slave trade banned" },
  { year: 1820, label: "Missouri Compromise" },
  { year: 1831, label: "Nat Turner's rebellion" },
  { year: 1850, label: "Compromise of 1850" },
  { year: 1861, label: "Civil War begins" },
  { year: 1863, label: "Emancipation Proclamation" },
  { year: 1865, label: "13th Amendment" },
];

interface Props {
  year: number;
  onChange: (year: number) => void;
}

export default function YearSlider({ year, onChange }: Props) {
  const pct = ((year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;
  const era = [...ERAS].reverse().find((e) => year >= e.year);

  return (
    <div className="w-full px-4 py-3 space-y-3">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-2xl font-bold text-amber-200 tabular-nums">{year}</span>
        {era && (
          <span className="text-xs text-amber-700/70 italic">{era.label}</span>
        )}
      </div>

      <div className="relative">
        <Slider
          min={MIN_YEAR}
          max={MAX_YEAR}
          step={STEP}
          value={[year]}
          onValueChange={(vals) => onChange(Array.isArray(vals) ? vals[0] : vals)}
          className="w-full"
        />
        {/* Era tick marks */}
        <div className="relative h-4 mt-1">
          {ERAS.map((e) => {
            const x = ((e.year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;
            return (
              <div
                key={e.year}
                className="absolute top-0 w-px h-2 bg-amber-800/40"
                style={{ left: `${x}%` }}
                title={`${e.year}: ${e.label}`}
              />
            );
          })}
        </div>
      </div>

      <div className="flex justify-between text-[10px] text-amber-800/50 font-mono">
        <span>{MIN_YEAR}</span>
        <span>{MAX_YEAR}</span>
      </div>
    </div>
  );
}
