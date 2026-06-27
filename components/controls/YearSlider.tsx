"use client";

import { useEffect, useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";

const MIN_YEAR = 1615;
const MAX_YEAR = 1865;
const STEP = 5;
const PLAY_INTERVAL_MS = 800;

const ERAS = [
  { year: 1615, label: "Colonial period begins" },
  { year: 1619, label: "First Africans at Point Comfort, VA" },
  { year: 1662, label: "VA codifies hereditary slavery" },
  { year: 1688, label: "Germantown Petition" },
  { year: 1705, label: "Virginia Slave Codes" },
  { year: 1739, label: "Stono Rebellion" },
  { year: 1750, label: "Georgia legalizes slavery" },
  { year: 1775, label: "Dunmore's Proclamation" },
  { year: 1780, label: "PA Gradual Abolition Act" },
  { year: 1808, label: "Slave trade banned" },
  { year: 1820, label: "Missouri Compromise" },
  { year: 1831, label: "Nat Turner's Rebellion" },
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
  const [playing, setPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const yearRef = useRef(year);
  yearRef.current = year;

  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      const next = yearRef.current + STEP;
      if (next > MAX_YEAR) {
        setPlaying(false);
      } else {
        onChange(next);
      }
    }, PLAY_INTERVAL_MS);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [playing, onChange]);

  useEffect(() => {
    if (year >= MAX_YEAR && playing) setPlaying(false);
  }, [year, playing]);

  const era = [...ERAS].reverse().find((e) => year >= e.year);

  return (
    <div className="w-full px-4 py-3 space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          {/* Play / pause button */}
          <button
            onClick={() => {
              if (year >= MAX_YEAR) onChange(MIN_YEAR);
              setPlaying((p) => !p);
            }}
            className="w-8 h-8 flex items-center justify-center rounded border border-amber-700/50 bg-amber-950/30 text-amber-400 hover:border-amber-500 hover:text-amber-200 transition-colors flex-shrink-0"
            aria-label={playing ? "Pause" : "Play timeline"}
            title={playing ? "Pause" : "Play through years"}
          >
            {playing ? (
              <span className="flex gap-0.5">
                <span className="w-[3px] h-3 bg-current rounded-sm" />
                <span className="w-[3px] h-3 bg-current rounded-sm" />
              </span>
            ) : (
              <span className="border-l-[7px] border-l-current border-y-[4px] border-y-transparent ml-0.5" />
            )}
          </button>
          <span className="font-mono text-2xl font-bold text-amber-200 tabular-nums">{year}</span>
        </div>
        {era && (
          <span className="text-sm text-amber-400/80 italic text-right">{era.label}</span>
        )}
      </div>

      <div className="relative">
        <Slider
          min={MIN_YEAR}
          max={MAX_YEAR}
          step={STEP}
          value={[year]}
          onValueChange={(vals) => {
            setPlaying(false);
            onChange(Array.isArray(vals) ? vals[0] : vals);
          }}
          className="w-full"
        />
        {/* Era tick marks */}
        <div className="relative h-4 mt-1">
          {ERAS.map((e) => {
            const x = ((e.year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;
            return (
              <div
                key={e.year}
                className="absolute top-0 w-px h-2 bg-amber-700/50"
                style={{ left: `${x}%` }}
                title={`${e.year}: ${e.label}`}
              />
            );
          })}
        </div>
      </div>

      <div className="flex justify-between text-xs text-amber-500/80 font-mono">
        <span>{MIN_YEAR}</span>
        <span>{MAX_YEAR}</span>
      </div>
    </div>
  );
}
