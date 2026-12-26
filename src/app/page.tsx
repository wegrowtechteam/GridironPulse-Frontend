'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Flame,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { apiFetch, Matchup, Player, Team } from '@/lib/api';

interface DashboardData {
  slate: Matchup[];
  risers: Player[];
  fallers: Player[];
  topTeams: Team[];
  trendingComparisons: Array<{
    label: string;
    aSlug: string;
    bSlug: string;
    aName: string;
    bName: string;
  }>;
}

export default function HomeDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<DashboardData>('/dashboard')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-6 text-rose-200">
        <h2 className="text-lg font-semibold">Backend API Unavailable</h2>
        <p className="mt-1 text-sm text-rose-300">
          Make sure the NestJS backend is running on port 4000 ({error}).
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-xl bg-slate-900/70" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-64 animate-pulse rounded-xl bg-slate-900/70" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-900/70" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-900/70" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-[#0d172a] to-emerald-950/30 p-6 md:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
              <Zap className="h-3.5 w-3.5" /> Week 17 Sunday Analytics Slate
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
              Clean, fast NFL play-by-play intelligence.
            </h1>
            <p className="mt-2 text-sm text-slate-300 md:text-base">
              Institutional-grade EPA/play, CPOE, target share, situational
              team splits, and prop hit-rates—engineered for fans, fantasy
              managers, and bettors.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/players"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Explore Player Hub <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/lab"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
            >
              Fantasy &amp; Props Lab
            </Link>
          </div>
        </div>
      </section>

      {/* Live Game Slate Ticker */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            Live &amp; Weekly Game Slate
          </h2>
          <Link
            href="/matchups"
            className="text-xs font-medium text-emerald-400 hover:underline"
          >
            Open Matchup Center →
          </Link>
        </div>
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-5">
          {data.slate.map((game) => (
            <Link
              key={game.slug}
              href={`/matchups?selected=${game.slug}`}
              className="min-w-[220px] snap-start rounded-xl border border-slate-800 bg-[#0e1628] p-3.5 transition hover:border-emerald-500/40 sm:min-w-0"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span
                  className={
                    game.status === 'LIVE'
                      ? 'flex items-center gap-1 text-emerald-400'
                      : game.status === 'FINAL'
                        ? 'text-slate-400'
                        : 'text-amber-300'
                  }
                >
                  {game.status === 'LIVE' && (
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  )}
                  {game.status === 'LIVE'
                    ? `${game.quarter} · ${game.clock}`
                    : game.status === 'FINAL'
                      ? 'FINAL'
                      : game.kickoffEt}
                </span>
                <span className="text-slate-500">{game.bettingContext.spread}</span>
              </div>
              <div className="mt-3 space-y-1.5 tabular-nums">
                <div className="flex items-center justify-between text-sm font-semibold text-white">
                  <span>{game.awayTeamAbbr}</span>
                  <span>{game.status === 'UPCOMING' ? '—' : game.awayScore}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-semibold text-white">
                  <span>{game.homeTeamAbbr}</span>
                  <span>{game.status === 'UPCOMING' ? '—' : game.homeScore}</span>
                </div>
              </div>
              <p className="mt-2 truncate text-[11px] text-slate-400">
                O/U {game.bettingContext.total} · {game.weather.condition}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Risers, Fallers & Trending Comparisons */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
          <div className="flex items-center gap-2 text-emerald-400">
            <TrendingUp className="h-4 w-4" />
            <h2 className="text-sm font-semibold uppercase tracking-wider">
              Weekly Efficiency Risers
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.risers.map((p) => (
              <Link
                key={p.slug}
                href={`/players?selected=${p.slug}`}
                className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-2.5 transition hover:border-emerald-500/40"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{p.name}</p>
                  <p className="text-xs text-slate-400">
                    {p.position} · {p.teamAbbr} · {p.metrics.epaPerPlay.toFixed(2)}{' '}
                    EPA/play
                  </p>
                </div>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-emerald-300">
                  +{p.riserDelta.toFixed(1)}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
          <div className="flex items-center gap-2 text-rose-400">
            <TrendingDown className="h-4 w-4" />
            <h2 className="text-sm font-semibold uppercase tracking-wider">
              Cooling / Regression Watch
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.fallers.map((p) => (
              <Link
                key={p.slug}
                href={`/players?selected=${p.slug}`}
                className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-2.5 transition hover:border-rose-500/40"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{p.name}</p>
                  <p className="text-xs text-slate-400">
                    {p.position} · {p.teamAbbr} ·{' '}
                    {p.metrics.fantasyPtsPerGame.toFixed(1)} PPG
                  </p>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-semibold tabular-nums ${
                    p.riserDelta < 0
                      ? 'bg-rose-500/15 text-rose-300'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {p.riserDelta > 0 ? `+${p.riserDelta.toFixed(1)}` : p.riserDelta.toFixed(1)}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-6 border-t border-slate-800 pt-4">
            <div className="flex items-center gap-2 text-amber-300">
              <Flame className="h-4 w-4" />
              <h3 className="text-xs font-semibold uppercase tracking-wider">
                Trending Comparisons
              </h3>
            </div>
            <div className="mt-3 space-y-2">
              {data.trendingComparisons.map((c) => (
                <Link
                  key={c.label}
                  href={`/players?compareA=${c.aSlug}&compareB=${c.bSlug}`}
                  className="flex items-center justify-between rounded-lg bg-slate-900/80 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800"
                >
                  <span className="font-medium">{c.label}</span>
                  <span className="text-emerald-400">
                    {c.aName} vs {c.bName}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Top Teams by Offensive EPA/Play */}
        <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-sky-400">
              Top Offenses (EPA/Play)
            </h2>
            <Link
              href="/teams"
              className="text-xs font-medium text-sky-400 hover:underline"
            >
              All Teams →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.topTeams.map((t, idx) => (
              <Link
                key={t.abbr}
                href={`/teams?selected=${t.abbr}`}
                className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-2.5 transition hover:border-sky-500/40"
              >
                <div className="flex items-center gap-3">
                  <span className="w-4 text-xs font-bold text-slate-500">
                    {idx + 1}
                  </span>
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: t.accentColor }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {t.city} {t.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {t.record.wins}-{t.record.losses} · Success{' '}
                      {t.offense.successRate.toFixed(1)}%
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold tabular-nums text-emerald-400">
                  +{t.offense.epaPerPlay.toFixed(2)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
