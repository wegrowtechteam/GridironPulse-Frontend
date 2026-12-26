'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  FileUp,
  Lock,
  LogOut,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { API_BASE, UserProfile } from '@/lib/api';
import {
  AccessType,
  AdminReportsData,
  appendAuditLog,
  createAdminAccount,
  createAdminProduct,
  DATA_CENTER_CATEGORIES,
  DataCenterProduct,
  fetchAdminProducts,
  fetchAdminReports,
  fetchUserEntitlements,
  FileFormat,
  getCurrentUser,
  getLocalProducts,
  PlanTier,
  ProductStatus,
  PurchaseRecord,
  saveLocalProducts,
  TIER_LABELS,
  updateAdminProduct,
  updateUserEntitlement,
  uploadAdminProductFile,
  validateUploadFile,
} from '@/lib/data-center';

type AdminTab = 'products' | 'reports' | 'support';

export default function AdminDataCenterPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [adminAuthorized, setAdminAuthorized] = useState(false);
  const [adminEmail, setAdminEmail] = useState('admin@gridironpulse.io');
  const [adminPassword, setAdminPassword] = useState('AdminPulse2025!');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);
  const [uploadTargetId, setUploadTargetId] = useState('prod-1');
  const [tab, setTab] = useState<AdminTab>('products');

  const [products, setProducts] = useState<DataCenterProduct[]>([]);
  const [reports, setReports] = useState<AdminReportsData | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProductStatus>('ALL');
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Create / Edit Product Modal State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState('fantasy-redraft');
  const [formFormat, setFormFormat] = useState<FileFormat>('CSV');
  const [formAccess, setFormAccess] = useState<AccessType>('SUBSCRIPTION');
  const [formTier, setFormTier] = useState<PlanTier>('VARSITY');
  const [formPrice, setFormPrice] = useState('19');
  const [formVersion, setFormVersion] = useState('v2026.1');
  const [formOrder, setFormOrder] = useState('101');
  const [formFeatured, setFormFeatured] = useState(false);
  const [formPopular, setFormPopular] = useState(false);
  const [formNew, setFormNew] = useState(true);

  // User Support & Admin Account State
  const [supportEmail, setSupportEmail] = useState('demo@gridironpulse.io');
  const [supportProductId, setSupportProductId] = useState('prod-3');
  const [userGrants, setUserGrants] = useState<string[]>([]);
  const [userPurchases, setUserPurchases] = useState<PurchaseRecord[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');

  async function refreshAll() {
    const prodRes = await fetchAdminProducts();
    setProducts(prodRes.products);
    const rep = await fetchAdminReports();
    setReports(rep.reports);
    if (supportEmail.trim()) {
      const ent = await fetchUserEntitlements(supportEmail.trim());
      setUserGrants(ent.grants);
      setUserPurchases(ent.purchases);
    }
  }

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    const localAdmin =
      typeof window !== 'undefined' &&
      localStorage.getItem('gp_admin_session') === 'true';
    const isAdmin =
      localAdmin ||
      Boolean(
        u &&
          (u.role === 'ADMIN' ||
            u.tier === 'SYNDICATE' ||
            u.email.toLowerCase().includes('admin')),
      );
    setAdminAuthorized(isAdmin);
    refreshAll();
  }, []);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    const email = adminEmail.trim().toLowerCase();
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: adminPassword }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          accessToken: string;
          user: UserProfile;
        };
        if (
          data.user.role === 'ADMIN' ||
          data.user.tier === 'SYNDICATE' ||
          data.user.email.toLowerCase().includes('admin')
        ) {
          localStorage.setItem('gp_token', data.accessToken);
          localStorage.setItem('gp_user', JSON.stringify(data.user));
          localStorage.setItem('gp_admin_session', 'true');
          setUser(data.user);
          setAdminAuthorized(true);
          appendAuditLog(data.user.email, 'ADMIN_LOGIN', 'admin-panel', 'Authenticated via backend');
          refreshAll();
          return;
        }
        setLoginError('This account does not have Admin or Syndicate privileges.');
        return;
      }
    } catch {
      // fallback to local admin credentials check below
    } finally {
      setLoginBusy(false);
    }

    if (
      email === 'admin@gridironpulse.io' &&
      adminPassword === 'AdminPulse2025!'
    ) {
      const adminUser: UserProfile = {
        id: 'admin-local',
        email,
        name: 'GridironPulse Admin',
        tier: 'SYNDICATE',
        billingCycle: 'ANNUAL',
        apiKey: 'gp_admin_session',
        addOns: [],
      };
      localStorage.setItem('gp_user', JSON.stringify(adminUser));
      localStorage.setItem('gp_admin_session', 'true');
      setUser(adminUser);
      setAdminAuthorized(true);
      appendAuditLog(email, 'ADMIN_LOGIN', 'admin-panel', 'Authenticated via Admin Portal');
      refreshAll();
    } else {
      setLoginError(
        'Invalid admin credentials. Use admin@gridironpulse.io / AdminPulse2025! or an ADMIN account.',
      );
    }
  }

  function handleAdminLogout() {
    const actor = user?.email || 'admin@gridironpulse.io';
    appendAuditLog(actor, 'ADMIN_LOGOUT', 'admin-panel', 'Signed out');
    localStorage.removeItem('gp_admin_session');
    setAdminAuthorized(false);
  }

  function openCreate() {
    setEditingId(null);
    setFormTitle('');
    setFormDesc('');
    setFormCategory('fantasy-redraft');
    setFormFormat('CSV');
    setFormAccess('SUBSCRIPTION');
    setFormTier('VARSITY');
    setFormPrice('19');
    setFormVersion('v2026.1');
    setFormOrder(String(products.length + 1));
    setFormFeatured(false);
    setFormPopular(false);
    setFormNew(true);
    setShowForm(true);
  }

  function openEdit(p: DataCenterProduct) {
    setEditingId(p.id);
    setFormTitle(p.title);
    setFormDesc(p.description);
    setFormCategory(p.categorySlug);
    setFormFormat(p.fileType);
    setFormAccess(p.accessType);
    setFormTier(p.requiredTier);
    setFormPrice(String(p.oneTimePrice ?? 19));
    setFormVersion(p.version);
    setFormOrder(String(p.displayOrder));
    setFormFeatured(p.featured);
    setFormPopular(p.popular);
    setFormNew(p.isNew);
    setShowForm(true);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    const cat = DATA_CENTER_CATEGORIES.find((c) => c.slug === formCategory)!;
    const actor = user?.email || 'admin@gridironpulse.io';

    const payload = {
      title: formTitle.trim(),
      description: formDesc.trim(),
      categorySlug: formCategory,
      categoryName: cat.name,
      fileType: formFormat,
      accessType: formAccess,
      requiredTier: formAccess === 'FREE' ? 'ROOKIE' : formTier,
      oneTimePrice: formAccess === 'ONE_TIME' ? Number(formPrice) : undefined,
      version: formVersion.trim(),
      displayOrder: Number(formOrder) || 999,
      featured: formFeatured,
      popular: formPopular,
      isNew: formNew,
    };

    if (editingId) {
      await updateAdminProduct(editingId, payload);
    } else {
      await createAdminProduct(payload);
    }

    const current = getLocalProducts();
    if (editingId) {
      const updated = current.map((p) =>
        p.id === editingId
          ? {
              ...p,
              ...payload,
              supportedFormats: [payload.fileType],
              updatedAt: new Date().toISOString(),
            }
          : p,
      );
      saveLocalProducts(updated);
      appendAuditLog(actor, 'UPDATE_PRODUCT', editingId, payload.title);
      setBanner({ type: 'success', text: `Updated "${payload.title}".` });
    } else {
      const nextNum =
        current.reduce((max, p) => Math.max(max, p.assetNumber), 0) + 1;
      const newProduct: DataCenterProduct = {
        id: `prod-${Date.now()}`,
        assetNumber: nextNum,
        slug: `${nextNum}-${payload.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')}`,
        tags: [cat.shortName, payload.fileType],
        fileSize: '1.4 MB',
        status: 'PUBLISHED',
        downloadCount: 0,
        supportedFormats: [payload.fileType],
        updatedAt: new Date().toISOString(),
        ...payload,
      };
      saveLocalProducts([newProduct, ...current]);
      appendAuditLog(actor, 'CREATE_PRODUCT', newProduct.id, payload.title);
      setBanner({
        type: 'success',
        text: `Created & published "${payload.title}".`,
      });
    }
    setShowForm(false);
    refreshAll();
  }

  async function handleStatusChange(p: DataCenterProduct, status: ProductStatus) {
    const actor = user?.email || 'admin@gridironpulse.io';
    await updateAdminProduct(p.id, { status });
    const updated = getLocalProducts().map((item) =>
      item.id === p.id
        ? { ...item, status, updatedAt: new Date().toISOString() }
        : item,
    );
    saveLocalProducts(updated);
    appendAuditLog(actor, `SET_STATUS_${status}`, p.id, p.title);
    setBanner({
      type: 'success',
      text: `Set "${p.title}" status to ${status}.`,
    });
    refreshAll();
  }

  async function handleFileUpload(
    p: DataCenterProduct,
    file: File | undefined,
  ) {
    if (!file) return;
    const validationErr = validateUploadFile(file);
    if (validationErr) {
      setBanner({ type: 'error', text: validationErr });
      return;
    }

    const actor = user?.email || 'admin@gridironpulse.io';
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    const ext = file.name.split('.').pop()?.toUpperCase() || p.fileType;
    const nextVersion = `${p.version.split('.')[0]}.${
      (Number(p.version.split('.')[1]) || 0) + 1
    }`;

    const uploadRes = await uploadAdminProductFile(p.id, file, nextVersion);
    if (!uploadRes.ok) {
      setBanner({ type: 'error', text: uploadRes.message });
      return;
    }

    const updated = getLocalProducts().map((item) =>
      item.id === p.id
        ? {
            ...item,
            fileSize: sizeLabel,
            version: nextVersion,
            fileType: (ext === 'XLS' ? 'XLSX' : ext) as FileFormat,
            updatedAt: new Date().toISOString(),
          }
        : item,
    );
    saveLocalProducts(updated);
    appendAuditLog(
      actor,
      'REPLACE_FILE',
      p.id,
      `Uploaded ${file.name} (${sizeLabel}) -> ${nextVersion}`,
    );
    setBanner({
      type: 'success',
      text: `Replaced file for "${p.title}" (${nextVersion}, ${sizeLabel}). Storage path kept private.`,
    });
    refreshAll();
  }

  async function handleGrantRevoke(grant: boolean) {
    const actor = user?.email || 'admin@gridironpulse.io';
    const res = await updateUserEntitlement(
      supportEmail.trim(),
      supportProductId,
      grant,
      actor,
    );
    setBanner({
      type: res.ok ? 'success' : 'error',
      text: res.message,
    });
    refreshAll();
  }

  async function handleCreateAdmin(e: React.FormEvent) {
    e.preventDefault();
    const actor = user?.email || 'admin@gridironpulse.io';
    const res = await createAdminAccount({
      email: newAdminEmail.trim(),
      name: newAdminName.trim(),
      password: newAdminPassword,
    });
    appendAuditLog(actor, 'CREATE_ADMIN', newAdminEmail.trim(), res.message);
    setBanner({ type: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) {
      setNewAdminEmail('');
      setNewAdminName('');
      setNewAdminPassword('');
    }
    refreshAll();
  }

  if (!adminAuthorized) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10">
            <ShieldAlert className="h-6 w-6 text-amber-400" />
          </div>
          <h1 className="mt-3 text-xl font-bold text-white">
            Admin Login Required
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Sign in as an authorized administrator to upload datasets, manage
            products, and view audit reports.
          </p>
        </div>

        <form onSubmit={handleAdminLogin} className="mt-6 space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-300">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="admin@gridironpulse.io"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-300">
              Password
            </label>
            <input
              type="password"
              required
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {loginError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-rose-200">
              {loginError}
            </div>
          )}

          <button
            type="submit"
            disabled={loginBusy}
            className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {loginBusy ? 'Signing In...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-[11px] text-slate-400">
          <div>
            Default Admin: <code className="text-emerald-300">admin@gridironpulse.io</code>
          </div>
          <div className="mt-0.5">
            Password: <code className="text-emerald-300">AdminPulse2025!</code>
          </div>
        </div>
      </div>
    );
  }

  const visibleProducts = products
    .filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          String(p.assetNumber) === q
        );
      }
      return true;
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/data-center"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Data Center
          </Link>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-white">
            <ShieldCheck className="h-6 w-6 text-amber-400" />
            Data Center Admin Panel
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Actor: <strong className="text-slate-200">{user?.email || 'admin@gridironpulse.io'}</strong> · All sensitive actions are recorded in the audit log.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'products', label: 'Products & Files' },
              { id: 'reports', label: 'Downloads & Reports' },
              { id: 'support', label: 'User Access Support' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
          <button
            onClick={handleAdminLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs ${
            banner.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/30 text-rose-200'
          }`}
        >
          <span>{banner.text}</span>
          <button
            onClick={() => setBanner(null)}
            className="font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: PRODUCTS & FILES */}
      {tab === 'products' && (
        <div className="space-y-4">
          {/* Quick Upload Data Box */}
          <div className="flex flex-col gap-3 rounded-xl border border-sky-500/30 bg-sky-950/15 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <FileUp className="h-4 w-4 text-sky-400" />
                Upload or Replace Dataset File
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Supports PDF, CSV, XLS/XLSX, JSON, ZIP, TXT, and PARQUET (max 50 MB). Validates extension &amp; MIME type and increments version automatically.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={uploadTargetId}
                onChange={(e) => setUploadTargetId(e.target.value)}
                className="max-w-xs rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.assetNumber} {p.title} ({p.version})
                  </option>
                ))}
              </select>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-400">
                <FileUp className="h-4 w-4" /> Choose &amp; Upload File
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const target = products.find((p) => p.id === uploadTargetId);
                    if (target) handleFileUpload(target, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter products..."
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'ALL' | ProductStatus)
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200"
              >
                <option value="ALL">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="UNPUBLISHED">Unpublished</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" /> New Product
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSaveProduct}
              className="space-y-4 rounded-2xl border border-emerald-500/40 bg-slate-900 p-5"
            >
              <h2 className="text-base font-semibold text-white">
                {editingId ? 'Edit Product Metadata & Rules' : 'Create Product'}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Product title"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
                />
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  {DATA_CENTER_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <textarea
                  required
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Description"
                  rows={2}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-3"
                />
                <select
                  value={formFormat}
                  onChange={(e) => setFormFormat(e.target.value as FileFormat)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  {['PDF', 'CSV', 'XLSX', 'JSON', 'ZIP', 'TXT', 'PARQUET'].map(
                    (f) => (
                      <option key={f} value={f}>
                        Format: {f}
                      </option>
                    ),
                  )}
                </select>
                <select
                  value={formAccess}
                  onChange={(e) => setFormAccess(e.target.value as AccessType)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  <option value="FREE">Free</option>
                  <option value="SUBSCRIPTION">Subscription-Only</option>
                  <option value="ONE_TIME">One-Time Purchase</option>
                </select>
                {formAccess === 'SUBSCRIPTION' && (
                  <select
                    value={formTier}
                    onChange={(e) => setFormTier(e.target.value as PlanTier)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="ROOKIE">Rookie (Free)</option>
                    <option value="VARSITY">Varsity</option>
                    <option value="PRO_BETTOR">Pro Bettor</option>
                    <option value="SYNDICATE">Syndicate &amp; API</option>
                  </select>
                )}
                {formAccess === 'ONE_TIME' && (
                  <input
                    type="number"
                    min={1}
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="Price (USD)"
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                )}
                <input
                  value={formVersion}
                  onChange={(e) => setFormVersion(e.target.value)}
                  placeholder="Version (e.g. v2026.1)"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  value={formOrder}
                  onChange={(e) => setFormOrder(e.target.value)}
                  placeholder="Display order"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={formPopular}
                    onChange={(e) => setFormPopular(e.target.checked)}
                  />
                  Popular
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={formNew}
                    onChange={(e) => setFormNew(e.target.checked)}
                  />
                  Newly Added
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950"
                >
                  Save Product
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-950 text-slate-400">
                <tr>
                  <th className="px-3 py-2.5">Order / Asset</th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5">Format / Version</th>
                  <th className="px-3 py-2.5">Access</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {visibleProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-900/80">
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-white">
                        #{p.displayOrder} · {p.title}
                      </div>
                      <div className="mt-0.5 flex gap-1.5 text-[10px] text-slate-400">
                        {p.featured && (
                          <span className="inline-flex items-center gap-0.5 text-emerald-300">
                            <Sparkles className="h-2.5 w-2.5" /> Featured
                          </span>
                        )}
                        <span>{p.downloadCount} downloads</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-400">
                      {p.categoryName}
                    </td>
                    <td className="px-3 py-2.5">
                      {p.fileType} · {p.version} ({p.fileSize})
                    </td>
                    <td className="px-3 py-2.5">
                      {p.accessType === 'FREE'
                        ? 'Free'
                        : p.accessType === 'ONE_TIME'
                          ? `$${p.oneTimePrice ?? 15}`
                          : TIER_LABELS[p.requiredTier]}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          p.status === 'PUBLISHED'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : p.status === 'DRAFT'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() => openEdit(p)}
                          className="rounded border border-slate-700 px-2 py-1 text-[11px] hover:border-emerald-500"
                        >
                          Edit
                        </button>
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-sky-500/40 bg-sky-500/10 px-2 py-1 text-[11px] text-sky-300 hover:bg-sky-500/20">
                          <FileUp className="h-3 w-3" /> Upload
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(p, e.target.files?.[0])
                            }
                          />
                        </label>
                        {p.status !== 'PUBLISHED' ? (
                          <button
                            onClick={() => handleStatusChange(p, 'PUBLISHED')}
                            className="rounded border border-emerald-500/40 px-2 py-1 text-[11px] text-emerald-300"
                          >
                            Publish
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(p, 'UNPUBLISHED')}
                            className="rounded border border-amber-500/40 px-2 py-1 text-[11px] text-amber-300"
                          >
                            Unpublish
                          </button>
                        )}
                        {p.status !== 'ARCHIVED' && (
                          <button
                            onClick={() => handleStatusChange(p, 'ARCHIVED')}
                            className="inline-flex items-center gap-0.5 rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-400"
                          >
                            <Archive className="h-3 w-3" /> Archive
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REPORTS & AUDIT LOGS */}
      {tab === 'reports' && reports && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs text-slate-400">Total Downloads</div>
              <div className="mt-1 text-2xl font-bold text-white">
                {reports.totalDownloads.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs text-slate-400">One-Time Purchases</div>
              <div className="mt-1 text-2xl font-bold text-white">
                {reports.totalPurchases}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs text-slate-400">Direct Pass Revenue</div>
              <div className="mt-1 text-2xl font-bold text-emerald-400">
                ${reports.totalRevenue.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs text-slate-400">Catalog Status</div>
              <div className="mt-1 text-sm font-semibold text-white">
                {reports.publishedCount} Published · {reports.draftCount} Draft ·{' '}
                {reports.archivedCount} Archived
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <BarChart3 className="h-4 w-4 text-emerald-400" /> Top
                Downloaded Products
              </h3>
              <div className="mt-3 space-y-2">
                {reports.topProducts.map((tp) => (
                  <div
                    key={tp.productId}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                  >
                    <span className="truncate font-medium text-slate-200">
                      {tp.title}
                    </span>
                    <span className="shrink-0 text-emerald-300">
                      {tp.downloads} downloads
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h3 className="text-sm font-semibold text-white">
                Admin Audit Log ({reports.auditLogs.length})
              </h3>
              <div className="mt-3 space-y-2">
                {reports.auditLogs.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No admin mutations recorded in this session yet.
                  </p>
                ) : (
                  reports.auditLogs.slice(0, 10).map((aud) => (
                    <div
                      key={aud.id}
                      className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                    >
                      <div className="flex justify-between font-semibold text-slate-200">
                        <span>{aud.action}</span>
                        <span className="text-[10px] text-slate-400">
                          {aud.actorEmail}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {aud.target} — {aud.details}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: USER ACCESS SUPPORT */}
      {tab === 'support' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <UserCheck className="h-4 w-4 text-emerald-400" />
              Grant or Revoke Manual Entitlement
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">User Email</label>
                <input
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Product</label>
                <select
                  value={supportProductId}
                  onChange={(e) => setSupportProductId(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.assetNumber} {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => handleGrantRevoke(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  <CheckCircle2 className="h-4 w-4" /> Grant Access
                </button>
                <button
                  onClick={() => handleGrantRevoke(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 font-semibold text-rose-300 hover:bg-rose-500/20"
                >
                  <Lock className="h-4 w-4" /> Revoke Access
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-xs">
            <h3 className="text-base font-semibold text-white">
              Entitlement &amp; Purchase Record: {supportEmail}
            </h3>
            <div>
              <div className="font-semibold text-slate-300">
                Manual Admin Grants ({userGrants.length})
              </div>
              <p className="mt-1 text-slate-400">
                {userGrants.length > 0
                  ? userGrants.join(', ')
                  : 'No manual grants assigned.'}
              </p>
            </div>
            <div>
              <div className="font-semibold text-slate-300">
                One-Time Purchases ({userPurchases.length})
              </div>
              <div className="mt-1 space-y-1.5">
                {userPurchases.length === 0 ? (
                  <p className="text-slate-400">No one-time purchases found.</p>
                ) : (
                  userPurchases.map((pur) => (
                    <div
                      key={pur.id}
                      className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-300"
                    >
                      {pur.productTitle} — ${pur.amount} ({pur.paymentStatus})
                    </div>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleCreateAdmin}
              className="space-y-2.5 border-t border-slate-800 pt-4"
            >
              <div className="font-semibold text-white">
                Create New Admin Account
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  required
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="Admin email"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
                <input
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="Full name"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
                <input
                  required
                  type="password"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="Password"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-semibold text-amber-300 hover:bg-amber-500/25"
              >
                Create Admin
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
