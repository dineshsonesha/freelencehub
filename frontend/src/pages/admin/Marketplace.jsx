import React, { useEffect, useState } from 'react';
import { marketplaceApi } from '../../lib/api';
import swal from '../../utils/swal';
import { CheckCircle2, XCircle, Ban, BarChart3 } from 'lucide-react';

const fmtInr = (n) => `₹${(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';

export default function MarketplaceAdmin() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [projects, setProjects] = useState([]);
  const [statusFilter, setStatusFilter] = useState('PENDING_APPROVAL');

  const load = async () => {
    setLoading(true);
    try {
      const [a, p] = await Promise.all([
        marketplaceApi.adminAnalytics(),
        marketplaceApi.adminAll(statusFilter),
      ]);
      setAnalytics(a.data || null);
      setProjects(p.data || []);
    } catch (err) {
      swal.errorToast('Load failed', err.message || 'Could not load marketplace admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const setApproval = async (id, status) => {
    const prompt = await swal.confirm({
      icon: 'question',
      title: `${status.replace('_', ' ')} listing?`,
      input: 'text',
      inputLabel: 'Reason (required)',
      inputPlaceholder: 'Enter reason for audit logs',
      confirmButtonText: 'Confirm',
      showCancelButton: true,
    });

    if (!prompt.isConfirmed) return;
    const reason = `${prompt.value || ''}`.trim();
    if (reason.length < 5) {
      swal.errorToast('Reason required', 'Please provide at least 5 characters');
      return;
    }

    try {
      await marketplaceApi.adminSetApproval(id, status, reason);
      swal.successToast('Updated', `Listing marked ${status}`);
      await load();
    } catch (err) {
      swal.error('Update failed', err.message || 'Could not update approval status');
    }
  };

  const summary = analytics?.summary || { totalSales: 0, totalVolume: 0, totalCommission: 0 };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Kpi label="Total Marketplace Sales" value={summary.totalSales} />
        <Kpi label="Sales Volume" value={fmtInr(summary.totalVolume)} />
        <Kpi label="Platform Commission" value={fmtInr(summary.totalCommission)} />
        <Kpi label="Pending Approval" value={analytics?.pendingApprovals || 0} />
      </div>

      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-[#2A3446] flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">Marketplace Listings</p>
            <p className="text-xs text-slate-400 mt-1">Review, approve, reject, or disable listings</p>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-200">
            {['PENDING_APPROVAL', 'ACTIVE', 'REJECTED', 'DISABLED'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="h-56 bg-slate-100 dark:bg-slate-800 animate-pulse" />
        ) : projects.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">No listings for this status.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-[#2A3446]">
                  {['Title', 'Owner', 'Price', 'Sales', 'Rating', 'Created', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[10px] uppercase tracking-[0.14em] text-slate-400 font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p._id} className="border-b border-slate-100 dark:border-[#2A3446]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{p.title}</p>
                      <p className="text-xs text-slate-400">{p.category || 'Uncategorized'}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{p.ownerId?.name || 'Developer'}</td>
                    <td className="px-4 py-3 font-bold text-emerald-600 dark:text-emerald-400">{fmtInr(p.price)}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{p.totalSales || 0}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{Number(p.ratingAverage || 0).toFixed(1)}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{fmtDate(p.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setApproval(p._id, 'ACTIVE')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><CheckCircle2 className="w-3.5 h-3.5" /> Approve</button>
                        <button onClick={() => setApproval(p._id, 'REJECTED')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200"><XCircle className="w-3.5 h-3.5" /> Reject</button>
                        <button onClick={() => setApproval(p._id, 'DISABLED')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"><Ban className="w-3.5 h-3.5" /> Disable</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-5">
        <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3 inline-flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Recent Marketplace Sales</p>
        <div className="space-y-2 max-h-72 overflow-auto pr-1">
          {(analytics?.recentSales || []).map((sale) => (
            <div key={sale._id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-[#2A3446] px-3 py-2 bg-slate-50 dark:bg-[#0F172A]">
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{sale.projectId?.title || 'Project'}</p>
                <p className="text-[11px] text-slate-400">{sale.buyerId?.name || 'Buyer'} → {sale.sellerId?.name || 'Seller'}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{fmtInr(sale.amountPaid)}</p>
                <p className="text-[11px] text-slate-400">{fmtDate(sale.purchaseDate)}</p>
              </div>
            </div>
          ))}
          {(analytics?.recentSales || []).length === 0 && <p className="text-xs text-slate-400">No recent sales yet.</p>}
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value }) {
  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-4">
      <p className="text-[11px] uppercase tracking-[0.14em] text-slate-400 font-semibold">{label}</p>
      <p className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">{value}</p>
    </div>
  );
}
