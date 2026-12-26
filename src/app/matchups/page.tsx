'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CloudSun, MapPin, ShieldAlert } from 'lucide-react';
import { apiFetch, Matchup } from '@/lib/api';
import PageLoader from '@/components/PageLoader';

function MatchupsContent() {
  const searchParams = useSearchParams();
  const initialSelected = searchParams.get('selected');

  const [matchups, setMatchups] = useState<Matchup[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedSlug, setSelectedSlug] = useState(initialSelected || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<Matchup[]>(`/matchups?status=${statusFilter}`)
      .then((list) => {
        setMatchups(list);
        if (list.length > 0 && !list.some((m) => m.slug === selectedSlug)) {
          setSelectedSlug(list[0].slug);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const active = matchups.find((m) => m.slug === selectedSlug) || matchups[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Matchup Center</h1>
          <p className="text-sm text-slate-400">
            Side-by-side weekly game previews comparing offensive tendencies
            against defensive vulnerabilities, venue, and weather.
          </p>
        </div>
        <div className="flex gap-2">
          {['ALL', 'LIVE', 'UPCOMING', 'FINAL'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading weekly matchups..." rows={4} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          {matchups.map((m) => (
            <button
              key={m.slug}
              onClick={() => setSelectedSlug(m.slug)}
              className={`w-full rounded-xl border p-4 text-left transition ${
                active?.slug === m.slug
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'border-slate-800 bg-[#0e1628] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-400">
                  {m.status === 'LIVE'
                    ? `LIVE · ${m.quarter} ${m.clock}`
                    : m.kickoffEt}
                </span>
                <span className="text-slate-400">{m.bettingContext.spread}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-base font-bold text-white tabular-nums">
                <span>
                  {m.awayTeamAbbr} @ {m.homeTeamAbbr}
                </span>
                <span>
                  {m.status === 'UPCOMING'
                    ? `O/U ${m.bettingContext.total}`
                    : `${m.awayScore} - ${m.homeScore}`}
                </span>
              </div>
            </button>
          ))}
        </div>

        {active && (
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Week {active.week} · {active.kickoffEt}
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-white">
                    {active.awayTeam?.city} {active.awayTeam?.name} at{' '}
                    {active.homeTeam?.city} {active.homeTeam?.name}
                  </h2>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-sm font-semibold text-amber-300">
                    {active.bettingContext.spread} · Total{' '}
                    {active.bettingContext.total}
                  </p>
                  <p className="text-xs text-slate-400">
                    Implied: {active.awayTeamAbbr}{' '}
                    {active.bettingContext.impliedAwayTotal} /{' '}
                    {active.homeTeamAbbr}{' '}
                    {active.bettingContext.impliedHomeTotal}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 rounded-lg bg-slate-900/70 p-3 text-xs">
                  <MapPin className="mt-0.5 h-4 w-4 text-sky-400" />
                  <div>
                    <p className="font-semibold text-white">
                      {active.venue.stadium}
                    </p>
                    <p className="text-slate-400">
                      {active.venue.city} · {active.venue.surface} (
                      {active.venue.roof})
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-lg bg-slate-900/70 p-3 text-xs">
                  <CloudSun className="mt-0.5 h-4 w-4 text-amber-300" />
                  <div>
                    <p className="font-semibold text-white">
                      {active.weather.tempF}°F · {active.weather.condition}
                    </p>
                    <p className="text-slate-400">
                      Wind: {active.weather.windMph} mph
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                  <p className="text-xs text-slate-400">
                    {active.awayTeamAbbr} Offense vs {active.homeTeamAbbr}{' '}
                    Defense
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-400">
                    +{active.tacticalEdges.awayOffVsHomeDefEpa.toFixed(2)} EPA
                    edge
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                  <p className="text-xs text-slate-400">
                    {active.homeTeamAbbr} Offense vs {active.awayTeamAbbr}{' '}
                    Defense
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-sky-400">
                    {active.tacticalEdges.homeOffVsAwayDefEpa >= 0 ? '+' : ''}
                    {active.tacticalEdges.homeOffVsAwayDefEpa.toFixed(2)} EPA
                    edge
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm">
                <p className="font-semibold text-emerald-300">
                  Tactical Spotlight
                </p>
                <p className="mt-1 text-slate-200">
                  {active.tacticalEdges.keyMatchupNote}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Pace Note: {active.tacticalEdges.paceEdge}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs text-slate-400">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Informational &amp; entertainment purposes only. GridironPulse
                does not accept wagers. Need help? Call 1-800-GAMBLER.
              </span>
            </div>
          </div>
        )}
      </div>
      )}
    </div>
  );
}

export default function MatchupsPage() {
  return (
    <Suspense
      fallback={<div className="h-96 animate-pulse rounded-xl bg-slate-900/70" />}
    >
      <MatchupsContent />
    </Suspense>
  );
}
