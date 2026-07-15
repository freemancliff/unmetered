import Link from "next/link";
import { SIMULATIONS, PLACEHOLDER_SIMS } from "@/components/simulations/registry";

export default function SimulationsPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-stone-900">Math of Energy Lab</h1>
        <p className="text-stone-500 max-w-xl leading-relaxed">
          A simulation sequence grounding energy concepts in physical experience. Each simulation
          builds on the one before it, ending with the mathematical foundation for the Unmetered
          platform.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SIMULATIONS.map((sim) => (
          <Link
            key={sim.id}
            href={`/simulations/${sim.slug}`}
            className="group border border-stone-200 bg-white rounded-2xl p-6 space-y-3 hover:border-amber-400 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-amber-700 font-bold">
                {sim.phase}
              </span>
              <span className="text-xs font-mono text-stone-400 bg-stone-50 border border-stone-200 px-2 py-0.5 rounded-full">
                {sim.duration}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-800 group-hover:text-amber-700 transition-colors">
                {sim.title}
              </h2>
              <p className="text-sm text-stone-500 mt-1 leading-relaxed">{sim.description}</p>
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <span className="inline-block w-2 h-2 rounded-full bg-green-400" />
              <span className="text-xs text-green-700 font-medium">Available</span>
            </div>
          </Link>
        ))}

        {PLACEHOLDER_SIMS.map((sim) => (
          <div
            key={sim.phase}
            className="border border-stone-200 bg-stone-50 rounded-2xl p-6 space-y-3 opacity-60 cursor-not-allowed"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-stone-500 font-bold">
                {sim.phase}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-400">{sim.title}</h2>
              <p className="text-sm text-stone-400 mt-1 leading-relaxed">{sim.description}</p>
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <span className="inline-block w-2 h-2 rounded-full bg-stone-300" />
              <span className="text-xs text-stone-400 font-medium">Locked</span>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-stone-200 pt-6">
        <p className="text-xs text-stone-400 leading-relaxed max-w-xl">
          The Math of Energy Lab is part of the Unmetered curriculum, developed by Dr. Clifford
          Freeman for The Young People&apos;s Project.
        </p>
      </div>
    </div>
  );
}
