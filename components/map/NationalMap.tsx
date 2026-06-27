"use client";

import { useMemo, useState } from "react";
import { geoAlbersUsa, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection } from "topojson-specification";
import type { FeatureCollection } from "geojson";
import type { DisplayCategory, StateDataPoint } from "@/data/types";
import { getCategoryValue } from "@/data/types";
import { getColor, formatKwh } from "@/lib/colorScale";
import { FIPS_TO_ABBR, TERRITORIES } from "@/lib/geo";
import ColorLegend from "./ColorLegend";

interface Props {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  topoData: any;
  dataByState: Map<string, StateDataPoint>;
  category: DisplayCategory;
  year: number;
  allYearsMode?: boolean;
  selectedStateAbbr?: string | null;
  onStateClick?: (abbr: string) => void;
}

const WIDTH = 960;
const HEIGHT = 580;

export default function NationalMap({ topoData, dataByState, category, year, allYearsMode, selectedStateAbbr, onStateClick }: Props) {
  const [hoveredFips, setHoveredFips] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const projection = useMemo(
    () => geoAlbersUsa().scale(1280).translate([WIDTH / 2, HEIGHT / 2]),
    []
  );

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);

  const states = useMemo(() => {
    if (!topoData?.objects?.states) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (feature(topoData, topoData.objects.states as GeometryCollection) as any as FeatureCollection).features;
  }, [topoData]);

  // Relative scale: max across all states currently shown
  const maxValue = useMemo(() => {
    let m = 0;
    for (const point of dataByState.values()) {
      const v = getCategoryValue(point.energy_kwh, category);
      if (v > m) m = v;
    }
    return m;
  }, [dataByState, category]);

  const statePaths = useMemo(() =>
    states.map((geo) => {
      const fips = String(geo.id).padStart(2, "0");
      const abbr = FIPS_TO_ABBR[fips];
      const point = abbr ? dataByState.get(abbr) : undefined;
      const value = point ? getCategoryValue(point.energy_kwh, category) : 0;
      const fill = getColor(value, maxValue);
      return { fips, abbr, geo, fill, value, point };
    }),
    [states, dataByState, category, maxValue]
  );

  const hoveredState = hoveredFips ? statePaths.find((s) => s.fips === hoveredFips) : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto"
        style={{ maxHeight: "580px" }}
      >
        {/* State fills */}
        {statePaths.map(({ fips, abbr, geo, fill }) => {
          const d = pathGenerator(geo);
          if (!d) return null;
          return (
            <path
              key={fips}
              d={d}
              fill={fill}
              stroke={abbr && abbr === selectedStateAbbr ? "#f5c842" : "#2a2318"}
              strokeWidth={abbr && abbr === selectedStateAbbr ? 2 : hoveredFips === fips ? 1.5 : 0.5}
              className="cursor-pointer transition-opacity"
              style={{ opacity: hoveredFips && hoveredFips !== fips && abbr !== selectedStateAbbr ? 0.75 : 1 }}
              onMouseEnter={(e) => {
                setHoveredFips(fips);
                const svg = e.currentTarget.closest("svg")!;
                const rect = svg.getBoundingClientRect();
                const svgX = ((e.clientX - rect.left) / rect.width) * WIDTH;
                const svgY = ((e.clientY - rect.top) / rect.height) * HEIGHT;
                setTooltipPos({ x: svgX, y: svgY });
              }}
              onMouseLeave={() => setHoveredFips(null)}
              onClick={() => abbr && onStateClick?.(abbr)}
            />
          );
        })}

        {/* State borders (mesh outline) */}
        {statePaths.map(({ fips, geo }) => {
          const d = pathGenerator(geo);
          if (!d) return null;
          return (
            <path
              key={`border-${fips}`}
              d={d}
              fill="none"
              stroke="#1a1209"
              strokeWidth={0.3}
              pointerEvents="none"
            />
          );
        })}

        {/* Tooltip */}
        {hoveredState && (() => {
          const { abbr, value, point } = hoveredState;
          const px = tooltipPos.x;
          const py = tooltipPos.y;
          const tipW = 180;
          const tipH = point ? 64 : 48;
          const tx = Math.min(px + 12, WIDTH - tipW - 8);
          const ty = Math.max(py - tipH - 8, 8);
          return (
            <g pointerEvents="none">
              <rect
                x={tx} y={ty} width={tipW} height={tipH}
                rx={4} fill="#1a1009" fillOpacity={0.92} stroke="#3d2b0d" strokeWidth={0.5}
              />
              <text x={tx + 10} y={ty + 18} fill="#f5ece0" fontSize={12} fontWeight={600}>
                {point?.state_name ?? abbr ?? "Unknown"}
              </text>
              {value > 0 ? (
                <>
                  <text x={tx + 10} y={ty + 36} fill="#d4a96a" fontSize={11}>
                    {formatKwh(value)}{allYearsMode ? " (cumulative)" : ""}
                  </text>
                  {point && (
                    <text x={tx + 10} y={ty + 52} fill="#b08050" fontSize={10}>
                      Pop. enslaved: {point.population_enslaved.toLocaleString()}
                    </text>
                  )}
                </>
              ) : (
                <text x={tx + 10} y={ty + 36} fill="#b08050" fontSize={11}>
                  No data for {allYearsMode ? "this region" : year}
                </text>
              )}
            </g>
          );
        })()}
      </svg>

      {/* Territory insets row */}
      <div className="mt-2 flex gap-2 flex-wrap justify-end px-4">
        {TERRITORIES.map((t) => (
          <div
            key={t.id}
            className="border border-amber-900/30 rounded bg-amber-950/20 px-3 py-2 text-center min-w-[80px]"
          >
            <div className="text-[10px] text-amber-600/70 font-mono uppercase tracking-wider">{t.abbr}</div>
            <div className="text-[9px] text-amber-800/50 mt-0.5">{t.name}</div>
            <div className="text-[9px] text-amber-700/40 mt-1 italic">boundary data pending</div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 px-4">
        <ColorLegend maxValue={maxValue} />
      </div>
    </div>
  );
}
