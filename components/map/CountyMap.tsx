"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import { geoAlbers, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection } from "topojson-specification";
import type { FeatureCollection, Feature } from "geojson";
import type { CountyDataPoint, DisplayCategory } from "@/data/types";
import { getCategoryValue } from "@/data/types";
import { getColor, formatKwh } from "@/lib/colorScale";
import { scaleCountyData } from "@/lib/computeData";
import { useAssumptions } from "@/contexts/AssumptionsContext";
import ColorLegend from "./ColorLegend";
import { FIPS_TO_ABBR } from "@/lib/geo";

interface Props {
  stateAbbr: string;
  stateName: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  topoData: any;
  category: DisplayCategory;
  year: number;
  allYearsMode?: boolean;
  selectedCountyFips?: string | null;
  onCountyClick: (county: CountyDataPoint) => void;
  onCountyDataUpdate?: (county: CountyDataPoint | null) => void;
  onBack: () => void;
}

const WIDTH = 800;
const HEIGHT = 500;

export default function CountyMap({
  stateAbbr,
  stateName,
  topoData,
  category,
  year,
  allYearsMode,
  selectedCountyFips,
  onCountyClick,
  onCountyDataUpdate,
  onBack,
}: Props) {
  const { assumptions } = useAssumptions();
  const [countyData, setCountyData] = useState<CountyDataPoint[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredFips, setHoveredFips] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setLoading(true);
    setCountyData(null);
    fetch(`/data/counties/${stateAbbr}.json`)
      .then((r) => r.json())
      .then((d: CountyDataPoint[]) => {
        setCountyData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [stateAbbr]);

  // Find the state FIPS prefix
  const stateFips = useMemo(() => {
    return Object.entries(FIPS_TO_ABBR).find(([, abbr]) => abbr === stateAbbr)?.[0];
  }, [stateAbbr]);

  // Filter counties for this state from TopoJSON
  const stateCounties = useMemo<Feature[]>(() => {
    if (!topoData?.objects?.counties || !stateFips) return [];
    const all = (feature(topoData, topoData.objects.counties as GeometryCollection) as any as FeatureCollection).features;
    return all.filter((f) => String(f.id).padStart(5, "0").startsWith(stateFips));
  }, [topoData, stateFips]);

  // Build a projection fitted to this state's counties
  const { projection, pathGenerator } = useMemo(() => {
    if (stateCounties.length === 0) return { projection: null, pathGenerator: null };
    const proj = geoAlbers().fitSize(
      [WIDTH, HEIGHT],
      { type: "FeatureCollection", features: stateCounties }
    );
    return { projection: proj, pathGenerator: geoPath(proj) };
  }, [stateCounties]);

  // Scale county data against active assumptions whenever they change
  const scaledCountyData = useMemo<CountyDataPoint[] | null>(() => {
    if (!countyData) return null;
    return scaleCountyData(countyData, assumptions, stateAbbr);
  }, [countyData, assumptions, stateAbbr]);

  // Index county data by fips — single year or all-years aggregate
  const dataByFips = useMemo<Map<string, CountyDataPoint>>(() => {
    if (!scaledCountyData) return new Map();
    if (!allYearsMode) {
      return new Map(scaledCountyData.filter((d) => d.year === year).map((d) => [d.county_fips, d]));
    }
    // Aggregate all years per county
    const byFips = new Map<string, CountyDataPoint>();
    for (const d of scaledCountyData) {
      const existing = byFips.get(d.county_fips);
      if (!existing) {
        byFips.set(d.county_fips, { ...d, energy_kwh: { ...d.energy_kwh }, population_estimate: d.population_estimate });
      } else {
        existing.energy_kwh.productive += d.energy_kwh.productive;
        existing.energy_kwh.resistance += d.energy_kwh.resistance;
        existing.energy_kwh.conflict += d.energy_kwh.conflict;
        existing.energy_kwh.foreclosed += d.energy_kwh.foreclosed;
        existing.population_estimate += d.population_estimate;
      }
    }
    return byFips;
  }, [scaledCountyData, year, allYearsMode]);

  // When the selected county's data changes (year change), notify parent so the panel updates
  const onCountyDataUpdateRef = useRef(onCountyDataUpdate);
  onCountyDataUpdateRef.current = onCountyDataUpdate;
  useEffect(() => {
    if (!selectedCountyFips || !onCountyDataUpdateRef.current) return;
    onCountyDataUpdateRef.current(dataByFips.get(selectedCountyFips) ?? null);
  }, [dataByFips, selectedCountyFips]);

  // Relative scale: max across all counties in this state for this year/category
  const maxValue = useMemo(() => {
    let m = 0;
    for (const point of dataByFips.values()) {
      const v = getCategoryValue(point.energy_kwh, category);
      if (v > m) m = v;
    }
    return m;
  }, [dataByFips, category]);

  const hoveredCounty = hoveredFips
    ? { fips: hoveredFips, point: dataByFips.get(hoveredFips) }
    : null;

  if (!pathGenerator || !projection) {
    return (
      <div className="flex items-center justify-center h-80 text-amber-800/50 text-sm">
        Loading county boundaries…
      </div>
    );
  }

  return (
    <div className="relative w-full">
      {/* Back button */}
      <div className="px-4 pt-3 pb-1 flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-xs text-amber-600/70 hover:text-amber-400 flex items-center gap-1 transition-colors"
        >
          ← National view
        </button>
        <span className="text-amber-700/40">/</span>
        <span className="text-xs text-amber-400 font-medium">{stateName}</span>
        {loading && (
          <span className="text-xs text-amber-800/40 ml-2 italic">Loading county data…</span>
        )}
      </div>

      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-auto" style={{ maxHeight: "500px" }}>
        {stateCounties.map((geo) => {
          const fips = String(geo.id).padStart(5, "0");
          const point = dataByFips.get(fips);
          const value = point ? getCategoryValue(point.energy_kwh, category) : 0;
          const fill = getColor(value, maxValue);
          const d = pathGenerator!(geo);
          if (!d) return null;

          const isSelected = fips === selectedCountyFips;
          return (
            <path
              key={fips}
              d={d}
              fill={fill}
              stroke={isSelected ? "#f5c842" : "#2a2318"}
              strokeWidth={isSelected ? 2 : hoveredFips === fips ? 1.5 : 0.4}
              className="cursor-pointer"
              style={{ opacity: hoveredFips && hoveredFips !== fips && !isSelected ? 0.8 : 1 }}
              onMouseEnter={(e) => {
                setHoveredFips(fips);
                const svg = e.currentTarget.closest("svg")!;
                const rect = svg.getBoundingClientRect();
                setTooltipPos({
                  x: ((e.clientX - rect.left) / rect.width) * WIDTH,
                  y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
                });
              }}
              onMouseLeave={() => setHoveredFips(null)}
              onClick={() => point && onCountyClick(point)}
            />
          );
        })}

        {/* Tooltip */}
        {hoveredCounty && (() => {
          const { fips, point } = hoveredCounty;
          const px = tooltipPos.x;
          const py = tooltipPos.y;
          const tipW = 200;
          const tipH = point ? 68 : 44;
          const tx = Math.min(px + 12, WIDTH - tipW - 8);
          const ty = Math.max(py - tipH - 8, 8);
          return (
            <g pointerEvents="none">
              <rect x={tx} y={ty} width={tipW} height={tipH} rx={4}
                fill="#1a1009" fillOpacity={0.93} stroke="#3d2b0d" strokeWidth={0.5} />
              <text x={tx + 10} y={ty + 18} fill="#f5ece0" fontSize={12} fontWeight={600}>
                {point?.county_name ?? fips}
              </text>
              {point ? (
                <>
                  <text x={tx + 10} y={ty + 36} fill="#d4a96a" fontSize={11}>
                    {formatKwh(getCategoryValue(point.energy_kwh, category))}
                  </text>
                  <text x={tx + 10} y={ty + 52} fill="#8a7050" fontSize={10}>
                    Pop. enslaved: {point.population_estimate.toLocaleString()}
                  </text>
                  <text x={tx + 140} y={ty + 64} fill="#5a4020" fontSize={9} fontStyle="italic">
                    click for details
                  </text>
                </>
              ) : (
                <text x={tx + 10} y={ty + 32} fill="#8a7050" fontSize={11}>
                  No data for {year}
                </text>
              )}
            </g>
          );
        })()}
      </svg>

      <div className="mt-2 px-4">
        <ColorLegend maxValue={maxValue} label={`Estimated energy (kWh) — relative to ${stateName}`} />
      </div>
    </div>
  );
}
