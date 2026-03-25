import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { proposalsApi, tasksApi, walletApi } from '../../lib/api';
import {
  CheckCircle, XCircle, Loader2, IndianRupee, Clock,
  ChevronLeft, ChevronRight, FileText, MessageSquare, Zap, ShieldCheck,
  CircleDot, Mail, CalendarClock,
} from 'lucide-react';
import swal from '../../utils/swal';

const loadRazorpayScript = () =>
  new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload  = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

const RazorpayLogo = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="6" fill="#072654"/>
    <path d="M8 24L13.5 8H20.5C23.5 8 25 9.8 24.2 12.5L22.5 18C21.9 20 20.2 21.5 18 21.5H14L12 24H8ZM14.5 18.5H17.5C18.5 18.5 19.3 17.9 19.6 17L21.2 12C21.5 11 21 10.5 20 10.5H17L14.5 18.5Z" fill="white"/>
  </svg>
);

const STEPS = [
  { key: 'OPEN',         label: 'Accept proposal' },
  { key: 'OPEN_PAID',    label: 'Fund escrow' },
  { key: 'PAYMENT_HELD', label: 'Dev working' },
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
  OPEN: 'Open', PAYMENT_HELD: 'In Progress',
  IN_PROGRESS: 'In Progress', SUBMITTED: 'Awaiting Review',
  COMPLETED: 'Completed', CANCELLED: 'Cancelled',
};
const STATUS_CLS = {
  OPEN: 'bg-blue-50 text-blue-700 border-blue-200',
  PAYMENT_HELD: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  IN_PROGRESS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  SUBMITTED: 'bg-amber-50 text-amber-700 border-amber-200',
  COMPLETED: 'bg-slate-100 text-slate-600 border-slate-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
};
const PROPOSAL_STATUS_CLS = {
  PENDING:  'bg-amber-50 text-amber-700 border border-amber-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  REJECTED: 'bg-red-50 text-red-600 border border-red-200',
  WITHDRAWN: 'bg-slate-100 text-slate-500 border border-slate-200',
};

function Avatar({ name, size = 'lg' }) {
  const initials = (name || 'D').split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  const colors = ['from-indigo-400 to-violet-500', 'from-emerald-400 to-teal-500', 'from-rose-400 to-pink-500', 'from-amber-400 to-orange-500'];
  const color  = colors[(name?.charCodeAt(0) || 0) % colors.length];
  const sz = size === 'lg' ? 'w-14 h-14 text-lg' : 'w-9 h-9 text-sm';
  return (
    <div className={`${sz} rounded-full bg-gradient-to-br ${color} flex items-center justify-center text-white font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
}

export default function Proposals() {
  const { taskId }              = useParams();
  const navigate                = useNavigate();
  const [task, setTask]         = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [actionId, setActionId] = useState(null);
  const [payingId, setPayingId] = useState(null);

  const reload = () =>
    Promise.all([tasksApi.getById(taskId), proposalsApi.getByTask(taskId)])
      .then(([t, p]) => {
        setTask(t.data);
        setProposals(p.data || []);
      })
      .catch(console.error);

  useEffect(() => { reload().finally(() => setLoading(false)); }, [taskId]);

  const handleAction = async (id, action, actionName) => {
    setActionId(id);
    try {
      await action(id);
      await reload();
      swal.successToast(`Proposal ${actionName}`,
        actionName === 'Accepted'
          ? 'Developer assigned! Please fund the project escrow to begin work.'
          : `The proposal has been ${actionName.toLowerCase()}.`);
    } catch (e) {
      swal.error('Action Failed', e.message || `Could not ${actionName.toLowerCase()} proposal.`);
    } finally { setActionId(null); }
  };

  const holdEscrow = async (proposalTaskId) => {
    setPayingId(proposalTaskId);
    try {
      const walletData = await walletApi.get().catch(() => ({ data: { balance: 0 } }));
      const balance    = walletData?.data?.balance ?? 0;
      const bidAmount  = task?.acceptedBidAmount ?? task?.budget ?? 0;

      if (balance >= bidAmount) {
        const confirm = await swal.confirm({
          icon: 'question', title: 'Fund Project Escrow',
          html: `
            <p>Pay <strong>Rs.${bidAmount.toLocaleString()}</strong> from your wallet to start this project?</p>
            <p style="margin-top:8px;font-size:13px">Payment is held securely and released to the developer only after <strong>you approve</strong> the work. A 10% platform fee applies on release.</p>
            <div style="margin-top:12px;font-size:12px;color:#10b981">
              Wallet balance: Rs.${balance.toLocaleString()}
            </div>`,
          confirmButtonText: 'Yes, Pay from Wallet',
          confirmButtonColor: '#059669',
        });
        if (!confirm.isConfirmed) { setPayingId(null); return; }
        await walletApi.holdEscrow(proposalTaskId);
        await reload();
        swal.confirm({
          icon: 'success', title: 'Payment Sent!',
          html: `<p>Rs.${bidAmount.toLocaleString()} is now held securely.</p><p style="margin-top:4px;font-size:13px">The developer can now start working.</p>`,
          confirmButtonText: 'Open Chat', confirmButtonColor: '#059669',
          showCancelButton: true, cancelButtonText: 'Later',
        }).then(r => { if (r.isConfirmed) navigate(`/client/my-jobs/${proposalTaskId}?tab=messages`); });
        return;
      }

      const shortfall = bidAmount - balance;
      const choice = await swal.show({
        icon: 'warning', title: 'Insufficient Wallet Balance',
        html: `
          <p>Your wallet has <strong>Rs.${balance.toLocaleString()}</strong> but this project costs <strong>Rs.${bidAmount.toLocaleString()}</strong>.</p>
          <p style="margin-top:4px;font-size:13px">You need Rs.${shortfall.toLocaleString()} more. Pay the full amount directly via Razorpay.</p>`,
        confirmButtonText: 'Pay Rs.' + bidAmount.toLocaleString() + ' via Razorpay',
        showDenyButton: true,
        denyButtonText: 'Top-up Wallet Instead',
        showCancelButton: true,
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#4f46e5',
        denyButtonColor: '#059669',
      });

      if (choice.isDenied) { navigate('/client/wallet'); setPayingId(null); return; }
      if (!choice.isConfirmed) { setPayingId(null); return; }

      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error('Failed to load Razorpay SDK. Check your internet connection.');

      const { data: order } = await walletApi.createOrder(bidAmount);

      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: order.keyId, amount: order.amount, currency: order.currency,
          order_id: order.orderId, name: 'FreelancePortal',
          description: `Fund escrow for: ${task?.title || 'Project'}`,
          image: 'https://i.imgur.com/n5tjHFD.png',
          theme: { color: '#4f46e5' },
          handler: async (response) => {
            try {
              await walletApi.verifyPayment({
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature:  response.razorpay_signature,
                amount: order.amount,
              });
              await walletApi.holdEscrow(proposalTaskId);
              await reload();
              resolve();
            } catch (err) { reject(err); }
          },
          modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
        });
        rzp.open();
      });

      swal.confirm({
        icon: 'success', title: 'Payment Successful!',
          html: `<p>Rs.${bidAmount.toLocaleString()} paid via Razorpay and held in escrow.</p>`,
        confirmButtonText: 'Open Chat', confirmButtonColor: '#059669',
        showCancelButton: true, cancelButtonText: 'Later',
      }).then(r => { if (r.isConfirmed) navigate(`/client/my-jobs/${proposalTaskId}?tab=messages`); });

    } catch (e) {
      if (e.message !== 'Payment cancelled') {
        swal.error('Payment Failed', e.message);
      }
    } finally { setPayingId(null); }
  };

  const accept = (id) => handleAction(id, proposalsApi.accept, 'Accepted');
  const reject = (id) => handleAction(id, proposalsApi.reject, 'Rejected');

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 w-32 rounded-lg"/>
        <div className="bg-white rounded-2xl border border-slate-200 p-8">
          <div className="h-7 bg-slate-200 w-2/3 rounded-lg mb-4"/>
          <div className="h-4 bg-slate-100 w-full rounded mb-2"/>
          <div className="h-4 bg-slate-100 w-4/5 rounded mb-6"/>
          <div className="flex gap-3">
            {[1,2,3,4].map(i => <div key={i} className="h-7 bg-slate-100 rounded-full w-24"/>)}
          </div>
        </div>
        <div className="grid grid-cols-5 gap-6">
          <div className="col-span-2 space-y-3">
            {[1,2,3].map(i => <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 h-24"/>)}
          </div>
          <div className="col-span-3 bg-white rounded-2xl border border-slate-200 h-64"/>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <nav className="flex items-center gap-1.5 text-sm" aria-label="Breadcrumb">
        <button onClick={() => navigate('/client/dashboard')}
          className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors font-medium">
          Dashboard
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
        <button onClick={() => navigate('/client/my-jobs')}
          className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors font-medium">
          My Jobs
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
        <span className="text-slate-800 dark:text-slate-200 font-semibold truncate max-w-xs cursor-default">
          {task?.title ? task.title.charAt(0).toUpperCase() + task.title.slice(1) : 'Proposals'}
        </span>
      </nav>

      {task && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-indigo-500 to-violet-500"/>
          <div className="p-7">
            <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight capitalize">{task.title}</h1>
                <p className="text-slate-500 text-sm mt-1 line-clamp-2 leading-relaxed">{task.description}</p>
              </div>
              <span className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold border ${STATUS_CLS[task.status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                {STATUS_LABEL[task.status] || task.status}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 mb-6">
              <span className="flex items-center gap-1.5 text-sm text-emerald-700 font-bold bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">
                <IndianRupee className="w-3.5 h-3.5"/>{(task.acceptedBidAmount || task.budget)?.toLocaleString()}
              </span>
              {task.proposalDeadline && (
                <span className="flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                  <Clock className="w-3.5 h-3.5 text-slate-400"/>{new Date(task.proposalDeadline).toLocaleDateString("en-IN")}
                </span>
              )}
              <span className="flex items-center gap-1.5 text-sm text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                <FileText className="w-3.5 h-3.5"/>{proposals.length} Proposal{proposals.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800/60 pt-5">
              <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Project Workflow</p>
              <div className="flex items-center w-full">
                {STEPS.filter((_, i) => i !== 1).map((step, i, arr) => {
                  const si = stepIndex(task.status);
                  const realIdx = [0, 2, 3, 4][i];
                  const done   = si > realIdx;
                  const active = si === realIdx;
                  return (
                    <div key={step.key} className={`flex items-center ${i < arr.length - 1 ? 'flex-1' : ''}`}>
                      <div className="flex flex-col items-center gap-1 shrink-0 w-[90px]">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                          done   ? 'bg-emerald-600 border-emerald-600 text-white' :
                          active ? 'bg-white dark:bg-slate-900 border-indigo-500 text-indigo-600 dark:text-indigo-400' :
                                   'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                        }`}>
                          {done ? <CheckCircle className="w-4 h-4"/> : <CircleDot className="w-4 h-4"/>}
                        </div>
                        <span className={`text-[10px] text-center leading-tight font-medium ${
                          active ? 'text-indigo-700 dark:text-indigo-400' : done ? 'text-slate-500 dark:text-slate-300' : 'text-slate-400 dark:text-slate-500'
                        }`}>{step.label}</span>
                      </div>
                      {i < arr.length - 1 && <div className={`h-0.5 flex-1 -mt-4 mx-2 rounded ${si > realIdx ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}/>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {proposals.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-slate-400"/>
          </div>
          <h3 className="text-lg font-semibold text-slate-800 mb-1">No proposals yet</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Developers haven't submitted any proposals for this job yet. Check back later.
          </p>
        </div>
      ) : (
        <>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">
            {proposals.length} Proposal{proposals.length !== 1 ? 's' : ''}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {proposals.map(p => {
              const accentMap = {
                PENDING:   'bg-amber-400',
                ACCEPTED:  'bg-emerald-500',
                REJECTED:  'bg-rose-500',
                WITHDRAWN: 'bg-slate-300',
              };
              const accent = accentMap[p.status] || 'bg-indigo-400';
              return (
                <div key={p._id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col">
                  <div className={`h-0.5 ${accent}`} />
                  <div className="p-5 flex flex-col flex-1">

                    <div className="flex items-center gap-3 mb-4">
                      <Avatar name={p.developerId?.name} size="sm"/>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-800 text-[15px] truncate leading-snug">
                          {p.developerId?.name || 'Developer'}
                        </p>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                          <Mail className="w-3 h-3 shrink-0"/>{p.developerId?.email}
                        </p>
                      </div>
                      <span className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full ${PROPOSAL_STATUS_CLS[p.status] || 'bg-slate-100 text-slate-600'}`}>
                        {p.status}
                      </span>
                    </div>

                    <div className="flex gap-3 mb-4">
                      <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded-xl flex-1">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600 shrink-0"/>
                        <div>
                          <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-wide">Bid Amount</p>
                          <p className="text-sm font-extrabold text-emerald-700">Rs.{p.bidAmount?.toLocaleString()}</p>
                        </div>
                      </div>
                      {(p.deliveryDate || p.deliveryTime || p.estimatedDuration) && (
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl flex-1">
                          <CalendarClock className="w-3.5 h-3.5 text-slate-400 shrink-0"/>
                          <div>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wide">Delivery</p>
                            <p className="text-sm font-extrabold text-slate-700">
                              {p.deliveryDate ? new Date(p.deliveryDate).toLocaleDateString() : (p.deliveryTime || p.estimatedDuration)}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {(p.message || p.coverLetter) && (
                      <div className="mb-4 flex-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Cover Letter</p>
                        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-100 max-h-28 overflow-y-auto">
                          {p.message || p.coverLetter}
                        </p>
                      </div>
                    )}

                    <div className="mt-auto space-y-2.5">
                      {p.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <button onClick={() => accept(p._id)} disabled={actionId === p._id}
                            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm disabled:opacity-60">
                            {actionId === p._id
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin"/>
                              : <CheckCircle className="w-3.5 h-3.5"/>}
                            Accept
                          </button>
                          <button onClick={() => reject(p._id)} disabled={actionId === p._id}
                            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-bold rounded-xl transition-all disabled:opacity-60">
                            {actionId === p._id
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin"/>
                              : <XCircle className="w-3.5 h-3.5"/>}
                            Reject
                          </button>
                        </div>
                      )}

                      {p.status === 'ACCEPTED' && task?.status === 'OPEN' && (
                        <div>
                          <button onClick={() => holdEscrow(taskId)} disabled={payingId === taskId}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm disabled:opacity-60">
                            {payingId === taskId
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin"/>
                              : <><Zap className="w-3.5 h-3.5"/> Fund Escrow &amp; Start Project</>}
                          </button>
                          <p className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 mt-1.5">
                            <ShieldCheck className="w-3 h-3 text-emerald-500"/> Secured &middot; released only after your approval
                          </p>
                        </div>
                      )}

                      {p.status === 'ACCEPTED' && task?.status !== 'OPEN' && (
                        <button onClick={() => navigate(`/client/my-jobs/${taskId}?tab=messages`)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm">
                          <MessageSquare className="w-3.5 h-3.5"/> Chat with Developer
                        </button>
                      )}

                      {p.status === 'REJECTED' && (
                        <p className="text-center text-xs text-slate-400 py-1">Proposal rejected</p>
                      )}
                      {p.status === 'WITHDRAWN' && (
                        <p className="text-center text-xs text-slate-400 py-1">Developer withdrew this proposal</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
