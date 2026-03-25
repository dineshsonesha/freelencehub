import { useEffect, useState } from 'react';
import { tasksApi, disputesApi } from '../../lib/api';
import {
  FolderOpen, IndianRupee, User, Clock, Briefcase,
  MessageSquare, CheckCircle, Loader2, AlertTriangle,
  TrendingUp, ShieldAlert, RotateCcw, Search, Filter
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import swal from '../../utils/swal';

const STATUS_META = {
  PAYMENT_HELD: { label: 'Ready to Start',      cls: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700/50',      dot: 'bg-amber-400',   gradient: 'from-amber-400 to-yellow-400',   progress: 15,  leftBar: 'border-l-amber-400'   },
  IN_PROGRESS:  { label: 'In Progress',          cls: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-700/50',                  dot: 'bg-sky-400',     gradient: 'from-sky-400 to-indigo-400',     progress: 55,  leftBar: 'border-l-sky-400'     },
  SUBMITTED:    { label: 'Submitted for Review', cls: 'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-700/50', dot: 'bg-violet-400',  gradient: 'from-violet-500 to-purple-400',  progress: 85,  leftBar: 'border-l-violet-400'  },
  COMPLETED:    { label: 'Completed',            cls: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700/50', dot: 'bg-emerald-400', gradient: 'from-emerald-500 to-teal-400',   progress: 100, leftBar: 'border-l-emerald-500' },
  DISPUTED:     { label: 'Disputed',             cls: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-700/50',             dot: 'bg-rose-400',    gradient: 'from-rose-500 to-pink-400',      progress: 55,  leftBar: 'border-l-rose-500'    },
  REFUNDED:     { label: 'Refunded',             cls: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-700/40 dark:text-slate-400 dark:border-slate-600/50',         dot: 'bg-slate-400',   gradient: 'from-slate-400 to-slate-300',    progress: 0,   leftBar: 'border-l-slate-300'   },
};

const fmtCur = n => n ? `₹${Number(n).toLocaleString('en-IN')}` : '—';
const fmt    = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';

export default function ActiveProjects() {
  const [tasks, setTasks]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [actionId, setActionId]   = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const navigate = useNavigate();

  const load = () => tasksApi.getMyAssigned().then(r=>setTasks(r.data||[])).catch(console.error).finally(()=>setLoading(false));
  useEffect(() => { load(); }, []);

  const submitWork = async (taskId) => {
    const confirm = await swal.confirm({
      icon: 'question', title: 'Submit Work for Review?',
      html: 'The client will be notified to review your submission. An admin will then verify and release the payment to your wallet.',
      confirmButtonText: 'Submit Work',
    });
    if (!confirm.isConfirmed) return;
    setSubmittingId(taskId);
    try {
      await tasksApi.submit(taskId);
      await load();
      swal.successToast('Work Submitted!', 'The client will review your submission.');
    } catch (e) {
      swal.error('Submission Failed', e.message);
    }
    setSubmittingId(null);
  };

  const raiseDispute = async (task) => {
    const confirm = await swal.confirm({
      icon: 'warning',
      title: 'Raise a Dispute?',
      html: `<p class="text-sm text-slate-400">Raising a dispute will escalate task <b>${task.title.slice(0,50)}</b> to an admin for review. Use this only if you cannot resolve the issue directly.</p>`,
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

  const activeCount    = tasks.filter(t => ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(t.status)).length;
  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length;

  const filteredTasks = tasks.filter(t => {
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const titleMatch = t.title?.toLowerCase().includes(q);
      const descMatch = t.description?.toLowerCase().includes(q);
      const techMatch = t.techSkills?.some(s => s.toLowerCase().includes(q));
      if (!titleMatch && !descMatch && !techMatch) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === 'budget_high') return (b.acceptedBidAmount || b.budget || 0) - (a.acceptedBidAmount || a.budget || 0);
    if (sortBy === 'budget_low') return (a.acceptedBidAmount || a.budget || 0) - (b.acceptedBidAmount || b.budget || 0);
    return 0;
  });

  if (loading) return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-5 w-40 bg-slate-100 dark:bg-slate-700/50 animate-pulse rounded-lg" />
              <div className="h-5 w-20 bg-slate-100 dark:bg-slate-700/50 animate-pulse rounded-full" />
            </div>
            <div className="h-4 w-full bg-slate-100 dark:bg-slate-700/50 animate-pulse rounded" />
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-700/50 animate-pulse rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {tasks.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Search projects by title, description or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700 dark:text-slate-200"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
            >
              <option value="ALL">All Status</option>
              <option value="PAYMENT_HELD">Ready to Start</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="COMPLETED">Completed</option>
              <option value="DISPUTED">Disputed</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2.5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="budget_high">Budget: High to Low</option>
              <option value="budget_low">Budget: Low to High</option>
            </select>
          </div>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50 flex items-center justify-center">
            <FolderOpen className="w-6 h-6 text-slate-300 dark:text-slate-600" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-slate-700 dark:text-slate-300">No active projects</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">When clients accept your proposals, projects will appear here.</p>
          </div>
          <button onClick={() => navigate('/developer/find-jobs')}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-all shadow-md shadow-emerald-900/30 hover:shadow-lg hover:shadow-emerald-900/40 hover:-translate-y-px">
            <Briefcase className="w-4 h-4" /> Browse Available Jobs
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3 bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446]">
          <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-center">
            <Search className="w-5 h-5 text-slate-400" />
          </div>
          <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">No matches found</p>
          <button onClick={() => { setSearchQuery(''); setStatusFilter('ALL'); }} className="text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:underline">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredTasks.map(task => {
            const sm = STATUS_META[task.status] || { label: task.status, cls: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-700/40 dark:text-slate-400 dark:border-slate-600/50', dot: 'bg-slate-400', gradient: 'from-slate-400 to-slate-300', progress: 0, leftBar: 'border-l-slate-300' };
              return (
              <div key={task._id}
                className="group bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm hover:shadow-lg dark:hover:shadow-slate-900/70 hover:-translate-y-1 dark:hover:border-emerald-900/50 transition-all duration-200 cursor-pointer overflow-hidden flex flex-col"
                onClick={() => navigate(`/developer/active-projects/${task._id}`)}>
                <div className={`h-0.5 bg-gradient-to-r ${sm.gradient}`} />
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-50 text-sm leading-snug flex-1 capitalize">
                      {task.title}
                    </h3>
                    <span className={`shrink-0 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${sm.cls}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />
                      {sm.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{task.description}</p>

                  {task.techSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {task.techSkills.slice(0, 4).map(s => (
                        <span key={s}
                          className="bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap">
                          {s}
                        </span>
                      ))}
                      {task.techSkills.length > 4 && (
                        <span className="bg-slate-100 dark:bg-slate-700/40 text-slate-400 dark:text-slate-500 px-2 py-1 flex items-center justify-center rounded-full text-[10px] font-semibold whitespace-nowrap">
                          +{task.techSkills.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  {task.status !== 'REFUNDED' && (
                    <div className="mt-auto mb-4">
                      <div className="flex flex-end items-center justify-between mb-1">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Progress</span>
                        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">{sm.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 dark:bg-slate-700/60 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${sm.gradient}`}
                          style={{ width: `${sm.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 dark:border-[#2A3446] flex flex-col sm:flex-row sm:items-center justify-between gap-3" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      <span className="flex items-center gap-0.5 font-extrabold text-emerald-600 dark:text-emerald-400">
                        <IndianRupee className="w-3 h-3" />
                        {(task.acceptedBidAmount || task.budget) ? Number(task.acceptedBidAmount || task.budget).toLocaleString('en-IN') : '—'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />{task.proposalDeadline ? new Date(task.proposalDeadline).toLocaleDateString("en-IN") : '—'}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">{fmt(task.createdAt)}</span>
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto">
                      {['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(task.status) && (
                        <button
                          onClick={() => navigate(`/developer/active-projects/${task._id}?tab=messages`)}
                          className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm
                            bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 border border-slate-200 hover:border-emerald-200
                            dark:bg-[#1E293B] dark:hover:bg-emerald-950/30 dark:text-slate-300 dark:hover:text-emerald-400 dark:border-[#334155] dark:hover:border-emerald-800/60">
                          <MessageSquare className="w-3.5 h-3.5 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" /> Chat
                        </button>
                      )}
                      {['PAYMENT_HELD','IN_PROGRESS'].includes(task.status) && (
                        <button
                          onClick={() => submitWork(task._id)} disabled={submittingId === task._id}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200
                            bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-900/40 hover:shadow-emerald-900/60 hover:-translate-y-px
                            disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0">
                          {submittingId === task._id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <CheckCircle className="w-3.5 h-3.5" />}
                          Submit Work
                        </button>
                      )}
                      {task.status === 'IN_PROGRESS' && (
                        <button
                          onClick={() => raiseDispute(task)} disabled={actionId === task._id}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ml-auto
                            bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200
                            dark:bg-rose-950/40 dark:hover:bg-rose-900/40 dark:text-rose-400 dark:border-rose-900/60
                            disabled:opacity-50 disabled:cursor-not-allowed">
                          {actionId === task._id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <AlertTriangle className="w-3.5 h-3.5" />}
                          Dispute
                        </button>
                      )}
                      {task.status === 'SUBMITTED' && (
                        <span className="flex items-center gap-1.5 text-xs font-semibold
                          text-violet-600 dark:text-violet-400">
                          <TrendingUp className="w-3.5 h-3.5" /> Awaiting client approval
                        </span>
                      )}
                      {task.status === 'COMPLETED' && (
                        <span className="flex items-center gap-1.5 text-xs font-bold
                          text-emerald-600 dark:text-emerald-400">
                          <CheckCircle className="w-3.5 h-3.5" /> Payment released
                        </span>
                      )}
                      {task.status === 'DISPUTED' && (
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                          <ShieldAlert className="w-3.5 h-3.5" /> Under dispute · Awaiting admin review
                        </span>
                      )}
                      {task.status === 'REFUNDED' && (
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <RotateCcw className="w-3.5 h-3.5" /> Refunded · Project closed
                        </span>
                      )}
                    </div>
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
