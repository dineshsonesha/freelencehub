import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { tasksApi, messagesApi, monitoringApi, disputesApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  ChevronRight, CheckCircle2, Send, Loader2, AlertCircle, Calendar,
  IndianRupee, Clock, FileBarChart2, MessageCircle, ShieldAlert,
  X, ExternalLink, TrendingUp, LayoutDashboard, Hash, Banknote,
  TimerIcon, BarChart3, ArrowLeft, Info, HelpCircle,
} from 'lucide-react';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const avatarBg  = n => { const p = ['bg-violet-500','bg-indigo-500','bg-sky-500','bg-teal-500','bg-amber-500','bg-rose-500']; return p[(n?.charCodeAt(0)||0) % p.length]; };
const initials  = n => (n||'').split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2) || '?';
const fmt       = d => d ? new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : '—';
const fmtLong   = d => d ? new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—';
const pColor    = p => p>=100 ? 'bg-emerald-500' : p>=60 ? 'bg-indigo-500' : p>=30 ? 'bg-amber-500' : 'bg-rose-400';

// ─── Constants ────────────────────────────────────────────────────────────────
const PROGRESS_STEPS = [
  { key:'OPEN',         label:'Job Posted',    sub:'Open for proposals'      },
  { key:'PAYMENT_HELD', label:'Funded',         sub:'Escrow secured'          },
  { key:'IN_PROGRESS',  label:'In Progress',    sub:'Work underway'           },
  { key:'SUBMITTED',    label:'Under Review',   sub:'Awaiting client approval'},
  { key:'COMPLETED',    label:'Completed',      sub:'Project closed'          },
];
const STATUS_INDEX = { OPEN:0, PAYMENT_HELD:1, IN_PROGRESS:2, SUBMITTED:3, COMPLETED:4, DISPUTED:2 };
const STATUS_META  = {
  OPEN:         { label:'Open',            color:'text-sky-700',    bg:'bg-sky-50 dark:bg-sky-900/20',       border:'border-sky-200 dark:border-sky-800',       dot:'bg-sky-400'     },
  PAYMENT_HELD: { label:'Funded · Escrow', color:'text-amber-700',  bg:'bg-amber-50 dark:bg-amber-900/20',   border:'border-amber-200 dark:border-amber-800',   dot:'bg-amber-400'   },
  IN_PROGRESS:  { label:'In Progress',     color:'text-indigo-700 dark:text-indigo-400', bg:'bg-indigo-50 dark:bg-indigo-900/20', border:'border-indigo-200 dark:border-indigo-800', dot:'bg-indigo-500' },
  SUBMITTED:    { label:'Under Review',    color:'text-purple-700', bg:'bg-purple-50 dark:bg-purple-900/20', border:'border-purple-200 dark:border-purple-800', dot:'bg-purple-500'  },
  COMPLETED:    { label:'Completed',       color:'text-emerald-700 dark:text-emerald-400', bg:'bg-emerald-50 dark:bg-emerald-900/20', border:'border-emerald-200 dark:border-emerald-800', dot:'bg-emerald-500' },
  DISPUTED:     { label:'Disputed',        color:'text-rose-700',   bg:'bg-rose-50 dark:bg-rose-900/20',     border:'border-rose-200 dark:border-rose-800',     dot:'bg-rose-500'    },
};
const REP_STATUS = {
  PENDING:          { label:'Awaiting Review',  cls:'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',       dot:'bg-amber-400'   },
  CLIENT_ACCEPTED:  { label:'Client Accepted',  cls:'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400', dot:'bg-emerald-400' },
  CLIENT_DECLINED:  { label:'Client Declined',  cls:'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400',             dot:'bg-rose-400'    },
  REVIEWED:         { label:'Admin Reviewed',   cls:'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',             dot:'bg-blue-500'    },
  FLAGGED:          { label:'Admin Flagged',    cls:'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',     dot:'bg-orange-500'  },
};

// ─── Sub-components ───────────────────────────────────────────────────────────
function Sk({ className = '' }) {
  return <div className={`bg-slate-100 dark:bg-[#1F2937]/60 animate-pulse rounded-xl ${className}`} />;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Sk className="h-4 w-20" /><Sk className="h-3 w-3 rounded-full" /><Sk className="h-4 w-32" /><Sk className="h-3 w-3 rounded-full" /><Sk className="h-4 w-44" />
      </div>
      <Sk className="h-32 w-full rounded-2xl" />
      <div className="flex gap-3">
        <Sk className="h-10 w-24 rounded-lg" /><Sk className="h-10 w-24 rounded-lg" /><Sk className="h-10 w-24 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5">
        <div className="space-y-4">
          <Sk className="h-48 w-full rounded-2xl" />
          <Sk className="h-24 w-full rounded-2xl" />
        </div>
        <div className="space-y-4">
          <Sk className="h-40 w-full rounded-2xl" />
          <Sk className="h-56 w-full rounded-2xl" />
          <Sk className="h-14 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const m = STATUS_META[status] || STATUS_META.OPEN;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${m.bg} ${m.color} ${m.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />{m.label}
    </span>
  );
}

function ConfirmModal({ open, title, description, confirmLabel, confirmClass, onConfirm, onCancel, loading, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#0B1120] rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-[#1F2937]"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100 dark:border-[#1F2937]">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h3>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-0.5">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5">
          {description && <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">{description}</p>}
          {children}
        </div>
        <div className="flex gap-2.5 px-6 pb-6">
          <button onClick={onCancel} disabled={loading}
            className="flex-1 py-2.5 bg-slate-100 dark:bg-[#1E293B] hover:bg-slate-200 dark:hover:bg-[#374151] text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            className={`flex-1 py-2.5 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2 ${confirmClass}`}>
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}{confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ProjectDetail() {
  const { taskId } = useParams();
  const navigate   = useNavigate();
  const location   = useLocation();
  const { user }   = useAuth();

  // ── UI state ─────────────────────────────────────────────────────────────
  const [tab, setTab]             = useState(() => {
    const queryTab = new URLSearchParams(location.search).get('tab');
    return queryTab?.toLowerCase() === 'messages' ? 'messages' : 'overview';
  });

  // ── Data state ────────────────────────────────────────────────────────────
  const [task, setTask]               = useState(null);
  const [reports, setReports]         = useState([]);
  const [responseMap, setResponseMap] = useState({});
  const [adminResolution, setAdminResolution] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [error,   setError]           = useState(null);

  // ── Report form ───────────────────────────────────────────────────────────
  const [form, setForm]               = useState({ completionPercent:0, description:'', evidenceUrls:'' });
  const [submitting, setSubmitting]   = useState(false);
  const [submitErr,  setSubmitErr]    = useState('');
  const [submitted,  setSubmitted]    = useState(false);
  const [reportConfirm, setReportConfirm] = useState(false);

  // ── Modals ────────────────────────────────────────────────────────────────
  const [markCompleteModal, setMarkCompleteModal] = useState(false);
  const [markCompleteBusy,  setMarkCompleteBusy]  = useState(false);
  const [disputeModal, setDisputeModal]           = useState(false);
  const [disputeReason, setDisputeReason]         = useState('');
  const [disputeErr,    setDisputeErr]            = useState('');
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);

  // ── Messages ──────────────────────────────────────────────────────────────
  const [messages,   setMessages]   = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [msgText,    setMsgText]    = useState('');
  const [sending,    setSending]    = useState(false);
  const bottomRef = useRef(null);
  const pollRef   = useRef(null);
  // ── Support (admin) chat ──────────────────────────────────
  const [supportMsgs,    setSupportMsgs]    = useState([]);
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportText,    setSupportText]    = useState('');
  const [supportSending, setSupportSending] = useState(false);
  const supportBottomRef = useRef(null);
  const supportPollRef   = useRef(null);
  // ── Load data ─────────────────────────────────────────────────────────────
  const loadData = useCallback(() => {
    setLoading(true);
    Promise.all([
      tasksApi.getById(taskId),
      monitoringApi.getDetail(taskId).catch(() => ({ data:{} })),
    ]).then(([taskRes, monRes]) => {
      setTask(taskRes.data);
      const d = monRes.data || {};
      setReports(d.reports || []);
      setAdminResolution(d.adminResolution || null);
      const map = {};
      (d.clientResponses || []).forEach(cr => { map[cr.reportId?.toString()] = cr; });
      setResponseMap(map);
    }).catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [taskId]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    const queryTab = new URLSearchParams(location.search).get('tab');
    if (queryTab?.toLowerCase() === 'messages') setTab('messages');
  }, [location.search]);

  // ── Messages polling ──────────────────────────────────────────────────────
  const fetchMessages = useCallback(() =>
    messagesApi.getByTask(taskId).then(r => setMessages(r.data || [])).catch(() => {}),
  [taskId]);

  useEffect(() => {
    if (tab !== 'messages') { clearInterval(pollRef.current); return; }
    setMsgLoading(true);
    fetchMessages().finally(() => setMsgLoading(false));
    pollRef.current = setInterval(fetchMessages, 8000);
    return () => clearInterval(pollRef.current);
  }, [tab, fetchMessages]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);
  // ── Support chat polling ─────────────────────────────────────
  const fetchSupport = useCallback(() =>
    messagesApi.getSupportMessages(taskId).then(r => setSupportMsgs(r.data || [])).catch(() => {}),
  [taskId]);

  useEffect(() => {
    if (tab !== 'support') { clearInterval(supportPollRef.current); return; }
    setSupportLoading(true);
    fetchSupport().finally(() => setSupportLoading(false));
    supportPollRef.current = setInterval(fetchSupport, 8000);
    return () => clearInterval(supportPollRef.current);
  }, [tab, fetchSupport]);

  useEffect(() => { supportBottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [supportMsgs]);

  const handleSendSupport = async e => {
    e.preventDefault();
    const content = supportText.trim();
    if (!content || supportSending) return;
    setSupportSending(true);
    const temp = { _id:`supp-${Date.now()}`, senderId:{ _id:user?.id||user?._id, name:user?.name, role:'DEVELOPER' }, message:content, createdAt:new Date().toISOString() };
    setSupportMsgs(prev => [...prev, temp]);
    setSupportText('');
    try {
      const res = await messagesApi.sendSupport(taskId, content);
      setSupportMsgs(prev => prev.map(m => m._id===temp._id ? (res.data||res) : m));
    } catch (err) {
      setSupportMsgs(prev => prev.filter(m => m._id!==temp._id));
      setSupportText(content);
    } finally { setSupportSending(false); }
  };
  // ── Actions ───────────────────────────────────────────────────────────────
  const handleSend = async e => {
    e.preventDefault();
    const content = msgText.trim();
    if (!content || sending) return;
    const receiverId = task?.clientId?._id || task?.clientId;
    if (!receiverId) return;
    setSending(true);
    const temp = { _id:`opt-${Date.now()}`, senderId:{_id:user.id||user._id, name:user.name}, message:content, createdAt:new Date().toISOString() };
    setMessages(prev => [...prev, temp]);
    setMsgText('');
    try {
      const res = await messagesApi.send(taskId, receiverId, content);
      setMessages(prev => prev.map(m => m._id===temp._id ? (res.data||res) : m));
    } catch { setMessages(prev => prev.filter(m => m._id!==temp._id)); }
    finally  { setSending(false); }
  };

  const handleSubmitReport = async () => {
    setSubmitErr('');
    const evidenceUrls = form.evidenceUrls.split('\n').map(s => s.trim()).filter(Boolean);
    setSubmitting(true);
    try {
      await tasksApi.submitReport(taskId, { completionPercent:Number(form.completionPercent), description:form.description.trim(), evidenceUrls });
      setForm({ completionPercent:0, description:'', evidenceUrls:'' });
      setReportConfirm(false);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 4000);
      loadData();
    } catch (err) { setSubmitErr(err.message); }
    finally { setSubmitting(false); }
  };

  const handleMarkComplete = async () => {
    setMarkCompleteBusy(true);
    try { await tasksApi.submit(taskId); setMarkCompleteModal(false); loadData(); }
    catch (err) { alert(err.message); }
    finally { setMarkCompleteBusy(false); }
  };

  const handleRaiseDispute = async () => {
    if (!disputeReason.trim() || disputeReason.trim().length < 20)
      return setDisputeErr('Please provide a reason (at least 20 characters).');
    setDisputeSubmitting(true); setDisputeErr('');
    try {
      await disputesApi.raise(taskId, { reason:disputeReason.trim() });
      setDisputeModal(false); setDisputeReason('');
      loadData();
    } catch (err) { setDisputeErr(err.message); }
    finally { setDisputeSubmitting(false); }
  };

  // ── Derived values ────────────────────────────────────────────────────────
  const currentStep   = STATUS_INDEX[task?.status] ?? 0;
  const canReport     = task && ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(task.status);
  const canMessage    = task && ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED','COMPLETED'].includes(task.status);
  const canDispute    = task && ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(task.status);
  const canComplete   = task && ['PAYMENT_HELD','IN_PROGRESS'].includes(task.status);
  const clientName    = task?.clientId?.name || 'Client';
  const pendingReports = reports.filter(r => !responseMap[r._id?.toString()]).length;
  const acceptedPct   = Math.max(0, ...Object.values(responseMap)
    .filter(cr => cr.decision === 'ACCEPTED')
    .map(cr => reports.find(r => r._id?.toString() === cr.reportId?.toString())?.completionPercent ?? 0));
  const hasActions = canComplete || canReport || canMessage || canDispute;

  // ── Loading / error ───────────────────────────────────────────────────────
  if (loading) return <div className="pb-8"><LoadingSkeleton /></div>;

  if (error) return (
    <div className="flex flex-col items-center py-24 gap-4">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center">
        <AlertCircle className="w-7 h-7 text-rose-500" />
      </div>
      <p className="text-slate-700 dark:text-slate-300 font-semibold">{error}</p>
      <button onClick={() => navigate('/developer/active-projects')}
        className="text-sm text-indigo-600 hover:underline flex items-center gap-1.5">
        <ChevronRight className="w-3.5 h-3.5 rotate-180" /> Back to Active Projects
      </button>
    </div>
  );

  return (
    <div className="space-y-5 pb-10">

      {/* ── Breadcrumb ───────────────────────────────────────────────────────── */}
      <nav className="flex items-center gap-1.5 text-sm" aria-label="Breadcrumb">
        <button onClick={() => navigate('/developer/dashboard')}
          className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors font-medium">
          Dashboard
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
        <button onClick={() => navigate('/developer/active-projects')}
          className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors font-medium">
          Active Projects
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
        <span className="text-slate-800 dark:text-slate-200 font-semibold truncate max-w-xs">{task?.title ? task.title.charAt(0).toUpperCase() + task.title.slice(1) : ''}</span>
      </nav>

      {/* ── Admin Resolution Banner ───────────────────────────────────────────── */}
      {adminResolution?.status === 'EXECUTED' && (
        <div className="flex flex-wrap items-center gap-4 px-5 py-4 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-500/20">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold">Admin Final Resolution Executed</p>
            {adminResolution.reason && <p className="text-indigo-200 text-xs mt-0.5">"{adminResolution.reason}"</p>}
          </div>
          <div className="flex gap-6 shrink-0 text-center">
            <div><p className="text-[10px] text-indigo-200 uppercase tracking-wide font-medium">Approved</p><p className="text-xl font-black">{adminResolution.approvedPercent}%</p></div>
            <div><p className="text-[10px] text-indigo-200 uppercase tracking-wide font-medium">Your Payout</p><p className="text-xl font-black">₹{(adminResolution.devPayout||0).toLocaleString('en-IN')}</p></div>
          </div>
        </div>
      )}

      {/* ── Project Header Card ───────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#0B1120] rounded-2xl border border-slate-200 dark:border-[#1F2937] shadow-sm overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-violet-400" />
        <div className="p-6">
          <div className="flex items-start gap-4">
            <Link
              to={`/developer/client-profile/${task?.clientId?._id || task?.clientId}`}
              className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm hover:ring-2 hover:ring-indigo-400 transition-all ${avatarBg(clientName)}`}
              title="View client profile"
            >
              {initials(clientName)}
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 leading-tight truncate">{task?.title ? task.title.charAt(0).toUpperCase() + task.title.slice(1) : ''}</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Client: <Link to={`/developer/client-profile/${task?.clientId?._id || task?.clientId}`} className="font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">{clientName}</Link>
                  </p>
                </div>
                <StatusBadge status={task?.status} />
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 pt-4 border-t border-slate-100 dark:border-[#1F2937]">
                <div className="flex items-center gap-1.5">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200">₹{(task?.acceptedBidAmount||task?.budget)?.toLocaleString('en-IN')}</span>
                  <span className="text-xs text-slate-400">agreed bid</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm text-slate-600 dark:text-slate-400">{task?.duration}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm text-slate-600 dark:text-slate-400">Posted {fmt(task?.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab Bar ───────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#0B1120] rounded-2xl border border-slate-200 dark:border-[#1F2937] shadow-sm">
        <div className="flex border-b border-slate-100 dark:border-[#1F2937] px-2 overflow-x-auto">
          {[
            { key:'overview',  icon:<LayoutDashboard className="w-4 h-4" />, label:'Overview' },
            { key:'messages',  icon:<MessageCircle className="w-4 h-4" />,   label:'Messages' },
            { key:'reports',   icon:<FileBarChart2 className="w-4 h-4" />,   label:`Reports${reports.length > 0 ? ` (${reports.length})` : ''}`, dot: pendingReports > 0 },
            { key:'support',   icon:<HelpCircle className="w-4 h-4" />,      label:'Support'  },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-all whitespace-nowrap relative ${
                tab === t.key
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-500'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}>
              {t.icon}{t.label}
              {t.dot && <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />}
            </button>
          ))}
        </div>

        {/* ── Two-Column Layout inside the card ───────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] divide-y xl:divide-y-0 xl:divide-x divide-slate-100 dark:divide-[#1F2937]">

          {/* ════════════ LEFT: Tab Content ════════════ */}
          <div className="min-w-0 p-6 flex flex-col gap-5">

            {/* ─ OVERVIEW ─ */}
            {tab === 'overview' && (
              <>
                {/* Submit CTA banner */}
                {canComplete && (
                  <div className="flex items-center justify-between gap-4 px-5 py-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">Ready to submit your work?</p>
                        <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-0.5">Mark complete &amp; send to client for approval</p>
                      </div>
                    </div>
                    <button onClick={() => setMarkCompleteModal(true)}
                      className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-all shadow-sm active:scale-[.98]">
                      <CheckCircle2 className="w-4 h-4" /> Submit for Review
                    </button>
                  </div>
                )}

                {/* Progress strip */}
                <div>
                  <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Project Progress</p>
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <div className="flex items-baseline gap-2">
                      <span className={`text-4xl font-black tabular-nums leading-none ${acceptedPct>=100?'text-emerald-600':acceptedPct>=60?'text-indigo-600':'text-amber-500'}`}>
                        {acceptedPct}<span className="text-lg font-bold">%</span>
                      </span>
                      <span className="text-xs text-slate-400">client approved</span>
                    </div>
                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-center">
                        <p className="text-2xl font-black text-slate-700 dark:text-slate-200 tabular-nums leading-none">{reports.length}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Reports</p>
                      </div>
                      {pendingReports > 0 && (
                        <div className="text-center">
                          <p className="text-2xl font-black text-amber-500 tabular-nums leading-none">{pendingReports}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Pending</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-[#1F2937] rounded-full overflow-hidden">
                    <div className={`h-2.5 rounded-full transition-all duration-700 ${pColor(acceptedPct)}`} style={{ width:`${acceptedPct}%` }} />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    {acceptedPct === 0
                      ? 'No client approvals yet — submit a progress report to get started.'
                      : acceptedPct === 100 ? '✓ All work approved by client'
                      : `${acceptedPct}% accepted · keep submitting updates to track progress`}
                  </p>
                </div>

                {/* Description */}
                <div>
                  <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Project Description</p>
                  <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                    {task?.description
                      ? task.description.charAt(0).toUpperCase() + task.description.slice(1)
                      : 'No description provided.'}
                  </p>
                </div>

                {/* Skills */}
                {task?.techSkills?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Required Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {task.techSkills.map(s => (
                        <span key={s} className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800/60 text-xs font-semibold px-3 py-1.5 rounded-lg">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status banners */}
                {task?.status === 'DISPUTED' && (
                  <div className="flex items-start gap-3 px-4 py-3.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-rose-700 dark:text-rose-400">Dispute In Progress</p>
                      <p className="text-xs text-rose-600 dark:text-rose-500 mt-0.5">An admin is reviewing this case. No further actions are available until a resolution is issued.</p>
                    </div>
                  </div>
                )}
                {task?.status === 'COMPLETED' && (
                  <div className="flex items-start gap-3 px-4 py-3.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Project Completed</p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-0.5">Payment has been released to your wallet. Well done!</p>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ─ MESSAGES ─ */}
            {tab === 'messages' && (
              <div className="flex flex-col overflow-hidden h-[520px] -m-6">
                <div className="flex items-center gap-3 px-5 py-3.5 border-b border-slate-100 dark:border-white/[0.07] shrink-0 bg-white dark:bg-white/[0.03]">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(clientName)}`}>
                    {initials(clientName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{clientName}</p>
                    <p className="text-xs text-slate-400">Client · {task?.title}</p>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 bg-white dark:bg-[#070f1f] space-y-2">
                  {msgLoading ? (
                    <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-slate-300" /></div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-3 py-16">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#1F2937] flex items-center justify-center">
                        <MessageCircle className="w-5 h-5 text-slate-400/60" />
                      </div>
                      <p className="text-sm text-slate-400 dark:text-slate-500 text-center">No messages yet.<br />Start the conversation.</p>
                    </div>
                  ) : messages.filter(m => {
                    const sid      = String(m.senderId?._id ?? m.senderId ?? '');
                    const myId     = String(user?.id || user?._id || '');
                    const clientId = String(task?.clientId?._id || task?.clientId || '');
                    return sid && (sid === myId || (clientId && sid === clientId));
                  }).map(msg => {
                    const sid  = msg.senderId?._id ?? msg.senderId;
                    const myId = user?.id || user?._id;
                    const mine = Boolean(sid && myId && String(sid) === String(myId));
                    const sn   = msg.senderId?.name || (mine ? user.name : clientName);
                    const time = new Date(msg.createdAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
                    return (
                      <div key={msg._id} className={`flex items-end gap-1.5 ${mine?'flex-row-reverse':'flex-row'}`}>
                        {!mine && (
                          <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-white text-[10px] font-bold mb-0.5 ${avatarBg(sn)}`}>
                            {initials(sn)}
                          </div>
                        )}
                        <div className={`max-w-[78%] flex flex-col ${mine?'items-end':'items-start'}`}>
                          <div className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-sm break-words whitespace-pre-wrap leading-relaxed ${
                            mine
                              ? 'bg-[#6366F1] text-white rounded-br-[4px]'
                              : 'bg-white dark:bg-sky-500/[0.12] border border-slate-200 dark:border-sky-500/20 text-slate-800 dark:text-slate-100 rounded-bl-[4px]'
                          }`}>{msg.message}</div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 px-1">{time}</span>
                        </div>
                        {mine && <div className="w-7 shrink-0" />}
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>
                {!canMessage ? (
                  <div className="px-5 py-3 bg-white dark:bg-[#0B1120] border-t border-slate-100 dark:border-[#1F2937] text-center text-xs text-slate-400">
                    Messaging becomes available once the job is funded.
                  </div>
                ) : (
                  <form onSubmit={handleSend} className="flex items-center gap-2.5 p-3.5 border-t border-slate-100 dark:border-white/[0.07] bg-white dark:bg-[#0e1c35] shrink-0">
                    <input value={msgText} onChange={e => setMsgText(e.target.value)} disabled={sending}
                      placeholder="Type a message…"
                      className="flex-1 px-4 py-2.5 text-sm border border-slate-200 dark:border-white/[0.1] rounded-xl bg-white dark:bg-white/[0.06] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400/25 focus:border-indigo-400 disabled:opacity-60 transition-all"
                      autoComplete="off" />
                    <button type="submit" disabled={sending || !msgText.trim()}
                      className="w-9 h-9 shrink-0 flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                      {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* ─ REPORTS ─ */}
            {tab === 'reports' && (
              <div className="flex flex-col gap-5">

                {/* Submit form */}
                {!canReport ? (
                  <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-[#1F2937] rounded-xl text-sm text-slate-500 dark:text-slate-400">
                    <Info className="w-4 h-4 shrink-0 text-slate-400" />
                    {task?.status === 'COMPLETED' ? 'Project is closed — no further reports can be submitted.' : 'Reports can only be submitted while the task is active.'}
                  </div>
                ) : (
                  <div className="bg-slate-50/60 dark:bg-[#111827]/80 rounded-xl border border-slate-200 dark:border-[#1F2937] p-5 space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Submit Progress Report</h3>
                      <span className="text-xs text-slate-400 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#1F2937] px-2.5 py-1 rounded-lg">Visible to client & admin</span>
                    </div>
                    {submitted && (
                      <div className="flex items-center gap-2.5 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-700 dark:text-emerald-400 text-sm font-semibold">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        Report submitted. Client and admin have been notified.
                      </div>
                    )}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Completion %</label>
                        <span className={`text-2xl font-black tabular-nums ${form.completionPercent>=100?'text-emerald-600':form.completionPercent>=50?'text-indigo-600':'text-amber-600'}`}>
                          {form.completionPercent}<span className="text-sm font-bold">%</span>
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-[#1F2937] rounded-full overflow-hidden mb-2">
                        <div className={`h-2 rounded-full transition-all duration-300 ${pColor(form.completionPercent)}`} style={{ width:`${form.completionPercent}%` }} />
                      </div>
                      <input type="range" min={0} max={100} step={5} value={form.completionPercent}
                        onChange={e => setForm(f => ({ ...f, completionPercent:+e.target.value }))}
                        className="w-full accent-indigo-600 cursor-pointer" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                        Description <span className="text-rose-400">*</span>
                        <span className="ml-1 normal-case font-normal text-slate-400">(min 10 chars)</span>
                      </label>
                      <textarea rows={4} value={form.description}
                        onChange={e => setForm(f => ({ ...f, description:e.target.value }))}
                        placeholder="What did you complete? Any blockers? What's next?"
                        className="w-full px-4 py-3 text-sm border border-slate-200 dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-400 resize-none transition-colors placeholder:text-slate-400" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                        Evidence Links <span className="normal-case font-normal text-slate-400">(optional, one per line)</span>
                      </label>
                      <textarea rows={2} value={form.evidenceUrls}
                        onChange={e => setForm(f => ({ ...f, evidenceUrls:e.target.value }))}
                        placeholder={"https://github.com/…\nhttps://figma.com/…"}
                        className="w-full px-4 py-2.5 text-xs border border-slate-200 dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-400 resize-none font-mono transition-colors placeholder:text-slate-400" />
                    </div>
                    {submitErr && (
                      <div className="flex items-center gap-2 px-4 py-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 text-sm">
                        <AlertCircle className="w-4 h-4 shrink-0" />{submitErr}
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <p className="text-xs text-slate-400">{form.description.length} chars</p>
                      <button type="button"
                        disabled={form.description.trim().length < 10}
                        onClick={() => { setSubmitErr(''); setReportConfirm(true); }}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-colors">
                        <Send className="w-3.5 h-3.5" /> Review & Submit
                      </button>
                    </div>
                  </div>
                )}

                {/* Report history */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                      <FileBarChart2 className="w-4 h-4 text-indigo-500" />
                      Report History
                    </h3>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${reports.length > 0 ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'bg-slate-100 dark:bg-[#1E293B] text-slate-400'}`}>
                      {reports.length} {reports.length === 1 ? 'report' : 'reports'}
                    </span>
                  </div>
                  {reports.length === 0 ? (
                    <div className="py-12 text-center border-2 border-dashed border-slate-200 dark:border-[#1F2937] rounded-xl">
                      <FileBarChart2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No reports yet</p>
                      <p className="text-xs text-slate-400 mt-1">Use the form above to submit your first update.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {[...reports].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map((rep, i) => {
                        const repNum = reports.length - i;
                        const s  = REP_STATUS[rep.status] || REP_STATUS.PENDING;
                        const cr = responseMap[rep._id?.toString()];
                        return (
                          <div key={rep._id} className="bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-[#1F2937] rounded-xl overflow-hidden">
                            {/* Card header */}
                            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50/60 dark:bg-[#1E293B]/60 border-b border-slate-100 dark:border-[#1F2937] flex-wrap">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-[10px] font-extrabold text-indigo-700 dark:text-indigo-400 shrink-0">
                                  #{repNum}
                                </div>
                                <div>
                                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{rep.completionPercent}% Complete</span>
                                  <p className="text-[10px] text-slate-400 mt-0.5">{fmtLong(rep.submittedAt)}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                {/* Client verdict badge */}
                                {!cr ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                    Awaiting Client
                                  </span>
                                ) : cr.decision === 'ACCEPTED' ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Client Approved
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50">
                                    <X className="w-3 h-3" />
                                    Client Declined
                                  </span>
                                )}
                                {/* Admin action badge — only show when admin acted */}
                                {['REVIEWED', 'FLAGGED'].includes(rep.status) && (
                                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${s.cls}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                                    {s.label}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="p-4 space-y-3">
                              {/* Progress bar */}
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-1.5 bg-slate-100 dark:bg-[#1F2937] rounded-full overflow-hidden">
                                  <div className={`h-1.5 rounded-full transition-all duration-300 ${pColor(rep.completionPercent)}`} style={{ width:`${rep.completionPercent}%` }} />
                                </div>
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 tabular-nums shrink-0">{rep.completionPercent}%</span>
                              </div>

                              {/* Description */}
                              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{rep.description}</p>

                              {/* Evidence links */}
                              {rep.evidenceUrls?.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {rep.evidenceUrls.map((url, ei) => (
                                    <a key={ei} href={url} target="_blank" rel="noreferrer"
                                      className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline bg-indigo-50 dark:bg-indigo-900/20 px-2.5 py-1 rounded-lg border border-indigo-100 dark:border-indigo-800/50 transition-colors hover:bg-indigo-100 dark:hover:bg-indigo-900/30">
                                      <ExternalLink className="w-3 h-3" />Evidence {ei + 1}
                                    </a>
                                  ))}
                                </div>
                              )}

                              {/* Decline reason */}
                              {cr?.decision === 'DECLINED' && cr.declineReason && (
                                <div className="px-3 py-2.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-lg">
                                  <p className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wide mb-1">Client Decline Reason</p>
                                  <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">{cr.declineReason}</p>
                                </div>
                              )}

                              {/* Admin note */}
                              {rep.adminNote && (
                                <div className="flex items-start gap-2 px-3 py-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                  <div>
                                    <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-0.5">Admin Note</p>
                                    <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">{rep.adminNote}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ─ SUPPORT (admin chat) ─ */}
            {tab === 'support' && (
              <div className="flex flex-col overflow-hidden h-[520px] -m-6">

                {/* Header */}
                <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-100 dark:border-white/[0.07] shrink-0 bg-white dark:bg-white/[0.03]">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shrink-0">
                      <ShieldAlert className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">Admin Support</p>
                      <p className="text-xs text-slate-400">Direct line to the platform team</p>
                    </div>
                  </div>
                  {canDispute && (
                    <button onClick={() => setDisputeModal(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors shrink-0">
                      <ShieldAlert className="w-3.5 h-3.5" />Raise Dispute
                    </button>
                  )}
                </div>

                {/* Chat body */}
                <div className="flex-1 overflow-y-auto p-4 bg-white dark:bg-[#070f1f] space-y-2">
                  {supportLoading ? (
                    <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-slate-300" /></div>
                  ) : supportMsgs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-3 py-16">
                      <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                        <ShieldAlert className="w-6 h-6 text-indigo-400" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Contact Admin Support</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs">
                          Have a question or problem? Send a message and our admin team will respond directly here.
                        </p>
                      </div>
                    </div>
                  ) : supportMsgs.map(msg => {
                    const sid  = msg.senderId?._id ?? msg.senderId;
                    const myId = user?.id || user?._id;
                    const mine = Boolean(sid && myId && String(sid) === String(myId));
                    const senderRole = (msg.senderId?.role || '').toUpperCase();
                    const isAdminMsg = senderRole === 'ADMIN';
                    const sn   = msg.senderId?.name || (mine ? user?.name : 'Admin');
                    const time = new Date(msg.createdAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
                    return (
                      <div key={msg._id} className={`flex items-end gap-1.5 ${mine?'flex-row-reverse':'flex-row'}`}>
                        {!mine && (
                          <div className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center bg-indigo-600 text-white mb-0.5">
                            <ShieldAlert className="w-3.5 h-3.5" />
                          </div>
                        )}
                        <div className={`max-w-[78%] flex flex-col ${mine?'items-end':'items-start'}`}>
                          {isAdminMsg && <p className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 px-1 mb-0.5">{sn} · Admin</p>}
                          <div className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-sm break-words whitespace-pre-wrap leading-relaxed ${
                            mine
                              ? 'bg-violet-600 text-white rounded-br-[4px]'
                              : 'bg-indigo-700 text-white rounded-bl-[4px]'
                          }`}>{msg.message}</div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 px-1">{time}</span>
                        </div>
                        {mine && <div className="w-7 shrink-0" />}
                      </div>
                    );
                  })}
                  <div ref={supportBottomRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSendSupport} className="flex items-center gap-2.5 p-3.5 border-t border-slate-100 dark:border-white/[0.07] bg-white dark:bg-[#0e1c35] shrink-0">
                  <input value={supportText} onChange={e => setSupportText(e.target.value)} disabled={supportSending}
                    placeholder="Describe your issue to the admin team…"
                    className="flex-1 px-4 py-2.5 text-sm border border-slate-200 dark:border-white/[0.1] rounded-xl bg-white dark:bg-white/[0.06] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-400/25 focus:border-violet-500 disabled:opacity-60 transition-all"
                    autoComplete="off" />
                  <button type="submit" disabled={supportSending || !supportText.trim()}
                    className="w-9 h-9 shrink-0 flex items-center justify-center bg-violet-600 hover:bg-violet-500 active:scale-95 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                    {supportSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* ════════════ RIGHT: Contract Details ════════════ */}
          <div className="p-5 flex flex-col gap-5">

            {/* Contract Details */}
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Contract Details</p>
              <dl className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <Hash className="w-3.5 h-3.5" />Contract ID
                  </dt>
                  <dd className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono truncate">#{task?._id?.toString().slice(-8).toUpperCase()}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <Banknote className="w-3.5 h-3.5" />Escrow (Total)
                  </dt>
                  <dd className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">₹{(task?.acceptedBidAmount||task?.budget)?.toLocaleString('en-IN')}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <TimerIcon className="w-3.5 h-3.5" />Duration
                  </dt>
                  <dd className="text-xs font-bold text-slate-800 dark:text-slate-200">{task?.duration || '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <Calendar className="w-3.5 h-3.5" />Posted
                  </dt>
                  <dd className="text-xs font-medium text-slate-600 dark:text-slate-400">{fmt(task?.createdAt)}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <BarChart3 className="w-3.5 h-3.5" />Approved
                  </dt>
                  <dd className={`text-xs font-extrabold tabular-nums ${acceptedPct>=100?'text-emerald-600':acceptedPct>0?'text-indigo-600':'text-slate-400'}`}>{acceptedPct}%</dd>
                </div>
              </dl>
            </div>

            <div className="border-t border-slate-100 dark:border-[#1F2937]" />

            {/* Timeline */}
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Project Timeline</p>
              {PROGRESS_STEPS.map((step, idx) => {
                const done   = idx < currentStep;
                const active = idx === currentStep;
                const isLast = idx === PROGRESS_STEPS.length - 1;
                return (
                  <div key={step.key} className="flex gap-3 relative">
                    {!isLast && (
                      <div className={`absolute left-[13px] top-6 w-0.5 h-10 transition-all duration-500 ${done ? 'bg-indigo-400 dark:bg-indigo-500' : 'bg-slate-100 dark:bg-[#1F2937]'}`} />
                    )}
                    <div className={`mt-0.5 shrink-0 w-7 h-7 rounded-full flex items-center justify-center border-2 z-10 transition-all ${
                      done   ? 'bg-indigo-600 border-indigo-600' :
                      active ? 'bg-white dark:bg-[#1E293B] border-indigo-500 ring-4 ring-indigo-50 dark:ring-indigo-900/50' :
                               'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-[#1F2937]'
                    }`}>
                      {done   ? <CheckCircle2 className="w-3.5 h-3.5 text-white" /> :
                       active ? <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" /> :
                                <div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-[#6B7280]" />}
                    </div>
                    <div className={`${isLast ? 'pb-1' : 'pb-8'}`}>
                      <p className={`text-xs font-semibold leading-tight transition-colors ${done||active ? 'text-slate-900 dark:text-slate-100' : 'text-slate-300 dark:text-slate-600'}`}>
                        {step.label}
                      </p>
                      <p className={`text-[10px] mt-0.5 transition-colors ${done||active ? 'text-slate-500 dark:text-slate-400' : 'text-slate-300 dark:text-slate-600'}`}>
                        {step.sub}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            
          </div>
        </div>
      </div>
      {/* ═══════════════════ MODALS ═══════════════════ */}

      {/* Mark Complete */}
      <ConfirmModal
        open={markCompleteModal}
        title="Mark Work as Complete?"
        description="This submits the project for client approval. Ensure all work is done and your latest progress report is up to date before continuing."
        confirmLabel="Yes, Mark Complete"
        confirmClass="bg-emerald-600 hover:bg-emerald-700"
        onConfirm={handleMarkComplete}
        onCancel={() => setMarkCompleteModal(false)}
        loading={markCompleteBusy}
      />

      {/* Report Confirm */}
      <ConfirmModal
        open={reportConfirm}
        title="Submit Progress Report?"
        description={`You're submitting a report showing ${form.completionPercent}% completion. This will be immediately visible to the client and admin.`}
        confirmLabel="Submit Report"
        confirmClass="bg-indigo-600 hover:bg-indigo-700"
        onConfirm={handleSubmitReport}
        onCancel={() => setReportConfirm(false)}
        loading={submitting}
      >
        {submitErr && (
          <div className="flex items-center gap-2 px-3 py-2.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 text-sm mb-4">
            <AlertCircle className="w-4 h-4 shrink-0" />{submitErr}
          </div>
        )}
        <div className="bg-slate-50 dark:bg-[#1E293B] rounded-xl p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Completion</span>
            <strong className="text-slate-800 dark:text-slate-200">{form.completionPercent}%</strong>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400 shrink-0">Description</span>
            <span className="text-slate-600 dark:text-slate-300 text-right text-xs truncate max-w-[180px]">
              {form.description.length > 60 ? form.description.slice(0, 60) + '…' : form.description}
            </span>
          </div>
          {form.evidenceUrls.trim() && (
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Evidence</span>
              <span className="text-slate-600 dark:text-slate-300">{form.evidenceUrls.split('\n').filter(Boolean).length} link(s)</span>
            </div>
          )}
        </div>
      </ConfirmModal>

      {/* Dispute Modal */}
      {disputeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0B1120] rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-[#1F2937]">
            <div className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-slate-100 dark:border-[#1F2937]">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Raise a Dispute</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">This will escalate to admin review</p>
              </div>
              <button onClick={() => { setDisputeModal(false); setDisputeErr(''); setDisputeReason(''); }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-0.5">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-3">
                <p className="text-xs text-amber-700 dark:text-amber-400 font-medium leading-relaxed">
                  Raising a dispute will pause all project actions and trigger an admin review. All reports, messages, and evidence will be examined before a resolution is issued.
                </p>
              </div>
              <textarea rows={4} value={disputeReason} onChange={e => setDisputeReason(e.target.value)}
                placeholder="Describe the issue clearly. What went wrong? What outcome are you expecting? (minimum 20 characters)"
                className="w-full px-4 py-3 text-sm border border-slate-200 dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400 resize-none transition-colors placeholder:text-slate-400" />
              <p className="text-xs text-slate-400">
                <span className={disputeReason.trim().length >= 20 ? 'text-emerald-500 font-semibold' : ''}>{disputeReason.trim().length}</span>
                /20 minimum characters
              </p>
              {disputeErr && (
                <div className="flex items-center gap-2 px-3 py-2.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />{disputeErr}
                </div>
              )}
            </div>
            <div className="flex gap-2.5 px-6 pb-6">
              <button onClick={() => { setDisputeModal(false); setDisputeErr(''); setDisputeReason(''); }}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-[#1E293B] hover:bg-slate-200 dark:hover:bg-[#374151] text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl transition-colors">
                Cancel
              </button>
              <button onClick={handleRaiseDispute} disabled={disputeSubmitting || disputeReason.trim().length < 20}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                {disputeSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}Raise Dispute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




