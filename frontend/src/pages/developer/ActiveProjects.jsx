import { useEffect, useState } from 'react';
import { tasksApi, disputesApi } from '../../lib/api';
import {
  FolderOpen, DollarSign, User, Clock, Briefcase,
  MessageSquare, CheckCircle, Loader2, AlertTriangle,
  FileText, TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const STATUS_META = {
  PAYMENT_HELD: { label: 'Ready to Start',       cls: 'bg-amber-100 text-amber-700 border-amber-200',    accent: 'bg-amber-400',   progress: 15 },
  IN_PROGRESS:  { label: 'In Progress',           cls: 'bg-indigo-100 text-indigo-700 border-indigo-200', accent: 'bg-indigo-400',  progress: 55 },
  SUBMITTED:    { label: 'Submitted for Review',  cls: 'bg-violet-100 text-violet-700 border-violet-200', accent: 'bg-violet-400',  progress: 85 },
  COMPLETED:    { label: 'Completed',             cls: 'bg-emerald-100 text-emerald-700 border-emerald-200', accent: 'bg-emerald-400', progress: 100 },
  DISPUTED:     { label: 'Disputed',              cls: 'bg-rose-100 text-rose-700 border-rose-200',       accent: 'bg-rose-400',    progress: 55 },
  REFUNDED:     { label: 'Refunded',              cls: 'bg-slate-100 text-slate-500 border-slate-200',    accent: 'bg-slate-300',   progress: 0 },
};

const fmtCur = n => n ? `₹${Number(n).toLocaleString('en-IN')}` : '—';
const fmt    = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';

export default function ActiveProjects() {
  const [tasks, setTasks]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [actionId, setActionId]   = useState(null);
  const navigate = useNavigate();

  const load = () => tasksApi.getMyAssigned().then(r=>setTasks(r.data||[])).catch(console.error).finally(()=>setLoading(false));
  useEffect(() => { load(); }, []);

  const submitWork = async (taskId) => {
    const confirm = await Swal.fire({
      icon: 'question', title: 'Submit Work for Review?',
      html: 'The client will be notified to review your submission. An admin will then verify and release the payment to your wallet.',
      confirmButtonText: 'Submit Work', showCancelButton: true, confirmButtonColor: '#7c3aed',
    });
    if (!confirm.isConfirmed) return;
    setSubmittingId(taskId);
    try {
      await tasksApi.submit(taskId);
      await load();
      Swal.fire({ icon: 'success', title: 'Work Submitted!', text: 'The client will review your submission.', timer: 2500, showConfirmButton: false, toast: true, position: 'top-end' });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Submission Failed', text: e.message });
    }
    setSubmittingId(null);
  };

  const raiseDispute = async (task) => {
    const confirm = await Swal.fire({
      icon: 'warning',
      title: 'Raise a Dispute?',
      html: `<p class="text-sm text-slate-600">Raising a dispute will escalate task <b>${task.title.slice(0,50)}</b> to an admin for review. Use this only if you cannot resolve the issue directly.</p>`,
      confirmButtonText: 'Raise Dispute',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
    });
    if (!confirm.isConfirmed) return;
    setActionId(task._id);
    try {
      await disputesApi.raise(task._id);
      await load();
      Swal.fire({ icon: 'info', title: 'Dispute Raised', text: 'Admin has been notified and will review the case.', timer: 3000, showConfirmButton: false, toast: true, position: 'top-end' });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Failed', text: e.message });
    }
    setActionId(null);
  };

  const activeCount    = tasks.filter(t => ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(t.status)).length;
  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length;

  if (loading) return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-5 w-40 bg-slate-100 animate-pulse rounded-lg" />
              <div className="h-5 w-20 bg-slate-100 animate-pulse rounded-full" />
            </div>
            <div className="h-4 w-full bg-slate-100 animate-pulse rounded" />
            <div className="h-2 w-full bg-slate-100 animate-pulse rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
            <FolderOpen className="w-6 h-6 text-slate-300" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-slate-700">No active projects</p>
            <p className="text-slate-400 text-sm mt-1">When clients accept your proposals, projects will appear here.</p>
          </div>
          <button onClick={() => navigate('/developer/find-jobs')}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors">
            <Briefcase className="w-4 h-4" /> Browse Available Jobs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {tasks.map(task => {
            const sm = STATUS_META[task.status] || { label: task.status, cls: 'bg-slate-100 text-slate-500 border-slate-200', accent: 'bg-slate-300', progress: 0 };
            return (
              <div key={task._id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer overflow-hidden flex flex-col"
                onClick={() => navigate(`/developer/active-projects/${task._id}`)}>
                {/* Accent bar */}
                <div className={`h-0.5 ${sm.accent}`} />
                <div className="p-5 flex flex-col flex-1">
                  {/* Title + badge */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-bold text-slate-800 text-sm leading-snug flex-1 capitalize">{task.title}</h3>
                    <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${sm.cls}`}>
                      {sm.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-4">{task.description}</p>

                  {/* Progress bar */}
                  {task.status !== 'REFUNDED' && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-slate-400 font-medium">Progress</span>
                        <span className="text-[10px] font-bold text-slate-600">{sm.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${sm.accent}`}
                          style={{ width: `${sm.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Meta row */}
                  <div className="flex items-center gap-3 text-xs text-slate-500 mb-4 flex-wrap">
                    <span className="flex items-center gap-1 font-semibold text-emerald-600">
                      <DollarSign className="w-3.5 h-3.5" />
                      {fmtCur(task.acceptedBidAmount || task.budget)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />{task.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />{task.clientId?.name || 'Client'}
                    </span>
                    <span className="text-slate-300 text-[10px] ml-auto">{fmt(task.createdAt)}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-auto" onClick={e => e.stopPropagation()}>
                    {['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(task.status) && (
                      <button
                        onClick={() => navigate(`/developer/messages/task/${task._id}`)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold rounded-lg transition-colors border border-sky-100">
                        <MessageSquare className="w-3.5 h-3.5" /> Chat
                      </button>
                    )}
                    {['PAYMENT_HELD','IN_PROGRESS'].includes(task.status) && (
                      <button
                        onClick={() => submitWork(task._id)} disabled={submittingId === task._id}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-60">
                        {submittingId === task._id
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : <CheckCircle className="w-3.5 h-3.5" />}
                        Submit Work
                      </button>
                    )}
                    {task.status === 'IN_PROGRESS' && (
                      <button
                        onClick={() => raiseDispute(task)} disabled={actionId === task._id}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 text-xs font-bold rounded-lg transition-colors disabled:opacity-60">
                        {actionId === task._id
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : <AlertTriangle className="w-3.5 h-3.5" />}
                        Dispute
                      </button>
                    )}
                    {task.status === 'SUBMITTED' && (
                      <span className="flex items-center gap-1.5 text-xs text-violet-600 font-medium">
                        <TrendingUp className="w-3.5 h-3.5" /> Awaiting client approval
                      </span>
                    )}
                    {task.status === 'COMPLETED' && (
                      <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
                        <CheckCircle className="w-3.5 h-3.5" /> Payment released
                      </span>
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
