'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  FolderKanban,
  Lock,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { UserProfile } from '@/lib/api';
import {
  canUserAccessProduct,
  DataCenterCategory,
  DataCenterProduct,
  fetchDataCenterLanding,
  fetchDataCenterProducts,
  FileFormat,
  getCurrentUser,
  TIER_LABELS,
} from '@/lib/data-center';

const FILE_FORMATS: Array<'ALL' | FileFormat> = [
  'ALL',
  'PDF',
  'CSV',
  'XLSX',
  'JSON',
  'ZIP',
  'TXT',
  'PARQUET',
];

function formatBadgeColor(fmt: FileFormat): string {
  switch (fmt) {
    case 'PDF':
      return 'border-rose-500/30 bg-rose-500/10 text-rose-300';
    case 'CSV':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
    case 'XLSX':
      return 'border-teal-500/30 bg-teal-500/10 text-teal-300';
    case 'PARQUET':
    case 'JSON':
      return 'border-sky-500/30 bg-sky-500/10 text-sky-300';
    default:
      return 'border-amber-500/30 bg-amber-500/10 text-amber-300';
  }
}

export default function DataCenterPage() {
  const [categories, setCategories] = useState<DataCenterCategory[]>([]);
  const [products, setProducts] = useState<DataCenterProduct[]>([]);
  const [landingFeatured, setLandingFeatured] = useState<DataCenterProduct[]>([]);
  const [landingNewest, setLandingNewest] = useState<DataCenterProduct[]>([]);
  const [landingPopular, setLandingPopular] = useState<DataCenterProduct[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'live' | 'catalog'>('catalog');

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [fileType, setFileType] = useState<'ALL' | FileFormat>('ALL');
  const [accessFilter, setAccessFilter] = useState<'ALL' | 'FREE' | 'PAID'>(
    'ALL',
  );
  const [tierFilter, setTierFilter] = useState<string>('ALL');

  useEffect(() => {
    setUser(getCurrentUser());
    let active = true;
    setLoading(true);
    Promise.all([
      fetchDataCenterLanding(),
      fetchDataCenterProducts({ includeUnpublished: false }),
    ])
      .then(([landingRes, prodRes]) => {
        if (!active) return;
        setCategories(landingRes.categories);
        setLandingFeatured(landingRes.featured);
        setLandingNewest(landingRes.newest);
        setLandingPopular(landingRes.popular);
        setProducts(prodRes.products);
        setDataSource(prodRes.source);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError((err as Error).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'ALL' && p.categorySlug !== selectedCategory)
        return false;
      if (
        fileType !== 'ALL' &&
        p.fileType !== fileType &&
        !(p.supportedFormats ?? [p.fileType]).includes(fileType)
      ) {
        return false;
      }
      if (accessFilter === 'FREE' && p.accessType !== 'FREE') return false;
      if (accessFilter === 'PAID' && p.accessType === 'FREE') return false;
      if (tierFilter !== 'ALL' && p.requiredTier !== tierFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          String(p.assetNumber) === q ||
          p.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [
    products,
    selectedCategory,
    fileType,
    accessFilter,
    tierFilter,
    search,
  ]);

  const featuredAssets = useMemo(
    () =>
      landingFeatured.length > 0
        ? landingFeatured
        : products.filter((p) => p.featured).slice(0, 4),
    [landingFeatured, products],
  );
  const newestAssets = useMemo(
    () =>
      landingNewest.length > 0
        ? landingNewest
        : products.filter((p) => p.isNew).slice(0, 4),
    [landingNewest, products],
  );
  const popularAssets = useMemo(
    () =>
      landingPopular.length > 0
        ? landingPopular
        : [...products]
            .sort((a, b) => b.downloadCount - a.downloadCount)
            .slice(0, 4),
    [landingPopular, products],
  );

  const hasActiveFilters =
    selectedCategory !== 'ALL' ||
    search.trim() !== '' ||
    fileType !== 'ALL' ||
    accessFilter !== 'ALL' ||
    tierFilter !== 'ALL';

  function resetFilters() {
    setSelectedCategory('ALL');
    setSearch('');
    setFileType('ALL');
    setAccessFilter('ALL');
    setTierFilter('ALL');
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              <Database className="h-3.5 w-3.5" /> Data Center
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-300">
              {products.length} Curated NFL Assets
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[11px] text-slate-400">
              {dataSource === 'live' ? 'Live API' : 'Catalog Mode'}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Downloadable NFL Analytics &amp; Datasets
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Discover, preview, and securely download play-by-play archives,
            fantasy cheat sheets, dynasty trackers, prop hit-rate workbooks, and
            API starter kits based on your subscription tier.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300">
            Plan:{' '}
            <span className="font-semibold text-emerald-400">
              {user ? TIER_LABELS[user.tier] : 'Guest (Rookie)'}
            </span>
          </div>
          <Link
            href="/my-downloads"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Download className="h-4 w-4" /> My Downloads
          </Link>
          <Link
            href="/admin/data-center"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600"
          >
            <Shield className="h-4 w-4 text-amber-400" /> Admin Panel
          </Link>
        </div>
      </div>

      {/* Category Tiles */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
            <FolderKanban className="h-4 w-4 text-emerald-400" /> Browse Six
            Product Categories
          </h2>
          {selectedCategory !== 'ALL' && (
            <button
              onClick={() => setSelectedCategory('ALL')}
              className="text-xs font-medium text-emerald-400 hover:underline"
            >
              Show All Categories
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() =>
                  setSelectedCategory(active ? 'ALL' : cat.slug)
                }
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                    {cat.code}. {cat.assetRange}
                  </span>
                  <span className="text-xs text-slate-400">
                    {cat.assetCount} assets
                  </span>
                </div>
                <h3 className="mt-2 font-semibold text-white">{cat.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                  {cat.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Spotlight Strips when browsing unfiltered */}
      {!hasActiveFilters && !loading && !error && (
        <section className="grid gap-4 lg:grid-cols-3">
          {[
            {
              title: 'Featured Assets',
              icon: Sparkles,
              items: featuredAssets,
              accent: 'text-emerald-400',
            },
            {
              title: 'Newest Uploads',
              icon: FileText,
              items: newestAssets,
              accent: 'text-sky-400',
            },
            {
              title: 'Popular Downloads',
              icon: TrendingUp,
              items: popularAssets,
              accent: 'text-amber-400',
            },
          ].map((strip) => (
            <div
              key={strip.title}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
            >
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <strip.icon className={`h-4 w-4 ${strip.accent}`} />
                {strip.title}
              </h3>
              <div className="mt-3 space-y-2">
                {strip.items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/data-center/${item.slug}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-xs transition hover:border-emerald-500/40"
                  >
                    <span className="truncate font-medium text-slate-200">
                      #{item.assetNumber} {item.title}
                    </span>
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${formatBadgeColor(
                        item.fileType,
                      )}`}
                    >
                      {item.fileType}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Search & Filters */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by asset name, #, or keyword (e.g. EPA, PPR, Prop)..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <select
            value={fileType}
            onChange={(e) => setFileType(e.target.value as 'ALL' | FileFormat)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            {FILE_FORMATS.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt === 'ALL' ? 'All File Types' : fmt}
              </option>
            ))}
          </select>

          <select
            value={accessFilter}
            onChange={(e) =>
              setAccessFilter(e.target.value as 'ALL' | 'FREE' | 'PAID')
            }
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Access (Free &amp; Paid)</option>
            <option value="FREE">Free Only</option>
            <option value="PAID">Paid / Subscription</option>
          </select>

          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Subscription Tiers</option>
            <option value="ROOKIE">Rookie (Free)</option>
            <option value="VARSITY">Varsity</option>
            <option value="PRO_BETTOR">Pro Bettor</option>
            <option value="SYNDICATE">Syndicate &amp; API</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5" /> Showing{' '}
            <strong className="text-slate-200">{filteredProducts.length}</strong>{' '}
            of {products.length} assets
          </span>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="font-medium text-emerald-400 hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>
      </section>

      {/* Compliance Notice for Betting Category */}
      {(selectedCategory === 'ALL' || selectedCategory === 'betting-props') && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            <strong>Informational &amp; Entertainment Notice:</strong> Sports
            betting and prop analytics datasets are provided strictly for
            informational and entertainment purposes. GridironPulse does not
            accept wagers. Need help? Call{' '}
            <span className="font-semibold">1-800-GAMBLER</span>.
          </p>
        </div>
      )}

      {/* States: Loading / Error / Empty / Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-6 text-rose-200">
          <h3 className="font-semibold">Failed to load Data Center</h3>
          <p className="mt-1 text-sm text-rose-300">{error}</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-10 text-center">
          <FileSpreadsheet className="mx-auto h-8 w-8 text-slate-500" />
          <h3 className="mt-3 font-semibold text-white">
            No matching datasets found
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Try clearing your search query or adjusting the category and format
            filters.
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const access = canUserAccessProduct(product, user);
            return (
              <Link
                key={product.id}
                href={`/data-center/${product.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-emerald-500/50 hover:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-400">
                      #{product.assetNumber} · {product.categoryName}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-bold ${formatBadgeColor(
                        product.fileType,
                      )}`}
                    >
                      {(product.supportedFormats ?? [product.fileType]).join(' / ')}
                    </span>
                  </div>

                  <h3 className="mt-2 font-semibold text-white transition group-hover:text-emerald-300">
                    {product.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                    {product.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs">
                  <div className="flex items-center gap-2 text-slate-400">
                    <span>{product.fileSize}</span>
                    <span>•</span>
                    <span>{product.version}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {access.allowed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        {product.accessType === 'FREE' ? 'Free' : 'Unlocked'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                        <Lock className="h-3 w-3" />
                        {product.accessType === 'ONE_TIME'
                          ? `$${product.oneTimePrice ?? 15} Pass`
                          : TIER_LABELS[product.requiredTier]}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
