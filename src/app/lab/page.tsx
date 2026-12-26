'use client';

import { useEffect, useState } from 'react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { apiFetch, Player } from '@/lib/api';
import PageLoader from '@/components/PageLoader';

interface PropRow {
  playerSlug: string;
  playerName: string;
  position: string;
  teamAbbr: string;
  market: string;
  line: number;
  hitRateLast5: number;
  hitRateLast10: number;
  hitRateSeason: number;
  projectedValue: number;
}

export default function LabPage() {
  const [position, setPosition] = useState('ALL');
  const [minHitRate, setMinHitRate] = useState(60);
  const [projections, setProjections] = useState<Player[]>([]);
  const [props, setProps] = useState<PropRow[]>([]);
  const [startSitA, setStartSitA] = useState('jamarr-chase');
  const [startSitB, setStartSitB] = useState('justin-jefferson');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ projections: Player[]; props: PropRow[] }>(
      `/lab/projections?position=${position}&minHitRate=${minHitRate}`,
    )
      .then((res) => {
        setProjections(res.projections);
        setProps(res.props);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [position, minHitRate]);

  const playerA = projections.find((p) => p.slug === startSitA);
  const playerB = projections.find((p) => p.slug === startSitB);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Fantasy &amp; Props Lab
          </h1>
          <p className="text-sm text-slate-400">
            Interactive projection tables, start/sit evaluator, and player prop
            hit-rate filters.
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
                  : 'border border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              {pos}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading projections & prop hit-rates..." rows={4} />
      ) : (
        <>
          {/* Start / Sit Tool */}
      <section className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
        <div className="flex items-center gap-2 text-emerald-400">
          <Sparkles className="h-4 w-4" />
          <h2 className="text-sm font-semibold uppercase tracking-wider">
            Start / Sit Comparison Tool
          </h2>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {[
            {
              label: 'Option A',
              value: startSitA,
              onChange: setStartSitA,
              player: playerA,
              other: playerB,
            },
            {
              label: 'Option B',
              value: startSitB,
              onChange: setStartSitB,
              player: playerB,
              other: playerA,
            },
          ].map((slot) => {
            const isWinner =
              slot.player &&
              slot.other &&
              slot.player.metrics.fantasyProjection >=
                slot.other.metrics.fantasyProjection;
            return (
              <div
                key={slot.label}
                className={`rounded-xl border p-4 ${
                  isWinner
                    ? 'border-emerald-500/60 bg-emerald-500/5'
                    : 'border-slate-800 bg-slate-900/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={slot.value}
                    onChange={(e) => slot.onChange(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm font-semibold text-white"
                  >
                    {projections.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name} ({p.position} · {p.teamAbbr})
                      </option>
                    ))}
                  </select>
                  {isWinner && (
                    <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                      RECOMMENDED START
                    </span>
                  )}
                </div>
                {slot.player && (
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
                    <div className="rounded bg-slate-950/60 p-2">
                      <p className="text-slate-400">Projected</p>
                      <p className="mt-1 text-lg font-bold text-emerald-400">
                        {slot.player.metrics.fantasyProjection.toFixed(1)}
                      </p>
                    </div>
                    <div className="rounded bg-slate-950/60 p-2">
                      <p className="text-slate-400">Season PPG</p>
                      <p className="mt-1 text-lg font-bold text-white">
                        {slot.player.metrics.fantasyPtsPerGame.toFixed(1)}
                      </p>
                    </div>
                    <div className="rounded bg-slate-950/60 p-2">
                      <p className="text-slate-400">Red-Zone %</p>
                      <p className="mt-1 text-lg font-bold text-amber-300">
                        {slot.player.metrics.redZoneUsagePct.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Prop Hit-Rate Tracker */}
      <section className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-amber-300">
            Player Prop Hit-Rate Filter
          </h2>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-400">
              Min Last-5 Hit Rate:{' '}
              <strong className="text-white">{minHitRate}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={20}
              value={minHitRate}
              onChange={(e) => setMinHitRate(Number(e.target.value))}
              className="accent-emerald-500"
            />
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2.5">Player</th>
                <th className="py-2.5">Market</th>
                <th className="py-2.5">Line</th>
                <th className="py-2.5">GridironPulse Proj</th>
                <th className="py-2.5">L5 Hit %</th>
                <th className="py-2.5">L10 Hit %</th>
                <th className="py-2.5">Season Hit %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {props.map((pr, i) => (
                <tr key={`${pr.playerSlug}-${pr.market}-${i}`}>
                  <td className="py-2.5 font-semibold text-white">
                    {pr.playerName}{' '}
                    <span className="text-slate-400">
                      ({pr.position} · {pr.teamAbbr})
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-300">{pr.market}</td>
                  <td className="py-2.5 text-slate-200">{pr.line}</td>
                  <td className="py-2.5 font-semibold text-emerald-400">
                    {pr.projectedValue}
                  </td>
                  <td className="py-2.5 font-semibold text-amber-300">
                    {pr.hitRateLast5}%
                  </td>
                  <td className="py-2.5 text-slate-300">{pr.hitRateLast10}%</td>
                  <td className="py-2.5 text-slate-300">{pr.hitRateSeason}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-950/60 px-3 py-2 text-[11px] text-slate-400">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          For informational and entertainment purposes only. Responsible gaming
          helpline: 1-800-GAMBLER.
        </div>
      </section>
        </>
      )}
    </div>
  );
}
