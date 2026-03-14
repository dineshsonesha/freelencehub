import { useEffect, useState, useMemo } from 'react';
import { marketplaceApi } from '../../lib/api';
import {
  Store, CheckCircle2, XCircle, EyeOff, RefreshCw, Search, ChevronDown,
  AlertTriangle, DollarSign, TrendingUp, Clock, X, Trash2
} from 'lucide-react';

const fmtInr = (n) => `₹${(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';
const capitalizeFirst = (value) => {
  const text = String(value || '').trim();
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const STATUS_COLORS = {
  PENDING_APPROVAL: 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30',
  ACTIVE:           'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30',
  REJECTED:         'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/30',
  DISABLED:         'bg-slate-100 dark:bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-500/30',
};

const STATUS_LABELS = {
  PENDING_APPROVAL: 'Pending',
  ACTIVE:           'Active',
  REJECTED:         'Rejected',
  DISABLED:         'Disabled',
};

function KpiCard({ label, value, icon: Icon, iconBg, iconColor, valueColor }) {
  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-5">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-4 ${iconBg}`}>
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
      <p className={`text-2xl font-black tracking-tight tabular-nums ${valueColor}`}>{value}</p>
      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 font-medium">{label}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${STATUS_COLORS[status] || STATUS_COLORS.DISABLED}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function ActionModal({ project, onClose, onConfirm }) {
  const [action, setAction] = useState('ACTIVE');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if ((action === 'REJECTED' || action === 'DISABLED') && reason.trim().length < 5) {
      return;
    }
    setLoading(true);
    try {
      await onConfirm(project._id, action, reason);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#2A3446]">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Update Project Status</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E293B]">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-0.5">Project</p>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{capitalizeFirst(project.title || 'Project')}</p>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">New Status</label>
            <select value={action} onChange={(e) => setAction(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="ACTIVE">Approve — Set Active</option>
              <option value="REJECTED">Reject</option>
              <option value="DISABLED">Disable</option>
            </select>
          </div>
          {(action === 'REJECTED' || action === 'DISABLED') && (
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">Reason (optional)</label>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
                placeholder="Explain the reason for rejection/disabling..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] text-slate-800 dark:text-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-3 px-6 pb-5">
          <button onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2A3446] text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1E293B]">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={loading}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-bold inline-flex items-center gap-1.5">
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminMarketplace() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [actionTarget, setActionTarget] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    marketplaceApi.adminGetAll()
      .then((res) => setProjects(res?.data || []))
      .catch(() => setError('Failed to load marketplace projects.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleConfirm = async (projectId, status, reason) => {
    await marketplaceApi.adminSetApproval(projectId, status, reason);
    setProjects((prev) => prev.map((p) => p._id === projectId ? { ...p, status } : p));
  };

  const handleDelete = async (projectId) => {
    const ok = window.confirm('Delete this project? If purchases exist, it will be safely disabled by admin.');
    if (!ok) return;

    await marketplaceApi.deleteProject(projectId);
    load();
  };

  const filtered = useMemo(() => {
    let rows = projects;
    if (filterStatus !== 'ALL') rows = rows.filter((p) => p.status === filterStatus);
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((p) =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.ownerId?.name || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    }
    return rows;
  }, [projects, filterStatus, search]);

  const totalActive    = projects.filter((p) => p.status === 'ACTIVE').length;
  const totalPending   = projects.filter((p) => p.status === 'PENDING_APPROVAL').length;
  const totalRevenue   = projects.reduce((s, p) => s + (p.totalSales || 0) * (p.price || 0), 0);
  const totalCommission = Math.round(totalRevenue * 0.10);

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Projects"  value={projects.length}          icon={Store}         iconBg="bg-indigo-50 dark:bg-indigo-500/10"  iconColor="text-indigo-500"  valueColor="text-slate-900 dark:text-slate-100" />
        <KpiCard label="Pending Approval" value={totalPending}            icon={Clock}         iconBg="bg-amber-50 dark:bg-amber-500/10"    iconColor="text-amber-500"   valueColor="text-amber-600 dark:text-amber-400" />
        <KpiCard label="Total Revenue"    value={fmtInr(totalRevenue)}    icon={TrendingUp}    iconBg="bg-emerald-50 dark:bg-emerald-500/10" iconColor="text-emerald-500" valueColor="text-emerald-600 dark:text-emerald-400" />
        <KpiCard label="Platform Commission" value={fmtInr(totalCommission)} icon={DollarSign} iconBg="bg-violet-50 dark:bg-violet-500/10"  iconColor="text-violet-500"  valueColor="text-violet-600 dark:text-violet-400" />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, owner, category..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-400" />
        </div>
        <div className="relative">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] text-slate-700 dark:text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="ALL">All Statuses</option>
            <option value="PENDING_APPROVAL">Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="REJECTED">Rejected</option>
            <option value="DISABLED">Disabled</option>
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
        <button onClick={load}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-[#1E293B] inline-flex items-center gap-2">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden">
        {error ? (
          <div className="p-10 flex flex-col items-center text-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-500/15 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{error}</p>
            <button onClick={load} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold">Retry</button>
          </div>
        ) : loading ? (
          <div className="p-10 flex items-center justify-center text-slate-400 dark:text-slate-500 gap-2 text-sm">
            <RefreshCw className="w-4 h-4 animate-spin" /> Loading projects...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Store className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No projects match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-[#2A3446]">
                  {['Title', 'Owner', 'Category', 'Price', 'Sales', 'Commission', 'Demo', 'Assets', 'Submitted', 'Status', 'Action'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => {
                  const commission = Math.round((p.totalSales || 0) * (p.price || 0) * 0.10);
                  return (
                    <tr key={p._id} className={`border-b border-slate-100 dark:border-[#2A3446] last:border-b-0 hover:bg-slate-50 dark:hover:bg-[#1E293B]/50 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-50/50 dark:bg-[#0f172a]/30'}`}>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-1 max-w-[180px]">{capitalizeFirst(p.title || 'Untitled project')}</span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">{p.ownerId?.name || '—'}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-[#2A3446] whitespace-nowrap">{capitalizeFirst(p.category || '—')}</span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">{fmtInr(p.price)}</td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 text-center">{p.totalSales || 0}</td>
                      <td className="px-5 py-3.5 font-semibold text-violet-600 dark:text-violet-400 whitespace-nowrap">{fmtInr(commission)}</td>
                      <td className="px-5 py-3.5">
                        {p.liveDemoUrl ? (
                          <a href={p.liveDemoUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Open Demo</a>
                        ) : <span className="text-xs text-slate-400">—</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col gap-1">
                          {p.repoUrl ? <a href={p.repoUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:underline">GitHub</a> : <span className="text-xs text-slate-400">No repo</span>}
                          {p.filesBundleUrl ? <a href={p.filesBundleUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:underline">ZIP</a> : <span className="text-xs text-slate-400">No ZIP</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">{fmtDate(p.createdAt)}</td>
                      <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setActionTarget(p)}
                            className="px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-xs font-bold whitespace-nowrap">
                            Manage
                          </button>
                          <button onClick={() => handleDelete(p._id)}
                            className="px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Action modal */}
      {actionTarget && (
        <ActionModal project={actionTarget} onClose={() => setActionTarget(null)} onConfirm={handleConfirm} />
      )}
    </div>
  );
}
