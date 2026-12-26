'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Activity,
  Menu,
  Moon,
  Palette,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { apiFetch, Player, Team } from '@/lib/api';

const NAV_LINKS = [
  { href: '/', label: 'Dashboard' },
  { href: '/players', label: 'Player Hub' },
  { href: '/teams', label: 'Team Analytics' },
  { href: '/matchups', label: 'Matchups' },
  { href: '/lab', label: 'Fantasy & Props' },
  { href: '/history', label: 'Historical Vault' },
  { href: '/data-center', label: 'Data Center' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/developers', label: 'API Portal' },
];

type ThemeMode = 'dark' | 'light' | 'turf';

const THEME_LABELS: Record<ThemeMode, string> = {
  dark: 'Dark',
  light: 'Light',
  turf: 'Turf',
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ players: Player[]; teams: Team[] }>({
    players: [],
    teams: [],
  });
  const [userTier, setUserTier] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>('dark');

  useEffect(() => {
    const savedTheme = (localStorage.getItem('gp_theme') as ThemeMode) || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    const saved = localStorage.getItem('gp_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUserTier(parsed.tier || null);
      } catch {
        setUserTier(null);
      }
    }
  }, [pathname]);

  function cycleTheme() {
    const order: ThemeMode[] = ['dark', 'light', 'turf'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    localStorage.setItem('gp_theme', next);
    document.documentElement.setAttribute('data-theme', next);
  }

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults({ players: [], teams: [] });
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const data = await apiFetch<{ players: Player[]; teams: Team[] }>(
          `/search?q=${encodeURIComponent(trimmed)}`,
        );
        setResults(data);
      } catch {
        setResults({ players: [], teams: [] });
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const hasResults = results.players.length > 0 || results.teams.length > 0;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#070b14]/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3 px-3 py-3 sm:px-6">
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 ring-1 ring-emerald-500/40">
            <Activity className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white sm:text-lg">
              Gridiron<span className="text-emerald-400">Pulse</span>
            </span>
            <span className="ml-2 hidden rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300 xl:inline-block">
              NFL Analytics
            </span>
          </div>
        </Link>

        {/* Desktop Search */}
        <div className="relative hidden flex-1 max-w-xs md:block">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search player or team..."
            className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 py-1.5 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
          />
          {hasResults && (
            <div className="absolute left-0 right-0 top-10 z-50 max-h-72 overflow-y-auto rounded-lg border border-slate-700 bg-slate-900 p-2 shadow-xl">
              {results.players.map((p) => (
                <button
                  key={p.slug}
                  onClick={() => {
                    setQuery('');
                    router.push(`/players?selected=${p.slug}`);
                  }}
                  className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-sm hover:bg-slate-800"
                >
                  <span className="font-medium text-white">{p.name}</span>
                  <span className="text-xs text-emerald-400">
                    {p.position} · {p.teamAbbr}
                  </span>
                </button>
              ))}
              {results.teams.map((t) => (
                <button
                  key={t.abbr}
                  onClick={() => {
                    setQuery('');
                    router.push(`/teams?selected=${t.abbr}`);
                  }}
                  className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-sm hover:bg-slate-800"
                >
                  <span className="font-medium text-white">
                    {t.city} {t.name}
                  </span>
                  <span className="text-xs text-sky-400">{t.abbr}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Theme Toggle + Tier + Mobile Menu */}
        <div className="flex items-center gap-2">
          <button
            onClick={cycleTheme}
            title="Switch theme (Dark / Light / Turf)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50"
          >
            {theme === 'light' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : theme === 'turf' ? (
              <Palette className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-sky-400" />
            )}
            <span className="hidden sm:inline">{THEME_LABELS[theme]}</span>
          </button>

          {userTier && (
            <Link
              href="/developers"
              className="hidden items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/30 sm:inline-flex"
            >
              <ShieldCheck className="h-3 w-3" />
              {userTier}
            </Link>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 p-2 text-slate-200 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-800/80 bg-[#070b14] px-4 pb-4 pt-3 lg:hidden">
          {/* Mobile Search */}
          <div className="relative mb-3 md:hidden">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search player or team..."
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
            />
            {hasResults && (
              <div className="mt-1 max-h-52 overflow-y-auto rounded-lg border border-slate-700 bg-slate-900 p-2">
                {results.players.map((p) => (
                  <button
                    key={p.slug}
                    onClick={() => {
                      setQuery('');
                      setMobileOpen(false);
                      router.push(`/players?selected=${p.slug}`);
                    }}
                    className="flex w-full items-center justify-between rounded px-2.5 py-2 text-left text-sm hover:bg-slate-800"
                  >
                    <span className="font-medium text-white">{p.name}</span>
                    <span className="text-xs text-emerald-400">
                      {p.position} · {p.teamAbbr}
                    </span>
                  </button>
                ))}
                {results.teams.map((t) => (
                  <button
                    key={t.abbr}
                    onClick={() => {
                      setQuery('');
                      setMobileOpen(false);
                      router.push(`/teams?selected=${t.abbr}`);
                    }}
                    className="flex w-full items-center justify-between rounded px-2.5 py-2 text-left text-sm hover:bg-slate-800"
                  >
                    <span className="font-medium text-white">
                      {t.city} {t.name}
                    </span>
                    <span className="text-xs text-sky-400">{t.abbr}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <nav className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                      : 'bg-slate-900/60 text-slate-300 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
