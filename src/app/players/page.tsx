'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeftRight, Download, UserCheck } from 'lucide-react';
import { API_BASE, apiFetch, Player } from '@/lib/api';
import PageLoader from '@/components/PageLoader';

function PlayerHubContent() {
  const searchParams = useSearchParams();
  const initialSelected = searchParams.get('selected') || 'josh-allen';
  const compareA = searchParams.get('compareA');
  const compareB = searchParams.get('compareB');

  const [players, setPlayers] = useState<Player[]>([]);
  const [position, setPosition] = useState('ALL');
  const [sortBy, setSortBy] = useState('epa');
  const [selectedSlug, setSelectedSlug] = useState(initialSelected);
  const [compareTargetSlug, setCompareTargetSlug] = useState(
    compareB || 'lamar-jackson',
  );
  const [showCompare, setShowCompare] = useState(Boolean(compareA && compareB));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (compareA) setSelectedSlug(compareA);
    if (compareB) {
      setCompareTargetSlug(compareB);
      setShowCompare(true);
    }
  }, [compareA, compareB]);

  useEffect(() => {
    const selectedParam = searchParams.get('selected');
    if (selectedParam) setSelectedSlug(selectedParam);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    apiFetch<Player[]>(`/players?position=${position}&sortBy=${sortBy}`)
      .then((list) => {
        setPlayers(list);
        if (list.length > 0 && !list.some((p) => p.slug === selectedSlug)) {
          setSelectedSlug(list[0].slug);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [position, sortBy]);

  const activePlayer =
    players.find((p) => p.slug === selectedSlug) || players[0];
  const comparePlayer =
    players.find((p) => p.slug === compareTargetSlug) || players[1];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Player Hub</h1>
          <p className="text-sm text-slate-400">
            Advanced efficiency percentiles, weekly usage trends, coverage
            splits, and head-to-head comparisons.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'QB', 'RB', 'WR', 'TE'].map((pos) => (
            <button
              key={pos}
              onClick={() => setPosition(pos)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                position === pos
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
              }`}
            >
              {pos}
            </button>
          ))}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200"
          >
            <option value="epa">Sort: EPA / Play</option>
            <option value="fantasy">Sort: Fantasy PPG</option>
            <option value="riser">Sort: Weekly Riser</option>
          </select>
          <a
            href={`${API_BASE}/exports/players.csv`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
          >
            <Download className="h-3.5 w-3.5" /> CSV Export
          </a>
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading player efficiency profiles..." rows={6} />
      ) : (
        <>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Player Leaderboard */}
        <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-4 lg:col-span-5">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Efficiency Leaderboard ({players.length})
          </h2>
          <div className="max-h-[600px] space-y-2 overflow-y-auto pr-1">
            {players.map((p) => {
              const isSelected = activePlayer?.slug === p.slug;
              return (
                <button
                  key={p.slug}
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left transition ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {p.name}{' '}
                      <span className="ml-1 text-xs font-normal text-slate-400">
                        #{p.jerseyNumber}
                      </span>
                    </p>
                    <p className="text-xs text-slate-400">
                      {p.position} · {p.teamAbbr} ·{' '}
                      {p.metrics.fantasyPtsPerGame.toFixed(1)} PPG
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-sm font-bold text-emerald-400">
                      {p.metrics.epaPerPlay >= 0 ? '+' : ''}
                      {p.metrics.epaPerPlay.toFixed(2)} EPA
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {p.percentiles.overall}th pct
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Player Profile */}
        {activePlayer && (
          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                    {activePlayer.position} · {activePlayer.teamAbbr} · #
                    {activePlayer.jerseyNumber}
                  </span>
                  <h2 className="mt-2 text-2xl font-bold text-white">
                    {activePlayer.name}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Age {activePlayer.age} · Year {activePlayer.experience} ·
                    Snap Share {activePlayer.metrics.snapSharePct}%
                  </p>
                </div>
                <button
                  onClick={() => setShowCompare((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-400" />
                  {showCompare ? 'Hide Comparison' : 'Compare Player'}
                </button>
              </div>

              {/* Percentile Bars */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    ['Overall', activePlayer.percentiles.overall],
                    ['Efficiency', activePlayer.percentiles.efficiency],
                    ['Volume', activePlayer.percentiles.volume],
                    ['Explosive', activePlayer.percentiles.explosiveness],
                  ] as const
                ).map(([label, val]) => (
                  <div
                    key={label}
                    className="rounded-lg border border-slate-800 bg-slate-900/70 p-3"
                  >
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">
                      {label}
                    </p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-white">
                      {val}
                      <span className="text-xs font-normal text-slate-400">
                        th
                      </span>
                    </p>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800">
                      <div
                        className="h-1.5 rounded-full bg-emerald-400"
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Key Metrics */}
              <div className="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div className="rounded-lg bg-slate-900/60 p-3">
                  <span className="text-slate-400">EPA / Play</span>
                  <p className="mt-1 text-base font-bold tabular-nums text-emerald-400">
                    +{activePlayer.metrics.epaPerPlay.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-900/60 p-3">
                  <span className="text-slate-400">Success Rate</span>
                  <p className="mt-1 text-base font-bold tabular-nums text-white">
                    {activePlayer.metrics.successRate.toFixed(1)}%
                  </p>
                </div>
                <div className="rounded-lg bg-slate-900/60 p-3">
                  <span className="text-slate-400">
                    {activePlayer.position === 'QB' ? 'CPOE' : 'Target Share'}
                  </span>
                  <p className="mt-1 text-base font-bold tabular-nums text-sky-400">
                    {activePlayer.position === 'QB'
                      ? `+${activePlayer.metrics.cpoe.toFixed(1)}%`
                      : `${activePlayer.metrics.targetShare.toFixed(1)}%`}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-900/60 p-3">
                  <span className="text-slate-400">Red-Zone Usage</span>
                  <p className="mt-1 text-base font-bold tabular-nums text-amber-300">
                    {activePlayer.metrics.redZoneUsagePct.toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Situational Splits */}
              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  EPA/Play Situational &amp; Coverage Splits
                </h3>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs sm:grid-cols-6">
                  {[
                    ['Home', activePlayer.splits.homeEpa],
                    ['Away', activePlayer.splits.awayEpa],
                    ['Dome', activePlayer.splits.domeEpa],
                    ['Outdoor', activePlayer.splits.outdoorEpa],
                    ['vs Man', activePlayer.splits.vsManEpa],
                    ['vs Zone', activePlayer.splits.vsZoneEpa],
                  ].map(([label, val]) => (
                    <div
                      key={String(label)}
                      className="rounded border border-slate-800 bg-slate-900/50 p-2 text-center"
                    >
                      <p className="text-[11px] text-slate-400">{label}</p>
                      <p className="mt-0.5 font-semibold tabular-nums text-white">
                        {Number(val).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Weekly Trends */}
            <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Recent Weekly Usage &amp; Fantasy Output
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2">Wk</th>
                      <th className="py-2">Opp</th>
                      <th className="py-2">Usage</th>
                      <th className="py-2">Yards</th>
                      <th className="py-2">TDs</th>
                      <th className="py-2">EPA/Play</th>
                      <th className="py-2 text-right">Fantasy Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {activePlayer.weeklyTrends.map((w) => (
                      <tr key={w.week}>
                        <td className="py-2 font-semibold text-slate-300">
                          W{w.week}
                        </td>
                        <td className="py-2 text-slate-300">{w.opponent}</td>
                        <td className="py-2 text-slate-300">{w.usage}</td>
                        <td className="py-2 text-white">{w.yards}</td>
                        <td className="py-2 text-white">{w.touchdowns}</td>
                        <td className="py-2 text-emerald-400">
                          {w.epa.toFixed(2)}
                        </td>
                        <td className="py-2 text-right font-semibold text-amber-300">
                          {w.fantasyPts.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Head-to-Head Comparison */}
            {showCompare && comparePlayer && (
              <div className="rounded-xl border border-emerald-500/30 bg-[#0e1628] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                    <UserCheck className="h-4 w-4" /> Head-to-Head Comparison
                  </h3>
                  <select
                    value={comparePlayer.slug}
                    onChange={(e) => setCompareTargetSlug(e.target.value)}
                    className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white"
                  >
                    {players.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        vs {p.name} ({p.position})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
                  <div className="font-bold text-white">{activePlayer.name}</div>
                  <div className="text-slate-400">Metric</div>
                  <div className="font-bold text-white">
                    {comparePlayer.name}
                  </div>

                  {[
                    [
                      'EPA / Play',
                      activePlayer.metrics.epaPerPlay.toFixed(2),
                      comparePlayer.metrics.epaPerPlay.toFixed(2),
                    ],
                    [
                      'Success Rate',
                      `${activePlayer.metrics.successRate.toFixed(1)}%`,
                      `${comparePlayer.metrics.successRate.toFixed(1)}%`,
                    ],
                    [
                      'Fantasy PPG',
                      activePlayer.metrics.fantasyPtsPerGame.toFixed(1),
                      comparePlayer.metrics.fantasyPtsPerGame.toFixed(1),
                    ],
                    [
                      'Projection',
                      activePlayer.metrics.fantasyProjection.toFixed(1),
                      comparePlayer.metrics.fantasyProjection.toFixed(1),
                    ],
                    [
                      'Overall Pct',
                      `${activePlayer.percentiles.overall}th`,
                      `${comparePlayer.percentiles.overall}th`,
                    ],
                  ].map(([label, a, b]) => (
                    <div key={label} className="contents">
                      <div className="rounded bg-slate-900/70 py-2 font-semibold text-emerald-300">
                        {a}
                      </div>
                      <div className="py-2 text-slate-400">{label}</div>
                      <div className="rounded bg-slate-900/70 py-2 font-semibold text-sky-300">
                        {b}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
}

export default function PlayersPage() {
  return (
    <Suspense
      fallback={<div className="h-96 animate-pulse rounded-xl bg-slate-900/70" />}
    >
      <PlayerHubContent />
    </Suspense>
  );
}
