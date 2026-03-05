import { useEffect, useState } from 'react';
import { tasksApi, disputesApi } from '../../lib/api';
import { FolderOpen, DollarSign, User, Clock, Briefcase, MessageSquare, CheckCircle, Loader2, AlertTriangle } from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';
import { EmptyState } from '../../components/ui/empty-state';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const STATUS = {
  IN_PROGRESS:'bg-indigo-100 text-indigo-700 border-indigo-200', 
  SUBMITTED:'bg-purple-100 text-purple-700 border-purple-200',
  PAYMENT_HELD:'bg-amber-100 text-amber-700 border-amber-200', 
  COMPLETED:'bg-emerald-100 text-emerald-700 border-emerald-200',
  DISPUTED:'bg-rose-100 text-rose-700 border-rose-200',
  REFUNDED:'bg-slate-100 text-slate-500 border-slate-200',
};
const STATUS_LABEL = {
  PAYMENT_HELD: 'Paid • Ready to Start',
  IN_PROGRESS:  'In Progress',
  SUBMITTED:    'Submitted for Review',
  COMPLETED:    'Completed',
  DISPUTED:     'Disputed',
  REFUNDED:     'Refunded',
};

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

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Active Projects</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your ongoing work and track project status.</p>
        </div>
        <button onClick={() => navigate('/developer/find-jobs')} className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors shadow-sm">
          <Briefcase className="w-4 h-4" />
          Find New Work
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-2 w-2/3">
                  <Skeleton className="h-6 w-3/4 rounded-lg" />
                  <Skeleton className="h-4 w-full rounded-lg" />
                  <Skeleton className="h-4 w-5/6 rounded-lg" />
                </div>
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <div className="flex gap-4 pt-4 border-t border-slate-100">
                <Skeleton className="h-5 w-24 rounded-md" />
                <Skeleton className="h-5 w-32 rounded-md" />
                <Skeleton className="h-5 w-32 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState 
          icon={FolderOpen}
          title="No active projects"
          description="When clients accept your proposals, your ongoing projects will appear here."
          actionLabel="Browse Available Jobs"
          onAction={() => navigate('/developer/find-jobs')}
        />
      ) : (
        <div className="space-y-4">
          {tasks.map(task => (
            <div key={task._id} onClick={() => navigate(`/developer/active-projects/${task._id}`)} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft hover:shadow-soft-lg transition-all duration-300 group cursor-pointer">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                    {task.title}
                  </h3>
                  <p className="text-slate-600 mt-2 line-clamp-2 leading-relaxed">{task.description}</p>
                  
                  <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-emerald-600 font-semibold bg-emerald-50 px-3 py-1.5 rounded-lg">
                      <DollarSign className="w-4 h-4"/>
                      ₹{(task.acceptedBidAmount || task.budget)?.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 font-medium bg-slate-50 px-3 py-1.5 rounded-lg">
                      <Clock className="w-4 h-4 text-slate-400"/>
                      {task.duration}
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 font-medium bg-slate-50 px-3 py-1.5 rounded-lg">
                      <User className="w-4 h-4 text-slate-400"/>
                      {task.clientId?.name || 'Client'}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${STATUS[task.status]||'bg-slate-100 text-slate-600 border-slate-200'}`}>
                    {STATUS_LABEL[task.status] || task.status?.replace(/_/g,' ')}
                  </span>
                  <div className="flex items-center gap-2">
                    {/* Chat button — always show when escrow is held or later */}
                    {['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(task.status) && (
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/developer/messages/task/${task._id}`); }}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition-colors">
                        <MessageSquare className="w-3.5 h-3.5"/>Chat
                      </button>
                    )}
                    {/* Submit Work — escrow held or in progress */}
                    {['PAYMENT_HELD','IN_PROGRESS'].includes(task.status) && (
                      <button onClick={(e) => { e.stopPropagation(); submitWork(task._id); }} disabled={submittingId === task._id}
                        className="flex items-center gap-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60">
                        {submittingId === task._id ? <Loader2 className="w-3.5 h-3.5 animate-spin"/> : <CheckCircle className="w-3.5 h-3.5"/>}
                        Submit Work
                      </button>
                    )}
                    {/* Raise Dispute — only when IN_PROGRESS */}
                    {task.status === 'IN_PROGRESS' && (
                      <button onClick={(e) => { e.stopPropagation(); raiseDispute(task); }} disabled={actionId === task._id}
                        className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold rounded-lg transition-colors disabled:opacity-60">
                        {actionId === task._id ? <Loader2 className="w-3.5 h-3.5 animate-spin"/> : <AlertTriangle className="w-3.5 h-3.5"/>}
                        Dispute
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
