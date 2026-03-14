import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Download, ExternalLink, ShoppingBag, TrendingUp, Percent, Package, Pencil, Trash2, RefreshCw, ListChecks } from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const COMMISSION_RATE = 10;
const capitalizeFirst = (value) => {
  const text = String(value || '').trim();
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
};
const statusLabel = (value) => String(value || '')
  .toLowerCase()
  .split('_')
  .filter(Boolean)
  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  .join(' ');

function EmptyState({ icon: Icon, title, sub, linkTo, linkLabel }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-12 text-center flex flex-col items-center">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#1E293B] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-slate-400" />
      </div>
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{sub}</p>
      {linkTo && (
        <Link to={linkTo} className="mt-4 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm inline-flex items-center gap-2">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

function PurchaseCard({ purchase }) {
  const project = purchase.projectId || {};
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex gap-4 items-start">
        <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 flex items-center justify-center shrink-0">
          <Package className="w-5 h-5 text-indigo-500" />
        </div>
        <div>
          <p className="text-base font-bold text-slate-900 dark:text-slate-100">{capitalizeFirst(project.title || 'Project')}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Purchased on {new Date(purchase.purchaseDate || purchase.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
          {project.category && (
            <span className="inline-block text-[10px] px-2 py-0.5 mt-1.5 rounded-full bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] text-slate-600 dark:text-slate-400 font-semibold">
              {capitalizeFirst(project.category)}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col items-start md:items-end gap-2">
        <p className="text-lg font-extrabold text-emerald-500">{formatPrice(purchase.amountPaid)}</p>
        <div className="flex items-center gap-2">
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer"
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1E293B] text-xs font-semibold inline-flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5" /> Repo
            </a>
          )}
          {project.filesBundleUrl && (
            <a href={project.filesBundleUrl} target="_blank" rel="noreferrer"
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Download
            </a>
          )}
          {!project.filesBundleUrl && !project.repoUrl && (
            <span className="text-xs text-slate-400 dark:text-slate-500">No files available</span>
          )}
        </div>
      </div>
    </div>
  );
}

function SaleCard({ sale }) {
  const project = sale.projectId || {};
  const commission = Math.round((sale.amountPaid || 0) * COMMISSION_RATE / 100);
  const earning = (sale.amountPaid || 0) - commission;
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex gap-4 items-start">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center shrink-0">
          <TrendingUp className="w-5 h-5 text-emerald-500" />
        </div>
        <div>
          <p className="text-base font-bold text-slate-900 dark:text-slate-100">{capitalizeFirst(project.title || 'Project')}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sold to <span className="font-semibold text-slate-700 dark:text-slate-200">{sale?.buyerId?.name || 'Buyer'}</span>
            {' · '}{new Date(sale.purchaseDate || sale.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
          {project.category && (
            <span className="inline-block text-[10px] px-2 py-0.5 mt-1.5 rounded-full bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] text-slate-600 dark:text-slate-400 font-semibold">
              {capitalizeFirst(project.category)}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col items-start md:items-end gap-1">
        <p className="text-lg font-extrabold text-emerald-500">{formatPrice(earning)} <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">earned</span></p>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Percent className="w-3 h-3" />
          <span>Total: {formatPrice(sale.amountPaid)} · Commission: {formatPrice(commission)}</span>
        </div>
      </div>
    </div>
  );
}

export default function MyPurchases() {
  const { user } = useAuth();
  const isDeveloper = user?.role === 'DEVELOPER';
  const [tab, setTab] = useState('purchases');

  const [loadingPurchases, setLoadingPurchases] = useState(true);
  const [loadingSales, setLoadingSales] = useState(true);
  const [loadingListings, setLoadingListings] = useState(true);
  const [purchases, setPurchases] = useState([]);
  const [sales, setSales] = useState([]);
  const [listings, setListings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [actioningId, setActioningId] = useState('');

  useEffect(() => {
    let active = true;
    marketplaceApi.myPurchases()
      .then((r) => active && setPurchases(r?.data || []))
      .catch(() => active && setPurchases([]))
      .finally(() => active && setLoadingPurchases(false));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isDeveloper) { setLoadingSales(false); return; }
    let active = true;
    Promise.all([
      marketplaceApi.mySales(),
      marketplaceApi.myProjects(),
    ])
      .then(([salesRes, listingsRes]) => {
        if (!active) return;
        setSales(salesRes?.data || []);
        setListings(listingsRes?.data || []);
      })
      .catch(() => {
        if (!active) return;
        setSales([]);
        setListings([]);
      })
      .finally(() => {
        if (!active) return;
        setLoadingSales(false);
        setLoadingListings(false);
      });
    return () => { active = false; };
  }, [isDeveloper]);

  const filteredListings = useMemo(() => {
    if (statusFilter === 'ALL') return listings;
    return listings.filter((item) => item.status === statusFilter);
  }, [listings, statusFilter]);

  const onDeleteListing = async (projectId) => {
    if (!window.confirm('Delete this project listing?')) return;
    setActioningId(projectId);
    try {
      await marketplaceApi.deleteProject(projectId);
      setListings((prev) => prev.filter((item) => item._id !== projectId));
    } catch (error) {
      alert(error.message || 'Failed to delete project');
    } finally {
      setActioningId('');
    }
  };

  const onResubmitListing = async (projectId) => {
    setActioningId(projectId);
    try {
      const res = await marketplaceApi.resubmitProject(projectId);
      setListings((prev) => prev.map((item) => item._id === projectId ? (res?.data || { ...item, status: 'PENDING_APPROVAL' }) : item));
    } catch (error) {
      alert(error.message || 'Failed to resubmit project');
    } finally {
      setActioningId('');
    }
  };

  const totalEarned = sales.reduce((sum, s) => {
    const commission = Math.round((s.amountPaid || 0) * COMMISSION_RATE / 100);
    return sum + (s.amountPaid - commission);
  }, 0);
  const totalSpent = purchases.reduce((sum, p) => sum + (p.amountPaid || 0), 0);

  return (
    <div className="space-y-6">
      {/* Stats banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Purchased</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{purchases.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Total Spent</p>
          <p className="text-2xl font-black text-indigo-500 mt-1">{formatPrice(totalSpent)}</p>
        </div>
        {isDeveloper && (
          <>
            <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Total Sales</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{sales.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Total Earned</p>
              <p className="text-2xl font-black text-emerald-500 mt-1">{formatPrice(totalEarned)}</p>
            </div>
          </>
        )}
      </div>

      {/* Tab selector */}
      {isDeveloper && (
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#1E293B] w-fit border border-slate-200 dark:border-[#2A3446]">
          <button onClick={() => setTab('purchases')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'purchases' ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
            <ShoppingBag className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />
            My Purchases
          </button>
          <button onClick={() => setTab('sales')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'sales' ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
            <TrendingUp className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />
            My Sales
          </button>
          <button onClick={() => setTab('listings')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'listings' ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
            <ListChecks className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />
            My Listings
          </button>
        </div>
      )}

      {/* Tab content */}
      {tab === 'purchases' && (
        loadingPurchases ? (
          <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 flex items-center justify-center text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading purchases...
          </div>
        ) : purchases.length === 0 ? (
          <EmptyState icon={ShoppingBag} title="No purchases yet" sub="Browse the marketplace and buy your first project." linkTo="/marketplace/projects" linkLabel="Browse Marketplace" />
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">My Purchases</h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{purchases.length} item(s)</span>
            </div>
            {purchases.map((p) => <PurchaseCard key={p._id} purchase={p} />)}
          </div>
        )
      )}

      {tab === 'sales' && isDeveloper && (
        loadingSales ? (
          <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 flex items-center justify-center text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading sales...
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">My Sales</h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{sales.length} sale(s)</span>
            </div>
            {sales.length === 0 ? (
              <EmptyState icon={TrendingUp} title="No sales yet" sub="Submit your projects to the marketplace and start earning." linkTo="/marketplace/sell" linkLabel="Sell a Project" />
            ) : (
              <div className="space-y-3">
                {sales.map((s) => <SaleCard key={s._id} sale={s} />)}
              </div>
            )}
          </div>
        )
      )}

      {tab === 'listings' && isDeveloper && (
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">My Listings</h3>
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="ALL">All</option>
                <option value="PENDING_APPROVAL">Pending</option>
                <option value="ACTIVE">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="DISABLED">Disabled</option>
              </select>
              <Link to="/marketplace/sell" className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold">+ New</Link>
            </div>
          </div>

          {loadingListings ? (
            <div className="p-6 text-sm text-slate-500"><Loader2 className="w-4 h-4 inline animate-spin mr-2" />Loading listings...</div>
          ) : filteredListings.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No listings in selected status.</p>
          ) : (
            <div className="space-y-3">
              {filteredListings.map((item) => {
                const moderationReason = item?.moderation?.reason || '';
                const isRejected = item.status === 'REJECTED';
                const isPending = item.status === 'PENDING_APPROVAL';
                return (
                  <div key={item._id} className="rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] p-4">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{capitalizeFirst(item.title || 'Project')}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{capitalizeFirst(item.category || 'General')} · {formatPrice(item.price)}</p>
                        <div className="mt-1.5 inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold border border-slate-200 dark:border-[#2A3446] text-slate-600 dark:text-slate-300 bg-white dark:bg-[#111827]">
                          {statusLabel(item.status)}
                        </div>
                        {isRejected && moderationReason && (
                          <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">Reason: {moderationReason}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/marketplace/sell?projectId=${item._id}`}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#2A3446] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#1E293B] inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Update
                        </Link>
                        {(isRejected || item.status === 'DISABLED') && (
                          <button
                            disabled={actioningId === item._id}
                            onClick={() => onResubmitListing(item._id)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            {actioningId === item._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />} Resubmit
                          </button>
                        )}
                        {!isPending && (
                          <button
                            disabled={actioningId === item._id}
                            onClick={() => onDeleteListing(item._id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            {actioningId === item._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />} Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

