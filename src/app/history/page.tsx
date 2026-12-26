'use client';

import { useEffect, useState } from 'react';
import { Archive, Search } from 'lucide-react';
import { apiFetch, HistoricalSeason } from '@/lib/api';
import PageLoader from '@/components/PageLoader';

export default function HistoryPage() {
  const [season, setSeason] = useState('');
  const [q, setQ] = useState('');
  const [records, setRecords] = useState<HistoricalSeason[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (season) params.set('season', season);
    if (q.trim()) params.set('q', q.trim());

    setLoading(true);
    apiFetch<HistoricalSeason[]>(`/history?${params.toString()}`)
      .then(setRecords)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [season, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <Archive className="h-6 w-6 text-emerald-400" /> Historical Vault
          </h1>
          <p className="text-sm text-slate-400">
            Multi-season query builder covering past NFL seasons, playoff runs,
            draft classes, and franchise efficiency.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <option value="">All Seasons (2021–2024)</option>
            <option value="2024">2024 Season</option>
            <option value="2023">2023 Season</option>
            <option value="2022">2022 Season</option>
            <option value="2021">2021 Season</option>
          </select>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter team, QB, draft..."
              className="rounded-lg border border-slate-700 bg-slate-900 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-400"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading historical seasons..." rows={3} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0e1628] p-4">
        <table className="w-full text-left text-xs tabular-nums">
          <thead className="border-b border-slate-800 text-slate-400">
            <tr>
              <th className="py-2.5">Season</th>
              <th className="py-2.5">Franchise</th>
              <th className="py-2.5">Record</th>
              <th className="py-2.5">Playoff Result</th>
              <th className="py-2.5">Off EPA</th>
              <th className="py-2.5">Def EPA</th>
              <th className="py-2.5">Pt Diff</th>
              <th className="py-2.5">QB Leader</th>
              <th className="py-2.5">1st Round / Draft Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {records.map((r) => (
              <tr key={r._id} className="hover:bg-slate-900/60">
                <td className="py-3 font-bold text-emerald-400">{r.season}</td>
                <td className="py-3 font-semibold text-white">{r.teamName}</td>
                <td className="py-3 text-slate-200">
                  {r.wins}-{r.losses}
                </td>
                <td className="py-3 text-amber-300">{r.playoffResult}</td>
                <td className="py-3 text-emerald-300">
                  +{r.offEpaPerPlay.toFixed(2)}
                </td>
                <td className="py-3 text-sky-300">
                  {r.defEpaPerPlay.toFixed(2)}
                </td>
                <td className="py-3 text-white">+{r.pointDiff}</td>
                <td className="py-3 text-slate-300">{r.qbLeader}</td>
                <td className="py-3 text-slate-400">{r.firstRoundPick}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}
