'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { apiFetch, Team } from '@/lib/api';
import PageLoader from '@/components/PageLoader';

function TeamsContent() {
  const searchParams = useSearchParams();
  const initialSelected = searchParams.get('selected') || 'DET';

  const [teams, setTeams] = useState<Team[]>([]);
  const [conference, setConference] = useState('ALL');
  const [selectedAbbr, setSelectedAbbr] = useState(initialSelected);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const param = searchParams.get('selected');
    if (param) setSelectedAbbr(param);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    apiFetch<Team[]>(`/teams?conference=${conference}`)
      .then((list) => {
        setTeams(list);
        if (list.length > 0 && !list.some((t) => t.abbr === selectedAbbr)) {
          setSelectedAbbr(list[0].abbr);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [conference]);

  const activeTeam = teams.find((t) => t.abbr === selectedAbbr) || teams[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Team Analytics</h1>
          <p className="text-sm text-slate-400">
            Offensive, defensive, and special teams breakdowns by down,
            distance, red zone, two-minute drill, and garbage-time filter.
          </p>
        </div>
        <div className="flex gap-2">
          {['ALL', 'AFC', 'NFC'].map((conf) => (
            <button
              key={conf}
              onClick={() => setConference(conf)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                conference === conf
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              {conf}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading team situational analytics..." rows={6} />
      ) : (
        <>
          {/* Team Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0e1628] p-4">
        <table className="w-full text-left text-xs tabular-nums">
          <thead className="border-b border-slate-800 text-slate-400">
            <tr>
              <th className="py-2.5">Team</th>
              <th className="py-2.5">Record</th>
              <th className="py-2.5">Off EPA/Play</th>
              <th className="py-2.5">Def EPA/Play</th>
              <th className="py-2.5">PROE</th>
              <th className="py-2.5">Early Down EPA</th>
              <th className="py-2.5">3rd Down %</th>
              <th className="py-2.5">Red Zone TD%</th>
              <th className="py-2.5">2-Min EPA</th>
              <th className="py-2.5">Garbage-Filtered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {teams.map((t) => (
              <tr
                key={t.abbr}
                onClick={() => setSelectedAbbr(t.abbr)}
                className={`cursor-pointer transition hover:bg-slate-900/80 ${
                  activeTeam?.abbr === t.abbr ? 'bg-emerald-500/10' : ''
                }`}
              >
                <td className="py-3 font-semibold text-white">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: t.accentColor }}
                    />
                    {t.city} {t.name}
                  </div>
                </td>
                <td className="py-3 text-slate-300">
                  {t.record.wins}-{t.record.losses}
                </td>
                <td className="py-3 font-semibold text-emerald-400">
                  {t.offense.epaPerPlay >= 0 ? '+' : ''}
                  {t.offense.epaPerPlay.toFixed(2)}
                </td>
                <td className="py-3 font-semibold text-sky-400">
                  {t.defense.epaPerPlayAllowed.toFixed(2)}
                </td>
                <td className="py-3 text-slate-300">
                  {t.offense.proe >= 0 ? '+' : ''}
                  {t.offense.proe.toFixed(1)}%
                </td>
                <td className="py-3 text-slate-200">
                  {t.offense.earlyDownEpa.toFixed(2)}
                </td>
                <td className="py-3 text-slate-200">
                  {t.offense.thirdDownPct.toFixed(1)}%
                </td>
                <td className="py-3 text-amber-300">
                  {t.offense.redZoneTdPct.toFixed(1)}%
                </td>
                <td className="py-3 text-slate-200">
                  {t.offense.twoMinuteEpa.toFixed(2)}
                </td>
                <td className="py-3 text-slate-200">
                  {t.offense.garbageFilteredEpa.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Team Breakdown */}
      {activeTeam && (
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Offense — {activeTeam.city} {activeTeam.name}
            </p>
            <div className="mt-4 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400">Pass EPA / Play</span>
                <span className="font-semibold text-white">
                  +{activeTeam.offense.passEpa.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Rush EPA / Play</span>
                <span className="font-semibold text-white">
                  {activeTeam.offense.rushEpa.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Points / Game</span>
                <span className="font-semibold text-white">
                  {activeTeam.offense.pointsPerGame.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Defense Tendencies
            </p>
            <div className="mt-4 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400">Pressure Rate</span>
                <span className="font-semibold text-white">
                  {activeTeam.defense.pressureRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Blitz Rate</span>
                <span className="font-semibold text-white">
                  {activeTeam.defense.blitzRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Man / Two-High</span>
                <span className="font-semibold text-white">
                  {activeTeam.defense.manRate.toFixed(0)}% /{' '}
                  {activeTeam.defense.twoHighRate.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Special Teams
            </p>
            <div className="mt-4 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400">Special Teams EPA</span>
                <span className="font-semibold text-white">
                  {activeTeam.specialTeams.stEpa.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Net Field Position</span>
                <span className="font-semibold text-white">
                  {activeTeam.specialTeams.fieldPositionNetYards >= 0 ? '+' : ''}
                  {activeTeam.specialTeams.fieldPositionNetYards.toFixed(1)} yds
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Points Allowed / Game</span>
                <span className="font-semibold text-white">
                  {activeTeam.defense.pointsAllowedPerGame.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}

export default function TeamsPage() {
  return (
    <Suspense
      fallback={<div className="h-96 animate-pulse rounded-xl bg-slate-900/70" />}
    >
      <TeamsContent />
    </Suspense>
  );
}
