"use client";

import type { DisplayCategory } from "@/data/types";
import { CATEGORY_LABELS, CATEGORY_DESCRIPTIONS } from "@/data/types";

const CATEGORIES: DisplayCategory[] = ["total", "productive", "resistance", "conflict", "foreclosed"];

interface Props {
  value: DisplayCategory;
  onChange: (category: DisplayCategory) => void;
}

export default function CategoryToggle({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-[10px] text-amber-700/60 font-mono uppercase tracking-wider px-1">
        Energy category
      </div>
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => {
          const active = cat === value;
          return (
            <button
              key={cat}
              onClick={() => onChange(cat)}
              title={CATEGORY_DESCRIPTIONS[cat]}
              className={[
                "px-3 py-1.5 rounded text-xs font-medium transition-all",
                "border focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400",
                active
                  ? "bg-amber-800 border-amber-600 text-amber-100"
                  : "bg-amber-950/30 border-amber-900/30 text-amber-600/70 hover:border-amber-700/60 hover:text-amber-500",
              ].join(" ")}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>
      <p className="text-[10px] text-amber-800/50 italic px-1 max-w-xl">
        {CATEGORY_DESCRIPTIONS[value]}
      </p>
    </div>
  );
}
