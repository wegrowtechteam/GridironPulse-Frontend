import Link from 'next/link';
import { Activity, ShieldAlert } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-800/80 bg-slate-950/60 text-xs text-slate-400">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3 lg:col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/15 ring-1 ring-emerald-500/40">
                <Activity className="h-4 w-4 text-emerald-400" />
              </div>
              <span className="text-sm font-bold text-white">
                Gridiron<span className="text-emerald-400">Pulse</span>
              </span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                U.S. NFL Analytics
              </span>
            </div>
            <p className="max-w-xl leading-relaxed text-slate-400">
              Clean, fast NFL play-by-play efficiency, player tracking
              derivatives, situational team splits, and fantasy &amp; prop
              intelligence.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Platform
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              <li>
                <Link href="/" className="hover:text-emerald-400">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/players" className="hover:text-emerald-400">
                  Player Hub
                </Link>
              </li>
              <li>
                <Link href="/teams" className="hover:text-emerald-400">
                  Team Analytics
                </Link>
              </li>
              <li>
                <Link href="/matchups" className="hover:text-emerald-400">
                  Matchup Center
                </Link>
              </li>
              <li>
                <Link href="/lab" className="hover:text-emerald-400">
                  Fantasy &amp; Props
                </Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-emerald-400">
                  Historical Vault
                </Link>
              </li>
              <li>
                <Link href="/data-center" className="hover:text-emerald-400">
                  Data Center
                </Link>
              </li>
              <li>
                <Link href="/my-downloads" className="hover:text-emerald-400">
                  My Downloads
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-emerald-400">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/developers" className="hover:text-emerald-400">
                  API Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Compliance & Responsible Gaming */}
          <div className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              Compliance &amp; Notice
            </h3>
            <p className="leading-relaxed text-slate-400">
              For informational and entertainment purposes only. GridironPulse
              does not accept wagers.
            </p>
            <p className="text-slate-300">
              Responsible Gaming Helpline:{' '}
              <span className="font-semibold text-amber-300">
                1-800-GAMBLER
              </span>
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-800/80 pt-5 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Teams are referenced by city/name in plain text with custom
            non-infringing color palettes.
          </p>
          <p className="shrink-0">
            CCPA / CPRA Ready · © {new Date().getFullYear()} GridironPulse
          </p>
        </div>
      </div>
    </footer>
  );
}
