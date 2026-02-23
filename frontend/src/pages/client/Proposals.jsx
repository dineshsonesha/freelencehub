import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { proposalsApi, tasksApi, walletApi } from '../../lib/api';
import { CheckCircle, XCircle, Loader2, User, DollarSign, Clock, ChevronLeft, FileText, MessageSquare, CreditCard, CircleDot } from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';
import { EmptyState } from '../../components/ui/empty-state';
import Swal from 'sweetalert2';

// Workflow steps shown below task header
const STEPS = [
  { key: 'OPEN',         label: 'Accept proposal' },
  { key: 'OPEN_PAID',    label: 'Pay admin' },
  { key: 'PAYMENT_HELD', label: 'Developer working' },
  { key: 'SUBMITTED',    label: 'You approve' },
  { key: 'COMPLETED',    label: 'Done' },
];
const stepIndex = (status) => {
  if (status === 'OPEN') return 0;
  if (status === 'PAYMENT_HELD' || status === 'IN_PROGRESS') return 2;
  if (status === 'SUBMITTED') return 3;
  if (status === 'COMPLETED') return 4;
  return -1;
};
const STATUS_LABEL = {
  OPEN: 'Open', PAYMENT_HELD: 'Paid • In Progress',
  IN_PROGRESS: 'In Progress', SUBMITTED: 'Awaiting Your Approval',
  COMPLETED: 'Completed', CANCELLED: 'Cancelled',
};

export default function Proposals() {
  const { taskId }            = useParams();
  const navigate              = useNavigate();
  const [task, setTask]       = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [payingId, setPayingId] = useState(null);

  const reload = () =>
    Promise.all([tasksApi.getById(taskId), proposalsApi.getByTask(taskId)])
      .then(([t, p]) => { setTask(t.data); setProposals(p.data || []); })
      .catch(console.error);

  useEffect(() => { reload().finally(() => setLoading(false)); }, [taskId]);

  const handleAction = async (id, action, actionName) => {
    setActionId(id);
    try {
      await action(id);
      await reload();
      Swal.fire({ icon: 'success', title: `Proposal ${actionName}`,
        text: actionName === 'Accepted'
          ? 'Developer assigned! Please fund the project escrow to begin work.'
          : `The proposal has been ${actionName.toLowerCase()}.`,
        timer: 3000, showConfirmButton: false, toast: true, position: 'top-end' });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Action Failed', text: e.message || `Could not ${actionName.toLowerCase()} proposal.`, confirmButtonColor: '#059669' });
    } finally { setActionId(null); }
  };

  const holdEscrow = async (proposalTaskId) => {
    setPayingId(proposalTaskId);
    try {
      const walletData = await walletApi.get().catch(() => ({ data: { balance: 0 } }));
      const balance    = walletData?.data?.balance ?? 0;
      const bidAmount  = task?.acceptedBidAmount ?? task?.budget ?? 0;

      if (balance < bidAmount) {
        const res = await Swal.fire({
          icon: 'warning',
          title: 'Insufficient Balance',
          html: `Your wallet has <b>₹${balance.toLocaleString()}</b> but this project costs <b>₹${bidAmount.toLocaleString()}</b>.<br><br>Add funds to your wallet to continue.`,
          confirmButtonText: 'Add Funds to Wallet',
          showCancelButton: true,
          confirmButtonColor: '#059669',
        });
        if (res.isConfirmed) navigate('/client/wallet');
        return;
      }

      const confirm = await Swal.fire({
        icon: 'question',
        title: 'Pay for Project',
        html: `<p>Pay <strong>₹${bidAmount.toLocaleString()}</strong> to start this project?</p>
               <p class="text-sm text-slate-500 mt-2">The payment is held by the admin and released to the developer only after you approve the completed work. A 10% platform fee is deducted on release.</p>`,
        confirmButtonText: 'Yes, Pay Now',
        showCancelButton: true,
        confirmButtonColor: '#059669',
      });
      if (!confirm.isConfirmed) return;

      await walletApi.holdEscrow(proposalTaskId);
      await reload();
      Swal.fire({ icon: 'success', title: 'Payment Sent!',
        html: `<p>₹${bidAmount.toLocaleString()} is now held by the admin securely.</p><p class="text-sm text-slate-500 mt-1">The developer can now start working and you can chat.</p>`,
        confirmButtonText: 'Open Chat', confirmButtonColor: '#059669', showCancelButton: true, cancelButtonText: 'Later',
      }).then(r => { if (r.isConfirmed) navigate(`/client/messages/task/${proposalTaskId}`); });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Payment Failed', text: e.message, confirmButtonColor: '#059669' });
    } finally { setPayingId(null); }
  };

  const accept = (id) => handleAction(id, proposalsApi.accept, 'Accepted');
  const reject = (id) => handleAction(id, proposalsApi.reject, 'Rejected');

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <Skeleton className="w-32 h-6 rounded-lg" />
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft">
          <Skeleton className="w-3/4 h-8 rounded-lg mb-4" />
          <Skeleton className="w-full h-4 rounded-lg mb-2" />
          <Skeleton className="w-5/6 h-4 rounded-lg mb-6" />
          <div className="flex gap-4">
            <Skeleton className="w-24 h-6 rounded-full" />
            <Skeleton className="w-24 h-6 rounded-full" />
          </div>
        </div>
        <Skeleton className="w-48 h-6 rounded-lg mt-8 mb-4" />
        {[1, 2].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
            <div className="flex items-center gap-4 mb-4">
              <Skeleton className="w-12 h-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="w-32 h-5 rounded-md" />
                <Skeleton className="w-48 h-4 rounded-md" />
              </div>
            </div>
            <Skeleton className="w-full h-16 rounded-lg mb-4" />
            <div className="flex gap-4">
              <Skeleton className="w-24 h-6 rounded-full" />
              <Skeleton className="w-24 h-6 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm w-fit">
        <ChevronLeft className="w-4 h-4"/> Back to jobs
      </button>

      {task && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{task.title}</h1>
              <p className="text-slate-600 mt-3 leading-relaxed">{task.description}</p>
            </div>
            <span className="flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
              {STATUS_LABEL[task.status] || task.status}
            </span>
          </div>
          <div className="flex flex-wrap gap-6 mt-6 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-2 text-emerald-600 font-semibold bg-emerald-50 px-3 py-1.5 rounded-lg">
              <DollarSign className="w-4 h-4"/>
              ₹{(task.acceptedBidAmount || task.budget)?.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 text-slate-600 font-medium bg-slate-50 px-3 py-1.5 rounded-lg">
              <Clock className="w-4 h-4 text-slate-400"/>
              {task.duration}
            </div>
          </div>

          {/* Workflow progress bar */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Project Progress</p>
            <div className="flex items-center gap-1">
              {STEPS.slice(0, 5).filter((_, i) => i !== 1).map((step, i) => {
                const si = stepIndex(task.status);
                const realIdx = [0,2,3,4][i];
                const done   = si > realIdx;
                const active = si === realIdx;
                return (
                  <div key={step.key} className="flex items-center flex-1">
                    <div className={`flex-1 flex flex-col items-center gap-1`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                        done   ? 'bg-emerald-600 border-emerald-600 text-white' :
                        active ? 'bg-white border-emerald-600 text-emerald-600' :
                                 'bg-white border-slate-200 text-slate-400'
                      }`}>
                        {done ? <CheckCircle className="w-4 h-4"/> : <CircleDot className="w-4 h-4"/>}
                      </div>
                      <span className={`text-[10px] text-center leading-tight ${
                        active ? 'text-emerald-700 font-bold' : done ? 'text-slate-500' : 'text-slate-400'
                      }`}>{step.label}</span>
                    </div>
                    {i < 3 && <div className={`h-0.5 flex-1 -mt-4 mx-1 rounded ${ si > realIdx ? 'bg-emerald-500' : 'bg-slate-200'}`}/>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-8 mb-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          {proposals.length} Proposal{proposals.length !== 1 ? 's' : ''}
        </h2>
      </div>

      {proposals.length === 0 ? (
        <EmptyState 
          icon={FileText}
          title="No proposals yet"
          description="Developers haven't submitted any proposals for this job yet. Check back later."
        />
      ) : (
        <div className="space-y-4">
          {proposals.map(p => (
            <div key={p._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft hover:shadow-soft-lg transition-all duration-300">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center shadow-inner-soft">
                      <User className="w-6 h-6 text-purple-600"/>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-lg">{p.developerId?.name || 'Developer'}</p>
                      <p className="text-sm text-slate-500">{p.developerId?.email}</p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 rounded-xl p-4 mb-4 border border-slate-100">
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{p.message || p.coverLetter}</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-emerald-600 font-semibold bg-emerald-50 px-3 py-1.5 rounded-lg">
                      <DollarSign className="w-4 h-4"/>
                      ₹{p.bidAmount?.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600 font-medium bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      <Clock className="w-4 h-4 text-slate-400"/>
                      {p.deliveryTime || p.estimatedDuration}
                    </div>
                  </div>
                </div>
                
                <div className="flex md:flex-col gap-3 flex-shrink-0 w-full md:w-auto">
                  {p.status === 'PENDING' ? (
                    <>
                      <button onClick={() => accept(p._id)} disabled={actionId === p._id}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-60">
                        {actionId === p._id ? <Loader2 className="w-4 h-4 animate-spin"/> : <CheckCircle className="w-4 h-4"/>}
                        Accept
                      </button>
                      <button onClick={() => reject(p._id)} disabled={actionId === p._id}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-white border-2 border-red-100 hover:bg-red-50 text-red-600 font-semibold rounded-xl transition-all disabled:opacity-60">
                        {actionId === p._id ? <Loader2 className="w-4 h-4 animate-spin"/> : <XCircle className="w-4 h-4"/>}
                        Reject
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col gap-2 w-full md:w-auto">
                      {p.status === 'ACCEPTED' && task?.status === 'OPEN' && (
                        <button onClick={() => holdEscrow(taskId)} disabled={payingId === taskId}
                          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-all shadow-sm disabled:opacity-60">
                          {payingId === taskId ? <Loader2 className="w-4 h-4 animate-spin"/> : <CreditCard className="w-4 h-4"/>}
                          Pay for Project
                        </button>
                      )}
                      {p.status === 'ACCEPTED' && task?.status !== 'OPEN' && (
                        <button onClick={() => navigate(`/client/messages/task/${taskId}`)}
                          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-sm">
                          <MessageSquare className="w-4 h-4"/>Chat with Developer
                        </button>
                      )}
                      <div className={`flex items-center justify-center gap-2 px-5 py-2 rounded-xl font-bold uppercase tracking-wider text-sm border ${
                        p.status === 'ACCEPTED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {p.status === 'ACCEPTED' ? <CheckCircle className="w-4 h-4"/> : <XCircle className="w-4 h-4"/>}
                        {p.status}
                      </div>
                    </div>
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
