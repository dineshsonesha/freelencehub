/**
 * TaskArbitration.jsx — ADMIN portal (Production)
 * Full dispute resolution panel with tabs, admin support messaging,
 * clear party labelling, commission breakdown, and settlement.
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { monitoringApi, messagesApi } from '../../lib/api';
import { useAppTheme } from '../../context/ThemeContext';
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

const STATUS_META_L = {
  OPEN:         { label: 'Open',         cls: 'bg-sky-100 text-sky-700 border-sky-200',             dot: 'bg-sky-400',     accent: 'bg-sky-500'     },
  PAYMENT_HELD: { label: 'Escrow Held',  cls: 'bg-amber-100 text-amber-700 border-amber-200',       dot: 'bg-amber-400',   accent: 'bg-amber-500'   },
  IN_PROGRESS:  { label: 'In Progress',  cls: 'bg-indigo-100 text-indigo-700 border-indigo-200',    dot: 'bg-indigo-500',  accent: 'bg-indigo-500'  },
  SUBMITTED:    { label: 'Submitted',    cls: 'bg-purple-100 text-purple-700 border-purple-200',    dot: 'bg-purple-500',  accent: 'bg-purple-500'  },
  COMPLETED:    { label: 'Completed',    cls: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500', accent: 'bg-emerald-500' },
  DISPUTED:     { label: 'Disputed',     cls: 'bg-rose-100 text-rose-700 border-rose-200',          dot: 'bg-rose-500',    accent: 'bg-rose-500'    },
  REFUNDED:     { label: 'Refunded',     cls: 'bg-slate-100 text-slate-600 border-slate-200',       dot: 'bg-slate-400',   accent: 'bg-slate-400'   },
  CANCELLED:    { label: 'Cancelled',    cls: 'bg-slate-100 text-slate-500 border-slate-200',       dot: 'bg-slate-300',   accent: 'bg-slate-400'   },
};
const STATUS_META_D = {
  OPEN:         { label: 'Open',         cls: 'bg-sky-500/20 text-sky-300 border-sky-500/30',          dot: 'bg-sky-400',     accent: 'bg-sky-500'     },
  PAYMENT_HELD: { label: 'Escrow Held',  cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30',    dot: 'bg-amber-400',   accent: 'bg-amber-500'   },
  IN_PROGRESS:  { label: 'In Progress',  cls: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30', dot: 'bg-indigo-400',  accent: 'bg-indigo-500'  },
  SUBMITTED:    { label: 'Submitted',    cls: 'bg-purple-500/20 text-purple-300 border-purple-500/30', dot: 'bg-purple-400',  accent: 'bg-purple-500'  },
  COMPLETED:    { label: 'Completed',    cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', dot: 'bg-emerald-400', accent: 'bg-emerald-500' },
  DISPUTED:     { label: 'Disputed',     cls: 'bg-rose-500/20 text-rose-300 border-rose-500/30',       dot: 'bg-rose-400',    accent: 'bg-rose-500'    },
  REFUNDED:     { label: 'Refunded',     cls: 'bg-slate-500/20 text-slate-400 border-slate-500/30',    dot: 'bg-slate-400',   accent: 'bg-slate-500'   },
  CANCELLED:    { label: 'Cancelled',    cls: 'bg-slate-500/20 text-slate-500 border-slate-500/30',    dot: 'bg-slate-500',   accent: 'bg-slate-600'   },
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
  const { mode }   = useAppTheme();
  const isDark     = mode === 'dark';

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

  // Silent background refresh — no loading overlay, used after admin actions
  const silentRefresh = useCallback(async () => {
    try {
      const [detailRes, msgRes] = await Promise.all([
        monitoringApi.getDetail(taskId),
        messagesApi.getByTask(taskId).catch(() => ({ data: [] })),
      ]);
      setData(detailRes.data);
      setMessages(msgRes.data || []);
    } catch (e) { /* silent */ }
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
      await silentRefresh();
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
      await silentRefresh();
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
      <div className={`h-36 rounded-2xl ${isDark ? 'bg-white/[0.04]' : 'bg-slate-100'}`} />
      <div className="grid grid-cols-5 gap-3">
        {[1,2,3,4,5].map(i => <div key={i} className={`h-16 rounded-2xl ${isDark ? 'bg-white/[0.04]' : 'bg-slate-100'}`} />)}
      </div>
      <div className={`h-96 rounded-2xl ${isDark ? 'bg-white/[0.04]' : 'bg-slate-100'}`} />
    </div>
  );

  if (error) return (
    <div className={`max-w-lg mx-auto mt-12 p-6 rounded-2xl border text-center ${isDark ? 'bg-rose-500/10 border-rose-500/30' : 'bg-rose-50 border-rose-200'}`}>
      <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
      <p className={`font-semibold text-sm ${isDark ? 'text-rose-300' : 'text-rose-600'}`}>{error}</p>
      <button onClick={() => navigate(-1)} className="mt-3 text-xs text-indigo-400 underline">← Go back</button>
    </div>
  );

  if (!data) return null;

  const { task, reports, clientResponses, adminResolution, transactions, declineCount } = data;
  const STATUS_META    = isDark ? STATUS_META_D : STATUS_META_L;
  const sm             = STATUS_META[task.status] || { label: task.status, cls: isDark ? 'bg-slate-500/20 text-slate-400 border-slate-500/30' : 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400', accent: 'bg-slate-500' };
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
  const pendingReports = reports.filter(r => !['REVIEWED','FLAGGED'].includes(r.status)).length;
  const clientName     = task.clientId?.name    || 'Client';
  const devName        = task.developerId?.name || 'Developer';
  const sortedMsgs     = [...messages].filter(m => (m.senderId?.role || '').toUpperCase() !== 'ADMIN').sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  return (
    <div className="max-w-7xl mx-auto space-y-4">

      {/* Breadcrumb - Moved outside, clean text only */}
      <div className="flex items-center gap-2 text-sm font-medium px-1">
        <button onClick={() => navigate('/admin/disputes')} className={`transition-colors ${isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'}`}>Disputes</button>
        <span className={isDark ? 'text-slate-600' : 'text-slate-300'}>/</span>
        <span className={`capitalize font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{task.title}</span>
      </div>

      {/* ── HEADER CARD ─────────────────────────────────────────────────── */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden ${isDark ? 'bg-[#0e1c35] border-white/[0.07]' : 'bg-white border-slate-200'}`}>
        {/* Full-width accent top border */}
        <div className={`h-[3px] w-full ${sm.accent}`} />
        <div className="p-5">
          {/* Top row: Title + Status badge */}
          <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
            <h1 className={`text-2xl font-extrabold capitalize leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>{task.title}</h1>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${sm.cls}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />{sm.label}
              </span>
              {declineCount >= 2 && (
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${isDark ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' : 'bg-rose-100 text-rose-700 border-rose-200'}`}>{declineCount} Client Declines</span>
              )}
              {task.inactivityFlagged && (
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${isDark ? 'bg-orange-500/20 text-orange-300 border-orange-500/30' : 'bg-orange-100 text-orange-700 border-orange-200'}`}>⚠ Inactivity Flagged</span>
              )}
            </div>
          </div>

          {/* Dispute reason */}
          {task.disputeReason && (
            <div className={`flex items-start gap-2.5 px-4 py-3 rounded-xl max-w-2xl mb-5 border ${isDark ? 'bg-rose-500/10 border-rose-500/20' : 'bg-rose-50/50 border-rose-100'}`}>
              <AlertTriangle className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
              <div>
                <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>Dispute Reason</p>
                <p className={`text-sm leading-relaxed font-medium ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>{task.disputeReason}</p>
              </div>
            </div>
          )}

          {/* Party comparison row */}
          <div className={`grid grid-cols-2 rounded-2xl border overflow-hidden ${isDark ? 'border-white/[0.08]' : 'border-slate-200'}`}>

            {/* CLIENT */}
            <div className={`relative p-4 border-r ${isDark ? 'bg-sky-500/[0.06] border-white/[0.07]' : 'bg-sky-50/60 border-slate-200'}`}>
              <div className="absolute top-0 left-0 w-[3px] h-full bg-sky-400 rounded-l-2xl" />
              <div className="flex items-center gap-1.5 mb-3 pl-3">
                <Briefcase className="w-3 h-3 text-sky-500" />
                <span className={`text-[10px] font-extrabold uppercase tracking-widest ${isDark ? 'text-sky-400/80' : 'text-sky-600/80'}`}>Client</span>
              </div>
              <div className="flex items-center gap-3 pl-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 ${avatarBg(clientName)}`}>
                  {initials(clientName)}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-bold truncate ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{clientName}</p>
                  <p className={`text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`} title={task.clientId?.email}>{task.clientId?.email}</p>
                </div>
              </div>
              <div className={`mt-3 pt-2.5 flex items-center justify-between pl-3 border-t ${isDark ? 'border-sky-500/[0.15]' : 'border-sky-100'}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wide ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Deposited</span>
                <span className={`text-xs font-black ${isDark ? 'text-sky-400' : 'text-sky-700'}`}>{fmtCur(escrow)}</span>
              </div>
            </div>

            {/* DEVELOPER */}
            <div className={`relative p-4 ${isDark ? 'bg-violet-500/[0.06]' : 'bg-violet-50/60'}`}>
              <div className="absolute top-0 left-0 w-[3px] h-full bg-violet-400" />
              <div className="flex items-center gap-1.5 mb-3 pl-3">
                <Laptop className="w-3 h-3 text-violet-500" />
                <span className={`text-[10px] font-extrabold uppercase tracking-widest ${isDark ? 'text-violet-400/80' : 'text-violet-600/80'}`}>Developer</span>
              </div>
              <div className="flex items-center gap-3 pl-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 ${avatarBg(devName)}`}>
                  {initials(devName)}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-bold truncate ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{devName}</p>
                  <p className={`text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`} title={task.developerId?.email}>{task.developerId?.email}</p>
                </div>
              </div>
              <div className={`mt-3 pt-2.5 flex items-center justify-between pl-3 border-t ${isDark ? 'border-violet-500/[0.15]' : 'border-violet-100'}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wide ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Max Earn</span>
                <span className={`text-xs font-black ${isDark ? 'text-violet-400' : 'text-violet-700'}`}>{fmtCur(escrow * 0.9)}</span>
              </div>
            </div>

          </div>

          {/* KPI strip */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Escrow Amount',   val: fmtCur(escrow),       cls: isDark ? 'text-sky-400'     : 'text-sky-700'     },
              { label: 'Max Dev Payout',  val: fmtCur(escrow * 0.9), cls: isDark ? 'text-violet-400'  : 'text-violet-700'  },
              { label: 'Total Reports',   val: reports.length,        cls: isDark ? 'text-slate-200'   : 'text-slate-800'   },
              { label: 'Admin Pending',   val: pendingReports,        cls: pendingReports ? (isDark ? 'text-amber-400' : 'text-amber-600') : (isDark ? 'text-slate-200' : 'text-slate-800') },
              { label: 'Client Accepted', val: `${acceptedPct}%`,    cls: isDark ? 'text-emerald-400' : 'text-emerald-700' },
            ].map((k, i) => (
              <div key={i} className={`rounded-xl px-3 py-2.5 text-center border ${isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-slate-50 border-slate-100'}`}>
                <p className={`text-[10px] uppercase tracking-wide ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{k.label}</p>
                <p className={`font-extrabold text-sm mt-0.5 ${k.cls}`}>{k.val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RESOLVED BANNER ─────────────────────────────────────────────── */}
      {resolutionDone && (
        <div className={`border-2 rounded-2xl p-5 ${isDark ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-emerald-50 border-emerald-300'}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className={`text-base font-extrabold ${isDark ? 'text-emerald-300' : 'text-emerald-800'}`}>Dispute Resolved — Escrow Settled</p>
              <p className={`text-xs ${isDark ? 'text-emerald-500' : 'text-emerald-600'}`}>{fmtDatetime(adminResolution.resolvedAt)} · Admin: {adminResolution.adminId?.name || 'Admin'}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
            {[
              { label: 'Work Approved', val: `${adminResolution.approvedPercent}%`, clsL: 'text-indigo-700 border-indigo-200', clsD: 'text-indigo-300 border-indigo-500/30' },
              { label: 'Dev Received',  val: fmtCur(adminResolution.devPayout),     clsL: 'text-violet-700 border-violet-200', clsD: 'text-violet-300 border-violet-500/30' },
              { label: 'Client Refund', val: fmtCur(adminResolution.clientRefund),  clsL: 'text-sky-700 border-sky-200',       clsD: 'text-sky-300 border-sky-500/30'       },
              { label: 'Platform Fee',  val: fmtCur(adminResolution.platformFee),   clsL: 'text-slate-600 border-slate-200',   clsD: 'text-slate-400 border-slate-500/30'   },
            ].map(k => {
              const cls = isDark ? k.clsD : k.clsL;
              const [textCls, borderCls] = cls.split(' ');
              return (
                <div key={k.label} className={`rounded-xl p-3 text-center border ${isDark ? 'bg-white/[0.04]' : 'bg-white'} ${borderCls}`}>
                  <p className={`text-[10px] uppercase tracking-wide ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{k.label}</p>
                  <p className={`text-sm font-extrabold mt-0.5 ${textCls}`}>{k.val}</p>
                </div>
              );
            })}
          </div>
          <div className={`rounded-xl p-4 border ${isDark ? 'bg-white/[0.04] border-white/[0.06]' : 'bg-white border-emerald-100'}`}>
            <p className={`text-[10px] font-bold uppercase tracking-wide mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Admin Decision</p>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{adminResolution.reason}</p>
          </div>
        </div>
      )}

      {/* ── MAIN TAB PANEL ──────────────────────────────────────────────── */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden ${isDark ? 'bg-[#0e1c35] border-white/[0.07]' : 'bg-white border-slate-200'}`}>

        {/* Tab bar */}
        <div className={`flex border-b overflow-x-auto ${isDark ? 'border-white/[0.07]' : 'border-slate-100'}`}>
          {TABS.map(t => {
            const badgeVal = t.badge === 'pending'
              ? (pendingReports > 0 ? pendingReports : null)
              : t.badge === 'canResolve' && canResolve ? '!' : null;
            return (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`relative flex items-center gap-1.5 px-5 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeTab === t.key
                    ? isDark ? 'text-indigo-400' : 'text-indigo-600'
                    : isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'
                }`}>
                {t.label}
                {badgeVal != null && (
                  <span className={`w-4 h-4 text-white text-[9px] font-black rounded-full flex items-center justify-center ${t.badge === 'pending' ? 'bg-amber-500' : 'bg-rose-500'}`}>
                    {badgeVal}
                  </span>
                )}
                {activeTab === t.key && <span className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-t ${isDark ? 'bg-indigo-400' : 'bg-indigo-600'}`} />}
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
                  <p className={`text-[10px] uppercase tracking-widest font-bold mb-1.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Project Description</p>
                  <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{task.description}</p>
                </div>
                {task.techSkills?.length > 0 && (
                  <div>
                    <p className={`text-[10px] uppercase tracking-widest font-bold mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Required Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {task.techSkills.map(s => (
                        <span key={s} className={`border text-xs font-bold px-3 py-1 rounded-lg ${isDark ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' : 'bg-indigo-50 text-indigo-700 border-indigo-100'}`}>{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div className={`rounded-2xl p-5 border ${isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-slate-50 border-slate-100'}`}>
                  <div className="flex items-center justify-between mb-3">
                    <p className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Client-Accepted Progress</p>
                    <span className={`text-2xl font-black ${acceptedPct >= 75 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : acceptedPct >= 40 ? (isDark ? 'text-indigo-400' : 'text-indigo-600') : (isDark ? 'text-amber-400' : 'text-amber-600')}`}>{acceptedPct}%</span>
                  </div>
                  <div className={`w-full h-3 rounded-full overflow-hidden ${isDark ? 'bg-white/[0.07]' : 'bg-slate-200'}`}>
                    <div className={`h-3 rounded-full transition-all duration-700 ${progressColor(acceptedPct)}`} style={{ width: `${acceptedPct}%` }} />
                  </div>
                  <div className={`flex justify-between text-[10px] mt-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    <span>Developer latest: {latestPct}%</span>
                    <span>{reports.length} report{reports.length !== 1 ? 's' : ''} submitted</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className={`border rounded-2xl p-4 ${isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-white border-slate-200'}`}>
                  <p className={`text-[10px] uppercase tracking-widest font-bold mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Contract Details</p>
                  <dl className="space-y-2 text-xs">
                    {[
                      { k: 'Contract ID',    v: `#${task._id?.toString().slice(-8).toUpperCase()}` },
                      { k: 'Escrow (Total)', v: fmtCur(escrow), cls: 'font-extrabold text-emerald-600' },
                      { k: 'Duration',       v: task.duration || '—' },
                      { k: 'Posted',         v: fmtDate(task.createdAt) },
                      { k: 'Last Activity',  v: fmtDate(task.lastReportAt || task.updatedAt) },
                    ].map(({ k, v, cls }) => (
                      <div key={k} className="flex justify-between gap-2">
                        <dt className={isDark ? 'text-slate-500' : 'text-slate-400'}>{k}</dt>
                        <dd className={`font-semibold text-right ${cls || (isDark ? 'text-slate-200' : 'text-slate-800')}`}>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Commission policy explanation */}
                <div className={`rounded-2xl p-4 border ${isDark ? 'bg-amber-500/[0.07] border-amber-500/20' : 'bg-amber-50 border-amber-200'}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm ${isDark ? 'bg-amber-500/20' : 'bg-amber-200'}`}>💰</div>
                    <p className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-amber-400' : 'text-amber-800'}`}>Commission Policy</p>
                  </div>
                  <p className={`text-xs leading-relaxed mb-3 ${isDark ? 'text-amber-300/80' : 'text-amber-700'}`}>
                    <strong>10% fee from developer's EARNED portion only.</strong> The client always gets the full unearned amount refunded with no deductions.
                  </p>
                  <div className={`space-y-1.5 text-xs rounded-xl p-3 border ${isDark ? 'bg-white/[0.04] border-white/[0.06]' : 'bg-white border-amber-100'}`}>
                    <div className={`flex justify-between ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      <span>Client pays total</span>
                      <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{fmtCur(escrow)}</span>
                    </div>
                    <div className={`flex justify-between ${isDark ? 'text-violet-400' : 'text-violet-600'}`}>
                      <span>Dev earns (e.g. 60%)</span><span className="font-bold">{fmtCur(escrow * 0.6)}</span>
                    </div>
                    <div className={`flex justify-between ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                      <span>Platform fee (10%)</span><span className="font-bold">− {fmtCur(escrow * 0.06)}</span>
                    </div>
                    <div className={`flex justify-between border-t pt-1.5 ${isDark ? 'border-white/[0.06] text-emerald-400' : 'border-amber-100 text-emerald-700'}`}>
                      <span className="font-bold">Dev receives</span><span className="font-extrabold">{fmtCur(escrow * 0.54)}</span>
                    </div>
                    <div className={`flex justify-between ${isDark ? 'text-sky-400' : 'text-sky-700'}`}>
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
                <FileText className={`w-12 h-12 ${isDark ? 'text-slate-700' : 'text-slate-200'}`} />
                <p className={`font-semibold ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No progress reports submitted yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{reports.length} report{reports.length !== 1 ? 's' : ''}</p>
                {[...reports].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map((rep, i) => {
                  const cr     = responseMap[rep._id?.toString()];
                  const isOpen = reviewing === rep._id;
                  const repNum = reports.length - i;
                  return (
                    <div key={rep._id} className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-white/[0.03] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}`}>
                      <div className={`flex items-center justify-between gap-3 px-5 py-3.5 border-b flex-wrap ${isDark ? 'bg-white/[0.04] border-white/[0.07]' : 'bg-white border-slate-100'}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0 ${isDark ? 'bg-violet-500/20 text-violet-300' : 'bg-violet-100 text-violet-700'}`}>
                            #{repNum}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-sm font-extrabold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{rep.completionPercent}% Complete</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                rep.status === 'REVIEWED'        ? (isDark ? 'bg-blue-500/20 text-blue-300'     : 'bg-blue-100 text-blue-700')      :
                                rep.status === 'FLAGGED'         ? (isDark ? 'bg-orange-500/20 text-orange-300' : 'bg-orange-100 text-orange-700')  :
                                rep.status === 'CLIENT_ACCEPTED' ? (isDark ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-100 text-emerald-700') :
                                rep.status === 'CLIENT_DECLINED' ? (isDark ? 'bg-rose-500/20 text-rose-300'    : 'bg-rose-100 text-rose-700')      :
                                (isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-700')
                              }`}>
                                {{
                                  REVIEWED:        '✓ Admin Reviewed',
                                  FLAGGED:         '⚠ Admin Flagged',
                                  CLIENT_ACCEPTED: '✓ Client Accepted',
                                  CLIENT_DECLINED: '✗ Client Declined',
                                  PENDING:         '⏳ Pending',
                                }[rep.status] || '⏳ Pending'}
                              </span>
                              {cr ? (
                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${cr.decision === 'ACCEPTED' ? (isDark ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-100 text-emerald-700') : (isDark ? 'bg-rose-500/20 text-rose-300' : 'bg-rose-100 text-rose-700')}`}>
                                  <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-black ${isDark ? 'bg-sky-500/20 text-sky-300' : 'bg-sky-200 text-sky-700'}`}>C</span>
                                  {cr.decision === 'ACCEPTED' ? '✓ Client Accepted' : '✗ Client Declined'}
                                </span>
                              ) : (
                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${isDark ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-amber-50 text-amber-600 border-amber-200'}`}>⏳ Awaiting Client</span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              by <span className="font-semibold text-violet-600">👨‍💻 {rep.developerId?.name || devName}</span> · {fmtDatetime(rep.submittedAt)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="flex items-center gap-2">
                            <div className={`w-24 h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/[0.07]' : 'bg-slate-200'}`}>
                              <div className={`h-2 rounded-full ${progressColor(rep.completionPercent)}`} style={{ width: `${rep.completionPercent}%` }} />
                            </div>
                            <span className={`text-xs font-bold w-8 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{rep.completionPercent}%</span>
                          </div>
                          <button onClick={() => { setReviewing(isOpen ? null : rep._id); setReviewNote(rep.adminNote || ''); setReviewStatus(['REVIEWED','FLAGGED'].includes(rep.status) ? rep.status : 'REVIEWED'); }}
                            className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${isOpen ? (isDark ? 'bg-white/[0.06] border-white/[0.1] text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-600') : (isDark ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/25' : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100')}`}>
                            {isOpen ? 'Cancel' : 'Admin Review'}
                          </button>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{rep.description}</p>

                        {rep.evidenceUrls?.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {rep.evidenceUrls.map((url, ei) => (
                              <a key={ei} href={url} target="_blank" rel="noreferrer"
                                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl hover:underline border ${isDark ? 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30' : 'text-indigo-600 bg-indigo-50 border-indigo-100'}`}>
                                <ExternalLink className="w-3 h-3" /> Evidence {ei + 1}
                              </a>
                            ))}
                          </div>
                        )}

                        {cr?.decision === 'DECLINED' && cr.declineReason && (
                          <div className={`px-4 py-3 rounded-xl border ${isDark ? 'bg-rose-500/10 border-rose-500/20' : 'bg-rose-50 border-rose-200'}`}>
                            <p className={`text-[10px] font-bold uppercase tracking-wide mb-1 flex items-center gap-1.5 ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
                              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black ${isDark ? 'bg-sky-500/20 text-sky-300' : 'bg-sky-200 text-sky-700'}`}>C</span>
                              Client Decline Reason
                            </p>
                            <p className={`text-xs leading-relaxed ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>{cr.declineReason}</p>
                            <p className="text-[10px] text-rose-400 mt-1">{fmtDatetime(cr.respondedAt)}</p>
                          </div>
                        )}

                        {rep.adminNote && !isOpen && (
                          <div className={`px-4 py-3 rounded-xl border ${isDark ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-200'}`}>
                            <p className={`text-[10px] font-bold uppercase tracking-wide mb-1 ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>🛡 Admin Note</p>
                            <p className={`text-xs leading-relaxed ${isDark ? 'text-amber-300/80' : 'text-amber-800'}`}>{rep.adminNote}</p>
                          </div>
                        )}

                        {isOpen && (
                          <form onSubmit={handleReview} className={`p-4 rounded-xl border-2 space-y-3 ${isDark ? 'bg-white/[0.04] border-indigo-500/30' : 'bg-white border-indigo-200'}`}>
                            <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>Admin Review</p>
                            <div className="flex gap-2">
                              {['REVIEWED', 'FLAGGED'].map(s => (
                                <label key={s} className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 cursor-pointer text-xs font-bold transition-all ${
                                  reviewStatus === s
                                    ? s === 'REVIEWED' ? (isDark ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300' : 'border-emerald-500 bg-emerald-50 text-emerald-700') : (isDark ? 'border-rose-500/50 bg-rose-500/15 text-rose-300' : 'border-rose-500 bg-rose-50 text-rose-700')
                                    : isDark ? 'border-white/[0.1] bg-white/[0.04] text-slate-400 hover:border-white/[0.2]' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                                }`}>
                                  <input type="radio" name="rs" value={s} checked={reviewStatus === s} onChange={() => setReviewStatus(s)} className="hidden" />
                                  {s === 'REVIEWED' ? '✓ Mark Reviewed' : '⚑ Flag Issue'}
                                </label>
                              ))}
                            </div>
                            <textarea rows={2} value={reviewNote} onChange={e => setReviewNote(e.target.value)}
                              placeholder="Admin note (visible to developer)…"
                              className={`w-full px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-2 resize-none border ${isDark ? 'bg-white/[0.05] border-white/[0.1] text-slate-200 placeholder-slate-500 focus:ring-indigo-400/40' : 'bg-white border-slate-200 text-slate-700 focus:ring-indigo-200'}`} />
                            <button type="submit" disabled={reviewBusy}
                              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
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
            <div className={`px-5 py-3 border-b flex items-center justify-between shrink-0 ${isDark ? 'bg-white/[0.03] border-white/[0.07]' : 'bg-slate-50 border-slate-100'}`}>
              <div>
                <p className={`text-sm font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Client ↔ Developer Chat (Read-Only)</p>
                <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{sortedMsgs.length} messages · Client ↔ Developer only</p>
              </div>
              <div className="flex items-center gap-2 text-[10px]">
                <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border ${isDark ? 'bg-sky-500/15 border-sky-500/25 text-sky-300' : 'bg-sky-50 border-sky-200 text-sky-700'}`}>
                  <span className="w-2 h-2 rounded-full bg-sky-400" /> 🧑‍💼 Client
                </span>
                <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border ${isDark ? 'bg-violet-500/15 border-violet-500/25 text-violet-300' : 'bg-violet-50 border-violet-200 text-violet-700'}`}>
                  <span className="w-2 h-2 rounded-full bg-violet-400" /> 👨‍💻 Developer
                </span>
              </div>
            </div>
            <div className={`flex-1 overflow-y-auto p-4 space-y-2 ${isDark ? 'bg-[#070f1f]' : 'bg-white'}`}>
              {sortedMsgs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-2">
                  <MessageCircle className={`w-10 h-10 ${isDark ? 'text-slate-700' : 'text-slate-200'}`} />
                  <p className={`text-xs font-semibold ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>No messages yet</p>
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
                      <p className={`text-[9px] mb-0.5 px-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <span className={`font-bold ${isClient ? (isDark ? 'text-sky-400' : 'text-sky-600') : (isDark ? 'text-violet-400' : 'text-violet-600')}`}>{isClient ? '🧑‍💼 Client' : '👨‍💻 Dev'}</span>
                        {' · '}{senderName}
                      </p>
                      <div className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-sm leading-relaxed ${
                        isClient
                          ? isDark ? 'bg-sky-500/15 border border-sky-500/25 text-sky-100 rounded-bl-[4px]' : 'bg-sky-50 border border-sky-200 text-slate-700 rounded-bl-[4px]'
                          : isDark ? 'bg-violet-500/15 border border-violet-500/25 text-violet-100 rounded-br-[4px]' : 'bg-violet-50 border border-violet-200 text-slate-700 rounded-br-[4px]'
                      }`}>
                        {msg.message || msg.content}
                      </div>
                      <span className={`text-[9px] mt-0.5 px-1 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>{fmtTime(msg.createdAt)}</span>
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
          <div className="flex flex-col overflow-hidden" style={{ height: 560 }}>

            {/* ── Two-pane layout: chat left, compose right ── */}
            <div className={`flex flex-col lg:flex-row flex-1 divide-y lg:divide-y-0 lg:divide-x overflow-hidden min-h-0 ${isDark ? 'divide-white/[0.06]' : 'divide-slate-100'}`}>

              {/* LEFT: Filtered chat thread */}
              {(() => {
                const clientId = String(task.clientId?._id || task.clientId || '');
                const devId    = String(task.developerId?._id || task.developerId || '');
                const threadId = supportTarget === 'client' ? clientId : devId;
                const threadName = supportTarget === 'client' ? clientName : devName;
                const isClientThread = supportTarget === 'client';

                // Filter: keep only messages involving this party
                const threadMsgs = supportMsgs.filter(msg => {
                  const sid = String(msg.senderId?._id ?? msg.senderId ?? '');
                  const rid = String(msg.receiverId?._id ?? msg.receiverId ?? '');
                  return sid === threadId || rid === threadId;
                });

                const accentTab   = isClientThread
                  ? (isDark ? 'border-sky-500/40 bg-sky-500/10'     : 'border-sky-200 bg-sky-50')
                  : (isDark ? 'border-violet-500/40 bg-violet-500/10' : 'border-violet-200 bg-violet-50');
                const accentText  = isClientThread
                  ? (isDark ? 'text-sky-300'    : 'text-sky-700')
                  : (isDark ? 'text-violet-300' : 'text-violet-700');
                const badgeCls    = isClientThread
                  ? (isDark ? 'bg-sky-500/20 text-sky-300 border-sky-500/30'         : 'bg-sky-100 text-sky-700 border-sky-200')
                  : (isDark ? 'bg-violet-500/20 text-violet-300 border-violet-500/30' : 'bg-violet-100 text-violet-700 border-violet-200');

                return (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Thread header */}
                    <div className={`flex items-center justify-between px-5 py-3 border-b shrink-0 ${isDark ? 'bg-white/[0.03] border-white/[0.07]' : 'bg-slate-50/60 border-slate-100'}`}>
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(threadName)}`}>
                          {initials(threadName)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-bold truncate ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{threadName}</p>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${badgeCls}`}>
                              {isClientThread ? 'Client' : 'Developer'}
                            </span>
                          </div>
                          <p className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                            Support thread · {threadMsgs.length} message{threadMsgs.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                      {/* Thread switcher tabs */}
                      <div className={`flex rounded-lg border overflow-hidden ${isDark ? 'border-white/[0.08]' : 'border-slate-200'}`}>
                        {[
                          { key: 'client',    label: 'Client',    short: clientName },
                          { key: 'developer', label: 'Developer', short: devName    },
                        ].map(t => (
                          <button key={t.key} onClick={() => setSupportTarget(t.key)}
                            className={`px-3 py-1.5 text-[11px] font-bold transition-all ${
                              supportTarget === t.key
                                ? (t.key === 'client'
                                    ? isDark ? 'bg-sky-500/20 text-sky-300'         : 'bg-sky-50 text-sky-700'
                                    : isDark ? 'bg-violet-500/20 text-violet-300'   : 'bg-violet-50 text-violet-700')
                                : isDark ? 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.04]' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                            }`}>
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Messages */}
                    <div className={`flex-1 overflow-y-auto p-4 space-y-3 ${isDark ? 'bg-[#070f1f]' : 'bg-white'}`}>
                      {threadMsgs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-3 py-16">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isClientThread ? (isDark ? 'bg-sky-500/15' : 'bg-sky-50') : (isDark ? 'bg-violet-500/15' : 'bg-violet-50')}`}>
                            <Shield className={`w-5 h-5 ${isClientThread ? (isDark ? 'text-sky-400' : 'text-sky-500') : (isDark ? 'text-violet-400' : 'text-violet-500')}`} />
                          </div>
                          <div className="text-center">
                            <p className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>No messages with {threadName}</p>
                            <p className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Use the compose panel to start the conversation.</p>
                          </div>
                        </div>
                      ) : threadMsgs.map(msg => {
                        const senderRole = (msg.senderId?.role || '').toUpperCase();
                        const isAdminMsg = senderRole === 'ADMIN';
                        const sn         = msg.senderId?.name || (isAdminMsg ? 'Admin' : threadName);
                        const time       = fmtTime(msg.createdAt);

                        // Admin messages: right-aligned indigo; party messages: left-aligned thread color
                        const bubbleCls = isAdminMsg
                          ? 'bg-indigo-600 text-white rounded-br-[4px]'
                          : isClientThread
                            ? isDark ? 'bg-sky-500/15 border border-sky-500/20 text-sky-50 rounded-bl-[4px]' : 'bg-sky-50 border border-sky-200 text-slate-800 rounded-bl-[4px]'
                            : isDark ? 'bg-violet-500/15 border border-violet-500/20 text-violet-50 rounded-bl-[4px]' : 'bg-violet-50 border border-violet-200 text-slate-800 rounded-bl-[4px]';

                        return (
                          <div key={msg._id} className={`flex items-end gap-2 ${isAdminMsg ? 'flex-row-reverse' : 'flex-row'}`}>
                            {/* Avatar */}
                            <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-white text-[10px] font-bold mb-0.5 ${isAdminMsg ? 'bg-indigo-600' : avatarBg(sn)}`}>
                              {isAdminMsg ? <Shield className="w-3.5 h-3.5" /> : initials(sn)}
                            </div>
                            <div className={`max-w-[75%] flex flex-col gap-0.5 ${isAdminMsg ? 'items-end' : 'items-start'}`}>
                              <span className={`text-[10px] font-bold px-1 ${isAdminMsg ? (isDark ? 'text-indigo-400' : 'text-indigo-500') : (isClientThread ? (isDark ? 'text-sky-400' : 'text-sky-600') : (isDark ? 'text-violet-400' : 'text-violet-600'))}`}>
                                {isAdminMsg ? '🛡 Admin' : (isClientThread ? '🧑‍💼 Client' : '👨‍💻 Developer')} · {sn}
                              </span>
                              <div className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-sm break-words whitespace-pre-wrap leading-relaxed ${bubbleCls}`}>
                                {msg.message}
                              </div>
                              <span className={`text-[10px] px-1 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>{time}</span>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={supportBottomRef} />
                    </div>
                  </div>
                );
              })()}


              {/* RIGHT: Compose */}
              <div className={`w-full lg:w-[22rem] shrink-0 flex flex-col p-5 gap-4 overflow-y-auto ${isDark ? 'bg-white/[0.02]' : 'bg-slate-50/60'}`}>

                {/* Recipient indicator */}
                <div className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 ${
                  supportTarget === 'client'
                    ? isDark ? 'border-sky-500/40 bg-sky-500/10' : 'border-sky-300 bg-sky-50'
                    : isDark ? 'border-violet-500/40 bg-violet-500/10' : 'border-violet-300 bg-violet-50'
                }`}>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(supportTarget === 'client' ? clientName : devName)}`}>
                    {initials(supportTarget === 'client' ? clientName : devName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold truncate ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                      {supportTarget === 'client' ? clientName : devName}
                    </p>
                    <p className={`text-[11px] font-medium ${supportTarget === 'client' ? (isDark ? 'text-sky-400' : 'text-sky-600') : (isDark ? 'text-violet-400' : 'text-violet-600')}`}>
                      Replying as Admin → {supportTarget === 'client' ? 'Client' : 'Developer'}
                    </p>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${supportTarget === 'client' ? 'bg-sky-500' : 'bg-violet-500'}`} />
                </div>

                {/* Quick templates */}
                <div>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Quick Templates</p>
                  <div className="flex flex-col gap-1.5">
                    {[
                      'Please submit your latest progress report.',
                      'We are reviewing your case. Please wait.',
                      'Additional evidence is required to proceed.',
                      'Please respond to the pending report.',
                      'Your payment is being processed.',
                    ].map(tpl => (
                      <button key={tpl} onClick={() => setSupportMsg(tpl)}
                        className={`text-[10px] px-2.5 py-1.5 text-left rounded-lg border transition-all font-medium leading-snug ${isDark ? 'bg-white/[0.03] hover:bg-indigo-500/15 hover:text-indigo-300 text-slate-500 border-white/[0.06] hover:border-indigo-500/25' : 'bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-500 border-slate-100 hover:border-indigo-200'}`}>
                        {tpl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message form */}
                <form onSubmit={sendSupport} className="flex flex-col gap-2 mt-auto">
                  <textarea rows={3} value={supportMsg} onChange={e => setSupportMsg(e.target.value)}
                    placeholder={`Message to ${supportTarget === 'client' ? clientName : devName}…`}
                    className={`w-full px-3 py-2.5 text-sm rounded-xl focus:outline-none focus:ring-2 resize-none leading-relaxed border ${isDark ? 'bg-white/[0.05] border-white/[0.1] text-slate-200 placeholder-slate-500 focus:ring-indigo-400/40' : 'bg-white border-slate-200 text-slate-700 focus:ring-indigo-300'}`} />
                  <button type="submit" disabled={supportBusy || !supportMsg.trim()}
                    className={`flex items-center justify-center gap-2 px-4 py-2.5 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-colors shadow-sm ${
                      supportTarget === 'client' ? 'bg-sky-600 hover:bg-sky-500' : 'bg-violet-600 hover:bg-violet-500'
                    }`}>
                    {supportBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    Send to {supportTarget === 'client' ? clientName : devName}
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
              <div className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-5 border ${isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-slate-50 border-slate-200'}`}>
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Resolution is only available for tasks with status: {RESOLVABLE.join(', ')}.</p>
              </div>
            )}

            {canResolve && (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                {/* LEFT: Resolution controls */}
                <div className="lg:col-span-3 space-y-5">

                  {/* Step 1 — Slider */}
                  <div className={`border rounded-2xl p-5 ${isDark ? 'bg-white/[0.03] border-white/[0.07]' : 'bg-white border-slate-200'}`}>
                    <p className={`text-xs font-bold uppercase tracking-widest mb-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Step 1 — Approved Work %</p>
                    <div className="flex justify-between items-end mb-3">
                      <div>
                        <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>How much of the work do you approve?</p>
                        <p className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>0% = full refund · 100% = full developer payment</p>
                      </div>
                      <span className={`text-5xl font-black tabular-nums leading-none ${
                        approvedPct >= 75 ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : approvedPct >= 40 ? (isDark ? 'text-amber-400' : 'text-amber-600') : (isDark ? 'text-rose-400' : 'text-rose-500')
                      }`}>{approvedPct}<span className="text-2xl">%</span></span>
                    </div>
                    <input type="range" min={0} max={100} step={1} value={approvedPct}
                      onChange={e => { setApprovedPct(Number(e.target.value)); setConfirmOpen(false); }}
                      className="w-full accent-indigo-600 cursor-pointer" />
                    <div className={`flex justify-between text-[10px] mt-1 mb-3 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                      <span>0% — Full Refund</span><span>50% — Split</span><span>100% — Full Release</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {[0, 25, 50, 75, 100].map(p => (
                        <button key={p} onClick={() => { setApprovedPct(p); setConfirmOpen(false); }}
                          className={`px-3 py-1.5 text-xs font-bold rounded-xl border-2 transition-all ${
                            approvedPct === p ? 'bg-indigo-600 text-white border-indigo-600' : isDark ? 'bg-white/[0.04] text-slate-400 border-white/[0.1] hover:border-indigo-400/50' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                          }`}>{p}%</button>
                      ))}
                    </div>
                  </div>

                  {/* Step 2 — Live calculation */}
                  <div className={`rounded-2xl p-5 border ${isDark ? 'bg-[#070f1f] border-white/[0.07]' : 'bg-white border-slate-200'}`}>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Step 2 — Live Payout Calculation</p>
                    <div className="space-y-3">
                      <div className={`flex justify-between items-center pb-3 border-b ${isDark ? 'border-white/[0.07]' : 'border-slate-200'}`}>
                        <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Total escrow (paid by client)</span>
                        <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{fmtCur(escrow)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Approved work ({approvedPct}% × escrow)</span>
                        <span className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{fmtCur(calc.workValue)}</span>
                      </div>
                      <div className={`flex justify-between items-center pb-3 border-b ${isDark ? 'border-white/[0.07]' : 'border-slate-200'}`}>
                        <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Platform fee (10% of approved — from developer only)</span>
                        <span className={`font-semibold ${isDark ? 'text-indigo-300' : 'text-indigo-600'}`}>− {fmtCur(calc.platformFee)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`text-base font-bold flex items-center gap-2 ${isDark ? 'text-violet-300' : 'text-violet-700'}`}>
                          <span className="w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center text-[10px] font-black text-white">D</span>
                          Developer receives
                        </span>
                        <span className={`text-xl font-black ${isDark ? 'text-violet-300' : 'text-violet-700'}`}>{fmtCur(calc.devPayout)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`text-base font-bold flex items-center gap-2 ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
                          <span className="w-5 h-5 rounded-full bg-sky-500 flex items-center justify-center text-[10px] font-black text-white">C</span>
                          Client refund ({100 - approvedPct}% unearned)
                        </span>
                        <span className={`text-xl font-black ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>{fmtCur(calc.clientRefund)}</span>
                      </div>
                      <div className={`pt-2 border-t flex justify-between items-center ${isDark ? 'border-white/[0.07]' : 'border-slate-200'}`}>
                        <span className={`text-[10px] font-medium ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Dev + Client + Fee = Escrow ✓</span>
                        <span className={`text-xs font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{fmtCur(calc.devPayout + calc.clientRefund + calc.platformFee)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Step 3 — Reason */}
                  <div className={`border rounded-2xl p-5 ${isDark ? 'bg-white/[0.03] border-white/[0.07]' : 'bg-white border-slate-200'}`}>
                    <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Step 3 — Admin Decision Reason</p>
                    <textarea rows={4} value={arbReason} onChange={e => { setArbReason(e.target.value); setConfirmOpen(false); }}
                      placeholder="Explain your decision in detail: which reports you accepted, why the client's declines were considered, what evidence you reviewed…"
                      className={`w-full px-4 py-3 text-sm rounded-xl focus:outline-none focus:ring-2 resize-none leading-relaxed border ${isDark ? 'bg-white/[0.05] border-white/[0.1] text-slate-200 placeholder-slate-500 focus:ring-indigo-400/40' : 'bg-white border-slate-200 text-slate-700 focus:ring-indigo-200'}`} />
                    <p className={`text-[10px] mt-1 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>{arbReason.length} / 10 minimum</p>
                  </div>

                  {arbErr && (
                    <div className={`flex items-center gap-2 px-4 py-3 rounded-xl border ${isDark ? 'bg-rose-500/10 border-rose-500/20' : 'bg-rose-50 border-rose-200'}`}>
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <p className={`text-xs font-semibold ${isDark ? 'text-rose-300' : 'text-rose-600'}`}>{arbErr}</p>
                    </div>
                  )}

                  {!confirmOpen ? (
                    <button onClick={handleExecute} disabled={arbBusy || arbReason.trim().length < 10}
                      className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm">
                      <Scale className="w-4 h-4" /> Preview & Confirm Resolution
                    </button>
                  ) : (
                    <div className={`p-5 border-2 rounded-2xl space-y-4 ${isDark ? 'bg-rose-500/10 border-rose-500/40' : 'bg-rose-50 border-rose-400'}`}>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
                        <p className={`text-sm font-extrabold ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>Final Confirmation — This Cannot Be Undone</p>
                      </div>
                      <div className={`rounded-xl p-4 space-y-2.5 border ${isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-white border-rose-200'}`}>
                        <div className="flex justify-between text-sm">
                          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>👨‍💻 Developer <strong className={isDark ? 'text-violet-300' : 'text-violet-700'}>{devName}</strong></span>
                          <span className={`font-extrabold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>{fmtCur(calc.devPayout)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>🧑‍💼 Client <strong className={isDark ? 'text-sky-300' : 'text-sky-700'}>{clientName}</strong> refund</span>
                          <span className={`font-extrabold ${isDark ? 'text-sky-400' : 'text-sky-700'}`}>{fmtCur(calc.clientRefund)}</span>
                        </div>
                        <div className={`flex justify-between text-sm border-t pt-2 ${isDark ? 'border-white/[0.07]' : 'border-slate-100'}`}>
                          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Platform commission</span>
                          <span className={`font-extrabold ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>{fmtCur(calc.platformFee)}</span>
                        </div>
                      </div>
                      <p className={`text-xs leading-relaxed ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>Wallet balances update immediately. Both parties will be notified. This is logged and auditable.</p>
                      <div className="flex gap-3">
                        <button onClick={() => setConfirmOpen(false)}
                          className={`flex-1 py-3 border-2 font-bold rounded-xl transition-colors ${isDark ? 'border-rose-500/40 text-rose-400 hover:bg-rose-500/10' : 'border-rose-300 text-rose-700 hover:bg-rose-50'}`}>
                          Cancel
                        </button>
                        <button onClick={handleExecute} disabled={arbBusy}
                          className="flex-1 py-3 bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                          {arbBusy ? <><Loader2 className="w-4 h-4 animate-spin" /> Executing…</> : '⚡ Execute & Settle Escrow'}
                        </button>
                      </div>
                    </div>
                  )}

                  <p className={`text-[10px] text-center ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Logged, auditable, and irreversible. Both parties notified via email.</p>
                </div>

                {/* RIGHT: Financial ledger */}
                <div className="lg:col-span-2">
                  <div className={`rounded-2xl overflow-hidden sticky top-4 border ${isDark ? 'bg-[#0e1c35] border-white/[0.07]' : 'bg-white border-slate-200'}`}>
                    <div className={`px-4 py-3 border-b ${isDark ? 'bg-white/[0.03] border-white/[0.07]' : 'bg-slate-50 border-slate-100'}`}>
                      <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Financial Ledger</p>
                      <p className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>All transactions for this contract</p>
                    </div>
                    {!transactions?.length ? (
                      <p className={`text-xs p-6 text-center ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>No transactions yet</p>
                    ) : (
                      <div className={`divide-y ${isDark ? 'divide-white/[0.05]' : 'divide-slate-50'}`}>
                        {[...transactions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(tx => {
                          const tm = TX_META[tx.type] || { label: tx.type, color: 'text-slate-600', dot: 'bg-slate-300' };
                          return (
                            <div key={tx._id} className="px-4 py-3 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${tm.dot}`} />
                                <div className="min-w-0">
                                  <p className={`text-xs font-bold ${tm.color}`}>{tm.label}</p>
                                  <p className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{fmtDate(tx.createdAt)}</p>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <p className={`text-sm font-extrabold ${tm.color}`}>{fmtCur(tx.amount)}</p>
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${tx.status === 'COMPLETED' ? (isDark ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-100 text-emerald-700') : (isDark ? 'bg-white/[0.06] text-slate-400' : 'bg-slate-100 text-slate-500')}`}>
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
