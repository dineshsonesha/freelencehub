import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, ListChecks, Loader2, Search, ShoppingBag, TrendingUp, Trash2, RefreshCw, Pencil } from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { normalizeMediaUrl } from '../../utils/mediaUrl';

const COMMISSION_RATE = 10;

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
};

const statusClass = (status) => {
  if (status === 'ACTIVE') return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  if (status === 'PENDING_APPROVAL') return 'text-amber-300 bg-amber-500/10 border-amber-500/30';
  if (status === 'REJECTED') return 'text-rose-300 bg-rose-500/10 border-rose-500/30';
  return 'text-slate-300 bg-slate-500/10 border-slate-500/30';
};

export default function MyPurchases() {
  const { user } = useAuth();
  const isDeveloper = user?.role === 'DEVELOPER';

  const [tab, setTab] = useState('purchases');
  const [loading, setLoading] = useState({ purchases: true, sales: true, listings: true });
  const [purchases, setPurchases] = useState([]);
  const [sales, setSales] = useState([]);
  const [listings, setListings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchText, setSearchText] = useState('');
  const [actioningId, setActioningId] = useState('');

  useEffect(() => {
    let active = true;
    marketplaceApi.myPurchases()
      .then((res) => {
        if (!active) return;
        setPurchases(res?.data || []);
      })
      .catch(() => {
        if (!active) return;
        setPurchases([]);
      })
      .finally(() => active && setLoading((prev) => ({ ...prev, purchases: false })));

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isDeveloper) {
      setLoading((prev) => ({ ...prev, sales: false, listings: false }));
      return;
    }

    let active = true;
    Promise.all([marketplaceApi.mySales(), marketplaceApi.myProjects()])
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
        setLoading((prev) => ({ ...prev, sales: false, listings: false }));
      });

    return () => { active = false; };
  }, [isDeveloper]);

  const totals = useMemo(() => {
    const totalSpent = purchases.reduce((sum, item) => sum + (item.amountPaid || 0), 0);
    const totalEarned = sales.reduce((sum, item) => {
      const paid = item.amountPaid || 0;
      const commission = Math.round((paid * COMMISSION_RATE) / 100);
      return sum + (paid - commission);
    }, 0);
    return {
      totalSpent,
      totalEarned,
      purchasesCount: purchases.length,
      salesCount: sales.length,
    };
  }, [purchases, sales]);

  const normalizedSearch = searchText.trim().toLowerCase();

  const filteredPurchases = useMemo(() => {
    if (!normalizedSearch) return purchases;
    return purchases.filter((item) => {
      const project = item.projectId || {};
      const row = [project.title, project.category, item?.buyerId?.name].filter(Boolean).join(' ').toLowerCase();
      return row.includes(normalizedSearch);
    });
  }, [purchases, normalizedSearch]);

  const filteredSales = useMemo(() => {
    if (!normalizedSearch) return sales;
    return sales.filter((item) => {
      const project = item.projectId || {};
      const row = [project.title, project.category, item?.buyerId?.name].filter(Boolean).join(' ').toLowerCase();
      return row.includes(normalizedSearch);
    });
  }, [sales, normalizedSearch]);

  const filteredListings = useMemo(() => {
    let rows = listings;
    if (statusFilter !== 'ALL') rows = rows.filter((item) => item.status === statusFilter);
    if (!normalizedSearch) return rows;
    return rows.filter((item) => [item.title, item.category].filter(Boolean).join(' ').toLowerCase().includes(normalizedSearch));
  }, [listings, statusFilter, normalizedSearch]);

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

  const renderLoading = (text) => (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 flex items-center justify-center text-slate-500 dark:text-slate-300">
      <Loader2 className="w-5 h-5 animate-spin mr-2" /> {text}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Purchased</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white mt-1">{totals.purchasesCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Spent</p>
          <p className="text-4xl font-black text-indigo-500 mt-1">{formatPrice(totals.totalSpent)}</p>
        </div>
        {isDeveloper ? (
          <>
            <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Sales</p>
              <p className="text-4xl font-black text-slate-900 dark:text-white mt-1">{totals.salesCount}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Earned</p>
              <p className="text-4xl font-black text-emerald-500 mt-1">{formatPrice(totals.totalEarned)}</p>
            </div>
          </>
        ) : null}
      </div>

      {isDeveloper ? (
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] w-fit">
          <button
            onClick={() => setTab('purchases')}
            className={`px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 ${tab === 'purchases' ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <ShoppingBag className="w-4 h-4" /> My Purchases
          </button>
          <button
            onClick={() => setTab('sales')}
            className={`px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 ${tab === 'sales' ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <TrendingUp className="w-4 h-4" /> My Sales
          </button>
          <button
            onClick={() => setTab('listings')}
            className={`px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 ${tab === 'listings' ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <ListChecks className="w-4 h-4" /> My Listings
          </button>
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden">
        <div className="p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between border-b border-slate-200 dark:border-[#2A3446] bg-slate-50/50 dark:bg-[#0F172A]/70">
          <div className="relative w-full md:flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder={tab === 'sales' ? 'Search projects, buyers, or categories...' : 'Search projects or categories...'}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-300 dark:border-[#2A3446] text-sm"
            />
          </div>

          {tab === 'listings' ? (
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="px-3 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-300 dark:border-[#2A3446] text-sm font-semibold"
              >
                <option value="ALL">All Status</option>
                <option value="PENDING_APPROVAL">Pending</option>
                <option value="ACTIVE">Active</option>
                <option value="REJECTED">Rejected</option>
                <option value="DISABLED">Disabled</option>
              </select>
              <Link to="/marketplace/sell" className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm">+ New</Link>
            </div>
          ) : null}
        </div>

        {tab === 'purchases' && (
          loading.purchases ? renderLoading('Loading purchases...') : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50/80 dark:bg-[#13203A] text-slate-500 dark:text-slate-400 uppercase text-xs tracking-wider">
                    <tr>
                      <th className="text-left py-3 px-4">Project</th>
                      <th className="text-left py-3 px-4">Category</th>
                      <th className="text-left py-3 px-4">Date</th>
                      <th className="text-left py-3 px-4">Amount</th>
                      <th className="text-left py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPurchases.map((item) => {
                      const project = item.projectId || {};
                      const zipUrl = normalizeMediaUrl(project.filesBundleUrl);
                      return (
                        <tr key={item._id} className="border-t border-slate-200 dark:border-[#1F2F4D]">
                          <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">{project.title || 'Project'}</td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{project.category || '-'}</td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{formatDate(item.purchaseDate || item.createdAt)}</td>
                          <td className="py-3.5 px-4 font-bold text-emerald-500">{formatPrice(item.amountPaid)}</td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              {project.repoUrl ? (
                                <a href={project.repoUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 font-semibold inline-flex items-center gap-1.5">
                                  <ExternalLink className="w-3.5 h-3.5" /> GitHub
                                </a>
                              ) : null}
                              {project.liveDemoUrl ? (
                                <a href={project.liveDemoUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300 font-semibold inline-flex items-center gap-1.5">
                                  <ExternalLink className="w-3.5 h-3.5" /> Live
                                </a>
                              ) : null}
                              {zipUrl ? (
                                <a href={zipUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 font-semibold inline-flex items-center gap-1.5">
                                  <Download className="w-3.5 h-3.5" /> Download
                                </a>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-[#2A3446]">
                Showing {filteredPurchases.length} of {purchases.length} purchases
              </div>
            </>
          )
        )}

        {tab === 'sales' && isDeveloper && (
          loading.sales ? renderLoading('Loading sales...') : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50/80 dark:bg-[#13203A] text-slate-500 dark:text-slate-400 uppercase text-xs tracking-wider">
                    <tr>
                      <th className="text-left py-3 px-4">Project</th>
                      <th className="text-left py-3 px-4">Buyer</th>
                      <th className="text-left py-3 px-4">Category</th>
                      <th className="text-left py-3 px-4">Date</th>
                      <th className="text-left py-3 px-4">Price</th>
                      <th className="text-left py-3 px-4">Commission</th>
                      <th className="text-left py-3 px-4">Earnings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSales.map((item) => {
                      const project = item.projectId || {};
                      const amount = item.amountPaid || 0;
                      const commission = Math.round((amount * COMMISSION_RATE) / 100);
                      return (
                        <tr key={item._id} className="border-t border-slate-200 dark:border-[#1F2F4D]">
                          <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">{project.title || 'Project'}</td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{item?.buyerId?.name || '-'}</td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{project.category || '-'}</td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{formatDate(item.purchaseDate || item.createdAt)}</td>
                          <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">{formatPrice(amount)}</td>
                          <td className="py-3.5 px-4 font-bold text-slate-500 dark:text-slate-400">{formatPrice(commission)}</td>
                          <td className="py-3.5 px-4 font-bold text-emerald-500">{formatPrice(amount - commission)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-[#2A3446]">
                Showing {filteredSales.length} of {sales.length} sales
              </div>
            </>
          )
        )}

        {tab === 'listings' && isDeveloper && (
          loading.listings ? renderLoading('Loading listings...') : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50/80 dark:bg-[#13203A] text-slate-500 dark:text-slate-400 uppercase text-xs tracking-wider">
                    <tr>
                      <th className="text-left py-3 px-4">Title</th>
                      <th className="text-left py-3 px-4">Category</th>
                      <th className="text-left py-3 px-4">Price</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredListings.map((item) => (
                      <tr key={item._id} className="border-t border-slate-200 dark:border-[#1F2F4D]">
                        <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">{item.title || 'Project'}</td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{item.category || '-'}</td>
                        <td className="py-3.5 px-4 font-bold text-indigo-500">{formatPrice(item.price)}</td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-bold ${statusClass(item.status)}`}>
                            {String(item.status || '').replaceAll('_', ' ') || 'Unknown'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <Link
                              to={`/marketplace/sell?projectId=${item._id}`}
                              className="px-3 py-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 font-semibold inline-flex items-center gap-1.5"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </Link>
                            {(item.status === 'REJECTED' || item.status === 'DISABLED') ? (
                              <button
                                onClick={() => onResubmitListing(item._id)}
                                disabled={actioningId === item._id}
                                className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                              >
                                {actioningId === item._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />} Resubmit
                              </button>
                            ) : null}
                            {item.status !== 'PENDING_APPROVAL' ? (
                              <button
                                onClick={() => onDeleteListing(item._id)}
                                disabled={actioningId === item._id}
                                className="px-3 py-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                              >
                                {actioningId === item._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />} Delete
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-[#2A3446]">
                Showing {filteredListings.length} of {listings.length} listings
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}
