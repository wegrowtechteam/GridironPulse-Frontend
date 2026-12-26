'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  FileText,
  HardDrive,
  Lock,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { UserProfile } from '@/lib/api';
import {
  canUserAccessProduct,
  DataCenterProduct,
  fetchProductBySlug,
  fetchProductPreview,
  getCurrentUser,
  ProductPreviewData,
  purchaseOneTimeProduct,
  requestSecureDownload,
  TIER_LABELS,
} from '@/lib/data-center';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [product, setProduct] = useState<DataCenterProduct | null>(null);
  const [preview, setPreview] = useState<ProductPreviewData | null>(null);
  const [serverHasAccess, setServerHasAccess] = useState<boolean | undefined>(
    undefined,
  );
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setUser(getCurrentUser());
    if (!slug) return;
    setLoading(true);
    fetchProductBySlug(slug)
      .then(async (res) => {
        setProduct(res.product);
        setServerHasAccess(res.hasAccess);
        if (res.product) {
          const prev =
            res.product.preview || (await fetchProductPreview(res.product.id));
          setPreview(prev);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleSecureDownload() {
    if (!product) return;
    setDownloading(true);
    setStatusMsg(null);
    try {
      const res = await requestSecureDownload(product, user);
      if (!res.ok || !res.signedUrl) {
        setStatusMsg({ type: 'error', text: res.message });
        return;
      }
      const anchor = document.createElement('a');
      anchor.href = res.signedUrl;
      anchor.download = `${product.slug}.${product.fileType.toLowerCase()}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setStatusMsg({
        type: 'success',
        text: `${res.message} (Link expires in ${res.expiresInSeconds ?? 120}s).`,
      });
    } finally {
      setDownloading(false);
    }
  }

  async function handleOneTimePurchase() {
    if (!product || !user) return;
    const res = await purchaseOneTimeProduct(product, user);
    setStatusMsg({
      type: res.ok ? 'success' : 'error',
      text: res.message,
    });
    if (res.ok) {
      setServerHasAccess(true);
      setProduct({ ...product });
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-44 animate-pulse rounded-lg bg-slate-900/70" />
        <div className="h-56 animate-pulse rounded-2xl bg-slate-900/70" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-900/70" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">
        <h1 className="text-xl font-bold text-white">Asset Not Found</h1>
        <p className="mt-2 text-sm text-slate-400">
          The requested Data Center product could not be located.
        </p>
        <Link
          href="/data-center"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Data Center
        </Link>
      </div>
    );
  }

  const localAccess = canUserAccessProduct(product, user);
  const access =
    serverHasAccess !== undefined
      ? {
          allowed: serverHasAccess,
          reason: serverHasAccess
            ? 'Verified by backend entitlement check'
            : localAccess.reason,
        }
      : localAccess;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/data-center"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Data Center
        </Link>
        <Link
          href="/my-downloads"
          className="text-xs font-semibold text-emerald-400 hover:underline"
        >
          Go to My Downloads →
        </Link>
      </div>

      {/* Main Overview Card */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-slate-800 px-2.5 py-1 font-semibold text-emerald-300">
              Asset #{product.assetNumber}
            </span>
            <span className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300">
              {product.categoryName}
            </span>
            <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-semibold text-sky-300">
              {(product.supportedFormats ?? [product.fileType]).join(' / ')}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {product.title}
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            {product.description}
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <HardDrive className="h-3.5 w-3.5" /> File Size &amp; Version
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                {product.fileSize} · {product.version}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Calendar className="h-3.5 w-3.5" /> Last Updated
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                {new Date(product.updatedAt).toLocaleDateString()}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <FileText className="h-3.5 w-3.5" /> Access Requirement
              </div>
              <div className="mt-1 text-sm font-semibold text-emerald-300">
                {product.accessType === 'FREE'
                  ? 'Free (Rookie+)'
                  : product.accessType === 'ONE_TIME'
                    ? `$${product.oneTimePrice ?? 15} One-Time`
                    : TIER_LABELS[product.requiredTier]}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Tag className="h-3.5 w-3.5 text-slate-500" />
            {product.tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-slate-800 bg-slate-950 px-2.5 py-0.5 text-[11px] text-slate-400"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Access / Download / Purchase Box */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              Entitlement &amp; Secure Download
            </div>

            {access.allowed ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <div className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Access Verified
                </div>
                <p className="mt-1 text-emerald-300/90">{access.reason}</p>
              </div>
            ) : (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Lock className="h-4 w-4 text-amber-400" />
                  Access Denied / Upgrade Required
                </div>
                <p className="mt-1 text-amber-300/90">{access.reason}</p>
              </div>
            )}

            <p className="text-[11px] text-slate-400">
              Downloads are served via short-lived signed URLs after
              server-side authentication and entitlement verification.
            </p>
          </div>

          <div className="mt-5 space-y-2.5">
            {access.allowed ? (
              <button
                onClick={handleSecureDownload}
                disabled={downloading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {downloading
                  ? 'Verifying & Issuing URL...'
                  : `Download ${product.fileType} (${product.fileSize})`}
              </button>
            ) : !user ? (
              <Link
                href="/developers"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Sign In to Continue
              </Link>
            ) : product.accessType === 'ONE_TIME' ? (
              <button
                onClick={handleOneTimePurchase}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
              >
                <CreditCard className="h-4 w-4" />
                Unlock One-Time Pass (${product.oneTimePrice ?? 15})
              </button>
            ) : (
              <Link
                href="/pricing"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Upgrade to {TIER_LABELS[product.requiredTier]}
              </Link>
            )}

            {statusMsg && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs ${
                  statusMsg.type === 'success'
                    ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                }`}
              >
                {statusMsg.text}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Safe Preview Section */}
      {preview && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Eye className="h-4 w-4 text-sky-400" /> Safe Sample Preview
            </h2>
            <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-0.5 text-[11px] text-slate-400">
              {preview.type === 'TABLE'
                ? 'Sample Rows Only'
                : preview.type === 'PDF_WATERMARK'
                  ? 'Watermarked Preview'
                  : 'Truncated Snippet'}
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-400">
            {preview.watermarkNotice}
          </p>

          {preview.type === 'TABLE' && preview.columns && (
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400">
                  <tr>
                    {preview.columns.map((col) => (
                      <th key={col} className="px-3 py-2 font-semibold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-900/40 text-slate-200">
                  {(preview.rows || []).map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {preview.excerpt && (
            <div className="relative mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-4">
              <div className="pointer-events-none select-none text-[10px] font-bold uppercase tracking-[0.25em] text-slate-700">
                GRIDIRONPULSE PREVIEW · DO NOT REDISTRIBUTE
              </div>
              <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-slate-300">
                {preview.excerpt}
              </pre>
            </div>
          )}
        </section>
      )}

      {/* Betting Compliance Notice if Category C */}
      {product.categorySlug === 'betting-props' && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            For informational and entertainment purposes only. GridironPulse
            does not accept wagers. Responsible Gaming Helpline:{' '}
            <strong>1-800-GAMBLER</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
