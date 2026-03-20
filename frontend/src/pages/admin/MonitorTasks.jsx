import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksApi, walletApi, disputesApi } from '../../lib/api';
import { Search, Briefcase, DollarSign, Loader2, Scale, X } from 'lucide-react';
import swal from '../../utils/swal';
import Swal from 'sweetalert2';
import { useAppTheme } from '../../context/ThemeContext';

const STATUSES = ['ALL','OPEN','PAYMENT_HELD','IN_PROGRESS','SUBMITTED','DISPUTED','COMPLETED','CANCELLED','REFUNDED'];

// ── Dark theme status/filter META ──────────────────────────────────────────
const STATUS_META_D = {
  OPEN:         { label: 'Open',             dot: 'bg-sky-400',     pill: 'bg-sky-500/15 text-sky-300 border border-sky-500/30' },
  PAYMENT_HELD: { label: 'In Progress',      dot: 'bg-amber-400',   pill: 'bg-amber-500/15 text-amber-300 border border-amber-500/30' },
  IN_PROGRESS:  { label: 'In Progress',      dot: 'bg-indigo-400',  pill: 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30' },
  SUBMITTED:    { label: 'Awaiting Approval',dot: 'bg-violet-400',  pill: 'bg-violet-500/15 text-violet-300 border border-violet-500/30' },
  COMPLETED:    { label: 'Completed',        dot: 'bg-emerald-400', pill: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' },
  CANCELLED:    { label: 'Cancelled',        dot: 'bg-rose-400',    pill: 'bg-rose-500/15 text-rose-300 border border-rose-500/30' },
  DISPUTED:     { label: 'Disputed',         dot: 'bg-rose-400',    pill: 'bg-rose-500/15 text-rose-300 border border-rose-500/30', pulse: true },
  REFUNDED:     { label: 'Refunded',         dot: 'bg-slate-500',   pill: 'bg-slate-500/15 text-slate-400 border border-slate-500/30' },
};
// ── Filter bar META (single, theme-aware via textL/textD/badgeL/badgeD) ────
const FILTER_META = {
  ALL:          { label: 'All',         textL: 'text-amber-600',   textD: 'text-amber-400',   badgeL: 'bg-amber-100 text-amber-600',     badgeD: 'bg-amber-500/20 text-amber-300'    },
  OPEN:         { label: 'Open',        textL: 'text-sky-600',     textD: 'text-sky-400',     badgeL: 'bg-sky-100 text-sky-600',         badgeD: 'bg-sky-500/20 text-sky-300'        },
  PAYMENT_HELD: { label: 'Held',        textL: 'text-amber-600',   textD: 'text-amber-400',   badgeL: 'bg-amber-100 text-amber-600',     badgeD: 'bg-amber-500/20 text-amber-300'    },
  IN_PROGRESS:  { label: 'In Progress', textL: 'text-indigo-600',  textD: 'text-indigo-400',  badgeL: 'bg-indigo-100 text-indigo-600',   badgeD: 'bg-indigo-500/20 text-indigo-300'  },
  SUBMITTED:    { label: 'Submitted',   textL: 'text-violet-600',  textD: 'text-violet-400',  badgeL: 'bg-violet-100 text-violet-600',   badgeD: 'bg-violet-500/20 text-violet-300'  },
  DISPUTED:     { label: 'Disputed',    textL: 'text-rose-600',    textD: 'text-rose-400',    badgeL: 'bg-rose-100 text-rose-600',       badgeD: 'bg-rose-500/20 text-rose-300'      },
  COMPLETED:    { label: 'Completed',   textL: 'text-emerald-600', textD: 'text-emerald-400', badgeL: 'bg-emerald-100 text-emerald-600', badgeD: 'bg-emerald-500/20 text-emerald-300' },
  CANCELLED:    { label: 'Cancelled',   textL: 'text-red-600',     textD: 'text-red-400',     badgeL: 'bg-red-100 text-red-600',         badgeD: 'bg-red-500/20 text-red-300'        },
  REFUNDED:     { label: 'Refunded',    textL: 'text-slate-600',   textD: 'text-slate-400',   badgeL: 'bg-slate-200 text-slate-600',     badgeD: 'bg-slate-500/20 text-slate-400'    },
};

// ── Light theme STATUS META ───────────────────────────────────────────────
const STATUS_META_L = {
  OPEN:         { label: 'Open',             dot: 'bg-sky-500',     pill: 'bg-sky-50 text-sky-700 border border-sky-200' },
  PAYMENT_HELD: { label: 'In Progress',      dot: 'bg-amber-500',   pill: 'bg-amber-50 text-amber-700 border border-amber-200' },
  IN_PROGRESS:  { label: 'In Progress',      dot: 'bg-indigo-500',  pill: 'bg-indigo-50 text-indigo-700 border border-indigo-200' },
  SUBMITTED:    { label: 'Awaiting Approval',dot: 'bg-violet-500',  pill: 'bg-violet-50 text-violet-700 border border-violet-200' },
  COMPLETED:    { label: 'Completed',        dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  CANCELLED:    { label: 'Cancelled',        dot: 'bg-rose-500',    pill: 'bg-rose-50 text-rose-700 border border-rose-200' },
  DISPUTED:     { label: 'Disputed',         dot: 'bg-rose-500',    pill: 'bg-rose-50 text-rose-700 border border-rose-200', pulse: true },
  REFUNDED:     { label: 'Refunded',         dot: 'bg-slate-400',   pill: 'bg-slate-100 text-slate-600 border border-slate-200' },
};
const fmtInr = n => `₹${(n || 0).toLocaleString('en-IN')}`;

export default function MonitorTasks() {
  const navigate                  = useNavigate();
  const [tasks, setTasks]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('ALL');
  const [actionId, setActionId]   = useState(null);

  const { mode } = useAppTheme();
  const isDark = mode === 'dark';
  const STATUS_META = isDark ? STATUS_META_D : STATUS_META_L;

  const load = () =>
    tasksApi.getAll().then(r => setTasks(r.data || [])).catch(console.error).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const adminRelease = async (task) => {
    const bid = task.acceptedBidAmount || task.budget;
    const fee = Math.round(bid * 0.1);
    const pay = bid - fee;
    const { value } = await swal.show({
      html: `
        <p class="text-sm text-slate-600 mb-3">
          <b>₹${bid?.toLocaleString()}</b> held in escrow.<br/>
          Platform fee (10%): <b>₹${fee?.toLocaleString()}</b><br/>
          Developer receives: <b>₹${pay?.toLocaleString()}</b>
        </p>
        <label class="block text-left text-xs font-semibold text-slate-500 mb-1">Reason for release <span class="text-red-500">*</span></label>
        <textarea id="swal-reason" class="swal2-textarea !mt-0 w-full text-sm" rows="2"
          placeholder="e.g. Work verified and approved by admin"></textarea>`,
      confirmButtonText: 'Release Payment',
      showCancelButton: true,
      confirmButtonColor: '#059669',
      preConfirm: () => {
        const reason = document.getElementById('swal-reason')?.value?.trim();
        if (!reason || reason.length < 5) {
          Swal.showValidationMessage('Please provide a reason (min 5 characters)');
          return false;
        }
        return reason;
      },
    });
    if (!value) return;
    setActionId(task._id);
    try {
      await walletApi.adminReleaseEscrow(task._id, value);
      await load();
      swal.successToast('Payment Released!', `₹${pay?.toLocaleString()} sent to developer.`);
    } catch (e) {
      swal.error('Release Failed', e.message);
    }
    setActionId(null);
  };

  const adminResolveDispute = async (task) => {
    const bid = task.acceptedBidAmount || task.budget;
    const { value } = await swal.show({
      title: 'Resolve Dispute',
      html: `
        <p class="text-sm text-slate-500 mb-3">Escrow: <b>₹${bid?.toLocaleString()}</b></p>
        <label class="block text-left text-xs font-semibold text-slate-500 mb-1">Resolution Type <span class="text-red-500">*</span></label>
        <select id="swal-res-type" class="swal2-select !mt-0 w-full text-sm">
          <option value="">— select —</option>
          <option value="REFUND_CLIENT">Refund Client (full refund, no platform cut)</option>
          <option value="RELEASE_DEVELOPER">Release to Developer (standard 10% fee)</option>
          <option value="SPLIT">Split (specify developer %, 10% platform fee applies)</option>
        </select>
        <div id="swal-split-wrap" class="hidden mt-2">
          <label class="block text-left text-xs font-semibold text-slate-500 mb-1">Developer Share % (of amount after 10% fee)</label>
          <input id="swal-split-pct" class="swal2-input !mt-0 w-full" type="number" min="0" max="100" value="50" placeholder="50"/>
        </div>
        <label class="block text-left text-xs font-semibold text-slate-500 mt-3 mb-1">Admin Reason <span class="text-red-500">*</span></label>
        <textarea id="swal-reason" class="swal2-textarea !mt-0 w-full text-sm" rows="2"
          placeholder="Explain how the dispute was resolved…"></textarea>`,
      confirmButtonText: 'Resolve Dispute',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      didOpen: () => {
        document.getElementById('swal-res-type').addEventListener('change', (e) => {
          document.getElementById('swal-split-wrap').classList.toggle('hidden', e.target.value !== 'SPLIT');
        });
      },
      preConfirm: () => {
        const resolutionType = document.getElementById('swal-res-type')?.value;
        const reason         = document.getElementById('swal-reason')?.value?.trim();
        const splitPercent   = Number(document.getElementById('swal-split-pct')?.value || 50);
        if (!resolutionType) { Swal.showValidationMessage('Select a resolution type'); return false; }
        if (!reason || reason.length < 5) { Swal.showValidationMessage('Reason must be at least 5 characters'); return false; }
        return { resolutionType, reason, splitPercent };
      },
    });
    if (!value) return;
    setActionId(task._id);
    try {
      await disputesApi.resolve(task._id, value);
      await load();
      swal.successToast('Dispute Resolved!', `Resolution: ${value.resolutionType}`);
    } catch (e) {
      swal.error('Resolution Failed', e.message);
    }
    setActionId(null);
  };

  const countOf = s => s === 'ALL' ? tasks.length : tasks.filter(t => t.status === s).length;

  const filtered = tasks.filter(t =>
    (filter === 'ALL' || t.status === filter) &&
    (!search || t.title?.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className={`h-12 rounded-2xl ${isDark ? 'bg-white/[0.04] border border-white/[0.06]' : 'bg-slate-100 border border-slate-200'}`} />
      <div className={`rounded-2xl overflow-hidden ${isDark ? 'border border-white/[0.07] bg-[#0a1628]' : 'border border-slate-200 bg-white'}`}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className={`flex items-center gap-4 px-6 py-4 border-b ${isDark ? 'border-white/[0.05]' : 'border-slate-100'}`}>
            <div className="flex-1 space-y-1.5">
              <div className={`h-3.5 w-48 rounded ${isDark ? 'bg-white/[0.07]' : 'bg-slate-100'}`} />
              <div className={`h-3 w-32 rounded ${isDark ? 'bg-white/[0.04]' : 'bg-slate-100'}`} />
            </div>
            <div className={`h-5 w-24 rounded-full ${isDark ? 'bg-white/[0.07]' : 'bg-slate-100'}`} />
            <div className={`h-7 w-28 rounded-lg ${isDark ? 'bg-white/[0.07]' : 'bg-slate-100'}`} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">

      {/* Toolbar */}
      <div className="flex flex-col gap-3">

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks…"
            className={`w-full pl-10 pr-9 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition ${
              isDark
                ? 'border-white/[0.08] bg-white/[0.05] text-slate-200 placeholder-slate-500 focus:ring-amber-500/40 focus:border-amber-500/50'
                : 'border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:ring-indigo-500/30 focus:border-indigo-400 shadow-sm'
            }`}
          />
          {search && (
            <button onClick={() => setSearch('')} className={`absolute right-3 top-1/2 -translate-y-1/2 transition ${isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status filter bar */}
        <div className={`flex items-center gap-1 p-1 rounded-xl flex-wrap border ${
          isDark ? 'bg-slate-800/60 border-slate-700/50' : 'bg-slate-100 border-slate-200'
        }`}>
          {STATUSES.map(s => {
            const fm = FILTER_META[s];
            const count = countOf(s);
            const isActive = filter === s;
            const activeText  = isDark ? fm.textD  : fm.textL;
            const activeBadge = isDark ? fm.badgeD : fm.badgeL;
            return (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? `${isDark ? 'bg-slate-700 shadow-sm shadow-slate-900/50' : 'bg-white shadow-sm'} ${activeText}`
                    : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {fm.label}
                {count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                    isActive ? activeBadge : isDark ? 'bg-slate-700/60 text-slate-400' : 'bg-slate-200 text-slate-500'
                  }`}>{count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table / empty */}
      {filtered.length === 0 ? (
        <div className={`flex flex-col items-center py-20 gap-3 rounded-2xl border ${isDark ? 'border-white/[0.07] bg-[#0a1628]' : 'border-slate-200 bg-white shadow-sm'}`}>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-amber-400" />
          </div>
          <p className={`font-medium text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>No tasks found</p>
          <p className={`text-xs ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Try a different search or filter</p>
        </div>
      ) : (
        <div className={`rounded-2xl overflow-hidden ${isDark ? 'border border-white/[0.07] bg-[#0a1628]' : 'border border-slate-200 bg-white shadow-sm'}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead>
                <tr className={`border-b ${isDark ? 'border-white/[0.06] bg-white/[0.025]' : 'border-slate-200 bg-slate-50'}`}>
                    {['Title', 'Client', 'Developer', 'Budget', 'Status', 'Skills', 'Actions'].map((h) => (
                      <th key={h} className={`text-center px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <div className="w-full flex justify-center">{h}</div>
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t, idx) => {
                  const busy = actionId === t._id;
                  const sm = STATUS_META[t.status] ?? { label: t.status?.replace(/_/g,' '), dot: 'bg-slate-500', pill: 'bg-slate-500/15 text-slate-400 border border-slate-500/25' };
                  return (
                    <tr key={t._id} className={`transition-colors ${idx < filtered.length - 1 ? (isDark ? 'border-b border-white/[0.05]' : 'border-b border-slate-100') : ''} ${isDark ? 'hover:bg-white/[0.025]' : 'hover:bg-slate-50'}`}>

                      {/* Title */}
                      <td className="px-5 py-4 max-w-[180px]">
                        <p className={`font-semibold text-sm capitalize truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>{t.title}</p>
                      </td>

                      {/* Client */}
                      <td className={`px-5 py-4 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{t.clientId?.name || '—'}</td>

                      {/* Developer */}
                      <td className={`px-5 py-4 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{t.developerId?.name || '—'}</td>

                      {/* Budget */}
                      <td className={`px-5 py-4 font-bold text-sm whitespace-nowrap ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                        {fmtInr(t.acceptedBidAmount || t.budget)}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border whitespace-nowrap ${sm.pill}`}>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${sm.dot} ${sm.pulse ? 'animate-pulse' : ''}`} />
                          {sm.label}
                        </span>
                      </td>

                      {/* Skills */}
                      <td className={`px-5 py-4 text-xs max-w-[180px] truncate ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        {t.techSkills?.join(', ') || '—'}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => navigate(`/admin/tasks/${t._id}/arbitration`)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap border ${
                              isDark
                                ? 'bg-white/[0.06] border-white/[0.10] text-slate-300 hover:bg-white/[0.12] hover:text-white hover:border-white/[0.22] hover:shadow-[0_0_16px_rgba(255,255,255,0.06)]'
                                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                            }`}
                          >
                            View Detail
                          </button>

                          {t.status === 'SUBMITTED' && (
                            <button
                              onClick={() => adminRelease(t)}
                              disabled={busy}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-200 disabled:opacity-50 whitespace-nowrap border ${
                                isDark
                                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.35)]'
                                  : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-500 hover:shadow-[0_4px_16px_rgba(16,185,129,0.25)]'
                              }`}
                            >
                              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <DollarSign className="w-3.5 h-3.5" />}
                              Release Payment
                            </button>
                          )}

                          {t.status === 'DISPUTED' && (
                            <button
                              onClick={() => adminResolveDispute(t)}
                              disabled={busy}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-200 disabled:opacity-50 whitespace-nowrap border ${
                                isDark
                                  ? 'bg-rose-500/15 border-rose-500/30 text-rose-400 hover:bg-rose-500 hover:text-white hover:border-rose-500 hover:shadow-[0_0_20px_rgba(244,63,94,0.35)]'
                                  : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-600 hover:text-white hover:border-rose-500 hover:shadow-[0_4px_16px_rgba(244,63,94,0.25)]'
                              }`}
                            >
                              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Scale className="w-3.5 h-3.5" />}
                              Resolve Dispute
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className={`px-5 py-3 border-t flex items-center justify-between ${isDark ? 'border-white/[0.05] bg-white/[0.02]' : 'border-slate-100 bg-slate-50'}`}>
            <p className={`text-xs ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>
              Showing <span className={`font-semibold ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>{filtered.length}</span> of <span className={`font-semibold ${isDark ? 'text-slate-400' : 'text-slate-700'}`}>{tasks.length}</span> tasks
            </p>
            {filter !== 'ALL' && (
              <button onClick={() => setFilter('ALL')} className={`text-xs transition-colors flex items-center gap-1 ${isDark ? 'text-slate-500 hover:text-amber-400' : 'text-slate-400 hover:text-amber-600'}`}>
                <X className="w-3 h-3" /> Clear filter
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

