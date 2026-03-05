import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { tasksApi, walletApi, disputesApi } from '../../lib/api';
import { Briefcase, Users, DollarSign, Loader2, Trash2, MessageSquare, CreditCard, CheckCircle, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import Swal from 'sweetalert2';

const STATUS_COLOR = {
  OPEN:'bg-blue-100 text-blue-700', PAYMENT_HELD:'bg-amber-100 text-amber-700',
  IN_PROGRESS:'bg-indigo-100 text-indigo-700', SUBMITTED:'bg-purple-100 text-purple-700',
  COMPLETED:'bg-green-100 text-green-700', CANCELLED:'bg-red-100 text-red-700',
  DISPUTED:'bg-rose-100 text-rose-700', REFUNDED:'bg-slate-100 text-slate-600',
};
const STATUS_LABEL = {
  OPEN: 'Open', PAYMENT_HELD: 'Paid • In Progress',
  IN_PROGRESS: 'In Progress', SUBMITTED: 'Awaiting Approval',
  COMPLETED: 'Completed', CANCELLED: 'Cancelled',
  DISPUTED: 'Disputed', REFUNDED: 'Refunded',
};

export default function MyJobs() {
  const [tasks, setTasks]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [actionId, setActionId]       = useState(null);
  const navigate = useNavigate();

  useEffect(() => { load(); }, []);
  const load = async () => {
    try {
      const r = await tasksApi.getMyTasks();
      const allTasks = r.data || [];
      setTasks(allTasks);
    } catch {}
    finally { setLoading(false); }
  };

  const holdEscrow = async (task) => {
    const bidAmount = task.acceptedBidAmount || task.budget;
    const confirm = await Swal.fire({
      icon: 'question',
      title: 'Pay for Project',
      html: `Pay <b>₹${bidAmount?.toLocaleString()}</b> to start this project?<br><small class="text-slate-500">The payment is held by the admin and only released to the developer after you approve the completed work (10% platform fee applies).</small>`,
      confirmButtonText: 'Yes, Pay Now',
      showCancelButton: true,
      confirmButtonColor: '#059669',
    });
    if (!confirm.isConfirmed) return;
    setActionId(task._id);
    try {
      await walletApi.holdEscrow(task._id);
      await load();
      Swal.fire({ icon: 'success', title: 'Payment Sent!', text: `₹${bidAmount?.toLocaleString()} is now held by the admin.`, timer: 2500, showConfirmButton: false, toast: true, position: 'top-end' });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Payment Failed', text: e.message, confirmButtonText: 'Add Funds', showCancelButton: true }).then(r => { if (r.isConfirmed) navigate('/client/wallet'); });
    }
    setActionId(null);
  };

  const requestCompletion = async () => {
    await Swal.fire({
      icon: 'info',
      title: 'Work Submitted',
      html: 'Your approval has been recorded.<br/>Admin will verify and release payment to the developer.',
      confirmButtonColor: '#059669',
    });
  };

  const deleteTask = async (taskId) => {
    const confirm = await Swal.fire({ icon: 'warning', title: 'Delete this job?', text: 'This action cannot be undone.', confirmButtonText: 'Delete', showCancelButton: true, confirmButtonColor: '#dc2626' });
    if (!confirm.isConfirmed) return;
    try { await tasksApi.delete(taskId); setTasks(t => t.filter(x => x._id !== taskId)); }
    catch (e) { Swal.fire({ icon: 'error', title: 'Delete Failed', text: e.message }); }
  };

  const raiseDispute = async (task) => {
    const confirm = await Swal.fire({
      icon: 'warning',
      title: 'Raise a Dispute?',
      html: `<p class="text-sm text-slate-600">This will escalate <b>${task.title.slice(0, 50)}</b> to admin review. Use this only if the issue cannot be resolved directly with the developer.</p>`,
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

  if (loading) return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between"><Skeleton className="h-8 w-32"/><Skeleton className="h-10 w-32"/></div>
      <div className="space-y-4">{[1,2,3].map(i=>(
        <div key={i} className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <Skeleton className="h-6 w-1/3"/><Skeleton className="h-4 w-full"/><Skeleton className="h-4 w-2/3"/>
              <div className="flex gap-4 pt-2"><Skeleton className="h-4 w-20"/><Skeleton className="h-4 w-20"/></div>
            </div>
            <Skeleton className="h-8 w-24"/>
          </div>
        </div>
      ))}</div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My Jobs</h1>
        <Link to="/client/post-job" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors shadow-soft">+ Post New Job</Link>
      </div>

      {tasks.length === 0 ? (
        <EmptyState icon={Briefcase} title="No jobs posted yet"
          description="Post a job to start receiving proposals from developers."
          actionLabel="Post Your First Job" onAction={() => navigate('/client/post-job')}/>
      ) : (
        <div className="space-y-4">
          {tasks.map(task => (
            <div key={task._id} onClick={() => navigate(`/client/my-jobs/${task._id}`)} className="bg-white rounded-xl border border-slate-200 p-5 shadow-soft hover:shadow-soft-lg transition-all duration-200 cursor-pointer">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-semibold text-slate-800">{task.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLOR[task.status]||'bg-slate-100 text-slate-600'}`}>
                      {STATUS_LABEL[task.status] || task.status?.replace(/_/g,' ')}
                    </span>
                    {task.developerId && (
                      <span className="flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        <Users className="w-3 h-3"/> {task.developerId?.name || 'Developer assigned'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">{task.description}</p>
                  <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
                    <span className="flex items-center gap-1"><DollarSign className="w-4 h-4"/>₹{(task.acceptedBidAmount || task.budget)?.toLocaleString()}</span>
                    <span className="flex items-center gap-1"><Briefcase className="w-4 h-4"/>{task.duration}</span>
                    {task.techSkills?.slice(0,3).map(s=><span key={s} className="bg-slate-100 px-2 py-0.5 rounded text-xs">{s}</span>)}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                  {/* View proposals — only on OPEN */}
                  {task.status === 'OPEN' && (
                    <Link to={`/client/proposals/${task._id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg transition-colors">
                      <Users className="w-3.5 h-3.5"/>Proposals
                    </Link>
                  )}
                  {task.status === 'OPEN' && task.developerId && (
                    <button onClick={(e) => { e.stopPropagation(); holdEscrow(task); }} disabled={actionId===task._id}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-60">
                      {actionId===task._id?<Loader2 className="w-3.5 h-3.5 animate-spin"/>:<CreditCard className="w-3.5 h-3.5"/>}Pay for Project
                    </button>
                  )}
                  {['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(task.status) && (
                    <button onClick={(e) => { e.stopPropagation(); navigate(`/client/messages/task/${task._id}`); }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition-colors">
                      <MessageSquare className="w-3.5 h-3.5"/>Chat
                    </button>
                  )}
                  {task.status === 'SUBMITTED' && (
                    <button onClick={(e) => { e.stopPropagation(); requestCompletion(); }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition-colors">
                      <CheckCircle className="w-3.5 h-3.5"/>Approve Work (Admin Release)
                    </button>
                  )}
                  {task.status === 'IN_PROGRESS' && (
                    <button onClick={(e) => { e.stopPropagation(); raiseDispute(task); }} disabled={actionId===task._id}
                      className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold rounded-lg transition-colors disabled:opacity-60">
                      {actionId===task._id?<Loader2 className="w-3.5 h-3.5 animate-spin"/>:<AlertTriangle className="w-3.5 h-3.5"/>}Dispute
                    </button>
                  )}
                  {task.status === 'COMPLETED' && (
                    <span className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-lg">
                      <CheckCircle className="w-3.5 h-3.5"/>Completed
                    </span>
                  )}
                  {task.status === 'OPEN' && !task.developerId && (
                    <button onClick={(e) => { e.stopPropagation(); deleteTask(task._id); }} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4"/>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


