import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Briefcase, TrendingUp, CheckCircle, Users, Plus, ChevronRight,
  IndianRupee, Clock, AlertCircle, Wallet, FileText,
  ArrowUpRight, Star,
} from 'lucide-react';
import { tasksApi, walletApi, proposalsApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../shared/components/StatCard';
import { normalizeMediaUrl } from '../../utils/mediaUrl';

const ACTIVE_STATUSES = ['OPEN', 'PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED', 'DISPUTED'];

const STATUS_META = {
  OPEN: { label: 'Open', cls: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300' },
  PAYMENT_HELD: { label: 'Funded', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
  IN_PROGRESS: { label: 'In Progress', cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' },
  SUBMITTED: { label: 'Under Review', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' },
  COMPLETED: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
  DISPUTED: { label: 'Disputed', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300' },
  CANCELLED: { label: 'Cancelled', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-400' },
};
const PROPOSAL_STATUS = {
  PENDING: { cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
  ACCEPTED: { cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
  REJECTED: { cls: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300' },
  WITHDRAWN: { cls: 'bg-slate-100 text-slate-500 dark:bg-slate-700/60 dark:text-slate-400' },
};

const avatarBg = n => { const p = ['bg-violet-500', 'bg-indigo-500', 'bg-sky-500', 'bg-teal-500', 'bg-amber-500', 'bg-rose-500']; return p[(n?.charCodeAt(0) || 0) % p.length]; };
const initials = n => (n || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
const fmtCur = n => `₹${(n || 0).toLocaleString('en-IN')}`;
const fmt = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—';

function Sk({ className = '' }) {
  return <div className={`bg-slate-100 dark:bg-slate-800 animate-pulse rounded-xl ${className}`} />;
}

export default function ClientDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true); setError(null);
      try {
        const [tasksRes, walletRes] = await Promise.all([tasksApi.getMyTasks(), walletApi.get()]);
        if (cancelled) return;
        const fetchedTasks = tasksRes?.data ?? [];
        setTasks(fetchedTasks);
        setWallet(walletRes?.data ?? null);
        if (fetchedTasks.length > 0) {
          const proposalResults = await Promise.all(
            fetchedTasks.map(t =>
              proposalsApi.getByTask(t._id).then(r => (r?.data ?? []).map(p => ({ ...p, _taskTitle: t.title }))).catch(() => [])
            )
          );
          if (!cancelled) {
            setProposals(proposalResults.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
          }
        }
      } catch (err) { if (!cancelled) setError(err.message || 'Failed to load dashboard data.'); }
      finally { if (!cancelled) setLoading(false); }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const totalJobs = tasks.length;
  const activeJobs = tasks.filter(t => ACTIVE_STATUSES.includes(t.status)).length;
  const completedJobs = tasks.filter(t => t.status === 'COMPLETED').length;
  const inProgressJobs = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const submittedJobs = tasks.filter(t => t.status === 'SUBMITTED').length;
  const disputedJobs = tasks.filter(t => t.status === 'DISPUTED').length;
  const pendingProposals = proposals.filter(p => p.status === 'PENDING').length;
  const firstName = user?.name?.split(' ')[0] ?? 'there';

  if (loading) return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <Sk key={i} className="h-24" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Sk className="h-96 lg:col-span-8" />
        <div className="lg:col-span-4 flex flex-col gap-4">
          <Sk className="h-36" /><Sk className="h-48" />
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center py-20 gap-4">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center">
        <AlertCircle className="w-7 h-7 text-rose-500" />
      </div>
      <p className="text-slate-700 font-semibold">{error}</p>
      <button onClick={() => window.location.reload()}
        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors">
        Retry
      </button>
    </div>
  );

  const sortedJobs = [...tasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="space-y-5">

      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-500/20">
        <div className="absolute -top-10 right-0 w-72 h-72 bg-white/5 rounded-full translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-purple-700/30 rounded-full translate-y-1/2 pointer-events-none" />
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-indigo-200 text-sm font-medium mb-1">Welcome back,</p>
            <h1 className="text-2xl font-extrabold tracking-tight mb-1">{firstName} 👋</h1>
            <p className="text-indigo-200 text-sm">Here's an overview of your freelancer portal activity.</p>
          </div>
          <button onClick={() => navigate('/client/post-job')}
            className="flex items-center gap-2 px-6 py-2.5 bg-white text-indigo-700 text-sm font-extrabold rounded-xl hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-900/20 active:scale-95 transition-all duration-200 shadow-xl shrink-0">
            <Plus className="w-4 h-4" /> Post a Job
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Jobs" value={totalJobs} icon={Briefcase} color="indigo" trend="up" trendValue="all posted" />
        <StatCard title="Active Jobs" value={activeJobs} icon={TrendingUp} color="emerald" trend="up" trendValue="in progress" />
        <StatCard title="Completed" value={completedJobs} icon={CheckCircle} color="amber" subtitle="all time" />
        <StatCard title="Proposals Received" value={proposals.length} icon={Users} color="rose" trend="up" trendValue="received" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        <div className="lg:col-span-8 bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-[#2A3446]">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                <Briefcase className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h2 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Recent Jobs</h2>
              {tasks.length > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-slate-100 dark:bg-slate-700/60 text-slate-500 dark:text-slate-400 text-[10px] font-bold rounded-full">{tasks.length}</span>
              )}
            </div>
            <Link to="/client/my-jobs"
              className="text-xs text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-1 font-semibold transition-colors">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {tasks.length === 0 ? (
            <div className="flex flex-col items-center py-14 gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-indigo-300" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-slate-700 text-sm">No jobs posted yet</p>
                <p className="text-slate-400 text-xs mt-0.5">Post your first job to start receiving proposals.</p>
              </div>
              <button onClick={() => navigate('/client/post-job')}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors">
                <Plus className="w-3.5 h-3.5" /> Post a Job
              </button>
            </div>
          ) : (
            <>
              <div className="hidden sm:grid grid-cols-[2fr_1.2fr_1fr_1fr_0.8fr_28px] gap-x-3 px-5 py-3 bg-slate-50 dark:bg-[#0d1526] border-b border-slate-100 dark:border-[#2A3446] text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <div>Job Title</div>
                <div className="text-center">Status</div>
                <div className="text-right">Budget</div>
                <div className="text-right">Duration</div>
                <div className="text-right">Date</div>
                <div />
              </div>
              <div className="divide-y divide-slate-100 dark:divide-[#2A3446]">
                {sortedJobs.slice(0, 10).map(job => {
                  const sm = STATUS_META[job.status] || { label: job.status, cls: 'bg-slate-100 text-slate-600' };
                  const dotCls = {
                    OPEN: 'bg-sky-400', PAYMENT_HELD: 'bg-amber-400', IN_PROGRESS: 'bg-indigo-400',
                    SUBMITTED: 'bg-purple-400', COMPLETED: 'bg-emerald-400', DISPUTED: 'bg-rose-400', CANCELLED: 'bg-slate-300',
                  }[job.status] || 'bg-slate-300';
                  return (
                    <div key={job._id}
                      onClick={() => navigate(`/client/my-jobs/${job._id}`)}
                      className="grid grid-cols-1 sm:grid-cols-[2fr_1.2fr_1fr_1fr_0.8fr_28px] gap-x-3 items-center px-5 py-2.5 hover:bg-slate-50 dark:hover:bg-[#1A2332] transition-colors duration-150 cursor-pointer group">

                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 truncate capitalize">{job.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 sm:hidden flex items-center gap-1.5">
                          <IndianRupee className="w-2.5 h-2.5" />{(job.acceptedBidAmount || job.budget || 0).toLocaleString('en-IN')}
                          <span>·</span>{job.proposalDeadline ? fmt(job.proposalDeadline) : '—'}<span>·</span>{fmt(job.createdAt)}
                        </p>
                      </div>

                      <div className="hidden sm:flex justify-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${sm.cls}`}>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotCls}`} />{sm.label}
                        </span>
                      </div>

                      <div className="hidden sm:flex justify-end">
                        <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-0.5">
                          <IndianRupee className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                          {(job.acceptedBidAmount || job.budget || 0).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="hidden sm:flex justify-end items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-300 shrink-0" />
                        <span className="text-[11px] text-slate-500 whitespace-nowrap">{job.proposalDeadline ? fmt(job.proposalDeadline) : '—'}</span>
                      </div>

                      <div className="hidden sm:flex justify-end">
                        <span className="text-[11px] text-slate-400 tabular-nums whitespace-nowrap">{fmt(job.createdAt)}</span>
                      </div>

                      <div className="hidden sm:flex justify-center">
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-slate-400 dark:group-hover:text-slate-400 transition-colors" />
                      </div>

                    </div>
                  );
                })}
              </div>
              
              {tasks.length > 5 && (
                <div className="mt-auto flex items-center justify-center p-3 border-t border-slate-100 dark:border-[#2A3446] bg-slate-50/50 dark:bg-[#0B1120]/50 shrink-0">
                  <Link to="/client/my-jobs" className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors uppercase tracking-wider">
                    See {tasks.length - 10 > 0 ? tasks.length - 10 : 'All'} More Jobs
                  </Link>
                </div>
              )}
            </>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col h-full gap-4">

          <div
            onClick={() => navigate('/client/wallet')}
            className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 rounded-2xl p-5 text-white cursor-pointer hover:shadow-xl hover:shadow-slate-900/30 transition-all group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-white/10 rounded-xl">
                    <Wallet className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-xs text-slate-400 font-semibold">Wallet</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-white/70 transition-colors" />
              </div>
              <p className="text-3xl font-extrabold tracking-tight leading-none">{fmtCur(wallet?.balance)}</p>
              <p className="text-slate-400 text-xs mt-1.5">Available balance</p>
              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-[10px] text-slate-500">Tap to view full wallet &amp; transactions</p>
              </div>
            </div>
          </div>



          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm overflow-hidden flex-1 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-[#2A3446]">
              <div className="flex items-center gap-2">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">Recent Proposals</h3>
                {pendingProposals > 0 && (
                  <span className="px-1.5 py-0.5 bg-rose-500 text-white text-[9px] font-black rounded-full">{pendingProposals}</span>
                )}
              </div>
              <Link to="/client/all-proposals" className="text-[10px] text-indigo-500 dark:text-indigo-400 font-semibold hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">View all</Link>
            </div>
            {proposals.length === 0 ? (
              <div className="py-8 text-center">
                <Users className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No proposals received yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50 dark:divide-[#2A3446]">
                {proposals.slice(0, 5).map(p => {
                  const ps = PROPOSAL_STATUS[p.status] || { cls: 'bg-slate-100 text-slate-500' };
                  const dev = p.developerId || {};
                  const devName = dev.name || dev.fullName || 'Developer';
                  const avatarRaw = dev.profilePicture || dev.profileImage || dev.avatar || dev.picture || dev.image || '';
                  const avatarUrl = avatarRaw ? normalizeMediaUrl(avatarRaw) : '';

                  return (
                    <div key={p._id}
                      onClick={() => navigate('/client/all-proposals')}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-[#1A2332] transition-colors duration-150 cursor-pointer">
                      
                      {avatarUrl ? (
                        <div className="relative shrink-0">
                          <img src={avatarUrl} alt={devName} className="w-8 h-8 rounded-full object-cover shadow-sm border border-white/10 bg-slate-700"
                               onError={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'flex'; }} />
                          <div className={`w-8 h-8 rounded-full ${avatarBg(devName)} text-white flex items-center justify-center text-[10px] font-bold shadow-sm border border-white/10`}
                               style={{ display: 'none' }}>
                            {initials(devName)}
                          </div>
                        </div>
                      ) : (
                        <div className={`w-8 h-8 rounded-full ${avatarBg(devName)} text-white flex items-center justify-center text-[10px] font-bold shrink-0 shadow-sm border border-white/10`}>
                          {initials(devName)}
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 truncate">{devName}</p>
                        <p className="text-[10px] text-slate-400 truncate capitalize">{p._taskTitle}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-emerald-600 flex items-center gap-0.5 justify-end">
                          <IndianRupee className="w-2.5 h-2.5" />{(p.bidAmount || 0).toLocaleString('en-IN')}
                        </p>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${ps.cls}`}>{p.status}</span>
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

