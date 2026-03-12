/**
 * TaskMonitor.jsx — CLIENT portal
 * Unified tabbed design matching ProjectDetail.jsx (developer side).
 *
 * Tabs: Overview | Reports | Messages | Support | Resolution
 * Right sidebar: Contract Details + Timeline snippet
 *
 * Route: /client/tasks/:taskId/monitor
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft, CheckCircle2, Send, Loader2, AlertCircle, Calendar,
  IndianRupee, Clock, FileBarChart2, MessageCircle, ShieldAlert,
  X, ExternalLink, LayoutDashboard, Hash, Banknote, TimerIcon,
  BarChart3, Info, HelpCircle,
} from 'lucide-react';
import { monitoringApi, disputesApi, messagesApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

// ── helpers ───────────────────────────────────────────────────────────────────
const fmt     = d => d ? new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : '—';
const fmtLong = d => d ? new Date(d).toLocaleString('en-IN', { day:'numeric', month:'short', year:'2-digit', hour:'2-digit', minute:'2-digit' }) : '—';

const avatarBg = name => {
  const colors = ['bg-indigo-500','bg-violet-500','bg-rose-500','bg-amber-500','bg-emerald-500','bg-cyan-500','bg-pink-500','bg-blue-500'];
  let h = 0; for (const c of (name||'?')) h = (h * 31 + c.charCodeAt(0)) & 0xffff;
  return colors[h % colors.length];
};
const initials = n => (n||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
const pColor   = pct => pct>=100?'bg-emerald-500':pct>=60?'bg-indigo-400':pct>=30?'bg-amber-400':'bg-rose-400';

const TASK_STATUS_META = {
  OPEN:         { label:'Open',            cls:'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'         },
  PAYMENT_HELD: { label:'Funded / Escrow', cls:'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'    },
  IN_PROGRESS:  { label:'In Progress',     cls:'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' },
  SUBMITTED:    { label:'Awaiting Admin',  cls:'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  COMPLETED:    { label:'Completed',       cls:'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  DISPUTED:     { label:'Disputed',        cls:'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'         },
  REFUNDED:     { label:'Refunded',        cls:'bg-slate-100 text-slate-600'                                               },
  CANCELLED:    { label:'Cancelled',       cls:'bg-slate-100 text-slate-500'                                               },
};

// ─────────────────────────────────────────────────────────────────────────────
export default function TaskMonitor() {
  const { taskId }  = useParams();
  const navigate    = useNavigate();
  const { user }    = useAuth();
  const bottomRef   = useRef(null);

  const [tab,       setTab]       = useState('overview');
  const [data,      setData]      = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');

  // Per-report decline state
  const [declineOpen,   setDeclineOpen]   = useState(null);
  const [declineReason, setDeclineReason] = useState('');
  const [declineErr,    setDeclineErr]    = useState('');
  const [responding,    setResponding]    = useState(null);

  // Dispute state
  const [disputeModal,  setDisputeModal]  = useState(false);
  const [dispReason,    setDispReason]    = useState('');
  const [dispErr,       setDispErr]       = useState('');
  const [disputing,     setDisputing]     = useState(false);

  // Messages state
  const [messages,   setMessages]   = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [msgText,    setMsgText]    = useState('');
  const [sending,    setSending]    = useState(false);

  // Support (admin) chat state
  const [supportMsgs,    setSupportMsgs]    = useState([]);
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportText,    setSupportText]    = useState('');
  const [supportSending, setSupportSending] = useState(false);
  const supportBottomRef = useRef(null);
  const supportPollRef   = useRef(null);

  // ── Load monitoring data ──────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await monitoringApi.getDetail(taskId);
      setData(res.data);
    } catch (e) { setError(e.message); }
    finally     { setLoading(false);   }
  }, [taskId]);

  // Silent background refresh — no spinner, used after user actions
  const silentRefresh = useCallback(async () => {
    try {
      const res = await monitoringApi.getDetail(taskId);
      setData(res.data);
    } catch (e) { /* silent */ }
  }, [taskId]);

  useEffect(() => { load(); }, [load]);

  // ── Load messages when tab switches ──────────────────────────────────────
  useEffect(() => {
    if (tab !== 'messages') return;
    setMsgLoading(true);
    messagesApi.getByTask(taskId)
      .then(r => setMessages(r.data || []))
      .catch(() => {})
      .finally(() => setMsgLoading(false));
  }, [tab, taskId]);

  // auto-scroll to latest message
  useEffect(() => {
    if (tab === 'messages') bottomRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages, tab]);

  // ── Support chat polling ──────────────────────────────────────────────────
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

  useEffect(() => {
    if (tab === 'support') supportBottomRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [supportMsgs, tab]);

  // ── Accept report ─────────────────────────────────────────────────────────
  const handleAccept = async (rep) => {
    if (!window.confirm('Accept this progress report? This will mark the task as "Submitted for Admin Review".')) return;
    setResponding(rep._id);
    try {
      await monitoringApi.respondToReport(taskId, rep._id, { decision:'ACCEPTED' });
      await silentRefresh();
    } catch (e) { alert(e.message); }
    finally     { setResponding(null); }
  };

  // ── Decline report ────────────────────────────────────────────────────────
  const handleDeclineSubmit = async (e, reportId) => {
    e.preventDefault(); setDeclineErr('');
    if (!declineReason.trim() || declineReason.trim().length < 20)
      return setDeclineErr('Please provide a detailed reason (minimum 20 characters).');
    setResponding(reportId);
    try {
      await monitoringApi.respondToReport(taskId, reportId, { decision:'DECLINED', declineReason:declineReason.trim() });
      setDeclineOpen(null); setDeclineReason('');
      await silentRefresh();
    } catch (e) { setDeclineErr(e.message); }
    finally     { setResponding(null); }
  };

  // ── Raise dispute ─────────────────────────────────────────────────────────
  const handleDispute = async () => {
    setDispErr('');
    if (!dispReason.trim() || dispReason.trim().length < 20)
      return setDispErr('Describe the issue clearly (minimum 20 characters).');
    setDisputing(true);
    try {
      await disputesApi.raise(taskId, { reason:dispReason.trim() });
      setDisputeModal(false); setDispReason('');
      await load();
    } catch (e) { setDispErr(e.message); }
    finally     { setDisputing(false); }
  };

  // ── Send support message ──────────────────────────────────────────────────
  const handleSendSupport = async e => {
    e.preventDefault();
    const content = supportText.trim();
    if (!content || supportSending) return;
    setSupportSending(true);
    const temp = { _id:`supp-${Date.now()}`, senderId:{ _id:user?.id||user?._id, name:user?.name, role:'CLIENT' }, message:content, createdAt:new Date().toISOString() };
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

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSend = async (e) => {
    e.preventDefault();
    const content = msgText.trim();
    if (!content) return;
    const receiverId = data?.task?.developerId?._id || data?.task?.developerId;
    if (!receiverId) return;
    setSending(true);
    try {
      const res = await messagesApi.send(taskId, receiverId, content);
      setMessages(prev => [...prev, res.data]);
      setMsgText('');
    } catch (e) { /* silent — user sees no change */ }
    finally     { setSending(false); }
  };

  // ─────────────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (error) return (
    <div className="max-w-xl mx-auto mt-12 p-6 bg-rose-50 dark:bg-rose-900/20 rounded-2xl border border-rose-200 dark:border-rose-800 text-center">
      <p className="text-rose-600 dark:text-rose-400 font-semibold">{error}</p>
      <button onClick={() => navigate(-1)} className="mt-3 text-sm text-slate-600 dark:text-slate-400 underline">← Back</button>
    </div>
  );
  if (!data) return null;

  const { task, reports, clientResponses, adminResolution, declineCount } = data;
  const sm            = TASK_STATUS_META[task.status] || { label:task.status, cls:'bg-slate-100 text-slate-600' };
  const bid           = task.acceptedBidAmount || task.budget || 0;
  const canRaise      = task.status === 'IN_PROGRESS';
  const isTerminal    = ['COMPLETED','REFUNDED','CANCELLED'].includes(task.status);
  const developerName = task.developerId?.name || 'Developer';
  const latestPct     = [...reports].sort((a,b) => new Date(b.submittedAt) - new Date(a.submittedAt))[0]?.completionPercent ?? 0;
  const canMessage    = ['IN_PROGRESS','SUBMITTED','DISPUTED','COMPLETED'].includes(task.status);

  const responseMap = {};
  (clientResponses || []).forEach(r => { responseMap[r.reportId?.toString()] = r; });

  const pendingReports = reports.filter(r => !responseMap[r._id?.toString()]).length;

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <div className="flex items-start gap-3 flex-wrap">
        <button onClick={() => navigate(-1)}
          className="p-2 rounded-xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#1F2937] text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors shrink-0 shadow-sm">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 flex-wrap">
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug capitalize">
              {task.title}
            </h1>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 mt-0.5 ${sm.cls}`}>{sm.label}</span>
            {task.inactivityFlagged && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 shrink-0 mt-0.5">⚠ Flagged</span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Developer: <strong className="text-slate-600 dark:text-slate-300">{developerName}</strong>
            &nbsp;·&nbsp;Task Monitor
          </p>
        </div>
      </div>

      {/* ── Decline abuse warning ──────────────────────────────────────────── */}
      {declineCount >= 3 && !isTerminal && (
        <div className="flex items-start gap-3 px-4 py-3 bg-orange-50 dark:bg-orange-900/20 border-l-4 border-orange-500 rounded-r-xl">
          <AlertCircle className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-orange-700 dark:text-orange-400">Repeated Decline Warning</p>
            <p className="text-xs text-orange-600 dark:text-orange-500 mt-0.5">
              You have declined {declineCount} report(s). Admin may override client decisions if declines appear unfounded. All decline reasons are recorded and reviewed.
            </p>
          </div>
        </div>
      )}

      {/* ── Tab Bar + Two-column layout ────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#0B1120] rounded-2xl border border-slate-200 dark:border-[#1F2937] shadow-sm">
        <div className="flex border-b border-slate-100 dark:border-[#1F2937] px-2 overflow-x-auto">
          {[
            { key:'overview',   icon:<LayoutDashboard className="w-4 h-4" />, label:'Overview' },
            { key:'reports',    icon:<FileBarChart2 className="w-4 h-4" />,   label:`Reports${reports.length > 0 ? ` (${reports.length})` : ''}`, dot: pendingReports > 0 },
            { key:'messages',   icon:<MessageCircle className="w-4 h-4" />,   label:'Messages' },
            { key:'support',    icon:<HelpCircle className="w-4 h-4" />,      label:'Support'  },
            ...(adminResolution || task.status === 'DISPUTED' || task.status === 'COMPLETED'
              ? [{ key:'resolution', icon:<CheckCircle2 className="w-4 h-4" />, label:'Resolution' }]
              : []),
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

        {/* ── Two-Column Layout ────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] divide-y xl:divide-y-0 xl:divide-x divide-slate-100 dark:divide-[#1F2937]">

          {/* ════════ LEFT: Tab Content ════════ */}
          <div className="min-w-0 p-6 flex flex-col gap-5">

            {/* ─ OVERVIEW ─ */}
            {tab === 'overview' && (
              <>
                {/* Progress */}
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Developer's Claimed Progress</p>
                  <div className="flex items-baseline gap-4 mb-2 flex-wrap">
                    <span className={`text-4xl font-black tabular-nums leading-none ${latestPct>=100?'text-emerald-600':latestPct>=60?'text-indigo-600':'text-amber-500'}`}>
                      {latestPct}<span className="text-lg font-bold">%</span>
                    </span>
                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-center">
                        <p className="text-2xl font-black text-slate-700 dark:text-slate-200 tabular-nums leading-none">{reports.length}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Reports</p>
                      </div>
                      {pendingReports > 0 && (
                        <div className="text-center">
                          <p className="text-2xl font-black text-amber-500 tabular-nums leading-none">{pendingReports}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Pending review</p>
                        </div>
                      )}
                      {declineCount > 0 && (
                        <div className="text-center">
                          <p className="text-2xl font-black text-rose-500 tabular-nums leading-none">{declineCount}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Declined</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-[#1F2937] rounded-full overflow-hidden">
                    <div className={`h-2.5 rounded-full transition-all duration-700 ${pColor(latestPct)}`} style={{ width:`${latestPct}%` }} />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Project Description</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {task.description
                      ? task.description.charAt(0).toUpperCase() + task.description.slice(1)
                      : 'No description provided.'}
                  </p>
                </div>

                {/* Skills */}
                {task.techSkills?.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Required Skills</p>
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
                {task.status === 'DISPUTED' && (
                  <div className="flex items-start gap-3 px-4 py-3.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-rose-700 dark:text-rose-400">Dispute Active — Under Admin Review</p>
                      <p className="text-xs text-rose-600 dark:text-rose-500 mt-0.5">
                        No payment will be made until a resolution is issued.
                        {task.disputeReason && <span className="block mt-1"><strong>Reason:</strong> {task.disputeReason}</span>}
                      </p>
                    </div>
                  </div>
                )}
                {task.status === 'COMPLETED' && (
                  <div className="flex items-start gap-3 px-4 py-3.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Project Completed</p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-0.5">The developer has been paid and the project is now closed.</p>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ─ REPORTS ─ */}
            {tab === 'reports' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Progress Reports</h3>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${reports.length > 0 ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'bg-slate-100 dark:bg-[#1E293B] text-slate-400'}`}>
                    {reports.length} {reports.length === 1 ? 'report' : 'reports'}
                  </span>
                </div>
                {reports.length === 0 ? (
                  <div className="py-12 text-center border-2 border-dashed border-slate-200 dark:border-[#1F2937] rounded-xl">
                    <FileBarChart2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No reports yet</p>
                    <p className="text-xs text-slate-400 mt-1">The developer hasn't submitted any progress reports yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {[...reports].sort((a,b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map((rep, i) => {
                      const cr = responseMap[rep._id?.toString()];
                      const isDeclineOpen_ = declineOpen === rep._id;
                      const busy = responding === rep._id;
                      return (
                        <div key={rep._id} className={`bg-white dark:bg-[#0B1120] border rounded-xl overflow-hidden ${isDeclineOpen_ ? 'border-rose-300 dark:border-rose-700' : 'border-slate-200 dark:border-[#1F2937]'}`}>
                          <div className="flex items-center justify-between px-4 py-3 bg-slate-50/60 dark:bg-[#1E293B]/60 border-b border-slate-100 dark:border-[#1F2937]">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-full flex items-center justify-center text-[10px] font-bold">
                                {reports.length - i}
                              </div>
                              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{fmtLong(rep.submittedAt)}</span>
                            </div>
                            {cr ? (
                              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${cr.decision==='ACCEPTED' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400'}`}>
                                {cr.decision==='ACCEPTED' ? '✓ You Accepted' : '✗ You Declined'}
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
                                Awaiting Your Response
                              </span>
                            )}
                          </div>
                          <div className="p-4">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="flex-1 h-1.5 bg-slate-100 dark:bg-[#1F2937] rounded-full overflow-hidden">
                                <div className={`h-1.5 rounded-full ${pColor(rep.completionPercent)}`} style={{ width:`${rep.completionPercent}%` }} />
                              </div>
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-300 tabular-nums w-10 text-right shrink-0">{rep.completionPercent}%</span>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{rep.description}</p>
                            {rep.evidenceUrls?.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {rep.evidenceUrls.map((url,ei) => (
                                  <a key={ei} href={url} target="_blank" rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline bg-indigo-50 dark:bg-indigo-900/20 px-2.5 py-1 rounded-lg">
                                    <ExternalLink className="w-3 h-3" />Evidence {ei+1}
                                  </a>
                                ))}
                              </div>
                            )}
                            {cr?.decision === 'DECLINED' && cr.declineReason && (
                              <div className="mt-3 px-3 py-2.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl">
                                <p className="text-[10px] font-bold text-rose-700 dark:text-rose-400 uppercase mb-1">Your Decline Reason</p>
                                <p className="text-xs text-rose-600 dark:text-rose-500">{cr.declineReason}</p>
                              </div>
                            )}
                            {rep.adminNote && (
                              <div className="mt-3 px-3 py-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                                <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase mb-1">Admin Note</p>
                                <p className="text-xs text-amber-800 dark:text-amber-300">{rep.adminNote}</p>
                              </div>
                            )}
                            {/* Action buttons */}
                            {!cr && !isTerminal && task.status !== 'DISPUTED' && (
                              isDeclineOpen_ ? (
                                <form onSubmit={e => handleDeclineSubmit(e, rep._id)} className="mt-4 space-y-3 border-t border-rose-200 dark:border-rose-800 pt-4">
                                  <div>
                                    <label className="block text-xs font-bold text-rose-700 dark:text-rose-400 mb-1.5">
                                      Why are you declining? <span className="font-normal text-rose-500">(min 20 chars)</span>
                                    </label>
                                    <textarea rows={3} value={declineReason}
                                      onChange={e => setDeclineReason(e.target.value)}
                                      placeholder="e.g. The delivered feature does not match the specification…"
                                      className="w-full px-3 py-2 text-xs border border-rose-300 dark:border-rose-700 dark:bg-[#1E293B] dark:text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300 resize-none bg-white" />
                                    <div className="flex justify-between mt-1">
                                      {declineErr ? <p className="text-[10px] text-rose-500">{declineErr}</p> : <span />}
                                      <p className={`text-[10px] font-bold ${declineReason.trim().length >= 20 ? 'text-emerald-600' : 'text-slate-400'}`}>
                                        {declineReason.trim().length >= 20 ? '✓ Valid' : `${Math.max(0, 20 - declineReason.trim().length)} more`}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <button type="button"
                                      onClick={() => { setDeclineOpen(null); setDeclineErr(''); setDeclineReason(''); }}
                                      className="flex-1 py-2 border border-slate-200 dark:border-[#1F2937] text-slate-600 dark:text-slate-400 text-xs font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E293B]">Cancel</button>
                                    <button type="submit" disabled={busy}
                                      className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
                                      {busy ? 'Submitting…' : 'Confirm Decline'}
                                    </button>
                                  </div>
                                </form>
                              ) : (
                                <div className="flex gap-2 mt-3">
                                  <button onClick={() => handleAccept(rep)} disabled={busy}
                                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
                                    {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                                    Accept Report
                                  </button>
                                  <button onClick={() => { setDeclineOpen(rep._id); setDeclineErr(''); setDeclineReason(''); }} disabled={busy}
                                    className="flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-[#1E293B] border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-400 text-xs font-bold rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors">
                                    <X className="w-3.5 h-3.5" /> Decline
                                  </button>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ─ MESSAGES ─ */}
            {tab === 'messages' && (
              <div className="flex flex-col overflow-hidden min-h-[520px] -m-6">
                <div className="flex items-center gap-3 px-5 py-3.5 border-b border-slate-100 dark:border-white/[0.07] shrink-0 bg-white dark:bg-white/[0.03]">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(developerName)}`}>
                    {initials(developerName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{developerName}</p>
                    <p className="text-xs text-slate-400">Developer · {task.title}</p>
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
                    const sid   = String(m.senderId?._id ?? m.senderId ?? '');
                    const myId  = String(user?.id || user?._id || '');
                    const devId = String(task.developerId?._id || task.developerId || '');
                    return sid && (sid === myId || (devId && sid === devId));
                  }).map(msg => {
                    const sid  = msg.senderId?._id ?? msg.senderId;
                    const myId = user?.id || user?._id;
                    const mine = Boolean(sid && myId && String(sid) === String(myId));
                    const sn   = msg.senderId?.name || (mine ? (user?.name || 'You') : developerName);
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
                              : 'bg-white dark:bg-violet-500/[0.12] border border-slate-200 dark:border-violet-500/20 text-slate-800 dark:text-slate-100 rounded-bl-[4px]'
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
                    Messaging becomes available once the task is in progress.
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

            {/* ─ SUPPORT (admin chat) ─ */}
            {tab === 'support' && (
              <div className="flex flex-col overflow-hidden min-h-[520px] -m-6">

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
                  {canRaise && task.status !== 'DISPUTED' && !isTerminal && (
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
                              ? 'bg-sky-600 text-white rounded-br-[4px]'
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
                    className="flex-1 px-4 py-2.5 text-sm border border-slate-200 dark:border-white/[0.1] rounded-xl bg-white dark:bg-white/[0.06] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400/25 focus:border-sky-500 disabled:opacity-60 transition-all"
                    autoComplete="off" />
                  <button type="submit" disabled={supportSending || !supportText.trim()}
                    className="w-9 h-9 shrink-0 flex items-center justify-center bg-sky-600 hover:bg-sky-500 active:scale-95 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                    {supportSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  </button>
                </form>
              </div>
            )}

            {/* ─ RESOLUTION ─ */}
            {tab === 'resolution' && (
              <div className="flex flex-col gap-5">
                {adminResolution && adminResolution.status === 'EXECUTED' ? (
                  <>
                    <div className="flex items-center gap-3 px-4 py-3.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Admin Resolution Executed</p>
                        <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-0.5">{fmtLong(adminResolution.resolvedAt)}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label:'Approved work',    value:`${adminResolution.approvedPercent}%`,    cls:'text-indigo-700 dark:text-indigo-400' },
                        { label:'Developer payout', value:`₹${(adminResolution.devPayout||0).toLocaleString('en-IN')}`, cls:'text-emerald-700 dark:text-emerald-400' },
                        { label:'Your refund',      value:`₹${(adminResolution.clientRefund||0).toLocaleString('en-IN')}`, cls:'text-blue-700 dark:text-blue-400' },
                        { label:'Platform fee',     value:`₹${(adminResolution.platformFee||0).toLocaleString('en-IN')}`, cls:'text-slate-600 dark:text-slate-400' },
                      ].map(k => (
                        <div key={k.label} className="bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-[#1F2937] rounded-xl p-4 text-center">
                          <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">{k.label}</p>
                          <p className={`text-lg font-extrabold ${k.cls}`}>{k.value}</p>
                        </div>
                      ))}
                    </div>
                    {adminResolution.reason && (
                      <div className="bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-[#1F2937] rounded-xl p-4">
                        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Admin Reason</p>
                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{adminResolution.reason}</p>
                      </div>
                    )}
                  </>
                ) : task.status === 'DISPUTED' ? (
                  <div className="flex flex-col items-center gap-4 py-12 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                      <ShieldAlert className="w-7 h-7 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-800 dark:text-slate-100">Dispute Under Admin Review</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                        Admin is examining all reports, messages, and evidence. A resolution will appear here once issued.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4 py-12 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#1E293B] flex items-center justify-center">
                      <CheckCircle2 className="w-7 h-7 text-slate-300 dark:text-slate-600" />
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">No resolution yet. This tab becomes active once admin issues a verdict.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ════════ RIGHT: Contract Details ════════ */}
          <div className="p-5 flex flex-col gap-5">

            {/* Contract Details */}
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Contract Details</p>
              <dl className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <Hash className="w-3.5 h-3.5" />Contract ID
                  </dt>
                  <dd className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono truncate">#{task._id?.toString().slice(-8).toUpperCase()}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <Banknote className="w-3.5 h-3.5" />Escrow (Total)
                  </dt>
                  <dd className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">₹{bid.toLocaleString('en-IN')}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <TimerIcon className="w-3.5 h-3.5" />Duration
                  </dt>
                  <dd className="text-xs font-bold text-slate-800 dark:text-slate-200">{task.duration || '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <Calendar className="w-3.5 h-3.5" />Posted
                  </dt>
                  <dd className="text-xs font-medium text-slate-600 dark:text-slate-400">{fmt(task.createdAt)}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <BarChart3 className="w-3.5 h-3.5" />Developer
                  </dt>
                  <dd className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[120px]">{developerName}</dd>
                </div>
                {declineCount > 0 && (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      <X className="w-3.5 h-3.5" />Declines
                    </dt>
                    <dd className={`text-xs font-extrabold tabular-nums ${declineCount >= 3 ? 'text-rose-600' : 'text-slate-600 dark:text-slate-400'}`}>{declineCount}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="border-t border-slate-100 dark:border-[#1F2937]" />

            {/* Quick nav */}
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Quick Navigation</p>
              <div className="space-y-1">
                {pendingReports > 0 && (
                  <button onClick={() => setTab('reports')}
                    className="w-full flex items-center gap-2 px-3 py-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl text-xs font-semibold text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors text-left">
                    <span className="w-5 h-5 rounded-full bg-amber-400 text-white text-[9px] flex items-center justify-center font-black shrink-0">{pendingReports}</span>
                    Report{pendingReports > 1 ? 's' : ''} awaiting review
                  </button>
                )}
                {canRaise && task.status !== 'DISPUTED' && !isTerminal && (
                  <button onClick={() => setTab('support')}
                    className="w-full flex items-center gap-2 px-3 py-2.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-colors text-left">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />Raise a Dispute
                  </button>
                )}
                <button onClick={() => setTab('messages')}
                  className="w-full flex items-center gap-2 px-3 py-2.5 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#1F2937] rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#374151] transition-colors text-left">
                  <MessageCircle className="w-3.5 h-3.5 shrink-0 text-indigo-500" />Message Developer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════ DISPUTE MODAL ═══════════════════ */}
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
              <button onClick={() => { setDisputeModal(false); setDispErr(''); setDispReason(''); }}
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
              <textarea rows={4} value={dispReason} onChange={e => setDispReason(e.target.value)}
                placeholder="Describe the issue clearly. What went wrong? What outcome are you expecting? (minimum 20 characters)"
                className="w-full px-4 py-3 text-sm border border-slate-200 dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400 resize-none transition-colors placeholder:text-slate-400" />
              <p className="text-xs text-slate-400">
                <span className={dispReason.trim().length >= 20 ? 'text-emerald-500 font-semibold' : ''}>{dispReason.trim().length}</span>/20 minimum characters
              </p>
              {dispErr && (
                <div className="flex items-center gap-2 px-3 py-2.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />{dispErr}
                </div>
              )}
            </div>
            <div className="flex gap-2.5 px-6 pb-6">
              <button onClick={() => { setDisputeModal(false); setDispErr(''); setDispReason(''); }}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-[#1E293B] hover:bg-slate-200 dark:hover:bg-[#374151] text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl transition-colors">
                Cancel
              </button>
              <button onClick={handleDispute} disabled={disputing || dispReason.trim().length < 20}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                {disputing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}Raise Dispute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



