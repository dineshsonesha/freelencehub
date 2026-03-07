/**
 * TaskArbitration.jsx — ADMIN portal (Production)
 * Full dispute resolution panel with tabs, admin support messaging,
 * clear party labelling, commission breakdown, and settlement.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { monitoringApi, messagesApi } from '../../lib/api';
import {
  AlertTriangle, CheckCircle2, ExternalLink, Loader2,
  Scale, Send, Shield, FileText, MessageCircle, ChevronRight,
  Briefcase, Laptop
} from 'lucide-react';

// ── helpers ────────────────────────────────────────────────────────────────
const fmtDate = d =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtDatetime = d =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const fmtTime = d =>
  d ? new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
const fmtCur = n => `Rs.${(n || 0).toLocaleString('en-IN')}`;

const avatarBg = n => {
  const p = ['bg-violet-500','bg-sky-500','bg-teal-500','bg-rose-500','bg-amber-500','bg-indigo-500'];
  return p[(n?.charCodeAt(0) || 0) % p.length];
};
const initials = n => (n || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

/**
 * Commission policy:
 *  10% fee is deducted ONLY from the developer's EARNED portion.
 *  Client gets the full UNEARNED portion refunded with zero deduction.
 *
 *  workValue    = escrow × (pct / 100)
 *  platformFee  = workValue × 0.10
 *  devPayout    = workValue − platformFee
 *  clientRefund = escrow − workValue
 */
const calcPayment = (escrow, pct) => {
  const p           = Math.min(100, Math.max(0, Number(pct) || 0));
  const workValue   = +((escrow * p) / 100).toFixed(2);
  const platformFee = +(workValue * 0.10).toFixed(2);
  const devPayout   = +(workValue - platformFee).toFixed(2);
  const clientRefund= +(escrow - workValue).toFixed(2);
  return { approvedPercent: p, workValue, platformFee, devPayout, clientRefund };
};

const STATUS_META = {
  OPEN:         { label: 'Open',         cls: 'bg-sky-100 text-sky-700 border-sky-200',          dot: 'bg-sky-400'     },
  PAYMENT_HELD: { label: 'Escrow Held',  cls: 'bg-amber-100 text-amber-700 border-amber-200',    dot: 'bg-amber-400'   },
  IN_PROGRESS:  { label: 'In Progress',  cls: 'bg-indigo-100 text-indigo-700 border-indigo-200', dot: 'bg-indigo-500'  },
  SUBMITTED:    { label: 'Submitted',    cls: 'bg-purple-100 text-purple-700 border-purple-200', dot: 'bg-purple-500'  },
  COMPLETED:    { label: 'Completed',    cls: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  DISPUTED:     { label: 'Disputed',     cls: 'bg-rose-100 text-rose-700 border-rose-200',       dot: 'bg-rose-500'    },
  REFUNDED:     { label: 'Refunded',     cls: 'bg-slate-100 text-slate-600 border-slate-200',    dot: 'bg-slate-400'   },
  CANCELLED:    { label: 'Cancelled',    cls: 'bg-slate-100 text-slate-500 border-slate-200',    dot: 'bg-slate-300'   },
};

const TX_META = {
  ESCROW_HOLD:      { label: 'Escrow Held',      color: 'text-amber-600',   dot: 'bg-amber-400'   },
  DEBIT_ESCROW:     { label: 'Escrow Released',  color: 'text-slate-500',   dot: 'bg-slate-300'   },
  CREDIT_DEVELOPER: { label: 'Dev Payout',       color: 'text-emerald-600', dot: 'bg-emerald-400' },
  CREDIT_PLATFORM:  { label: 'Platform Fee',     color: 'text-indigo-600',  dot: 'bg-indigo-400'  },
  REFUND:           { label: 'Client Refund',    color: 'text-sky-600',     dot: 'bg-sky-400'     },
  ESCROW_RELEASE:   { label: 'Release',          color: 'text-emerald-600', dot: 'bg-emerald-400' },
};

const progressColor = p =>
  p >= 100 ? 'bg-emerald-500' : p >= 60 ? 'bg-indigo-500' : p >= 30 ? 'bg-amber-400' : 'bg-rose-400';

const RESOLVABLE = ['SUBMITTED', 'DISPUTED', 'IN_PROGRESS', 'PAYMENT_HELD'];

const TABS = [
  { key: 'overview',   label: 'Overview',   badge: null },
  { key: 'reports',    label: 'Reports',    badge: 'pending' },
  { key: 'chat',       label: 'Chat Log',   badge: null },
  { key: 'support',    label: 'Support',    badge: null },
  { key: 'resolution', label: 'Resolution', badge: 'canResolve' },
];

// ─────────────────────────────────────────────────────────────────────────────
export default function TaskArbitration() {
  const { taskId } = useParams();
  const navigate   = useNavigate();

  const [data,      setData]      = useState(null);
  const [messages,  setMessages]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Report review
  const [reviewing,    setReviewing]    = useState(null);
  const [reviewStatus, setReviewStatus] = useState('REVIEWED');
  const [reviewNote,   setReviewNote]   = useState('');
  const [reviewBusy,   setReviewBusy]   = useState(false);

  // Resolution
  const [approvedPct, setApprovedPct] = useState(100);
  const [arbReason,   setArbReason]   = useState('');
  const [arbErr,      setArbErr]      = useState('');
  const [arbBusy,     setArbBusy]     = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Admin support messaging
  const [supportTarget, setSupportTarget] = useState('client');
  const [supportMsg,    setSupportMsg]    = useState('');
  const [supportBusy,   setSupportBusy]   = useState(false);
  const [supportMsgs,   setSupportMsgs]   = useState([]);

  const chatBottomRef    = useRef(null);
  const supportBottomRef = useRef(null);
  const supportPollRef   = useRef(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [detailRes, msgRes] = await Promise.all([
        monitoringApi.getDetail(taskId),
        messagesApi.getByTask(taskId).catch(() => ({ data: [] })),
      ]);
      setData(detailRes.data);
      setMessages(msgRes.data || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [taskId]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (activeTab === 'chat')    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (activeTab === 'support') supportBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, supportMsgs, activeTab]);

  // Load + poll support messages when on support tab
  const fetchSupportMsgs = useCallback(() =>
    messagesApi.getSupportMessages(taskId).then(r => setSupportMsgs(r.data || [])).catch(() => {}),
  [taskId]);

  useEffect(() => {
    if (activeTab !== 'support') { clearInterval(supportPollRef.current); return; }
    fetchSupportMsgs();
    supportPollRef.current = setInterval(fetchSupportMsgs, 6000);
    return () => clearInterval(supportPollRef.current);
  }, [activeTab, fetchSupportMsgs]);

  const escrow = data?.task ? (data.task.acceptedBidAmount || data.task.budget || 0) : 0;
  const calc   = calcPayment(escrow, approvedPct);

  const handleReview = async (e) => {
    e.preventDefault();
    if (!reviewNote.trim() && reviewStatus === 'FLAGGED') return alert('Add a note when flagging.');
    setReviewBusy(true);
    try {
      await monitoringApi.reviewReport(taskId, reviewing, { status: reviewStatus, adminNote: reviewNote });
      setReviewing(null); setReviewNote('');
      await load();
    } catch (e) { alert(e.message); }
    finally { setReviewBusy(false); }
  };

  const handleExecute = async (e) => {
    e.preventDefault(); setArbErr('');
    if (!arbReason.trim() || arbReason.trim().length < 10)
      return setArbErr('Reason must be at least 10 characters.');
    if (!confirmOpen) return setConfirmOpen(true);
    setArbBusy(true);
    try {
      await monitoringApi.executeResolution(taskId, { approvedPercent: approvedPct, reason: arbReason.trim() });
      setConfirmOpen(false);
      await load();
    } catch (e) { setArbErr(e.message); setConfirmOpen(false); }
    finally { setArbBusy(false); }
  };

  const sendSupport = async (e) => {
    e.preventDefault();
    const content = supportMsg.trim();
    if (!content || supportBusy || !data?.task) return;
    const receiverId = supportTarget === 'client'
      ? (data.task.clientId?._id    || data.task.clientId)
      : (data.task.developerId?._id || data.task.developerId);
    if (!receiverId) return;
    setSupportBusy(true);
    try {
      await messagesApi.sendAdminReply(taskId, receiverId, content);
      setSupportMsg('');
      await fetchSupportMsgs();
    } catch (e) { alert(e.message); }
    finally { setSupportBusy(false); }
  };

  // ── Loading / error states ────────────────────────────────────────────────
  if (loading) return (
    <div className="max-w-7xl mx-auto space-y-4 animate-pulse">
      <div className="h-36 bg-slate-100 rounded-2xl" />
      <div className="grid grid-cols-5 gap-3">
        {[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-slate-100 rounded-2xl" />)}
      </div>
      <div className="h-96 bg-slate-100 rounded-2xl" />
    </div>
  );

  if (error) return (
    <div className="max-w-lg mx-auto mt-12 p-6 bg-rose-50 rounded-2xl border border-rose-200 text-center">
      <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
      <p className="text-rose-600 font-semibold text-sm">{error}</p>
      <button onClick={() => navigate(-1)} className="mt-3 text-xs text-indigo-600 underline">← Go back</button>
    </div>
  );

  if (!data) return null;

  const { task, reports, clientResponses, adminResolution, transactions, declineCount } = data;
  const sm             = STATUS_META[task.status] || { label: task.status, cls: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' };
  const resolutionDone = adminResolution?.status === 'EXECUTED';
  const canResolve     = RESOLVABLE.includes(task.status) && !resolutionDone;

  const responseMap = {};
  (clientResponses || []).forEach(r => { responseMap[r.reportId?.toString()] = r; });

  const acceptedPct = (clientResponses || [])
    .filter(cr => cr.decision === 'ACCEPTED')
    .reduce((max, cr) => {
      const rep = reports.find(r => r._id?.toString() === (cr.reportId?._id || cr.reportId)?.toString());
      return Math.max(max, rep?.completionPercent ?? 0);
    }, 0);

  const latestReport   = [...reports].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))[0];
  const latestPct      = latestReport?.completionPercent ?? 0;
  const pendingReports = reports.filter(r => !responseMap[r._id?.toString()]).length;
  const clientName     = task.clientId?.name    || 'Client';
  const devName        = task.developerId?.name || 'Developer';
  const sortedMsgs     = [...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  return (
    <div className="max-w-7xl mx-auto space-y-4">

      {/* Breadcrumb - Moved outside, clean text only */}
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500 px-1">
        <button onClick={() => navigate('/admin/disputes')} className="hover:text-slate-800 transition-colors">Disputes</button>
        <span className="text-slate-300">/</span>
        <span className="text-slate-800 capitalize font-bold">{task.title}</span>
      </div>

      {/* ── HEADER CARD ─────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className={`h-1 ${task.status === 'DISPUTED' ? 'bg-rose-500' : task.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
        <div className="p-5">

          <div className="flex items-start justify-between gap-6 flex-col lg:flex-row">

            {/* Title + dispute reason */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2.5">
                <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${sm.cls}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />{sm.label}
                </span>
                {declineCount >= 2 && (
                  <span className="px-2.5 py-1 bg-rose-100 text-rose-700 border border-rose-200 rounded-full text-[10px] font-bold">{declineCount} Client Declines</span>
                )}
                {task.inactivityFlagged && (
                  <span className="px-2.5 py-1 bg-orange-100 text-orange-700 border border-orange-200 rounded-full text-[10px] font-bold">⚠ Inactivity Flagged</span>
                )}
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 capitalize leading-tight mb-2">{task.title}</h1>
              {task.disputeReason && (
                <div className="mt-4 flex items-start gap-2.5 px-4 py-3 bg-rose-50/50 border border-rose-100 rounded-xl max-w-2xl">
                  <AlertTriangle className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Dispute Reason</p>
                    <p className="text-sm text-rose-700 leading-relaxed font-medium">{task.disputeReason}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Party cards - Professional UI */}
            <div className="flex items-center gap-3 shrink-0 self-start w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0">

              {/* CLIENT */}
              <div className="flex flex-col w-[210px] shrink-0">
                <div className="flex items-center gap-1.5 mb-2 px-1">
                  <Briefcase className="w-3.5 h-3.5 text-sky-500" />
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Client</span>
                </div>
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex flex-col relative overflow-hidden group hover:border-sky-300 transition-colors">
                  <div className="absolute top-0 left-0 w-1 h-full bg-sky-400" />
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-inner ${avatarBg(clientName)}`}>
                      {initials(clientName)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{clientName}</p>
                      <p className="text-[11px] text-slate-500 truncate" title={task.clientId?.email}>{task.clientId?.email}</p>
                    </div>
                  </div>
                  <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Deposited</span>
                    <span className="text-xs font-black text-sky-700">{fmtCur(escrow)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-black text-slate-400 mt-6 shadow-sm shrink-0">
                VS
              </div>

              {/* DEVELOPER */}
              <div className="flex flex-col w-[210px] shrink-0">
                <div className="flex items-center gap-1.5 mb-2 px-1">
                  <Laptop className="w-3.5 h-3.5 text-violet-500" />
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Developer</span>
                </div>
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex flex-col relative overflow-hidden group hover:border-violet-300 transition-colors">
                  <div className="absolute top-0 left-0 w-1 h-full bg-violet-400" />
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-inner ${avatarBg(devName)}`}>
                      {initials(devName)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{devName}</p>
                      <p className="text-[11px] text-slate-500 truncate" title={task.developerId?.email}>{task.developerId?.email}</p>
                    </div>
                  </div>
                  <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Max Earn</span>
                    <span className="text-xs font-black text-violet-700">{fmtCur(escrow * 0.9)}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* KPI strip */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Escrow Amount',   val: fmtCur(escrow),       cls: 'text-sky-700'     },
              { label: 'Max Dev Payout',  val: fmtCur(escrow * 0.9), cls: 'text-violet-700'  },
              { label: 'Total Reports',   val: reports.length,        cls: 'text-slate-800'   },
              { label: 'Awaiting Review', val: pendingReports,        cls: pendingReports ? 'text-amber-600' : 'text-slate-800' },
              { label: 'Client Accepted', val: `${acceptedPct}%`,    cls: 'text-emerald-700' },
            ].map((k, i) => (
              <div key={i} className="bg-slate-50 rounded-xl px-3 py-2.5 text-center border border-slate-100">
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">{k.label}</p>
                <p className={`font-extrabold text-sm mt-0.5 ${k.cls}`}>{k.val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RESOLVED BANNER ─────────────────────────────────────────────── */}
      {resolutionDone && (
        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-base font-extrabold text-emerald-800">Dispute Resolved — Escrow Settled</p>
              <p className="text-xs text-emerald-600">{fmtDatetime(adminResolution.resolvedAt)} · Admin: {adminResolution.adminId?.name || 'Admin'}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
            {[
              { label: 'Work Approved', val: `${adminResolution.approvedPercent}%`, cls: 'text-indigo-700 border-indigo-200' },
              { label: 'Dev Received',  val: fmtCur(adminResolution.devPayout),     cls: 'text-violet-700 border-violet-200' },
              { label: 'Client Refund', val: fmtCur(adminResolution.clientRefund),  cls: 'text-sky-700 border-sky-200'     },
              { label: 'Platform Fee',  val: fmtCur(adminResolution.platformFee),   cls: 'text-slate-600 border-slate-200'  },
            ].map(k => (
              <div key={k.label} className={`bg-white rounded-xl p-3 text-center border ${k.cls.split(' ')[1]}`}>
                <p className="text-[10px] text-slate-500 uppercase tracking-wide">{k.label}</p>
                <p className={`text-sm font-extrabold mt-0.5 ${k.cls.split(' ')[0]}`}>{k.val}</p>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-xl p-4 border border-emerald-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Admin Decision</p>
            <p className="text-sm text-slate-700 leading-relaxed">{adminResolution.reason}</p>
          </div>
        </div>
      )}

      {/* ── MAIN TAB PANEL ──────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        {/* Tab bar */}
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {TABS.map(t => {
            const badgeVal = t.badge === 'pending'
              ? (pendingReports > 0 ? pendingReports : null)
              : t.badge === 'canResolve' && canResolve ? '!' : null;
            return (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`relative flex items-center gap-1.5 px-5 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeTab === t.key ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'
                }`}>
                {t.label}
                {badgeVal != null && (
                  <span className={`w-4 h-4 text-white text-[9px] font-black rounded-full flex items-center justify-center ${t.badge === 'pending' ? 'bg-amber-500' : 'bg-rose-500'}`}>
                    {badgeVal}
                  </span>
                )}
                {activeTab === t.key && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t" />}
              </button>
            );
          })}
        </div>

        {/* ══ TAB: Overview ══════════════════════════════════════════════ */}
        {activeTab === 'overview' && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-5">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1.5">Project Description</p>
                  <p className="text-slate-700 text-sm leading-relaxed">{task.description}</p>
                </div>
                {task.techSkills?.length > 0 && (
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2">Required Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {task.techSkills.map(s => (
                        <span key={s} className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-bold px-3 py-1 rounded-lg">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Client-Accepted Progress</p>
                    <span className={`text-2xl font-black ${acceptedPct >= 75 ? 'text-emerald-600' : acceptedPct >= 40 ? 'text-indigo-600' : 'text-amber-600'}`}>{acceptedPct}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-3 rounded-full transition-all duration-700 ${progressColor(acceptedPct)}`} style={{ width: `${acceptedPct}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-2">
                    <span>Developer latest: {latestPct}%</span>
                    <span>{reports.length} report{reports.length !== 1 ? 's' : ''} submitted</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-3">Contract Details</p>
                  <dl className="space-y-2 text-xs">
                    {[
                      { k: 'Contract ID',    v: `#${task._id?.toString().slice(-8).toUpperCase()}` },
                      { k: 'Escrow (Total)', v: fmtCur(escrow), cls: 'font-extrabold text-emerald-600' },
                      { k: 'Duration',       v: task.duration || '—' },
                      { k: 'Posted',         v: fmtDate(task.createdAt) },
                      { k: 'Last Activity',  v: fmtDate(task.lastReportAt || task.updatedAt) },
                    ].map(({ k, v, cls }) => (
                      <div key={k} className="flex justify-between gap-2">
                        <dt className="text-slate-400">{k}</dt>
                        <dd className={`font-semibold text-right ${cls || 'text-slate-800'}`}>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Commission policy explanation */}
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                  <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-2">💰 Commission Policy</p>
                  <p className="text-xs text-amber-700 leading-relaxed mb-3">
                    <strong>10% fee from developer's EARNED portion only.</strong> The client always gets the full unearned amount refunded with no deductions.
                  </p>
                  <div className="space-y-1.5 text-xs bg-white rounded-xl p-3 border border-amber-100">
                    <div className="flex justify-between text-slate-500">
                      <span>Client pays total</span><span className="font-bold text-slate-700">{fmtCur(escrow)}</span>
                    </div>
                    <div className="flex justify-between text-violet-600">
                      <span>Dev earns (e.g. 60%)</span><span className="font-bold">{fmtCur(escrow * 0.6)}</span>
                    </div>
                    <div className="flex justify-between text-indigo-600">
                      <span>Platform fee (10%)</span><span className="font-bold">− {fmtCur(escrow * 0.06)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-700 border-t border-amber-100 pt-1.5">
                      <span className="font-bold">Dev receives</span><span className="font-extrabold">{fmtCur(escrow * 0.54)}</span>
                    </div>
                    <div className="flex justify-between text-sky-700">
                      <span className="font-bold">Client refund (40%)</span><span className="font-extrabold">{fmtCur(escrow * 0.4)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══ TAB: Reports ════════════════════════════════════════════════ */}
        {activeTab === 'reports' && (
          <div className="p-6">
            {reports.length === 0 ? (
              <div className="flex flex-col items-center py-16 gap-3">
                <FileText className="w-12 h-12 text-slate-200" />
                <p className="text-slate-400 font-semibold">No progress reports submitted yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{reports.length} report{reports.length !== 1 ? 's' : ''}</p>
                {[...reports].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map((rep, i) => {
                  const cr     = responseMap[rep._id?.toString()];
                  const isOpen = reviewing === rep._id;
                  const repNum = reports.length - i;
                  return (
                    <div key={rep._id} className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
                      <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-white border-b border-slate-100 flex-wrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-violet-100 text-violet-700 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0">
                            #{repNum}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-extrabold text-slate-800">{rep.completionPercent}% Complete</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                rep.status === 'REVIEWED' ? 'bg-emerald-100 text-emerald-700' :
                                rep.status === 'FLAGGED'  ? 'bg-rose-100 text-rose-700' :
                                'bg-amber-100 text-amber-700'
                              }`}>{rep.status}</span>
                              {cr ? (
                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${cr.decision === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                  <span className="w-3.5 h-3.5 rounded-full bg-sky-200 text-sky-700 flex items-center justify-center text-[8px] font-black">C</span>
                                  {cr.decision === 'ACCEPTED' ? '✓ Client Accepted' : '✗ Client Declined'}
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200">⏳ Awaiting Client</span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              by <span className="font-semibold text-violet-600">👨‍💻 {rep.developerId?.name || devName}</span> · {fmtDatetime(rep.submittedAt)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div className={`h-2 rounded-full ${progressColor(rep.completionPercent)}`} style={{ width: `${rep.completionPercent}%` }} />
                            </div>
                            <span className="text-xs font-bold text-slate-600 w-8">{rep.completionPercent}%</span>
                          </div>
                          <button onClick={() => { setReviewing(isOpen ? null : rep._id); setReviewNote(rep.adminNote || ''); setReviewStatus(rep.status === 'PENDING' ? 'REVIEWED' : rep.status); }}
                            className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${isOpen ? 'bg-slate-100 border-slate-300 text-slate-600' : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'}`}>
                            {isOpen ? 'Cancel' : 'Admin Review'}
                          </button>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <p className="text-sm text-slate-700 leading-relaxed">{rep.description}</p>

                        {rep.evidenceUrls?.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {rep.evidenceUrls.map((url, ei) => (
                              <a key={ei} href={url} target="_blank" rel="noreferrer"
                                className="flex items-center gap-1.5 text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl hover:underline">
                                <ExternalLink className="w-3 h-3" /> Evidence {ei + 1}
                              </a>
                            ))}
                          </div>
                        )}

                        {cr?.decision === 'DECLINED' && cr.declineReason && (
                          <div className="px-4 py-3 bg-rose-50 border border-rose-200 rounded-xl">
                            <p className="text-[10px] font-bold text-rose-600 uppercase tracking-wide mb-1 flex items-center gap-1.5">
                              <span className="w-4 h-4 bg-sky-200 text-sky-700 rounded-full flex items-center justify-center text-[8px] font-black">C</span>
                              Client Decline Reason
                            </p>
                            <p className="text-xs text-rose-700 leading-relaxed">{cr.declineReason}</p>
                            <p className="text-[10px] text-rose-400 mt-1">{fmtDatetime(cr.respondedAt)}</p>
                          </div>
                        )}

                        {rep.adminNote && !isOpen && (
                          <div className="px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
                            <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wide mb-1">🛡 Admin Note</p>
                            <p className="text-xs text-amber-800 leading-relaxed">{rep.adminNote}</p>
                          </div>
                        )}

                        {isOpen && (
                          <form onSubmit={handleReview} className="p-4 bg-white rounded-xl border-2 border-indigo-200 space-y-3">
                            <p className="text-xs font-bold text-indigo-700 uppercase tracking-wide">Admin Review</p>
                            <div className="flex gap-2">
                              {['REVIEWED', 'FLAGGED'].map(s => (
                                <label key={s} className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 cursor-pointer text-xs font-bold transition-all ${
                                  reviewStatus === s
                                    ? s === 'REVIEWED' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-rose-500 bg-rose-50 text-rose-700'
                                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                                }`}>
                                  <input type="radio" name="rs" value={s} checked={reviewStatus === s} onChange={() => setReviewStatus(s)} className="hidden" />
                                  {s === 'REVIEWED' ? '✓ Mark Reviewed' : '⚑ Flag Issue'}
                                </label>
                              ))}
                            </div>
                            <textarea rows={2} value={reviewNote} onChange={e => setReviewNote(e.target.value)}
                              placeholder="Admin note (visible to developer)…"
                              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none" />
                            <button type="submit" disabled={reviewBusy}
                              className="px-5 py-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
                              {reviewBusy ? 'Saving…' : 'Save Review'}
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ══ TAB: Chat Log ═══════════════════════════════════════════════ */}
        {activeTab === 'chat' && (
          <div className="flex flex-col" style={{ height: 520 }}>
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <p className="text-sm font-bold text-slate-800">Client ↔ Developer Chat (Read-Only)</p>
                <p className="text-xs text-slate-400">{messages.length} messages · Admin view</p>
              </div>
              <div className="flex items-center gap-2 text-[10px]">
                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-sky-50 border border-sky-200 rounded-lg text-sky-700 font-bold">
                  <span className="w-2 h-2 rounded-full bg-sky-400" /> 🧑‍💼 Client
                </span>
                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-violet-50 border border-violet-200 rounded-lg text-violet-700 font-bold">
                  <span className="w-2 h-2 rounded-full bg-violet-400" /> 👨‍💻 Developer
                </span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50/60">
              {sortedMsgs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-2">
                  <MessageCircle className="w-10 h-10 text-slate-200" />
                  <p className="text-xs text-slate-400 font-semibold">No messages yet</p>
                </div>
              ) : sortedMsgs.map(msg => {
                const isClient   = (msg.senderId?._id ?? msg.senderId)?.toString() === task.clientId?._id?.toString();
                const senderName = msg.senderId?.name || (isClient ? clientName : devName);
                return (
                  <div key={msg._id} className={`flex items-end gap-2 ${isClient ? '' : 'flex-row-reverse'}`}>
                    <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold ${isClient ? 'bg-sky-500' : 'bg-violet-500'}`}>
                      {initials(senderName)}
                    </div>
                    <div className={`max-w-[65%] flex flex-col ${isClient ? 'items-start' : 'items-end'}`}>
                      <p className="text-[9px] text-slate-400 mb-0.5 px-1">
                        <span className={`font-bold ${isClient ? 'text-sky-600' : 'text-violet-600'}`}>{isClient ? '🧑‍💼 Client' : '👨‍💻 Dev'}</span>
                        {' · '}{senderName}
                      </p>
                      <div className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-sm leading-relaxed ${
                        isClient
                          ? 'bg-sky-50 border border-sky-200 text-slate-700 rounded-bl-[4px]'
                          : 'bg-violet-50 border border-violet-200 text-slate-700 rounded-br-[4px]'
                      }`}>
                        {msg.message || msg.content}
                      </div>
                      <span className="text-[9px] text-slate-400 mt-0.5 px-1">{fmtTime(msg.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
              <div ref={chatBottomRef} />
            </div>
          </div>
        )}

        {/* ══ TAB: Support ════════════════════════════════════════════════ */}
        {activeTab === 'support' && (
          <div className="flex flex-col" style={{ minHeight: 560 }}>

            {/* ── Two-pane layout: inbox left, compose right ── */}
            <div className="flex flex-col lg:flex-row flex-1 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 overflow-hidden">

              {/* LEFT: Chat inbox */}
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50/60 shrink-0">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-indigo-500" />
                    <p className="text-sm font-bold text-slate-800">Support Inbox</p>
                    <span className="text-[10px] text-slate-400">— all messages between parties and admin</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100">
                    {supportMsgs.length} msg{supportMsgs.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50/30">
                  {supportMsgs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                      <Shield className="w-10 h-10 text-slate-200" />
                      <p className="text-sm text-slate-400">No support messages yet for this task.</p>
                    </div>
                  ) : supportMsgs.map(msg => {
                    const senderRole = (msg.senderId?.role || '').toUpperCase();
                    const isAdmin    = senderRole === 'ADMIN';
                    const isClient   = msg.senderId?._id?.toString() === (task.clientId?._id || task.clientId)?.toString();
                    const sn         = msg.senderId?.name || (isAdmin ? 'Admin' : isClient ? clientName : devName);
                    const time       = fmtTime(msg.createdAt);
                    const tagColor   = isAdmin ? 'text-indigo-500' : isClient ? 'text-sky-600' : 'text-violet-600';
                    const tag        = isAdmin ? '🛡 Admin' : isClient ? '🧑‍💼 Client' : '👨‍💻 Developer';
                    const bubbleCls  = isAdmin
                      ? 'bg-indigo-600 text-white rounded-br-[4px] ml-auto'
                      : isClient
                        ? 'bg-white border border-sky-100 text-slate-800 rounded-bl-[4px]'
                        : 'bg-white border border-violet-100 text-slate-800 rounded-bl-[4px]';
                    return (
                      <div key={msg._id} className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'} gap-0.5`}>
                        <span className={`text-[10px] font-bold px-1 ${tagColor}`}>{tag} · {sn}</span>
                        <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm shadow-sm break-words whitespace-pre-wrap leading-relaxed ${bubbleCls}`}>
                          {msg.message}
                        </div>
                        <span className="text-[10px] text-slate-400 px-1">{time}</span>
                      </div>
                    );
                  })}
                  <div ref={supportBottomRef} />
                </div>
              </div>

              {/* RIGHT: Compose */}
              <div className="w-full lg:w-80 shrink-0 flex flex-col p-5 gap-4 bg-white">
                <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Reply to:</p>

                {/* Target toggle */}
                <div className="flex flex-col gap-2">
                  {[
                    { key: 'client',    name: clientName, role: 'Client',    email: task.clientId?.email,    activeCls: 'border-sky-500 bg-sky-50 text-sky-700'         },
                    { key: 'developer', name: devName,    role: 'Developer', email: task.developerId?.email, activeCls: 'border-violet-500 bg-violet-50 text-violet-700' },
                  ].map(opt => (
                    <button key={opt.key} onClick={() => setSupportTarget(opt.key)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${
                        supportTarget === opt.key ? opt.activeCls : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(opt.name)}`}>
                        {initials(opt.name)}
                      </div>
                      <div className="text-left flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">{opt.name}</p>
                        <p className="text-[10px] opacity-60 truncate">{opt.role}</p>
                      </div>
                      {supportTarget === opt.key && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>

                {/* Quick templates */}
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Quick Templates</p>
                  <div className="flex flex-col gap-1.5">
                    {[
                      'Please submit your latest progress report.',
                      'We are reviewing your case. Please wait.',
                      'Additional evidence is required to proceed.',
                      'Please respond to the pending report.',
                      'Your payment is being processed.',
                    ].map(tpl => (
                      <button key={tpl} onClick={() => setSupportMsg(tpl)}
                        className="text-[10px] px-2.5 py-1.5 text-left bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-500 rounded-lg border border-slate-100 hover:border-indigo-200 transition-all font-medium leading-snug">
                        {tpl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message form */}
                <form onSubmit={sendSupport} className="flex flex-col gap-2 mt-auto">
                  <textarea rows={3} value={supportMsg} onChange={e => setSupportMsg(e.target.value)}
                    placeholder={`Message to ${supportTarget === 'client' ? clientName : devName}…`}
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none leading-relaxed" />
                  <button type="submit" disabled={supportBusy || !supportMsg.trim()}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-colors shadow-sm">
                    {supportBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    Send to {supportTarget === 'client' ? 'Client' : 'Developer'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ══ TAB: Resolution ═════════════════════════════════════════════ */}
        {activeTab === 'resolution' && (
          <div className="p-6">
            {!canResolve && !resolutionDone && (
              <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl mb-5">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                <p className="text-xs text-slate-600">Resolution is only available for tasks with status: {RESOLVABLE.join(', ')}.</p>
              </div>
            )}

            {canResolve && (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                {/* LEFT: Resolution controls */}
                <div className="lg:col-span-3 space-y-5">

                  {/* Step 1 — Slider */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5">
                    <p className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-4">Step 1 — Approved Work %</p>
                    <div className="flex justify-between items-end mb-3">
                      <div>
                        <p className="text-xs text-slate-400">How much of the work do you approve?</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">0% = full refund · 100% = full developer payment</p>
                      </div>
                      <span className={`text-5xl font-black tabular-nums leading-none ${
                        approvedPct >= 75 ? 'text-emerald-600' : approvedPct >= 40 ? 'text-amber-600' : 'text-rose-500'
                      }`}>{approvedPct}<span className="text-2xl">%</span></span>
                    </div>
                    <input type="range" min={0} max={100} step={1} value={approvedPct}
                      onChange={e => { setApprovedPct(Number(e.target.value)); setConfirmOpen(false); }}
                      className="w-full accent-indigo-600 cursor-pointer" />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1 mb-3">
                      <span>0% — Full Refund</span><span>50% — Split</span><span>100% — Full Release</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {[0, 25, 50, 75, 100].map(p => (
                        <button key={p} onClick={() => { setApprovedPct(p); setConfirmOpen(false); }}
                          className={`px-3 py-1.5 text-xs font-bold rounded-xl border-2 transition-all ${
                            approvedPct === p ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                          }`}>{p}%</button>
                      ))}
                    </div>
                  </div>

                  {/* Step 2 — Live calculation */}
                  <div className="bg-slate-900 rounded-2xl p-5 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Step 2 — Live Payout Calculation</p>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-700">
                        <span className="text-xs text-slate-400">Total escrow (paid by client)</span>
                        <span className="font-bold text-white">{fmtCur(escrow)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-slate-400">Approved work ({approvedPct}% × escrow)</span>
                        <span className="font-semibold text-slate-300">{fmtCur(calc.workValue)}</span>
                      </div>
                      <div className="flex justify-between items-center pb-3 border-b border-slate-700">
                        <span className="text-xs text-slate-400">Platform fee (10% of approved — from developer only)</span>
                        <span className="font-semibold text-indigo-300">− {fmtCur(calc.platformFee)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-base font-bold text-violet-300 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center text-[10px] font-black">D</span>
                          Developer receives
                        </span>
                        <span className="text-xl font-black text-violet-300">{fmtCur(calc.devPayout)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-base font-bold text-sky-300 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-sky-600 flex items-center justify-center text-[10px] font-black">C</span>
                          Client refund ({100 - approvedPct}% unearned)
                        </span>
                        <span className="text-xl font-black text-sky-300">{fmtCur(calc.clientRefund)}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-700 flex justify-between items-center">
                        <span className="text-[10px] text-slate-500">Dev + Client + Fee = Escrow ✓</span>
                        <span className="text-xs font-bold text-emerald-400">{fmtCur(calc.devPayout + calc.clientRefund + calc.platformFee)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Step 3 — Reason */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5">
                    <p className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-3">Step 3 — Admin Decision Reason</p>
                    <textarea rows={4} value={arbReason} onChange={e => { setArbReason(e.target.value); setConfirmOpen(false); }}
                      placeholder="Explain your decision in detail: which reports you accepted, why the client's declines were considered, what evidence you reviewed…"
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none leading-relaxed" />
                    <p className="text-[10px] text-slate-400 mt-1">{arbReason.length} / 10 minimum</p>
                  </div>

                  {arbErr && (
                    <div className="flex items-center gap-2 px-4 py-3 bg-rose-50 border border-rose-200 rounded-xl">
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <p className="text-xs text-rose-600 font-semibold">{arbErr}</p>
                    </div>
                  )}

                  {!confirmOpen ? (
                    <button onClick={handleExecute} disabled={arbBusy || arbReason.trim().length < 10}
                      className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm">
                      <Scale className="w-4 h-4" /> Preview & Confirm Resolution
                    </button>
                  ) : (
                    <div className="p-5 bg-rose-50 border-2 border-rose-400 rounded-2xl space-y-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                        <p className="text-sm font-extrabold text-rose-700">Final Confirmation — This Cannot Be Undone</p>
                      </div>
                      <div className="bg-white rounded-xl p-4 space-y-2.5 border border-rose-200">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-500">👨‍💻 Developer <strong className="text-violet-700">{devName}</strong></span>
                          <span className="font-extrabold text-emerald-700">{fmtCur(calc.devPayout)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-500">🧑‍💼 Client <strong className="text-sky-700">{clientName}</strong> refund</span>
                          <span className="font-extrabold text-sky-700">{fmtCur(calc.clientRefund)}</span>
                        </div>
                        <div className="flex justify-between text-sm border-t border-slate-100 pt-2">
                          <span className="text-slate-500">Platform commission</span>
                          <span className="font-extrabold text-indigo-700">{fmtCur(calc.platformFee)}</span>
                        </div>
                      </div>
                      <p className="text-xs text-rose-600 leading-relaxed">Wallet balances update immediately. Both parties will be notified. This is logged and auditable.</p>
                      <div className="flex gap-3">
                        <button onClick={() => setConfirmOpen(false)}
                          className="flex-1 py-3 border-2 border-rose-300 text-rose-700 font-bold rounded-xl hover:bg-rose-50 transition-colors">
                          Cancel
                        </button>
                        <button onClick={handleExecute} disabled={arbBusy}
                          className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                          {arbBusy ? <><Loader2 className="w-4 h-4 animate-spin" /> Executing…</> : '⚡ Execute & Settle Escrow'}
                        </button>
                      </div>
                    </div>
                  )}

                  <p className="text-[10px] text-slate-400 text-center">Logged, auditable, and irreversible. Both parties notified via email.</p>
                </div>

                {/* RIGHT: Financial ledger */}
                <div className="lg:col-span-2">
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden sticky top-4">
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">Financial Ledger</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">All transactions for this contract</p>
                    </div>
                    {!transactions?.length ? (
                      <p className="text-slate-400 text-xs p-6 text-center">No transactions yet</p>
                    ) : (
                      <div className="divide-y divide-slate-50">
                        {[...transactions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(tx => {
                          const tm = TX_META[tx.type] || { label: tx.type, color: 'text-slate-600', dot: 'bg-slate-300' };
                          return (
                            <div key={tx._id} className="px-4 py-3 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${tm.dot}`} />
                                <div className="min-w-0">
                                  <p className={`text-xs font-bold ${tm.color}`}>{tm.label}</p>
                                  <p className="text-[10px] text-slate-400">{fmtDate(tx.createdAt)}</p>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <p className={`text-sm font-extrabold ${tm.color}`}>{fmtCur(tx.amount)}</p>
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${tx.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                  {tx.status}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
