import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { tasksApi, walletApi, proposalsApi } from '../../lib/api';
import StatCard from '../../shared/components/StatCard';
import {
  Briefcase, IndianRupee, FileText, CheckCircle, Search, ChevronRight,
  Clock, AlertCircle, Wallet, ArrowUpRight, Star,
} from 'lucide-react';

const STATUS_META = {
  OPEN:         { label: 'Open',         cls: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'           },
  PAYMENT_HELD: { label: 'Funded',       cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'  },
  IN_PROGRESS:  { label: 'In Progress',  cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'},
  SUBMITTED:    { label: 'Submitted',    cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'},
  COMPLETED:    { label: 'Completed',    cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'},
  DISPUTED:     { label: 'Disputed',     cls: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'      },
  CANCELLED:    { label: 'Cancelled',    cls: 'bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-400'  },
};

const PROPOSAL_META = {
  PENDING:   { cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'   },
  ACCEPTED:  { cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'},
  REJECTED:  { cls: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'       },
  WITHDRAWN: { cls: 'bg-slate-100 text-slate-500 dark:bg-slate-700/50 dark:text-slate-400'   },
};

const RUNNING_STATUSES = ['OPEN', 'PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED', 'DISPUTED'];

const PROGRESS = {
  OPEN:         { pct: 8,  bar: 'bg-sky-400',    txt: 'text-sky-600'    },
  PAYMENT_HELD: { pct: 22, bar: 'bg-amber-400',   txt: 'text-amber-600'  },
  IN_PROGRESS:  { pct: 55, bar: 'bg-indigo-500',  txt: 'text-indigo-600' },
  SUBMITTED:    { pct: 88, bar: 'bg-purple-500',  txt: 'text-purple-600' },
  DISPUTED:     { pct: 65, bar: 'bg-rose-400',    txt: 'text-rose-600'   },
};

const avatarBg = n => {
  const p = ['bg-violet-500', 'bg-indigo-500', 'bg-sky-500', 'bg-teal-500', 'bg-amber-500', 'bg-rose-500'];
  return p[(n?.charCodeAt(0) || 0) % p.length];
};
const initials = n => (n || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
const fmtCur   = n => `₹${(n || 0).toLocaleString('en-IN')}`;
const fmt      = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—';

function Sk({ className = '' }) {
  return <div className={`bg-slate-100 dark:bg-slate-800 animate-pulse rounded-xl ${className}`} />;
}

export default function DeveloperDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks,     setTasks]     = useState([]);
  const [proposals, setProposals] = useState([]);
  const [wallet,    setWallet]    = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([tasksApi.getMyAssigned(), walletApi.get(), proposalsApi.getMine()])
      .then(([t, w, p]) => {
        if (cancelled) return;
        setTasks(t.data || []);
        setWallet(w.data ?? null);
        setProposals((p.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      })
      .catch(err => { if (!cancelled) setError(err.message || 'Failed to load dashboard.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const totalProposals   = proposals.length;
  const activeJobs       = tasks.filter(t => RUNNING_STATUSES.includes(t.status)).length;
  const completedJobs    = tasks.filter(t => t.status === 'COMPLETED').length;
  const pendingProposals = proposals.filter(p => p.status === 'PENDING').length;

  const runningTasks = tasks
    .filter(t => RUNNING_STATUSES.includes(t.status))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const firstName   = user?.name?.split(' ')[0] ?? 'there';

  if (loading) return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <Sk key={i} className="h-24" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Sk className="h-96 lg:col-span-8" />
        <div className="lg:col-span-4 space-y-4">
          <Sk className="h-28" /><Sk className="h-24" /><Sk className="h-48" />
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center py-20 gap-4">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center">
        <AlertCircle className="w-7 h-7 text-rose-500" />
      </div>
      <p className="text-slate-700 dark:text-slate-300 font-semibold">{error}</p>
      <button onClick={() => window.location.reload()}
        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors">
        Retry
      </button>
    </div>
  );

  return (
    <div className="space-y-5">

      {/* -- Welcome Banner ------------------------------------------- */}
      <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-lg shadow-violet-500/20">
        <div className="absolute -top-10 right-0 w-72 h-72 bg-white/5 rounded-full translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-purple-700/30 rounded-full translate-y-1/2 pointer-events-none" />
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-violet-200 text-sm font-medium mb-1">Welcome back,</p>
            <h1 className="text-2xl font-extrabold tracking-tight mb-1">{firstName} 👋</h1>
            <p className="text-violet-200 text-sm">Here's an overview of your freelancer portal activity.</p>
          </div>
          <Link to="/developer/find-work"
            className="flex items-center gap-2 px-5 py-2.5 bg-white text-violet-700 text-sm font-bold rounded-xl hover:bg-violet-50 transition-colors shadow-sm shrink-0">
            <Search className="w-4 h-4" /> Find Work
          </Link>
        </div>
      </div>

      {/* -- Stat Cards ----------------------------------------------- */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Proposals"    value={totalProposals} icon={FileText}    color="indigo"  trend="up" trendValue="submitted"  />
        <StatCard title="Active Projects" value={activeJobs}     icon={Briefcase}   color="purple"  trend="up" trendValue="in progress" />
        <StatCard title="Completed"       value={completedJobs}  icon={CheckCircle} color="emerald" subtitle="all time"                />
        <StatCard title="Wallet Balance"  value={fmtCur(wallet?.balance)} icon={Wallet} color="amber" subtitle="available"             />
      </div>

      {/* -- Main 8 + 4 Grid ------------------------------------------ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        {/* +- LEFT: Active Projects (8 cols) -------------------------- */}
        <div className="lg:col-span-8 bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm dark:shadow-slate-900/40 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-[#2A3446]">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-violet-50 dark:bg-violet-900/40 rounded-lg flex items-center justify-center">
                <Briefcase className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              </div>
              <h2 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Active Projects</h2>
              {runningTasks.length > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-[10px] font-bold rounded-full">{runningTasks.length}</span>
              )}
            </div>
            <Link to="/developer/active-projects"
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 font-semibold transition-colors">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {runningTasks.length === 0 ? (
            <div className="flex flex-col items-center py-14 gap-3">
              <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-900/30 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-violet-300 dark:text-violet-500" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">No active projects right now</p>
                <p className="text-slate-400 dark:text-slate-500 text-xs mt-0.5">Browse available jobs and send a proposal.</p>
              </div>
              <Link to="/developer/find-work"
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors">
                <Search className="w-3.5 h-3.5" /> Find Work
              </Link>
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-100 dark:divide-[#2A3446]">
                {runningTasks.slice(0, 5).map(task => {
                  const sm  = STATUS_META[task.status] || { label: task.status, cls: 'bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-400' };
                  const pg  = PROGRESS[task.status]    || { pct: 0, bar: 'bg-slate-300', txt: 'text-slate-500' };
                  return (
                    <div key={task._id}
                      onClick={() => navigate(`/developer/active-projects/${task._id}`)}
                      className="px-5 py-4 hover:bg-slate-50/80 dark:hover:bg-[#1A2332] transition-colors duration-150 cursor-pointer group border-l-2 border-l-transparent hover:border-l-emerald-500 dark:hover:border-l-emerald-600">

                      {/* Top row: title + budget + status + arrow */}
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 truncate capitalize leading-snug">{task.title}</p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                            <Clock className="w-2.5 h-2.5 shrink-0" />
                            <span>{task.duration || '—'}</span>
                            {task.clientId?.name && (<><span>·</span><span>{task.clientId.name}</span></>)}
                            <span>·</span><span>{fmt(task.createdAt)}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[13px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                            <IndianRupee className="w-3 h-3" />
                            {(task.acceptedBidAmount || task.budget || 0).toLocaleString('en-IN')}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${sm.cls}`}>{sm.label}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 transition-colors" />
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wide">Progress</span>
                          <span className={`text-[10px] font-bold ${pg.txt}`}>{pg.pct}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 dark:bg-slate-700/60 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${pg.bar}`} style={{ width: `${pg.pct}%` }} />
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
              {runningTasks.length > 5 && (
                <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-700/50 bg-slate-50/80 dark:bg-slate-800/40">
                  <Link to="/developer/active-projects"
                    className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center gap-1">
                    View all {runningTasks.length} active projects <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              )}
            </>
          )}
        </div>

        {/* +- RIGHT SIDEBAR (4 cols) ---------------------------------- */}
        <div className="lg:col-span-4 flex flex-col gap-4">

          {/* Wallet --------------------------------------------------- */}
          <div
            onClick={() => navigate('/developer/wallet')}
            className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-violet-900 dark:from-slate-900 dark:via-[#1a1f3a] dark:to-violet-950 rounded-2xl p-5 text-white cursor-pointer hover:shadow-xl hover:shadow-violet-900/40 hover:-translate-y-0.5 transition-all duration-200 group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-white/10 rounded-xl">
                    <Wallet className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-xs text-slate-400 font-semibold">Wallet</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-white/60 transition-colors" />
              </div>
              <p className="text-3xl font-extrabold tracking-tight leading-none">{fmtCur(wallet?.balance)}</p>
              <p className="text-slate-400 text-xs mt-1.5">Available balance</p>
              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-[10px] text-slate-500">Tap to view full wallet &amp; transactions</p>
              </div>
            </div>
          </div>

          {/* Recent Proposals ─────────────────────────────────────── */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm dark:shadow-slate-900/40 overflow-hidden flex-1 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-[#2A3446]">
              <div className="flex items-center gap-2">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">Recent Proposals</h3>
                {pendingProposals > 0 && (
                  <span className="px-1.5 py-0.5 bg-rose-500 text-white text-[9px] font-black rounded-full">{pendingProposals}</span>
                )}
              </div>
              <Link to="/developer/my-proposals" className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">View all</Link>
            </div>
            {proposals.length === 0 ? (
              <div className="py-8 text-center">
                <FileText className="w-8 h-8 text-slate-200 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400 dark:text-slate-500">No proposals submitted yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#2A3446]">
                {proposals.slice(0, 5).map(p => {
                  const pm = PROPOSAL_META[p.status] || { cls: 'bg-slate-100 text-slate-500 dark:bg-slate-700/50 dark:text-slate-400' };
                  const jobTitle = p.taskId?.title || 'Job';
                  return (
                    <div key={p._id}
                      onClick={() => navigate('/developer/my-proposals')}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-[#1A2332] transition-colors duration-150 cursor-pointer">
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 truncate capitalize">{jobTitle}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{fmt(p.createdAt)}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 justify-end">
                          <IndianRupee className="w-2.5 h-2.5" />{(p.bidAmount || 0).toLocaleString('en-IN')}
                        </p>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${pm.cls}`}>{p.status.charAt(0) + p.status.slice(1).toLowerCase()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>{/* end sidebar */}
      </div>
    </div>
  );
}
