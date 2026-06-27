"use client";

import { useMemo } from "react";
import { interpolateYlOrBr } from "d3-scale-chromatic";
import type { DisplayCategory } from "@/data/types";
import { getLegendTicks, formatKwh } from "@/lib/colorScale";

interface Props {
  category: DisplayCategory;
}

const GRADIENT_STOPS = Array.from({ length: 10 }, (_, i) => ({
  pct: i * 10,
  color: interpolateYlOrBr(i / 9),
}));

export default function ColorLegend({ category }: Props) {
  const ticks = useMemo(() => getLegendTicks(category, 5), [category]);

  const gradientId = `legend-gradient-${category}`;

  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] text-amber-700/60 font-mono uppercase tracking-wider whitespace-nowrap">
        Estimated energy (kWh)
      </span>
      <svg width={200} height={28} aria-label="Color scale legend">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            {GRADIENT_STOPS.map(({ pct, color }) => (
              <stop key={pct} offset={`${pct}%`} stopColor={color} />
            ))}
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={200} height={12} rx={2} fill={`url(#${gradientId})`} />
        {ticks.map((tick, i) => {
          const x = (i / (ticks.length - 1)) * 200;
          return (
            <g key={tick}>
              <line x1={x} y1={12} x2={x} y2={16} stroke="#5c3d0a" strokeWidth={0.8} />
              <text
                x={x}
                y={26}
                textAnchor={i === 0 ? "start" : i === ticks.length - 1 ? "end" : "middle"}
                fontSize={8}
                fill="#7a5020"
                fontFamily="monospace"
              >
                {tick === 0 ? "none" : formatKwh(tick)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center gap-1">
        <div className="w-3 h-3 rounded-sm border border-amber-900/30" style={{ background: "#f5f0e8" }} />
        <span className="text-[9px] text-amber-800/50">no data</span>
      </div>
    </div>
  );
}
