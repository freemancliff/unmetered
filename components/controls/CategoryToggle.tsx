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
    <div className="flex flex-col gap-2">
      <div className="text-xs text-amber-400/80 font-mono uppercase tracking-wider px-1">
        Energy category
      </div>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = cat === value;
          return (
            <button
              key={cat}
              onClick={() => onChange(cat)}
              title={CATEGORY_DESCRIPTIONS[cat]}
              className={[
                "px-3 py-1.5 rounded text-sm font-medium transition-all",
                "border focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400",
                active
                  ? "bg-amber-800 border-amber-600 text-amber-100"
                  : "bg-amber-950/30 border-amber-800/40 text-amber-400/80 hover:border-amber-600/60 hover:text-amber-300",
              ].join(" ")}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>
      <p className="text-sm text-amber-400/80 italic px-1 max-w-xl">
        {CATEGORY_DESCRIPTIONS[value]}
      </p>
    </div>
  );
}
