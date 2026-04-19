import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download, ExternalLink, ListChecks, Loader2, Search, ShoppingBag,
  TrendingUp, Trash2, RefreshCw, Pencil, IndianRupee, Wallet, FileText
} from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { normalizeMediaUrl } from '../../utils/mediaUrl';
import swal from '../../utils/swal';

const COMMISSION_RATE = 10;
const formatPrice = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
const formatDate = (v) => v ? new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) : '-';

const statusStyle = (s) => ({
  ACTIVE:           'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30',
  PENDING_APPROVAL: 'text-amber-600   dark:text-amber-400   bg-amber-50   dark:bg-amber-500/10   border-amber-200   dark:border-amber-500/30',
  REJECTED:         'text-rose-600    dark:text-rose-400    bg-rose-50    dark:bg-rose-500/10    border-rose-200    dark:border-rose-500/30',
  DISABLED:         'text-slate-500   dark:text-slate-400   bg-slate-50   dark:bg-slate-500/10   border-slate-200   dark:border-slate-500/30',
}[s] || 'text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-500/10 border-slate-200 dark:border-slate-500/30');

const statusLabel = (s) => String(s || '').replace(/_/g, ' ') || 'Unknown';

export default function MyPurchases() {
  const navigate    = useNavigate();
  const { user }    = useAuth();
  const isDev       = user?.role === 'DEVELOPER';

  const [tab, setTab]           = useState('purchases');
  const [loading, setLoading]   = useState({ purchases: true, sales: true, listings: true });
  const [purchases, setPurchases] = useState([]);
  const [sales, setSales]       = useState([]);
  const [listings, setListings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchText, setSearchText]     = useState('');
  const [actioningId, setActioningId]   = useState('');

  useEffect(() => {
    let active = true;
    marketplaceApi.myPurchases()
      .then(r => { if (active) setPurchases(r?.data || []); })
      .catch(() => { if (active) setPurchases([]); })
      .finally(() => active && setLoading(p => ({ ...p, purchases: false })));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isDev) { setLoading(p => ({ ...p, sales: false, listings: false })); return; }
    let active = true;
    Promise.all([marketplaceApi.mySales(), marketplaceApi.myProjects()])
      .then(([sr, lr]) => { if (!active) return; setSales(sr?.data || []); setListings(lr?.data || []); })
      .catch(() => { if (active) { setSales([]); setListings([]); } })
      .finally(() => { if (active) setLoading(p => ({ ...p, sales: false, listings: false })); });
    return () => { active = false; };
  }, [isDev]);

  const totals = useMemo(() => {
    const totalSpent  = purchases.reduce((s, i) => s + (i.amountPaid || 0), 0);
    const totalEarned = sales.reduce((s, i) => { const p = i.amountPaid || 0; return s + (p - Math.round(p * COMMISSION_RATE / 100)); }, 0);
    return { totalSpent, totalEarned, purchasesCount: purchases.length, salesCount: sales.length };
  }, [purchases, sales]);

  const q = searchText.trim().toLowerCase();
  const filteredPurchases = useMemo(() => !q ? purchases : purchases.filter(i => {
    const p = i.projectId || {};
    return [p.title, p.category, i?.buyerId?.name].filter(Boolean).join(' ').toLowerCase().includes(q);
  }), [purchases, q]);

  const filteredSales = useMemo(() => !q ? sales : sales.filter(i => {
    const p = i.projectId || {};
    return [p.title, p.category, i?.buyerId?.name].filter(Boolean).join(' ').toLowerCase().includes(q);
  }), [sales, q]);

  const filteredListings = useMemo(() => {
    let rows = statusFilter !== 'ALL' ? listings.filter(i => i.status === statusFilter) : listings;
    if (!q) return rows;
    return rows.filter(i => [i.title, i.category].filter(Boolean).join(' ').toLowerCase().includes(q));
  }, [listings, statusFilter, q]);

  const onDeleteListing = async (projectId) => {
    if (!window.confirm('Delete this project listing?')) return;
    setActioningId(projectId);
    try { await marketplaceApi.deleteProject(projectId); setListings(p => p.filter(i => i._id !== projectId)); }
    catch (err) { swal.error('Action failed', err.message || 'Failed to delete project'); }
    finally { setActioningId(''); }
  };

  const onResubmitListing = async (projectId) => {
    setActioningId(projectId);
    try {
      const res = await marketplaceApi.resubmitProject(projectId);
      setListings(p => p.map(i => i._id === projectId ? (res?.data || { ...i, status: 'PENDING_APPROVAL' }) : i));
    } catch (err) { swal.error('Action failed', err.message || 'Failed to resubmit project'); }
    finally { setActioningId(''); }
  };

  const renderLoading = (text) => (
    <div className="p-10 flex items-center justify-center text-slate-400 gap-2 text-sm">
      <Loader2 className="w-5 h-5 animate-spin" /> {text}
    </div>
  );
  const renderEmpty = (msg) => (
    <div className="p-10 text-center">
      <ShoppingBag className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
      <p className="text-sm text-slate-500 dark:text-slate-400">{msg}</p>
    </div>
  );

  const handleDownloadReceipt = (item) => {
    const project = item.projectId || {};
    const date = formatDate(item.purchaseDate || item.createdAt);
    const amount = formatPrice(item.amountPaid || 0);
    const receiptContent = `===========================================
FREELANCEHUB PAYMENT RECEIPT
===========================================

Receipt ID:  ${item._id}
Date:        ${date}
Buyer:       ${user?.name || item.buyerId?.name || 'Customer'}

-------------------------------------------
PROJECT DETAILS
-------------------------------------------
Title:       ${project.title || 'Unknown Project'}
Category:    ${project.category || 'N/A'}
Developer:   ${project.developerId?.name || 'Platform Seller'}

-------------------------------------------
PAYMENT SUMMARY
-------------------------------------------
Total Paid:  ${amount}

Thank you for your purchase on FreelanceHub!
===========================================`;

    const blob = new Blob([receiptContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Receipt_${project.title?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'purchase'}_${item._id.slice(-6)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const statCards = [
    { label: 'Purchased', value: totals.purchasesCount, icon: ShoppingBag, accent: 'accent-indigo', valueClass: 'text-slate-900 dark:text-white', iconBg: 'bg-indigo-50 dark:bg-indigo-500/10', iconColor: 'text-indigo-500' },
    { label: 'Total Spent', value: formatPrice(totals.totalSpent), icon: IndianRupee, accent: 'accent-violet', valueClass: 'text-indigo-600 dark:text-indigo-400', iconBg: 'bg-violet-50 dark:bg-violet-500/10', iconColor: 'text-violet-500' },
    ...(isDev ? [
      { label: 'Total Sales', value: totals.salesCount, icon: TrendingUp, accent: 'accent-amber', valueClass: 'text-slate-900 dark:text-white', iconBg: 'bg-amber-50 dark:bg-amber-500/10', iconColor: 'text-amber-500' },
      { label: 'Total Earned', value: formatPrice(totals.totalEarned), icon: Wallet, accent: 'accent-emerald', valueClass: 'text-emerald-600 dark:text-emerald-400', iconBg: 'bg-emerald-50 dark:bg-emerald-500/10', iconColor: 'text-emerald-500' },
    ] : []),
  ];

  const Th = ({ children }) => <th className="text-center px-4 py-3"><div className="w-full flex justify-center">{children}</div></th>;
  const Td = ({ children, className = '' }) => <td className={`text-center px-4 py-2.5 ${className}`}>{children}</td>;

  return (
    <div className="space-y-5">
      <div className={`grid gap-4 ${isDev ? 'grid-cols-2 xl:grid-cols-4' : 'grid-cols-2'}`}>
        {statCards.map(({ label, value, icon: Icon, accent, valueClass, iconBg, iconColor }) => (
          <div key={label} className={`stat-card ${accent} flex flex-col gap-3`}>
            <div className="flex items-center justify-between">
              <p className="card-label text-slate-500 dark:text-slate-400">{label}</p>
              <div className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${iconColor}`} />
              </div>
            </div>
            <p className={`text-3xl font-black tabular-nums leading-none ${valueClass}`}>{value}</p>
          </div>
        ))}
      </div>

      {isDev && (
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] w-fit">
          {[
            { key: 'purchases', icon: ShoppingBag, label: 'My Purchases' },
            { key: 'sales',     icon: TrendingUp,  label: 'My Sales'     },
            { key: 'listings',  icon: ListChecks,  label: 'My Listings'  },
          ].map(({ key, icon: Icon, label }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-all ${
                tab === key ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}>
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden">
        <div className="p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between border-b border-slate-200 dark:border-[#2A3446] bg-slate-50/50 dark:bg-[#0F172A]/60">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input value={searchText} onChange={e => setSearchText(e.target.value)}
              placeholder="Search projects or categories..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
          </div>
          {tab === 'listings' && (
            <div className="flex items-center gap-2 shrink-0">
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] text-sm font-semibold text-slate-700 dark:text-slate-300">
                <option value="ALL">All Status</option>
                <option value="PENDING_APPROVAL">Pending</option>
                <option value="ACTIVE">Active</option>
                <option value="REJECTED">Rejected</option>
                <option value="DISABLED">Disabled</option>
              </select>
              <Link to="/marketplace/sell"
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-colors inline-flex items-center gap-1.5">
                + New
              </Link>
            </div>
          )}
        </div>

        {tab === 'purchases' && (
          loading.purchases ? renderLoading('Loading purchases...') :
          filteredPurchases.length === 0 ? renderEmpty('No purchases found.') : (
            <>
              <div className="overflow-x-auto">
                <table className="data-table w-full">
                  <thead className="table-header">
                    <tr>
                      <Th>Project</Th>
                      <Th>Category</Th>
                      <Th>Date</Th>
                      <Th>Amount</Th>
                      <Th>Actions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPurchases.map(item => {
                      const project = item.projectId || {};
                      const zipUrl = normalizeMediaUrl(project.filesBundleUrl);
                      return (
                        <tr key={item._id} 
                          className="table-row cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
                          onClick={(e) => {
                            if (e.target.closest('button') || e.target.closest('a')) return;
                            navigate(`/marketplace/projects/${project._id}`);
                          }}>
                          <Td className="font-semibold text-slate-900 dark:text-slate-100">{project.title || 'Project'}</Td>
                          <Td>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 whitespace-nowrap">
                              {project.category || '-'}
                            </span>
                          </Td>
                          <Td className="text-slate-500 dark:text-slate-400 whitespace-nowrap">{formatDate(item.purchaseDate || item.createdAt)}</Td>
                          <Td className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">{formatPrice(item.amountPaid)}</Td>
                          <Td>
                            <div className="flex items-center justify-center gap-2 flex-wrap">
                              {project.repoUrl && (
                                <a href={project.repoUrl} target="_blank" rel="noreferrer"
                                  className="px-2.5 py-1 rounded-lg border border-indigo-400/30 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap">
                                  <ExternalLink className="w-3 h-3" /> Github
                                </a>
                              )}
                              {project.liveDemoUrl && (
                                <a href={project.liveDemoUrl} target="_blank" rel="noreferrer"
                                  className="px-2.5 py-1 rounded-lg border border-amber-400/30 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap">
                                  <ExternalLink className="w-3 h-3" /> Live
                                </a>
                              )}
                              {zipUrl && (
                                <a href={zipUrl} target="_blank" rel="noreferrer"
                                  className="px-2.5 py-1 rounded-lg border border-emerald-400/30 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap">
                                  <Download className="w-3 h-3" /> Download
                                </a>
                              )}
                              <button onClick={() => handleDownloadReceipt(item)}
                                className="px-2.5 py-1 rounded-lg border border-slate-400/30 dark:border-slate-500/30 bg-slate-50 dark:bg-slate-500/10 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:bg-slate-100 dark:hover:bg-slate-500/20">
                                <FileText className="w-3 h-3" /> Receipt
                              </button>
                            </div>
                          </Td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 text-xs text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-[#2A3446]">
                Showing {filteredPurchases.length} of {purchases.length} purchases
              </div>
            </>
          )
        )}

        {tab === 'sales' && isDev && (
          loading.sales ? renderLoading('Loading sales...') :
          filteredSales.length === 0 ? renderEmpty('No sales yet. List a project to start selling.') : (
            <>
              <div className="overflow-x-auto">
                <table className="data-table w-full">
                  <thead className="table-header">
                    <tr>
                      <Th>Project</Th>
                      <Th>Buyer</Th>
                      <Th>Category</Th>
                      <Th>Date</Th>
                      <Th>Price</Th>
                      <Th>Commission</Th>
                      <Th>Earnings</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSales.map(item => {
                      const project = item.projectId || {};
                      const amount = item.amountPaid || 0;
                      const commission = Math.round(amount * COMMISSION_RATE / 100);
                      return (
                        <tr key={item._id} 
                          className="table-row cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
                          onClick={(e) => {
                            if (e.target.closest('button') || e.target.closest('a')) return;
                              navigate(`/marketplace/projects/${project._id}`);
                          }}>
                          <Td className="font-semibold text-slate-900 dark:text-slate-100">{project.title || 'Project'}</Td>
                          <Td className="text-slate-600 dark:text-slate-300">{item?.buyerId?.name || '-'}</Td>
                          <Td>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 whitespace-nowrap">
                              {project.category || '-'}
                            </span>
                          </Td>
                          <Td className="text-slate-500 dark:text-slate-400 whitespace-nowrap">{formatDate(item.purchaseDate || item.createdAt)}</Td>
                          <Td className="font-bold text-slate-800 dark:text-slate-100 tabular-nums whitespace-nowrap">{formatPrice(amount)}</Td>
                          <Td className="font-semibold text-slate-400 dark:text-slate-500 tabular-nums whitespace-nowrap">{formatPrice(commission)}</Td>
                          <Td className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">{formatPrice(amount - commission)}</Td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 text-xs text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-[#2A3446]">
                Showing {filteredSales.length} of {sales.length} sales
              </div>
            </>
          )
        )}

        {tab === 'listings' && isDev && (
          loading.listings ? renderLoading('Loading listings...') :
          filteredListings.length === 0 ? renderEmpty('No listings found. Click "+ New" to list a project.') : (
            <>
              <div className="overflow-x-auto">
                <table className="data-table w-full">
                  <thead className="table-header">
                    <tr>
                      <Th>Title</Th>
                      <Th>Category</Th>
                      <Th>Price</Th>
                      <Th>Status</Th>
                      <Th>Actions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredListings.map(item => (
                      <tr key={item._id} 
                        className="table-row cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
                        onClick={(e) => {
                          if (e.target.closest('button') || e.target.closest('a')) return;
                          navigate(`/marketplace/projects/${item._id}`);
                        }}>
                        <Td className="font-semibold text-slate-900 dark:text-slate-100">{item.title || 'Project'}</Td>
                        <Td>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 whitespace-nowrap">
                            {item.category || '-'}
                          </span>
                        </Td>
                        <Td className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums whitespace-nowrap">{formatPrice(item.price)}</Td>
                        <Td>
                          <span className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-bold whitespace-nowrap ${statusStyle(item.status)}`}>
                            {statusLabel(item.status)}
                          </span>
                        </Td>
                        <Td>
                          <div className="flex items-center justify-center gap-2">
                            <Link to={`/marketplace/sell?projectId=${item._id}`}
                              className="px-2.5 py-1.5 rounded-lg border border-indigo-400/30 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-semibold inline-flex items-center gap-1">
                              <Pencil className="w-3 h-3" /> Edit
                            </Link>
                            {(item.status === 'REJECTED' || item.status === 'DISABLED') && (
                              <button onClick={() => onResubmitListing(item._id)} disabled={actioningId === item._id}
                                className="px-2.5 py-1.5 rounded-lg border border-emerald-400/30 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-60">
                                {actioningId === item._id ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />} Resubmit
                              </button>
                            )}
                            {item.status !== 'PENDING_APPROVAL' && (
                              <button onClick={() => onDeleteListing(item._id)} disabled={actioningId === item._id}
                                className="px-2.5 py-1.5 rounded-lg border border-rose-400/30 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-60">
                                {actioningId === item._id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />} Delete
                              </button>
                            )}
                          </div>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 text-xs text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-[#2A3446]">
                Showing {filteredListings.length} of {listings.length} listings
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}
