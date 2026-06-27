export default function SampleDataBanner() {
  return (
    <div className="w-full bg-amber-950/60 border-b border-amber-800/40 px-4 py-2 flex items-center gap-2">
      <span className="text-[10px] font-mono font-bold text-amber-500 bg-amber-900/60 px-2 py-0.5 rounded uppercase tracking-widest">
        Sample Data
      </span>
      <p className="text-[11px] text-amber-700/70">
        All energy values are placeholder estimates for development. No historical claim is made.
        Real data integration is Phase 5.
      </p>
    </div>
  );
}
