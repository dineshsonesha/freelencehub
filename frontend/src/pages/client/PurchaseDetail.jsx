import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { purchasesApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  ChevronLeft, Download, Github, MessageSquare, CheckCircle,
  Clock, Loader2, Wrench, PackageCheck, AlertCircle, ThumbsUp,
} from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';
import Swal from 'sweetalert2';

// ── Status display helpers ──────────────────────────────────────────────────
const STATUS_LABEL = {
  PENDING_FULFILLMENT: 'Payment Received',
  PENDING_DELIVERY:    'Waiting for Delivery',
  DELIVERED:           'Ready to Download',
  TASK_CREATED:        'Developer Assigned',
  IN_PROGRESS:         'In Progress',
  SUBMITTED:           'Work Submitted',
  CLIENT_APPROVED:     'You Approved',
  COMPLETED:           'Completed',
  DISPUTED:            'Disputed',
  REFUNDED:            'Refunded',
};
const STATUS_COLOR = {
  PENDING_FULFILLMENT: 'bg-slate-100 text-slate-600',
  PENDING_DELIVERY:    'bg-amber-100 text-amber-700',
  DELIVERED:           'bg-blue-100 text-blue-700',
  TASK_CREATED:        'bg-indigo-100 text-indigo-700',
  IN_PROGRESS:         'bg-indigo-100 text-indigo-700',
  SUBMITTED:           'bg-purple-100 text-purple-700',
  CLIENT_APPROVED:     'bg-emerald-100 text-emerald-700',
  COMPLETED:           'bg-emerald-100 text-emerald-700',
  DISPUTED:            'bg-red-100 text-red-700',
  REFUNDED:            'bg-rose-100 text-rose-700',
};

// ── Timeline steps per type ─────────────────────────────────────────────────
const STEPS_READY_MADE = [
  { key: 'PENDING_DELIVERY', label: 'Payment Held' },
  { key: 'DELIVERED',        label: 'Admin Delivers Assets' },
  { key: 'CLIENT_APPROVED',  label: 'You Confirm Receipt' },
  { key: 'COMPLETED',        label: 'Done' },
];
const STEPS_CUSTOM = [
  { key: 'TASK_CREATED', label: 'Developer Assigned' },
  { key: 'IN_PROGRESS',  label: 'In Progress' },
  { key: 'SUBMITTED',    label: 'Work Submitted' },
  { key: 'COMPLETED',    label: 'Done' },
];
const stepDoneIndex = (steps, status) =>
  steps.findIndex(s => s.key === status);

export default function PurchaseDetail() {
  const { purchaseId } = useParams();
  const navigate        = useNavigate();
  const { user }        = useAuth();
  const [purchase, setPurchase]   = useState(null);
  const [loading, setLoading]     = useState(true);
  const [confirming, setConfirming] = useState(false);

  const chatBase = user?.role === 'DEVELOPER' ? '/developer/messages/task' : '/client/messages/task';

  const reload = () =>
    purchasesApi.getById(purchaseId)
      .then(r => setPurchase(r.data))
      .catch(console.error);

  useEffect(() => {
    reload().finally(() => setLoading(false));
  }, [purchaseId]);

  const handleConfirm = async () => {
    const result = await Swal.fire({
      icon: 'question',
      title: 'Confirm Receipt?',
      text: 'Confirming that you have received the project assets. The admin will then release payment to the developer.',
      confirmButtonText: 'Yes, I got it!',
      showCancelButton: true,
      confirmButtonColor: '#059669',
    });
    if (!result.isConfirmed) return;
    setConfirming(true);
    try {
      await purchasesApi.confirmReceipt(purchaseId);
      await reload();
      Swal.fire({ icon:'success', title:'Receipt Confirmed!',
        text:'Thank you! The admin will now release payment to the developer.',
        timer: 2500, showConfirmButton: false, toast: true, position: 'top-end' });
    } catch (e) {
      Swal.fire({ icon:'error', title:'Failed', text: e.message });
    }
    setConfirming(false);
  };

  if (loading) return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Skeleton className="w-32 h-5 rounded-lg" />
      <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
        <Skeleton className="w-3/4 h-7 rounded-lg" />
        <Skeleton className="w-1/3 h-5 rounded-lg" />
        <Skeleton className="w-full h-24 rounded-xl" />
        <Skeleton className="w-1/2 h-10 rounded-xl" />
      </div>
    </div>
  );

  if (!purchase) return (
    <div className="max-w-2xl mx-auto text-center py-20 bg-white rounded-2xl border border-slate-200">
      <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-slate-800 mb-2">Order Not Found</h2>
      <button onClick={() => navigate('/marketplace')}
        className="mt-4 px-5 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-medium hover:bg-indigo-100">
        Back to Marketplace
      </button>
    </div>
  );

  const project  = purchase.projectId || {};
  const isCustom = purchase.projectType === 'CUSTOMIZABLE';
  const steps    = isCustom ? STEPS_CUSTOM : STEPS_READY_MADE;
  const doneIdx  = stepDoneIndex(steps, purchase.status);
  const taskId   = purchase.taskId?._id || purchase.taskId;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm w-fit">
        <ChevronLeft className="w-4 h-4"/> Back
      </button>

      {/* Header card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft space-y-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {isCustom
                ? <Wrench   className="w-5 h-5 text-amber-500"/>
                : <PackageCheck className="w-5 h-5 text-emerald-500"/>}
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {isCustom ? 'Customizable Project' : 'Ready-Made Project'}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{project.title || 'Marketplace Project'}</h1>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide ${STATUS_COLOR[purchase.status] || 'bg-slate-100 text-slate-600'}`}>
            {STATUS_LABEL[purchase.status] || purchase.status}
          </span>
        </div>

        {/* Amount */}
        <div className="flex items-center gap-6 text-sm text-slate-600 bg-slate-50 rounded-xl p-4 border border-slate-100">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Amount Paid</p>
            <p className="text-xl font-extrabold text-emerald-600">₹{purchase.amount?.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Developer</p>
            <p className="font-semibold text-slate-800">{purchase.developerId?.name || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Date</p>
            <p className="font-medium">{new Date(purchase.purchaseDate || purchase.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Progress timeline */}
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Progress</p>
          <div className="flex items-center gap-1">
            {steps.map((step, i) => {
              const done   = doneIdx > i;
              const active = doneIdx === i;
              return (
                <div key={step.key} className="flex items-center flex-1">
                  <div className="flex-1 flex flex-col items-center gap-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                      done   ? 'bg-emerald-600 border-emerald-600 text-white' :
                      active ? 'bg-white border-emerald-600 text-emerald-600' :
                               'bg-white border-slate-200 text-slate-400'
                    }`}>
                      {done ? <CheckCircle className="w-4 h-4"/> : <Clock className="w-3.5 h-3.5"/>}
                    </div>
                    <span className={`text-[10px] text-center leading-tight ${
                      active ? 'text-emerald-700 font-bold' : done ? 'text-slate-500' : 'text-slate-400'
                    }`}>{step.label}</span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`h-0.5 flex-1 -mt-4 mx-1 rounded ${done ? 'bg-emerald-500' : 'bg-slate-200'}`}/>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── READY_MADE: delivery assets ────────────────────────────── */}
        {!isCustom && purchase.status === 'DELIVERED' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
            <p className="text-sm font-bold text-emerald-800 flex items-center gap-2">
              <PackageCheck className="w-4 h-4"/> Your project is ready!
            </p>
            {purchase.downloadUrl && (
              <a href={purchase.downloadUrl} target="_blank" rel="noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-all shadow-sm w-fit">
                <Download className="w-4 h-4"/> Download ZIP
              </a>
            )}
            {purchase.repoInviteUrl && (
              <a href={purchase.repoInviteUrl} target="_blank" rel="noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl transition-all shadow-sm w-fit">
                <Github className="w-4 h-4"/> Accept GitHub Invite
              </a>
            )}
            <div className="pt-2 border-t border-emerald-200">
              <p className="text-xs text-emerald-700 mb-3">Once you've confirmed you have access to the project, click below to release payment to the developer.</p>
              <button
                onClick={handleConfirm}
                disabled={confirming}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-all shadow-sm">
                {confirming ? <Loader2 className="w-4 h-4 animate-spin"/> : <ThumbsUp className="w-4 h-4"/>}
                Confirm Receipt &amp; Release Payment
              </button>
            </div>
          </div>
        )}
        {/* ── READY_MADE: client confirmed, waiting for admin payment release ──── */}
        {!isCustom && purchase.status === 'CLIENT_APPROVED' && (
          <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800">
            <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-500"/>
            <div>
              <p className="font-semibold">Receipt confirmed!</p>
              <p className="mt-0.5 text-blue-700">The admin will now release payment to the developer. This usually happens within 24 hours.</p>
            </div>
          </div>
        )}
        {/* ── READY_MADE: pending delivery ──────────────────────────── */}
        {!isCustom && ['PENDING_FULFILLMENT','PENDING_DELIVERY'].includes(purchase.status) && (
          <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
            <Clock className="w-4 h-4 mt-0.5 flex-shrink-0"/>
            The admin is preparing your project assets. You'll receive access shortly.
            Your payment is held securely until delivery.
          </div>
        )}

        {/* ── CUSTOMIZABLE: chat + task actions ─────────────────────── */}
        {isCustom && taskId && !['COMPLETED', 'REFUNDED'].includes(purchase.status) && (
          <div className="space-y-3">
            <button
              onClick={() => navigate(`${chatBase}/${taskId}`)}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-sm">
              <MessageSquare className="w-4 h-4"/> Chat with Developer
            </button>
            <p className="text-xs text-slate-500">
              Communicate with the developer and track work progress.
              Payment will be released only after you approve the completed work.
            </p>
          </div>
        )}

        {/* ── COMPLETED ─────────────────────────────────────────────── */}
        {purchase.status === 'COMPLETED' && (
          <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800 font-medium">
            <CheckCircle className="w-4 h-4"/>
            Project completed! Payment has been released to the developer.
            {purchase.releasedAt && (
              <span className="text-emerald-600 ml-auto text-xs">
                {new Date(purchase.releasedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
