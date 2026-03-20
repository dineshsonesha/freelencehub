import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { marketplaceApi } from '../../lib/api';
import {
  Store, DollarSign, TrendingUp, Clock, AlertTriangle,
  Search, ChevronDown, RefreshCw, X, Trash2, Eye, Pencil
} from 'lucide-react';

const fmtInr  = (n) => `₹${(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';
const capitalize = (v) => { const t = String(v || '').trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''; };

const STATUS_COLORS = {
  PENDING_APPROVAL: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30',
  ACTIVE:           'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30',
  REJECTED:         'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/30',
  DISABLED:         'bg-slate-100 dark:bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-500/30',
};

const STATUS_LABELS = { PENDING_APPROVAL: 'Pending', ACTIVE: 'Active', REJECTED: 'Rejected', DISABLED: 'Disabled' };

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${STATUS_COLORS[status] || STATUS_COLORS.DISABLED}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function UpdateModal({ project, onClose, onConfirm }) {
  const [action, setAction] = useState('ACTIVE');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onConfirm(project._id, action, reason);
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] shadow-2xl animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#2A3446]">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Update Project Status</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E293B] transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <p className="card-label text-slate-400 mb-1">Project</p>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{capitalize(project.title || 'Project')}</p>
          </div>
          <div>
            <label className="card-label text-slate-400 block mb-2">New Status</label>
            <select value={action} onChange={(e) => setAction(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40">
              <option value="ACTIVE">✅ Approve — Set Active</option>
              <option value="REJECTED">❌ Reject</option>
              <option value="DISABLED">🚫 Disable</option>
            </select>
          </div>
          {(action === 'REJECTED' || action === 'DISABLED') && (
            <div>
              <label className="card-label text-slate-400 block mb-2">Reason</label>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
                placeholder="Explain the reason for rejection/disabling..."
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] text-slate-800 dark:text-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-3 px-6 pb-5">
          <button onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2A3446] text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1E293B] transition-colors">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={loading}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-bold inline-flex items-center gap-1.5 transition-colors">
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailsModal({ project, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] shadow-2xl animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#2A3446]">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Project Details</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E293B] transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Title',     value: capitalize(project.title) },
              { label: 'Owner',     value: project.ownerId?.name || '—' },
              { label: 'Category',  value: capitalize(project.category) || '—' },
              { label: 'Price',     value: fmtInr(project.price) },
              { label: 'Sales',     value: project.totalSales || 0 },
              { label: 'Submitted', value: fmtDate(project.createdAt) },
              { label: 'Status',    value: <StatusBadge status={project.status} /> },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="card-label text-slate-400 mb-0.5">{label}</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{value}</p>
              </div>
            ))}
          </div>
          {project.description && (
            <div>
              <p className="card-label text-slate-400 mb-1">Description</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-4">{project.description}</p>
            </div>
          )}
          {project.rejectionReason && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-3">
              <p className="card-label text-rose-500 mb-1">Rejection Reason</p>
              <p className="text-sm text-rose-600 dark:text-rose-400">{project.rejectionReason}</p>
            </div>
          )}
          <div className="flex gap-3 pt-1">
            {project.liveDemoUrl && (
              <a href={project.liveDemoUrl} target="_blank" rel="noreferrer"
                className="px-3 py-1.5 rounded-lg border border-indigo-400/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
                🔗 Live Demo
              </a>
            )}
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noreferrer"
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/30 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                GitHub
              </a>
            )}
            {project.filesBundleUrl && (
              <a href={project.filesBundleUrl} target="_blank" rel="noreferrer"
                className="px-3 py-1.5 rounded-lg border border-emerald-400/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                📦 ZIP
              </a>
            )}
          </div>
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
  const [updateTarget, setUpdateTarget] = useState(null);
  const [detailsTarget, setDetailsTarget] = useState(null);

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
    setProjects((prev) => prev.map((p) => p._id === projectId ? { ...p, status, rejectionReason: reason } : p));
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm('Delete this project permanently?')) return;
    try {
      await marketplaceApi.deleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p._id !== projectId));
    } catch (err) {
      alert(err.message || 'Failed to delete project');
    }
  };

  const filtered = useMemo(() => {
    let rows = filterStatus !== 'ALL' ? projects.filter((p) => p.status === filterStatus) : projects;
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
  const grossCommission = Math.round(totalRevenue * 0.10);

  return (
    <div className="space-y-6">
      {/* ── KPI Cards ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Listings',   value: projects.length,         icon: Store,       accent: 'accent-indigo',  valueClass: 'text-slate-900 dark:text-slate-100', iconBg: 'bg-indigo-50 dark:bg-indigo-500/10',  iconColor: 'text-indigo-500' },
          { label: 'Pending Approval', value: totalPending,            icon: Clock,       accent: 'accent-amber',   valueClass: 'text-amber-600 dark:text-amber-400', iconBg: 'bg-amber-50 dark:bg-amber-500/10',    iconColor: 'text-amber-500' },
          { label: 'Active Listings',  value: totalActive,             icon: TrendingUp,  accent: 'accent-emerald', valueClass: 'text-emerald-600 dark:text-emerald-400', iconBg: 'bg-emerald-50 dark:bg-emerald-500/10', iconColor: 'text-emerald-500' },
          { label: 'Gross Revenue',    value: fmtInr(totalRevenue),    icon: DollarSign,  accent: 'accent-violet',  valueClass: 'text-violet-600 dark:text-violet-400', iconBg: 'bg-violet-50 dark:bg-violet-500/10',  iconColor: 'text-violet-500' },
        ].map(({ label, value, icon: Icon, accent, valueClass, iconBg, iconColor }) => (
          <div key={label} className={`stat-card ${accent} flex flex-col gap-3`}>
            <div className="flex items-center justify-between">
              <p className="card-label text-slate-400">{label}</p>
              <div className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${iconColor}`} />
              </div>
            </div>
            <p className={`text-3xl font-black tabular-nums leading-none ${valueClass}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* ── Toolbar ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, owner, category..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 placeholder-slate-400" />
        </div>
        <div className="relative">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] text-slate-700 dark:text-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
            <option value="ALL">All Statuses</option>
            <option value="PENDING_APPROVAL">Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="REJECTED">Rejected</option>
            <option value="DISABLED">Disabled</option>
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
        <button onClick={load}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-[#1E293B] inline-flex items-center gap-2 transition-colors">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* ── Table ───────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden">
        {error ? (
          <div className="p-10 flex flex-col items-center text-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{error}</p>
            <button onClick={load} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition-colors">Retry</button>
          </div>
        ) : loading ? (
          <div className="p-10 flex items-center justify-center text-slate-400 gap-2 text-sm">
            <RefreshCw className="w-4 h-4 animate-spin" /> Loading projects...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Store className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No projects match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead className="table-header">
                <tr>
                  {['Title', 'Owner', 'Category', 'Status', 'Price', 'Sales', 'Commission', 'Submitted', 'Actions'].map((h) => (
                    <th key={h} className="text-center"><div className="w-full flex justify-center">{h}</div></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const commission = Math.round((p.totalSales || 0) * (p.price || 0) * 0.10);
                  return (
                    <tr key={p._id} className="table-row">
                      <td className="text-center">
                        <div className="inline-flex flex-col items-center gap-0.5">
                          <Link to={`/admin/marketplace/${p._id}`}
                            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline line-clamp-1 max-w-[180px]">
                            {capitalize(p.title || 'Untitled')}
                          </Link>
                          {p.rejectionReason && (
                            <p className="text-[11px] text-rose-500 mt-0.5 truncate max-w-[180px]">Reason: {p.rejectionReason}</p>
                          )}
                        </div>
                      </td>
                      <td className="text-center text-slate-600 dark:text-slate-300 whitespace-nowrap">{p.ownerId?.name || '—'}</td>
                      <td className="text-center">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-[#2A3446] whitespace-nowrap">
                          {capitalize(p.category) || '—'}
                        </span>
                      </td>
                      <td className="text-center"><StatusBadge status={p.status} /></td>
                      <td className="text-center font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap tabular-nums">{fmtInr(p.price)}</td>
                      <td className="text-center text-slate-600 dark:text-slate-300 tabular-nums">{p.totalSales || 0}</td>
                      <td className="text-center font-semibold text-violet-600 dark:text-violet-400 whitespace-nowrap tabular-nums">{fmtInr(commission)}</td>
                      <td className="text-center text-slate-500 dark:text-slate-400 whitespace-nowrap">{fmtDate(p.createdAt)}</td>
                      <td className="text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <Link to={`/admin/marketplace/${p._id}`}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/30 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap">
                            <Eye className="w-3 h-3" /> Details
                          </Link>
                          <button onClick={() => setUpdateTarget(p)}
                            className="px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold inline-flex items-center gap-1 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors whitespace-nowrap">
                            <Pencil className="w-3 h-3" /> Update
                          </button>
                          <button onClick={() => handleDelete(p._id)}
                            className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors whitespace-nowrap">
                            <Trash2 className="w-3 h-3" /> Delete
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

      {/* Modals */}
      {updateTarget  && <UpdateModal  project={updateTarget}  onClose={() => setUpdateTarget(null)}  onConfirm={handleConfirm} />}
      {detailsTarget && <DetailsModal project={detailsTarget} onClose={() => setDetailsTarget(null)} />}
    </div>
  );
}
