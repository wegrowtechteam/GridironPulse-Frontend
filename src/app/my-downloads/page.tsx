'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  FolderOpen,
} from 'lucide-react';
import { UserProfile } from '@/lib/api';
import {
  DataCenterProduct,
  DownloadLogEntry,
  fetchMyDownloads,
  getCurrentUser,
  requestSecureDownload,
  TIER_LABELS,
} from '@/lib/data-center';

export default function MyDownloadsPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [accessible, setAccessible] = useState<DataCenterProduct[]>([]);
  const [history, setHistory] = useState<DownloadLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function load() {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setLoading(true);
    try {
      const res = await fetchMyDownloads(currentUser);
      setAccessible(res.accessibleProducts);
      setHistory(res.history);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDownload(product: DataCenterProduct) {
    setBusyId(product.id);
    setToast(null);
    try {
      const res = await requestSecureDownload(product, user);
      if (res.ok && res.signedUrl) {
        const a = document.createElement('a');
        a.href = res.signedUrl;
        a.download = `${product.slug}.${product.fileType.toLowerCase()}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setToast(`Downloaded ${product.title} (${product.version}).`);
        await load();
      } else {
        setToast(res.message);
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/data-center"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Data Center
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-white">My Downloads</h1>
          <p className="mt-1 text-sm text-slate-400">
            View your eligible or purchased datasets, current file versions, and
            download history.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-slate-300">
          Signed in as:{' '}
          <span className="font-semibold text-white">
            {user ? `${user.email} (${TIER_LABELS[user.tier]})` : 'Guest (Free assets only)'}
          </span>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
          {toast}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-900/70" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Eligible Assets */}
          <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <FileCheck2 className="h-4 w-4 text-emerald-400" />
                Accessible &amp; Purchased Assets ({accessible.length})
              </h2>
            </div>

            {accessible.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-8 text-center">
                <FolderOpen className="mx-auto h-7 w-7 text-slate-500" />
                <p className="mt-2 text-sm text-slate-300">
                  No eligible assets found for your current plan.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {accessible.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/data-center/${item.slug}`}
                        className="block truncate text-sm font-semibold text-white hover:text-emerald-300"
                      >
                        #{item.assetNumber} {item.title}
                      </Link>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        <span>{item.categoryName}</span>
                        <span>•</span>
                        <span>{item.fileType}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> {item.version}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDownload(item)}
                      disabled={busyId === item.id}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {busyId === item.id ? 'Preparing...' : 'Download'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Download History */}
          <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Clock className="h-4 w-4 text-sky-400" />
              Download History ({history.length})
            </h2>

            {history.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-6 text-center text-xs text-slate-400">
                No downloads recorded yet. Download any asset from the Data
                Center to see your history here.
              </div>
            ) : (
              <div className="space-y-2.5">
                {history.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
                  >
                    <Link
                      href={`/data-center/${log.productSlug}`}
                      className="font-semibold text-slate-100 hover:text-emerald-300"
                    >
                      {log.productTitle}
                    </Link>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        {log.fileType} · {log.fileVersion}
                      </span>
                      <span>
                        {new Date(log.downloadedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
