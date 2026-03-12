import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { tasksApi, walletApi, disputesApi, proposalsApi } from '../../lib/api';
import {
  Briefcase, Users, Loader2, Trash2, MessageSquare,
  CreditCard, CheckCircle, AlertTriangle, Plus, Clock, Eye,
  Search, IndianRupee, Pencil,
} from 'lucide-react';
import swal from '../../utils/swal';

// ─── constants ──────────────────────────────────────────────────────────────
const STATUS_META = {
  OPEN:         { label: 'Open',              cls: 'bg-sky-100 text-sky-700 border-sky-200',             bar: 'bg-sky-400',     left: 'border-l-sky-400',      gradient: 'from-sky-400 to-blue-400'         },
  PAYMENT_HELD: { label: 'Funded',            cls: 'bg-amber-100 text-amber-700 border-amber-200',       bar: 'bg-amber-400',   left: 'border-l-amber-400',    gradient: 'from-amber-400 to-orange-400'     },
  IN_PROGRESS:  { label: 'In Progress',       cls: 'bg-indigo-100 text-indigo-700 border-indigo-200',    bar: 'bg-indigo-400',  left: 'border-l-indigo-400',   gradient: 'from-indigo-500 to-violet-400'    },
  SUBMITTED:    { label: 'Awaiting Approval', cls: 'bg-purple-100 text-purple-700 border-purple-200',    bar: 'bg-purple-400',  left: 'border-l-purple-400',   gradient: 'from-purple-500 to-fuchsia-400'   },
  COMPLETED:    { label: 'Completed',         cls: 'bg-emerald-100 text-emerald-700 border-emerald-200', bar: 'bg-emerald-400', left: 'border-l-emerald-400',  gradient: 'from-emerald-500 to-teal-400'     },
  DISPUTED:     { label: 'Disputed',          cls: 'bg-rose-100 text-rose-700 border-rose-200',          bar: 'bg-rose-400',    left: 'border-l-rose-500',     gradient: 'from-rose-500 to-pink-400'        },
  CANCELLED:    { label: 'Cancelled',         cls: 'bg-slate-100 text-slate-500 border-slate-200',       bar: 'bg-slate-300',   left: 'border-l-slate-300',    gradient: 'from-slate-400 to-slate-300'      },
  REFUNDED:     { label: 'Refunded',          cls: 'bg-slate-100 text-slate-500 border-slate-200',       bar: 'bg-slate-300',   left: 'border-l-slate-300',    gradient: 'from-slate-400 to-slate-300'      },
};

const ACTIVE = ['OPEN','PAYMENT_HELD','IN_PROGRESS','SUBMITTED','DISPUTED'];
const TABS = [
  { key: 'all',       label: 'All',       filter: () => true },
  { key: 'open',      label: 'Open',      filter: t => t.status === 'OPEN' },
  { key: 'active',    label: 'Active',    filter: t => ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(t.status) },
  { key: 'completed', label: 'Completed', filter: t => t.status === 'COMPLETED' },
  { key: 'disputed',  label: 'Disputed',  filter: t => t.status === 'DISPUTED' },
];

const fmtCur = n => n ? Number(n).toLocaleString('en-IN') : '—';
const fmt    = d => d ? new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'2-digit'}) : '—';

// ─── Component ───────────────────────────────────────────────────────────────

export default function MyJobs() {
  const [tasks,    setTasks]    = useState([]);
  const [counts,   setCounts]   = useState({});
  const [loading,  setLoading]  = useState(true);
  const [actionId, setActionId] = useState(null);
  const [tab,      setTab]      = useState('all');
  const [search,   setSearch]   = useState('');
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const r = await tasksApi.getMyTasks();
      const allTasks = r.data || [];
      setTasks(allTasks);
      const openJobs = allTasks.filter(t => t.status === 'OPEN');
      if (openJobs.length > 0) {
        const results = await Promise.allSettled(openJobs.map(t => proposalsApi.getByTask(t._id)));
        const countMap = {};
        openJobs.forEach((t, i) => {
          const res = results[i];
          countMap[t._id] = res.status === 'fulfilled' ? (res.value?.data?.length || 0) : 0;
        });
        setCounts(countMap);
      }
    } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const holdEscrow = async (task) => {
    const bidAmount = task.acceptedBidAmount || task.budget;
    const confirm = await swal.confirm({
      icon: 'question',
      title: 'Pay for Project',
      html: `Pay <b>₹${bidAmount?.toLocaleString()}</b> to start this project?<br><small>The payment is held by the admin and only released to the developer after you approve the completed work (10% platform fee applies).</small>`,
      confirmButtonText: 'Yes, Pay Now',
      confirmButtonColor: '#4f46e5',
    });
    if (!confirm.isConfirmed) return;
    setActionId(task._id);
    try {
      await walletApi.holdEscrow(task._id);
      await load();
      swal.successToast('Payment Sent!', `₹${bidAmount?.toLocaleString()} is now held by the admin.`);
    } catch (e) {
      swal.confirm({ icon: 'error', title: 'Payment Failed', text: e.message, confirmButtonText: 'Add Funds' }).then(r => { if (r.isConfirmed) navigate('/client/wallet'); });
    }
    setActionId(null);
  };

  const requestCompletion = async () => {
    await swal.show({
      icon: 'info',
      title: 'Work Submitted',
      html: 'Your approval has been recorded.<br/>Admin will verify and release payment to the developer.',
    });
  };

  const deleteTask = async (taskId) => {
    const confirm = await swal.confirm({ icon: 'warning', title: 'Delete this job?', text: 'This action cannot be undone.', confirmButtonText: 'Delete', confirmButtonColor: '#dc2626' });
    if (!confirm.isConfirmed) return;
    try { await tasksApi.delete(taskId); setTasks(t => t.filter(x => x._id !== taskId)); swal.successToast('Job Deleted', 'The job has been removed successfully.'); }
    catch (e) { swal.error('Delete Failed', e.message); }
  };

  const raiseDispute = async (task) => {
    const confirm = await swal.confirm({
      icon: 'warning',
      title: 'Raise a Dispute?',
      html: `<p class="text-sm">This will escalate <b>${task.title.slice(0, 50)}</b> to admin review. Use this only if the issue cannot be resolved directly with the developer.</p>`,
      confirmButtonText: 'Raise Dispute',
      confirmButtonColor: '#dc2626',
    });
    if (!confirm.isConfirmed) return;
    setActionId(task._id);
    try {
      await disputesApi.raise(task._id);
      await load();
      swal.infoToast('Dispute Raised', 'Admin has been notified and will review the case.');
    } catch (e) {
      swal.error('Failed', e.message);
    }
    setActionId(null);
  };

  // ── derived data ──────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const tabFn = TABS.find(t => t.key === tab)?.filter ?? (() => true);
    const q = search.trim().toLowerCase();
    return tasks
      .filter(tabFn)
      .filter(t => !q || t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [tasks, tab, search]);

  // ── loading skeleton ───────────────────────────────────────────────────────
  if (loading) return (
    <div className="space-y-5">
      <div className="flex gap-3">
        <div className="h-10 flex-1 bg-slate-100 animate-pulse rounded-xl" />
        <div className="h-10 w-36 bg-slate-100 animate-pulse rounded-xl" />
      </div>
      <div className="h-9 w-80 bg-slate-100 animate-pulse rounded-xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex justify-between gap-3">
              <div className="h-5 w-40 bg-slate-100 animate-pulse rounded-lg" />
              <div className="h-5 w-20 bg-slate-100 animate-pulse rounded-full" />
            </div>
            <div className="h-4 w-full bg-slate-100 animate-pulse rounded" />
            <div className="h-4 w-3/4 bg-slate-100 animate-pulse rounded" />
            <div className="flex gap-2 pt-2">
              <div className="h-5 w-16 bg-slate-100 animate-pulse rounded" />
              <div className="h-5 w-16 bg-slate-100 animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">

      {/* ── Toolbar ─────────────────────────────────────────────────────── */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search jobs by title or description…"
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white shadow-sm"
          />
        </div>
        <Link to="/client/post-job"
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm whitespace-nowrap">
          <Plus className="w-4 h-4" /> Post New Job
        </Link>
      </div>

      {/* ── Filter tabs ─────────────────────────────────────────────────── */}
      {tasks.length > 0 && (
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit flex-wrap">
          {TABS.map(({ key, label, filter }) => {
            const count = tasks.filter(filter).length;
            return (
              <button key={key} onClick={() => setTab(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  tab === key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}>
                {label}
                {count > 0 && (
                  <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                    tab === key ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'
                  }`}>{count}</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* ── Empty state ─────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
            {search ? <Search className="w-6 h-6 text-slate-300" /> : <Briefcase className="w-6 h-6 text-slate-300" />}
          </div>
          <div className="text-center">
            <p className="font-semibold text-slate-700">
              {search ? `No jobs match "${search}"` : tab === 'all' ? 'No jobs posted yet' : `No ${tab} jobs found`}
            </p>
            <p className="text-slate-400 text-sm mt-1">
              {search
                ? 'Try adjusting your search term.'
                : tab === 'all'
                  ? 'Post your first job to start receiving proposals.'
                  : 'Switch to "All" to see every job.'}
            </p>
          </div>
          {tab === 'all' && !search && (
            <Link to="/client/post-job"
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors">
              <Plus className="w-4 h-4" /> Post a Job
            </Link>
          )}
        </div>

      ) : (
        /* ── Job cards grid ─────────────────────────────────────────────── */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(task => {
            const sm = STATUS_META[task.status] ?? { label: task.status, cls: 'bg-slate-100 text-slate-500 border-slate-200', bar: 'bg-slate-300' };
            const proposalCount = counts[task._id] ?? 0;
            return (
              <div
                key={task._id}
                className="group bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
                onClick={() => navigate(`/client/my-jobs/${task._id}`)}
              >
                {/* Top status gradient bar */}
                <div className={`h-0.5 bg-gradient-to-r ${sm.gradient}`} />
                <div className="p-5 flex flex-col flex-1 gap-3">

                  {/* Row 1: Title + status badge + actions */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-[15px] leading-snug line-clamp-1 capitalize tracking-tight flex-1">
                      {task.title}
                    </h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${sm.cls}`}>
                        {sm.label}
                      </span>
                      <div className="flex items-center gap-0.5" onClick={e => e.stopPropagation()}>
                        {task.status === 'OPEN' && (
                          <button
                            onClick={() => navigate(`/client/update-job/${task._id}`)}
                            className="p-1.5 text-slate-300 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-lg transition-colors"
                            title="Edit job"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {task.status === 'OPEN' && !task.developerId && (
                          <button
                            onClick={() => deleteTask(task._id)}
                            className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete job"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Description — always exactly 2 lines */}
                  <p className="text-[13px] text-slate-500 line-clamp-2 leading-relaxed min-h-[2.5rem]">
                    {task.description}
                  </p>

                  {/* Row 4: Skill tags */}
                  <div className="flex items-center gap-1.5 overflow-hidden h-6">
                    {task.techSkills?.slice(0, 3).map(s => (
                      <span key={s} className="shrink-0 bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap">
                        {s}
                      </span>
                    ))}
                    {task.techSkills?.length > 3 && (
                      <span className="shrink-0 text-xs text-slate-400 font-medium">+{task.techSkills.length - 3}</span>
                    )}
                  </div>

                  {/* Row 5: Budget · Duration · Developer · date */}
                  <div className="flex items-center gap-4 text-[12px] text-slate-500 pt-1 border-t border-slate-100">
                    <span className="flex items-center gap-1 font-bold text-emerald-600">
                      <IndianRupee className="w-3.5 h-3.5" />
                      {fmtCur(task.acceptedBidAmount || task.budget)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {task.duration || '—'}
                    </span>
                    {task.developerId && (
                      <span className="flex items-center gap-1 truncate max-w-[100px]">
                        <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{task.developerId?.name || 'Developer'}</span>
                      </span>
                    )}
                    {task.status === 'OPEN' && proposalCount > 0 && (
                      <span className="flex items-center gap-1 text-indigo-600 font-semibold">
                        <Users className="w-3.5 h-3.5" />
                        {proposalCount}
                      </span>
                    )}
                    <span className="ml-auto text-slate-400 text-[11px] shrink-0">{fmt(task.createdAt)}</span>
                  </div>

                  {/* Row 6: Action buttons */}
                  <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    {task.status === 'OPEN' && (
                      <Link to={`/client/proposals/${task._id}`}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm">
                        <Eye className="w-3.5 h-3.5" />
                        Proposals{proposalCount > 0 ? ` (${proposalCount})` : ''}
                      </Link>
                    )}
                    {task.status === 'OPEN' && task.developerId && (
                      <button
                        onClick={() => holdEscrow(task)}
                        disabled={actionId === task._id}
                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm disabled:opacity-60"
                      >
                        {actionId === task._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CreditCard className="w-3.5 h-3.5" />}
                        Fund
                      </button>
                    )}
                    {['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(task.status) && (
                      <button
                        onClick={() => navigate(`/client/my-jobs/${task._id}`)}
                        className="group flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-[#1E293B] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-bold rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm border border-slate-200 dark:border-[#334155] hover:border-indigo-200 dark:hover:border-indigo-800/60"
                      >
                        <MessageSquare className="w-3.5 h-3.5 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" /> Chat
                      </button>
                    )}
                    {task.status === 'SUBMITTED' && (
                      <button
                        onClick={e => { e.stopPropagation(); navigate(`/client/my-jobs/${task._id}`, { state: { tab: 'Reports' } }); }}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Approve Work
                      </button>
                    )}
                    {task.status === 'IN_PROGRESS' && (
                      <button
                        onClick={() => raiseDispute(task)}
                        disabled={actionId === task._id}
                        className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition-colors disabled:opacity-60"
                      >
                        {actionId === task._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                        Dispute
                      </button>
                    )}
                    {task.status === 'COMPLETED' && (
                      <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-bold">
                        <CheckCircle className="w-4 h-4" /> Payment released
                      </div>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

