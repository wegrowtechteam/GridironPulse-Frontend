import { Activity } from 'lucide-react';

export default function PageLoader({
  label = 'Loading NFL analytics...',
  rows = 3,
}: {
  label?: string;
  rows?: number;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-xs text-slate-300">
        <span className="relative flex h-5 w-5 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/40" />
          <Activity className="relative h-4 w-4 animate-pulse text-emerald-400" />
        </span>
        <span className="font-medium tracking-wide">{label}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 animate-pulse rounded-xl border border-slate-800/80 bg-slate-900/60"
          />
        ))}
      </div>
    </div>
  );
}
