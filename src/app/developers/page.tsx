'use client';

import { useEffect, useState } from 'react';
import { Code2, KeyRound, LogOut, RefreshCw } from 'lucide-react';
import { API_BASE, apiFetch, UserProfile } from '@/lib/api';

export default function DevelopersPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('demo@gridironpulse.io');
  const [password, setPassword] = useState('Gridiron2025!');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sampleResponse, setSampleResponse] = useState<string>('');

  useEffect(() => {
    const saved = localStorage.getItem('gp_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        // ignore
      }
    }
  }, []);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { email, password, name };
      const res = await apiFetch<{ accessToken: string; user: UserProfile }>(
        endpoint,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );
      localStorage.setItem('gp_token', res.accessToken);
      localStorage.setItem('gp_user', JSON.stringify(res.user));
      setUser(res.user);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleRotateKey() {
    const token = localStorage.getItem('gp_token');
    if (!token) return;
    const res = await apiFetch<{ apiKey: string; user: UserProfile }>(
      '/auth/api-key/rotate',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    localStorage.setItem('gp_user', JSON.stringify(res.user));
    setUser(res.user);
  }

  async function testEndpoint(path: string) {
    const data = await apiFetch<unknown>(path);
    setSampleResponse(JSON.stringify(data, null, 2).slice(0, 1400));
  }

  function logout() {
    localStorage.removeItem('gp_token');
    localStorage.removeItem('gp_user');
    setUser(null);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <Code2 className="h-6 w-6 text-emerald-400" /> Syndicate &amp; API
            Portal
          </h1>
          <p className="text-sm text-slate-400">
            Authenticate, manage your subscription tier &amp; API keys, and test
            live REST endpoints.
          </p>
        </div>
        <a
          href={`${API_BASE}/docs`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
        >
          Open Swagger / OpenAPI Docs ↗
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Account & API Key Panel */}
        <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-6 lg:col-span-5">
          {user ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-emerald-400">
                    Signed In · {user.tier}
                  </p>
                  <h2 className="text-lg font-bold text-white">{user.name}</h2>
                  <p className="text-xs text-slate-400">{user.email}</p>
                </div>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                    <KeyRound className="h-3.5 w-3.5 text-amber-300" /> API Key
                  </span>
                  <button
                    onClick={handleRotateKey}
                    className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" /> Rotate Key
                  </button>
                </div>
                <code className="mt-2 block break-all rounded bg-slate-900 p-2 text-xs text-emerald-300">
                  {user.apiKey || 'Upgrade to Syndicate or rotate to generate key'}
                </code>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAuth} className="space-y-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                    mode === 'login'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                    mode === 'register'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {mode === 'register' && (
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                />
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              />
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-500 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                {mode === 'login' ? 'Sign In (Demo Pre-filled)' : 'Register'}
              </button>
            </form>
          )}
        </div>

        {/* Interactive API Explorer */}
        <div className="rounded-xl border border-slate-800 bg-[#0e1628] p-6 lg:col-span-7">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            Interactive REST API Explorer
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              '/players?position=QB',
              '/teams?conference=AFC',
              '/matchups?status=LIVE',
              '/history?season=2024',
            ].map((ep) => (
              <button
                key={ep}
                onClick={() => testEndpoint(ep)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-emerald-300 hover:border-emerald-500/50"
              >
                GET {ep}
              </button>
            ))}
          </div>
          <pre className="mt-4 max-h-72 overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-4 text-xs text-slate-300">
            {sampleResponse ||
              '// Click an endpoint above to inspect live MongoDB-backed JSON'}
          </pre>
        </div>
      </div>
    </div>
  );
}
