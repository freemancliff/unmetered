import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Math of Energy Lab — Unmetered",
  description:
    "Interactive simulations grounding energy concepts in physical experience. A Young People's Project initiative.",
};

export default function SimulationsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="bg-white border-b border-stone-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-mono uppercase tracking-wider text-stone-400 hover:text-stone-700 transition-colors"
            >
              ← Unmetered
            </Link>
            <span className="text-stone-300">·</span>
            <Link href="/simulations" className="font-semibold text-stone-800 hover:text-amber-700 transition-colors">
              Math of Energy Lab
            </Link>
          </div>
          <span className="text-xs text-stone-400 font-mono hidden sm:block">
            Young People&apos;s Project
          </span>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
