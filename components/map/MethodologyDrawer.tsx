"use client";

interface Props {
  open: boolean;
  onClose: () => void;
}

const RUBRIC_ROWS = [
  {
    category: "Productive",
    formula: "Population × 1,200 kWh/person/year",
    basis:
      "Sustained manual labor metabolic rate — approximately 70W continuous output × 8-hour day × 300 working days. Accounts for seasonal variation and non-field labor (domestic, artisan, construction).",
  },
  {
    category: "Resistance",
    formula: "Incidents × estimated person-hours × 0.07 kWh/hr",
    basis:
      "Documented escapes, revolts, slowdowns, sabotage, and maroon community activity. Incident data drawn from WPA narratives, newspaper records, and plantation logs. Chronically under-counted — most resistance was covert.",
  },
  {
    category: "Conflict",
    formula: "Combat personnel × service duration × 0.15 kWh/hr",
    basis:
      "Military service energy expenditure — combat metabolic rate estimated at ~150W sustained. Applies primarily to United States Colored Troops (USCT) formations post-1862, and earlier militia service. Includes non-combat military labor.",
  },
  {
    category: "Foreclosed",
    formula: "(Deaths above baseline) × Years-of-life-lost × 1,200 kWh/year",
    basis:
      "Energy the system destroyed rather than extracted. Excess mortality relative to contemporary free population baseline × average annual output. This category cannot be added to the others — it is potential, not output. The model captures only labor-energy, not creative, intellectual, or relational potential. The limit is part of the model.",
  },
];

const CONFIDENCE_LEVELS = [
  {
    level: "Recorded",
    color: "text-emerald-400",
    desc: "Based on primary sources — plantation ledgers, census slave schedules, military records. Figures may still carry enumerator bias and systematic under-counts of women, children, and the elderly.",
  },
  {
    level: "Estimated",
    color: "text-amber-400",
    desc: "Interpolated from county or state totals using proportional allocation. Reasonable for aggregate analysis; individual county figures may be off by 20–40%.",
  },
  {
    level: "Modeled",
    color: "text-orange-400",
    desc: "Derived from regression on comparable counties and years. Treat as directional — useful for relative comparison, not precision claims.",
  },
];

export default function MethodologyDrawer({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Methodology"
        className="fixed right-0 top-0 h-full w-full max-w-xl z-50 bg-[#0e0a04] border-l border-amber-900/40 flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-amber-900/30 flex items-start justify-between gap-4 flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold text-amber-100">How we calculated this</h2>
            <p className="text-xs text-amber-700/60 mt-1">
              Methodology, rubric, and data limitations
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-amber-800/60 hover:text-amber-400 text-2xl leading-none mt-0.5 transition-colors"
            aria-label="Close methodology panel"
          >
            ×
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-8">

          {/* Framing */}
          <section className="space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-widest text-amber-600/70">
              What this measures
            </h3>
            <p className="text-sm text-amber-200/80 leading-relaxed">
              Unmetered estimates the total energy — in kilowatt-hours — extracted from enslaved
              Africans and their descendants in the United States between 1790 and 1865. Energy is
              used as a common unit because it makes legible what money obscures: the physical work
              of human bodies, compelled without consent, that built the American economy.
            </p>
            <p className="text-sm text-amber-800/60 leading-relaxed">
              A kilowatt-hour of human labor is approximately what a person produces sustaining 70
              watts of output for one hour. A person working a full labor day generates roughly 0.5
              kWh of useful mechanical energy. That figure is the foundation of every number in this
              tool.
            </p>
          </section>

          {/* Four categories */}
          <section className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-widest text-amber-600/70">
              The four categories
            </h3>
            {RUBRIC_ROWS.map(({ category, formula, basis }) => (
              <div
                key={category}
                className="border border-amber-900/30 rounded-lg p-4 space-y-2 bg-amber-950/10"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold text-amber-200">{category}</span>
                  <span className="text-[10px] font-mono text-amber-700/60 text-right">{formula}</span>
                </div>
                <p className="text-[11px] text-amber-800/70 leading-relaxed">{basis}</p>
              </div>
            ))}
          </section>

          {/* Confidence levels */}
          <section className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-amber-600/70">
              Confidence levels
            </h3>
            {CONFIDENCE_LEVELS.map(({ level, color, desc }) => (
              <div key={level} className="flex gap-3">
                <span className={`text-[10px] font-mono uppercase tracking-wider ${color} mt-0.5 flex-shrink-0 w-16`}>
                  {level}
                </span>
                <p className="text-[11px] text-amber-800/60 leading-relaxed">{desc}</p>
              </div>
            ))}
          </section>

          {/* Limitations */}
          <section className="space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-widest text-amber-600/70">
              Known limitations
            </h3>
            <ul className="space-y-2">
              {[
                "This version uses sample data only. All figures are modeled approximations, not final research output.",
                "Modern county and state boundaries are used throughout. Boundaries changed substantially 1790–1865 — historical crosswalk is planned for a later phase.",
                "Resistance and conflict categories are structurally under-counted. Covert resistance left little documentary record; many military service records were destroyed.",
                "Foreclosed energy cannot be added to the other three. It is the system's cost, not its yield.",
                "Per-person rates assume adult labor. Children and the elderly worked under enslavement — their energy contribution is present in productive estimates only as a population-level average.",
                "The model cannot estimate creative, intellectual, cultural, or relational energy — only physical labor. The limit is part of the model.",
              ].map((item, i) => (
                <li key={i} className="flex gap-2 text-[11px] text-amber-900/60 leading-relaxed">
                  <span className="text-amber-800/40 flex-shrink-0">·</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* About */}
          <section className="space-y-2 pb-4">
            <h3 className="text-xs font-mono uppercase tracking-widest text-amber-600/70">
              About this project
            </h3>
            <p className="text-[11px] text-amber-800/60 leading-relaxed">
              Unmetered is a curriculum initiative of the{" "}
              <strong className="text-amber-700/70">Young People&apos;s Project (YPP)</strong>,
              developed through the Math of Energy Lab. It uses energy economics as a framework for
              students to engage with the history of enslavement using tools from mathematics and
              data science — not as abstraction, but as a way of making the scale of that history
              undeniable.
            </p>
            <p className="text-[11px] text-amber-900/50 leading-relaxed">
              The rubric is itself part of the deliverable — students are expected to interrogate
              the assumptions, propose revisions, and confront the limits of quantification as a
              mode of reckoning.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
