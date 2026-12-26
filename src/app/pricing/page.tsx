'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Sparkles } from 'lucide-react';
import { apiFetch, Plan } from '@/lib/api';
import PageLoader from '@/components/PageLoader';

export default function PricingPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [billing, setBilling] = useState<'MONTHLY' | 'ANNUAL'>('ANNUAL');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<Plan[]>('/auth/plans')
      .then(setPlans)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleSelectTier(tierId: string) {
    const token = localStorage.getItem('gp_token');
    if (!token) {
      router.push('/developers');
      return;
    }
    try {
      const res = await apiFetch<{ user: Record<string, unknown> }>(
        '/auth/upgrade',
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ tier: tierId, billingCycle: billing }),
        },
      );
      localStorage.setItem('gp_user', JSON.stringify(res.user));
      setStatusMsg(`Updated subscription to ${tierId} (${billing}).`);
    } catch (err) {
      setStatusMsg((err as Error).message);
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white">
          Transparent Plans for Every Sunday Edge
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
          Start free on Rookie, or unlock full EPA/CPOE splits, prop hit-rates,
          and programmatic REST API access.
        </p>

        <div className="mt-5 inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
          <button
            onClick={() => setBilling('MONTHLY')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
              billing === 'MONTHLY'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling('ANNUAL')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
              billing === 'ANNUAL'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300'
            }`}
          >
            Annual (Save up to 34%)
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-center text-sm text-emerald-300">
          {statusMsg}
        </div>
      )}

      {loading ? (
        <PageLoader label="Loading subscription plans..." rows={4} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => {
          const price =
            billing === 'MONTHLY' ? plan.monthlyPrice : plan.annualPrice;
          const highlighted = plan.id === 'PRO_BETTOR';
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 ${
                highlighted
                  ? 'border-emerald-500 bg-emerald-950/15'
                  : 'border-slate-800 bg-[#0e1628]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">{plan.name}</h2>
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    {plan.badge}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-400">{plan.tagline}</p>

                <div className="mt-5 tabular-nums">
                  <span className="text-3xl font-bold text-white">
                    ${price}
                  </span>
                  <span className="text-xs text-slate-400">
                    {price === 0
                      ? ' / forever'
                      : billing === 'MONTHLY'
                        ? ' / mo'
                        : ' / yr'}
                  </span>
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-slate-800 pt-4">
                <p className="mb-3 text-[11px] text-slate-400">
                  {plan.exportSupport}
                </p>
                <button
                  onClick={() => handleSelectTier(plan.id)}
                  className={`w-full rounded-lg py-2 text-xs font-semibold transition ${
                    highlighted
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : 'border border-slate-700 bg-slate-900 text-white hover:border-emerald-500/50'
                  }`}
                >
                  Select {plan.name}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Seasonal Add-On Bundles */}
      <section className="rounded-xl border border-slate-800 bg-[#0e1628] p-6">
        <div className="flex items-center gap-2 text-amber-300">
          <Sparkles className="h-4 w-4" />
          <h2 className="text-sm font-semibold uppercase tracking-wider">
            Optional Seasonal Add-On Bundles
          </h2>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white">
                Draft &amp; Combine Kit
              </h3>
              <span className="font-bold text-emerald-400">$19 one-time</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              April scouting combine measurables, Speed/Burst thresholds, and
              draft capital hit-rate studies.
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white">
                Playoffs &amp; Super Bowl Pack
              </h3>
              <span className="font-bold text-emerald-400">$15 one-time</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              January postseason bracket matrices, Super Bowl era box scores,
              and live win-probability cheat sheets.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
