"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

type Unit = "1" | "K" | "M" | "B" | "T";
const UNIT_LABELS: Record<Unit, string> = { "1": "kWh", K: "thousand kWh", M: "million kWh", B: "billion kWh", T: "trillion kWh" };
const UNIT_MULTS: Record<Unit, number> = { "1": 1, K: 1e3, M: 1e6, B: 1e9, T: 1e12 };

type Category = "labor" | "device" | "home" | "community" | "landmark";

const CAT_META: Record<Category, { label: string; emoji: string; accent: string; cardBg: string; headBg: string }> = {
  labor:     { label: "Enslaved Labor",                emoji: "⛏️",  accent: "text-amber-300",  cardBg: "bg-amber-950/30 border-amber-700/30",  headBg: "bg-amber-900/40" },
  device:    { label: "Everyday Devices",              emoji: "💡",  accent: "text-yellow-300", cardBg: "bg-yellow-950/20 border-yellow-700/30", headBg: "bg-yellow-900/30" },
  home:      { label: "Home & Appliances",             emoji: "🏠",  accent: "text-green-300",  cardBg: "bg-green-950/20 border-green-700/30",  headBg: "bg-green-900/30" },
  community: { label: "Communities & Infrastructure", emoji: "🏘️",  accent: "text-sky-300",    cardBg: "bg-sky-950/20 border-sky-700/30",      headBg: "bg-sky-900/30" },
  landmark:  { label: "Landmarks & Scale",             emoji: "🌍",  accent: "text-purple-300", cardBg: "bg-purple-950/20 border-purple-700/30", headBg: "bg-purple-900/30" },
};

interface Comparison {
  id: string;
  emoji: string;
  title: string;
  kwh: number;           // kWh per one "unit"
  unitLabel: string;     // noun for count direction
  context: string;
  category: Category;
  // Optional: when count < 1 and this is a rate, show how long input would last instead
  rateHours?: number;    // hours per "unit" (8760 = year, 24 = day, 1 = hour)
  rateLabel?: string;    // "before NYC exhausts it"
}

const COMPARISONS: Comparison[] = [
  // ── Enslaved Labor ────────────────────────────────────────────────────────
  { id:"tree",        emoji:"🌳", category:"labor",
    title:"Medium oak trees chopped down",
    kwh:1,    unitLabel:"trees felled",
    context:"~2 hrs of sustained axe work per tree, 70W sustained output" },
  { id:"cotton_day",  emoji:"🌾", category:"labor",
    title:"Days of cotton picking (100 lbs/day)",
    kwh:1.5,  unitLabel:"days of labor",
    context:"Standard daily quota under enslavement — 10+ hours in the field" },
  { id:"rice_day",    emoji:"🌿", category:"labor",
    title:"Days of rice cultivation",
    kwh:2,    unitLabel:"days of rice labor",
    context:"Flooding fields, transplanting seedlings, threshing by hand" },
  { id:"plow_acre",   emoji:"🐂", category:"labor",
    title:"Acres plowed with a mule-guided plow",
    kwh:4,    unitLabel:"acres plowed",
    context:"A full day of heavy traction field work per acre" },
  { id:"sugar_hogs",  emoji:"🏺", category:"labor",
    title:"Hogsheads of sugar refined (480 lbs each)",
    kwh:8,    unitLabel:"barrels of sugar",
    context:"Cutting, grinding, and boiling cane — among the most brutal labor regimes" },
  { id:"tobacco_lb",  emoji:"🍂", category:"labor",
    title:"Pounds of cured tobacco processed",
    kwh:0.02, unitLabel:"lbs of tobacco",
    context:"Topping, suckering, priming leaves, barn-firing — intensive seasonal labor" },
  { id:"cabin",       emoji:"🏚️", category:"labor",
    title:"Simple wooden cabins built from scratch",
    kwh:250,  unitLabel:"cabins built",
    context:"~500 hrs of manual carpentry, log-notching, and hauling. Enslaved people built these and were never allowed to own them." },
  { id:"brick_house", emoji:"🧱", category:"labor",
    title:"Brick plantation houses built",
    kwh:1_000, unitLabel:"brick houses",
    context:"2,000+ hrs of masonry, carpentry, and finish work. Enslaved labor built the homes of enslavers." },
  { id:"levee_mile",  emoji:"💧", category:"labor",
    title:"Miles of Mississippi levee hand-built",
    kwh:6_000, unitLabel:"miles of levee",
    context:"Thousands of enslaved workers built and maintained Louisiana's flood control system" },
  { id:"railroad_mi", emoji:"🛤️", category:"labor",
    title:"Miles of railroad track laid",
    kwh:12_000, unitLabel:"miles of track",
    context:"Grading, tie-laying, and spiking — one of the most energy-intensive construction tasks in the 19th century" },

  // ── Everyday Devices ──────────────────────────────────────────────────────
  { id:"led_hour",    emoji:"💡", category:"device",
    title:"Hours an LED light bulb stays lit",
    kwh:0.01, unitLabel:"hours of light",
    context:"Modern 10W LED bulb — one of the most efficient light sources ever made" },
  { id:"phone",       emoji:"📱", category:"device",
    title:"Smartphone full charges",
    kwh:0.012, unitLabel:"phone charges",
    context:"iPhone 15 battery ≈ 12 Wh per full charge" },
  { id:"laptop",      emoji:"💻", category:"device",
    title:"Laptop battery charges",
    kwh:0.05, unitLabel:"laptop charges",
    context:"Average 50 Wh laptop battery" },
  { id:"ps5",        emoji:"🎮", category:"device",
    title:"Hours of PlayStation 5 gameplay",
    kwh:0.12, unitLabel:"hours of PS5",
    context:"PS5 draws ~120W under gaming load" },
  { id:"xbox",        emoji:"🕹️", category:"device",
    title:"Hours of Xbox Series X gameplay",
    kwh:0.13, unitLabel:"hours of Xbox",
    context:"Xbox Series X draws ~130W at load" },
  { id:"netflix",     emoji:"📺", category:"device",
    title:"Hours of Netflix streaming (TV + device)",
    kwh:0.1,  unitLabel:"hours of streaming",
    context:"Average TV + streaming stick at ~100W combined" },
  { id:"coffee",      emoji:"☕", category:"device",
    title:"Pots of coffee brewed (12-cup drip maker)",
    kwh:0.15, unitLabel:"pots brewed",
    context:"A drip coffeemaker at 900W for ~10 minutes per brew" },
  { id:"microwave",   emoji:"🫙", category:"device",
    title:"Microwave meals heated (5 minutes)",
    kwh:0.1,  unitLabel:"microwave uses",
    context:"1200W microwave for 5 minutes" },
  { id:"hair_dryer",  emoji:"💨", category:"device",
    title:"30-minute hair dryer sessions",
    kwh:0.9,  unitLabel:"hair dryer uses",
    context:"1800W hairdryer for 30 minutes" },
  { id:"ev_mile",     emoji:"⚡", category:"device",
    title:"Miles driven in an electric car",
    kwh:0.25, unitLabel:"electric miles",
    context:"Average EV: ~4 miles per kWh. A gas car at 30 MPG would need ~3× more energy equivalent." },
  { id:"bitcoin_tx",  emoji:"🔗", category:"device",
    title:"Bitcoin transactions validated",
    kwh:700,  unitLabel:"Bitcoin transactions",
    context:"A single Bitcoin transaction consumes ~700 kWh due to proof-of-work mining" },

  // ── Home & Appliances ─────────────────────────────────────────────────────
  { id:"washer",      emoji:"🧺", category:"home",
    title:"Washing machine loads (cold water)",
    kwh:0.5,  unitLabel:"laundry loads",
    context:"Modern HE washer on cold — about 30 minutes per load" },
  { id:"dishwasher",  emoji:"🍽️", category:"home",
    title:"Dishwasher cycles (with heated dry)",
    kwh:1.2,  unitLabel:"dishwasher cycles",
    context:"Full cycle with heated dry setting enabled" },
  { id:"fridge_day",  emoji:"🧊", category:"home",
    title:"Days a refrigerator runs nonstop",
    kwh:1.5,  unitLabel:"days of refrigeration",
    context:"Average 18 cu ft fridge — the single biggest continuous energy user in most homes",
    rateHours:24, rateLabel:"before one fridge cycles through it" },
  { id:"ac_hour",     emoji:"❄️", category:"home",
    title:"Hours of central air conditioning",
    kwh:1.5,  unitLabel:"hours of A/C",
    context:"3-ton central AC unit typical in Southern US homes" },
  { id:"ev_full",     emoji:"🚗", category:"home",
    title:"Full electric vehicle charges (≈ 350 miles each)",
    kwh:75,   unitLabel:"EV full charges",
    context:"Tesla Model 3 Standard Range: 75 kWh = ~350 miles of driving" },
  { id:"home_day",    emoji:"🏠", category:"home",
    title:"Days powering an average US home",
    kwh:28.8, unitLabel:"home-days",
    context:"US average: ~10,500 kWh/year = ~28.8 kWh/day (lights, HVAC, appliances, everything)",
    rateHours:24, rateLabel:"before an average home uses it up" },
  { id:"home_year",   emoji:"🏡", category:"home",
    title:"Years powering a US home (all energy)",
    kwh:10_500, unitLabel:"home-years",
    context:"US EIA average: 10,500 kWh/year per household. Includes heating, cooling, cooking, and all devices.",
    rateHours:8760, rateLabel:"before a US home uses it up" },

  // ── Community ─────────────────────────────────────────────────────────────
  { id:"iss_day",     emoji:"🛸", category:"landmark",
    title:"Days powering the International Space Station",
    kwh:255,  unitLabel:"ISS days",
    context:"The ISS generates ~93,000 kWh/year from solar panels. 8 panels, 2,500 sq ft each.",
    rateHours:24, rateLabel:"before the ISS uses it" },
  { id:"school_yr",   emoji:"🏫", category:"community",
    title:"Years powering an elementary school",
    kwh:300_000, unitLabel:"school-years",
    context:"Average K–8 school: ~300,000 kWh/year (lights, HVAC, computers, cafeteria)",
    rateHours:8760, rateLabel:"before an elementary school uses it" },
  { id:"hosp_day",    emoji:"🏥", category:"community",
    title:"Days powering a full regional hospital",
    kwh:19_178, unitLabel:"hospital days",
    context:"Large regional hospital uses ~7 million kWh/year. Hospitals never turn off.",
    rateHours:24, rateLabel:"before a hospital burns through it" },
  { id:"town_1k",     emoji:"🏘️", category:"community",
    title:"Years powering a small town (1,000 homes)",
    kwh:10_500_000, unitLabel:"small-town years",
    context:"Think a town the size of Oberlin, OH or Tuskegee, AL",
    rateHours:8760, rateLabel:"before a small town of 1,000 homes uses it" },
  { id:"town_10k",    emoji:"🏙️", category:"community",
    title:"Years powering a mid-size city (10,000 homes)",
    kwh:105_000_000, unitLabel:"mid-city years",
    context:"Think Savannah, GA or Frederick, MD in scale",
    rateHours:8760, rateLabel:"before a mid-size city uses it" },
  { id:"city_100k",   emoji:"🌆", category:"community",
    title:"Years powering a large city (100,000 homes)",
    kwh:1_050_000_000, unitLabel:"large-city years",
    context:"Think Richmond, VA or Baton Rouge, LA",
    rateHours:8760, rateLabel:"before a large city uses it" },
  { id:"atlanta_yr",  emoji:"🏟️", category:"community",
    title:"Years powering metro Atlanta",
    kwh:4_500_000_000, unitLabel:"Atlanta-years",
    context:"Atlanta metro area's full annual electricity consumption",
    rateHours:8760, rateLabel:"before Atlanta uses it" },
  { id:"nyc_day",     emoji:"🗽", category:"community",
    title:"Days powering all of New York City",
    kwh:150_685_000, unitLabel:"NYC days",
    context:"NYC uses ~55 billion kWh/year = ~150 million kWh per day. Every subway, skyscraper, and home.",
    rateHours:24, rateLabel:"before NYC burns through it" },
  { id:"nyc_yr",      emoji:"🌃", category:"community",
    title:"Years powering all of New York City",
    kwh:55_000_000_000, unitLabel:"NYC years",
    context:"NYC's full annual demand: ~55 terawatt-hours. The largest electricity market in the US.",
    rateHours:8760, rateLabel:"before NYC uses it" },

  // ── Landmarks & Scale ─────────────────────────────────────────────────────
  { id:"apollo",      emoji:"🚀", category:"landmark",
    title:"Apollo 11 moon mission total power budgets",
    kwh:47_000, unitLabel:"moon missions",
    context:"Apollo 11 used ~47,000 kWh across all spacecraft systems from launch to splashdown" },
  { id:"flight",      emoji:"✈️", category:"landmark",
    title:"Commercial flights from New York to Los Angeles",
    kwh:90_000, unitLabel:"cross-country flights",
    context:"A Boeing 737 NYC–LA burns fuel equivalent to ~90,000 kWh thermal energy" },
  { id:"empire_st",   emoji:"🏢", category:"landmark",
    title:"Years powering the Empire State Building",
    kwh:40_000_000, unitLabel:"Empire State years",
    context:"The Empire State Building uses ~40 million kWh/year — one of the most energy-intensive buildings in the world",
    rateHours:8760, rateLabel:"before the Empire State Building uses it" },
  { id:"us_year",     emoji:"🌎", category:"landmark",
    title:"Years of total US electricity consumption",
    kwh:4_000_000_000_000, unitLabel:"US annual years",
    context:"The entire United States uses ~4 trillion kWh per year — every factory, home, data center, and vehicle",
    rateHours:8760, rateLabel:"before the entire US uses it" },
];

const CATEGORY_ORDER: Category[] = ["labor", "device", "home", "community", "landmark"];

// ─── Formatting helpers ───────────────────────────────────────────────────────

function formatN(n: number, decimals = 1): string {
  if (n >= 1e12) return `${(n / 1e12).toFixed(decimals)} trillion`;
  if (n >= 1e9)  return `${(n / 1e9).toFixed(decimals)} billion`;
  if (n >= 1e6)  return `${(n / 1e6).toFixed(decimals)} million`;
  if (n >= 1e3)  return `${(n / 1e3).toFixed(decimals)} thousand`;
  if (n >= 10)   return n.toFixed(0);
  if (n >= 1)    return n.toFixed(1);
  return n.toFixed(2);
}

function formatHours(h: number): { value: string; unit: string } {
  if (h < 1/60)      return { value: `${(h * 3600).toFixed(0)}`, unit: "seconds" };
  if (h < 1)         return { value: `${(h * 60).toFixed(0)}`, unit: "minutes" };
  if (h < 24)        return { value: h.toFixed(1), unit: "hours" };
  if (h < 24 * 365)  return { value: (h / 24).toFixed(1), unit: "days" };
  return { value: (h / 8760).toFixed(2), unit: "years" };
}

function getCardDisplay(comp: Comparison, inputKwh: number) {
  const count = inputKwh / comp.kwh;

  // If count >= 0.5 of one unit OR no rate defined → show forward direction
  if (count >= 0.5 || !comp.rateHours) {
    if (count < 0.01) return { primary: "< 0.01", unit: comp.unitLabel, inverted: false, tiny: true };
    return { primary: formatN(count), unit: comp.unitLabel, inverted: false, tiny: false };
  }

  // count < 0.5 and has a rate → invert: "lasts X time"
  const hours = count * comp.rateHours;
  const { value, unit } = formatHours(hours);
  return {
    primary: value,
    unit: unit,
    note: comp.rateLabel,
    inverted: true,
    tiny: false,
  };
}

// ─── Preset quick-fill values ────────────────────────────────────────────────

const PRESETS = [
  { label: "One person · 1 year", kwh: 1200, unit: "1" as Unit },
  { label: "Virginia · 1850", kwh: 472, unit: "M" as Unit },
  { label: "All states · 1850", kwh: 3.9, unit: "B" as Unit },
  { label: "Full dataset · 1615–1865", kwh: 41.9, unit: "B" as Unit },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CalculatorPage() {
  const [rawInput, setRawInput] = useState("4.8");
  const [unit, setUnit] = useState<Unit>("M");

  const inputKwh = useMemo(() => {
    const n = parseFloat(rawInput);
    if (isNaN(n) || n < 0) return 0;
    return n * UNIT_MULTS[unit];
  }, [rawInput, unit]);

  const groupedComparisons = useMemo(() => {
    return CATEGORY_ORDER.map((cat) => ({
      cat,
      items: COMPARISONS.filter((c) => c.category === cat),
    }));
  }, []);

  function applyPreset(p: typeof PRESETS[0]) {
    setRawInput(String(p.kwh));
    setUnit(p.unit);
  }

  const displayKwh = inputKwh >= 1e9
    ? `${(inputKwh / 1e9).toFixed(2)} billion kWh`
    : inputKwh >= 1e6
    ? `${(inputKwh / 1e6).toFixed(2)} million kWh`
    : inputKwh >= 1e3
    ? `${(inputKwh / 1e3).toFixed(2)} thousand kWh`
    : `${inputKwh.toFixed(2)} kWh`;

  return (
    <div className="min-h-screen bg-[#0e0a04] text-amber-100 flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-amber-900/30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm text-amber-400/80 hover:text-amber-300 transition-colors flex items-center gap-1"
          >
            ← Map
          </Link>
          <span className="text-amber-800/40">|</span>
          <h1 className="text-xl font-bold text-amber-100">kWh Calculator</h1>
          <span className="text-xs text-amber-600/60 italic hidden sm:block">
            What does that much energy actually mean?
          </span>
        </div>
        <Link
          href="/"
          className="text-xs px-3 py-1.5 rounded border border-amber-800/40 text-amber-400/70 hover:text-amber-300 hover:border-amber-600/50 transition-colors font-mono uppercase tracking-wider"
        >
          Back to map
        </Link>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 flex flex-col gap-8">

        {/* Input section */}
        <section className="rounded-xl border border-amber-800/40 bg-[#120d05] p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-amber-300 mb-1">Enter an energy value</h2>
            <p className="text-sm text-amber-400/70">
              Type any number, choose a scale, and see what that much human energy actually powered.
            </p>
          </div>

          {/* Number + Unit selector */}
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="number"
              min="0"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              className="w-44 px-4 py-3 rounded-lg border border-amber-700/50 bg-amber-950/40 text-amber-100 text-2xl font-mono font-bold tabular-nums focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 placeholder-amber-800/40"
              placeholder="0"
            />
            <span className="text-amber-500/60 text-xl font-mono">×</span>
            <div className="flex gap-1.5">
              {(["1", "K", "M", "B", "T"] as Unit[]).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  className={[
                    "px-3 py-3 rounded-lg border text-sm font-mono font-bold transition-all min-w-[52px]",
                    unit === u
                      ? "bg-amber-700 border-amber-500 text-amber-100 shadow-sm"
                      : "bg-amber-950/30 border-amber-800/40 text-amber-500/80 hover:border-amber-600/60 hover:text-amber-300",
                  ].join(" ")}
                  title={UNIT_LABELS[u]}
                >
                  {u === "1" ? "×1" : `×${u}`}
                </button>
              ))}
            </div>
          </div>

          {/* Total display */}
          <div className="flex items-baseline gap-3 pt-1 border-t border-amber-900/30">
            <span className="text-xs text-amber-500/70 font-mono uppercase tracking-widest">Total</span>
            <span className="text-3xl font-bold font-mono text-amber-200 tabular-nums">{displayKwh}</span>
          </div>

          {/* Presets */}
          <div className="space-y-2">
            <p className="text-xs text-amber-500/60 font-mono uppercase tracking-wider">Quick fill from the map</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => applyPreset(p)}
                  className="px-3 py-1.5 rounded border border-amber-800/40 bg-amber-950/20 text-sm text-amber-400/80 hover:border-amber-600/50 hover:text-amber-200 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison sections */}
        {inputKwh > 0 ? (
          groupedComparisons.map(({ cat, items }) => {
            const meta = CAT_META[cat];
            return (
              <section key={cat} className="space-y-3">
                {/* Category header */}
                <div className="flex items-center gap-2 pb-1 border-b border-amber-900/30">
                  <span className="text-xl">{meta.emoji}</span>
                  <h3 className={`text-base font-semibold ${meta.accent}`}>{meta.label}</h3>
                </div>

                {/* Cards grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {items.map((comp) => {
                    const disp = getCardDisplay(comp, inputKwh);
                    return (
                      <div
                        key={comp.id}
                        className={`rounded-lg border p-4 flex flex-col gap-2 ${meta.cardBg}`}
                      >
                        {/* Emoji + title */}
                        <div className="flex items-start gap-2">
                          <span className="text-2xl flex-shrink-0 mt-0.5">{comp.emoji}</span>
                          <p className="text-sm font-medium text-amber-200 leading-snug">{comp.title}</p>
                        </div>

                        {/* Big number */}
                        <div className="mt-1">
                          {disp.inverted ? (
                            <>
                              <div className="text-xs text-amber-500/60 mb-0.5">This would last</div>
                              <div className="text-2xl font-bold font-mono text-amber-100 tabular-nums leading-none">
                                {disp.primary}
                                <span className="text-base font-normal text-amber-400/80 ml-1">{disp.unit}</span>
                              </div>
                              {disp.note && (
                                <div className="text-xs text-amber-500/70 italic mt-1">{disp.note}</div>
                              )}
                            </>
                          ) : disp.tiny ? (
                            <>
                              <div className="text-xl font-bold font-mono text-amber-700 tabular-nums">{"< 0.01"}</div>
                              <div className="text-xs text-amber-600/60">{comp.unitLabel}</div>
                            </>
                          ) : (
                            <>
                              <div className="text-2xl font-bold font-mono text-amber-100 tabular-nums leading-none">
                                {disp.primary}
                              </div>
                              <div className="text-sm text-amber-400/80 mt-0.5">{disp.unit}</div>
                            </>
                          )}
                        </div>

                        {/* Context */}
                        <p className="text-xs text-amber-500/70 leading-relaxed mt-auto pt-2 border-t border-amber-900/20">
                          {comp.context}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })
        ) : (
          <div className="text-center py-16 text-amber-600/50 text-sm">
            Enter a kWh value above to see comparisons
          </div>
        )}
      </main>
    </div>
  );
}
