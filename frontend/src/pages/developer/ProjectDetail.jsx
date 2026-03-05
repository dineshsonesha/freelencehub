import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tasksApi, messagesApi, monitoringApi, disputesApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  ChevronLeft, CheckCircle2, Send, Loader2, AlertCircle, Calendar,
  DollarSign, Clock, FileBarChart2, MessageCircle, ShieldAlert,
} from 'lucide-react';

const avatarBg = n => { const p=['bg-violet-500','bg-indigo-500','bg-sky-500','bg-teal-500','bg-amber-500','bg-rose-500']; return p[(n?.charCodeAt(0)||0)%p.length]; };
const initials = n => (n||'').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)||'?';
function Sk({className=''}) { return <div className={`bg-slate-100 animate-pulse rounded-xl ${className}`}/>; }

const PROGRESS_STEPS = [
  { key: 'OPEN',         label: 'Job Posted',    sub: 'Open for proposals' },
  { key: 'PAYMENT_HELD', label: 'Funded',         sub: 'Escrow secured' },
  { key: 'IN_PROGRESS',  label: 'In Progress',    sub: 'You are working on this' },
  { key: 'SUBMITTED',    label: 'Submitted',      sub: 'Awaiting client approval' },
  { key: 'COMPLETED',    label: 'Completed',      sub: 'Project done' },
];
const STATUS_INDEX = { OPEN:0, PAYMENT_HELD:1, IN_PROGRESS:2, SUBMITTED:3, COMPLETED:4, DISPUTED:2 };
const SC = {
  OPEN:         { label:'Open',            badge:'bg-sky-50 text-sky-700 border-sky-200',        dot:'bg-sky-400' },
  PAYMENT_HELD: { label:'Funded · Escrow', badge:'bg-amber-50 text-amber-700 border-amber-200',  dot:'bg-amber-400' },
  IN_PROGRESS:  { label:'In Progress',     badge:'bg-indigo-50 text-indigo-700 border-indigo-200', dot:'bg-indigo-500' },
  SUBMITTED:    { label:'Work Submitted',  badge:'bg-purple-50 text-purple-700 border-purple-200', dot:'bg-purple-500' },
  COMPLETED:    { label:'Completed',       badge:'bg-emerald-50 text-emerald-700 border-emerald-200', dot:'bg-emerald-500' },
  DISPUTED:     { label:'Disputed',        badge:'bg-rose-50 text-rose-700 border-rose-200',      dot:'bg-rose-500' },
};
const REP_STATUS = {
  PENDING:  { label:'Pending Review',   cls:'bg-amber-100 text-amber-700',    dot:'bg-amber-400' },
  REVIEWED: { label:'Reviewed',         cls:'bg-emerald-100 text-emerald-700', dot:'bg-emerald-500' },
  FLAGGED:  { label:'Flagged by Admin', cls:'bg-rose-100 text-rose-700',       dot:'bg-rose-500' },
};
const progressColor = p => p>=100?'bg-emerald-500':p>=60?'bg-indigo-500':p>=30?'bg-amber-500':'bg-rose-400';
const fmt = d => d ? new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : '—';
const fmtLong = d => d ? new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';

export default function ProjectDetail() {
  const { taskId } = useParams();
  const navigate   = useNavigate();
  const { user }   = useAuth();

  const [tab, setTab]     = useState('overview'); // overview | reports | messages
  const [task, setTask]   = useState(null);
  const [reports, setReports]         = useState([]);
  const [responseMap, setResponseMap] = useState({});
  const [adminResolution, setAdminResolution] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error,   setError]     = useState(null);

  // Report form
  const [form, setForm]         = useState({ completionPercent: 0, description: '', evidenceUrls: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitErr,  setSubmitErr]  = useState('');
  const [submitted,  setSubmitted]  = useState(false);

  // Dispute
  const [disputing, setDisputing]   = useState(false);
  const [disputeModal, setDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeErr, setDisputeErr] = useState('');
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);

  // Messages
  const [messages, setMessages]     = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [msgText, setMsgText]       = useState('');
  const [sending, setSending]       = useState(false);
  const bottomRef = useRef(null);
  const pollRef   = useRef(null);

  const loadData = useCallback(() => {
    setLoading(true);
    Promise.all([
      tasksApi.getById(taskId),
      monitoringApi.getDetail(taskId).catch(() => ({ data: {} })),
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

  // Poll messages when messages tab is active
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

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // ── Actions ──────────────────────────────────────────────────────────────
  const handleSend = async e => {
    e.preventDefault();
    const content = msgText.trim();
    if (!content || sending) return;
    const receiverId = task?.clientId?._id || task?.clientId;
    if (!receiverId) return;
    setSending(true);
    const temp = { _id:`opt-${Date.now()}`, senderId:{_id:user.id||user._id,name:user.name}, message:content, createdAt:new Date().toISOString() };
    setMessages(prev => [...prev, temp]);
    setMsgText('');
    try {
      const res = await messagesApi.send(taskId, receiverId, content);
      setMessages(prev => prev.map(m => m._id === temp._id ? (res.data || res) : m));
    } catch {
      setMessages(prev => prev.filter(m => m._id !== temp._id));
    } finally { setSending(false); }
  };

  const handleSubmitReport = async e => {
    e.preventDefault();
    setSubmitErr('');
    if (form.description.trim().length < 10) return setSubmitErr('Description must be at least 10 characters.');
    const evidenceUrls = form.evidenceUrls.split('\n').map(s => s.trim()).filter(Boolean);
    setSubmitting(true);
    try {
      await tasksApi.submitReport(taskId, { completionPercent: Number(form.completionPercent), description: form.description.trim(), evidenceUrls });
      setForm({ completionPercent: 0, description: '', evidenceUrls: '' });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 4000);
      loadData();
    } catch (err) { setSubmitErr(err.message); }
    finally { setSubmitting(false); }
  };

  const handleMarkComplete = async () => {
    if (!window.confirm('Submit task for client approval?')) return;
    try { await tasksApi.submit(taskId); loadData(); } catch (err) { alert(err.message); }
  };

  const handleRaiseDispute = async () => {
    if (!disputeReason.trim() || disputeReason.trim().length < 20)
      return setDisputeErr('Please provide a reason (at least 20 characters).');
    setDisputeSubmitting(true); setDisputeErr('');
    try {
      await disputesApi.raise(taskId, { reason: disputeReason.trim() });
      setDisputeModal(false); setDisputeReason('');
      loadData();
    } catch (err) { setDisputeErr(err.message); }
    finally { setDisputeSubmitting(false); }
  };

  // ── Derived ──────────────────────────────────────────────────────────────
  const currentStep = STATUS_INDEX[task?.status] ?? 0;
  const canReport   = task && ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(task.status);
  const canMessage  = task && ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED','COMPLETED'].includes(task.status);
  const canDispute  = task && ['PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED'].includes(task.status);
  const canComplete = task && ['PAYMENT_HELD','IN_PROGRESS'].includes(task.status);
  const st          = SC[task?.status] || SC.OPEN;
  const clientName  = task?.clientId?.name || 'Client';
  const acceptedPct = Math.max(0, ...Object.values(responseMap)
    .filter(cr => cr.decision === 'ACCEPTED')
    .map(cr => reports.find(r => r._id?.toString() === cr.reportId?.toString())?.completionPercent ?? 0));

  if (loading) return (
    <div className="max-w-5xl mx-auto space-y-4">
      <Sk className="h-9 w-48"/><Sk className="h-10 w-full"/><Sk className="h-64 w-full"/>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center py-20 gap-4">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center">
        <AlertCircle className="w-7 h-7 text-rose-500"/>
      </div>
      <p className="text-slate-700 font-semibold">{error}</p>
      <button onClick={() => navigate('/developer/active-projects')} className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
        <ChevronLeft className="w-4 h-4"/>Active Projects
      </button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => navigate('/developer/active-projects')}
          className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-500 hover:text-slate-800 hover:border-slate-300 transition-all shadow-sm">
          <ChevronLeft className="w-4 h-4"/> Active Projects
        </button>
        <h1 className="flex-1 min-w-0 text-lg font-extrabold text-slate-900 dark:text-slate-100 truncate">{task?.title}</h1>
        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border shrink-0 ${st.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`}/>{st.label}
        </span>
      </div>

      {/* Admin resolution banner */}
      {adminResolution?.status === 'EXECUTED' && (
        <div className="flex flex-wrap items-center gap-4 px-5 py-4 bg-indigo-600 rounded-2xl text-white">
          <CheckCircle2 className="w-5 h-5 shrink-0"/>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold">Admin Final Resolution Executed</p>
            {adminResolution.reason && <p className="text-indigo-200 text-xs mt-0.5">"{adminResolution.reason}"</p>}
          </div>
          <div className="flex gap-4 shrink-0 text-center">
            <div><p className="text-[10px] text-indigo-200">Approved</p><p className="text-lg font-black">{adminResolution.approvedPercent}%</p></div>
            <div><p className="text-[10px] text-indigo-200">Payout</p><p className="text-lg font-black">₹{(adminResolution.devPayout||0).toLocaleString('en-IN')}</p></div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        {[
          { key:'overview', icon:<FileBarChart2 className="w-3.5 h-3.5"/>, label:'Overview' },
          { key:'reports',  icon:<FileBarChart2 className="w-3.5 h-3.5"/>, label:`Reports ${reports.length > 0 ? `(${reports.length})` : ''}` },
          { key:'messages', icon:<MessageCircle className="w-3.5 h-3.5"/>, label:'Messages' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t.key
                ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ──────────────────────────────────────────────────── */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Left */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 mb-2">{task?.title}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{task?.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-4 border border-emerald-100 dark:border-emerald-800 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0"><DollarSign className="w-4 h-4 text-emerald-600"/></div>
                <div><p className="text-[10px] text-emerald-600/80 uppercase tracking-wider font-bold">Your Bid</p>
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100">₹{(task?.acceptedBidAmount||task?.budget)?.toLocaleString()}</p></div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0"><Clock className="w-4 h-4 text-slate-500"/></div>
                <div><p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Duration</p>
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100">{task?.duration}</p></div>
              </div>
              <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl p-4 border border-indigo-100 dark:border-indigo-800 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 ${avatarBg(clientName)}`}>{initials(clientName)}</div>
                <div><p className="text-[10px] text-indigo-500/70 uppercase tracking-wider font-bold">Client</p>
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100 truncate max-w-[100px]">{clientName}</p></div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0"><Calendar className="w-4 h-4 text-slate-500"/></div>
                <div><p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Posted</p>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{fmt(task?.createdAt)}</p></div>
              </div>
            </div>

            {task?.techSkills?.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
                <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-3">Required Skills</p>
                <div className="flex flex-wrap gap-2">
                  {task.techSkills.map(s=>(
                    <span key={s} className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800 text-xs font-bold px-3 py-1 rounded-lg">{s}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Quick actions */}
            <div className="flex flex-wrap gap-2">
              {canComplete && (
                <button onClick={handleMarkComplete}
                  className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors">
                  <CheckCircle2 className="w-4 h-4"/> Mark Work Complete
                </button>
              )}
              {canReport && (
                <button onClick={() => setTab('reports')}
                  className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors">
                  <FileBarChart2 className="w-4 h-4"/> Submit Progress Report
                </button>
              )}
              {canDispute && (
                <button onClick={() => setDisputeModal(true)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors">
                  <ShieldAlert className="w-4 h-4"/> Raise Dispute
                </button>
              )}
            </div>

            {task?.status === 'DISPUTED' && (
              <div className="flex items-start gap-2 px-4 py-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5"/>
                <p className="text-xs text-rose-700 dark:text-rose-400"><strong>Dispute active.</strong> Admin is reviewing. Await resolution before any further action.</p>
              </div>
            )}
            {task?.status === 'COMPLETED' && (
              <div className="flex items-start gap-2 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5"/>
                <p className="text-xs text-emerald-700 dark:text-emerald-400"><strong>Task completed.</strong> Payment has been released to your wallet.</p>
              </div>
            )}
          </div>

          {/* Right – Progress tracker */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-5 py-4">
                <h3 className="text-sm font-bold text-white">Project Progress</h3>
                <p className="text-indigo-200 text-xs mt-0.5">Accepted: {acceptedPct}% of work approved</p>
              </div>
              <div className="px-5 pt-4 pb-2">
                <div className="flex justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                  <span>Client-approved progress</span><span>{acceptedPct}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-2.5 rounded-full transition-all duration-700 ${progressColor(acceptedPct)}`} style={{width:`${acceptedPct}%`}}/>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Progress reflects client-accepted reports only</p>
              </div>
              <div className="p-5 pt-2">
                {PROGRESS_STEPS.map((step, idx) => {
                  const done=idx<currentStep, active=idx===currentStep, isLast=idx===PROGRESS_STEPS.length-1;
                  return (
                    <div key={step.key} className="flex gap-3 relative">
                      {!isLast&&<div className={`absolute left-[15px] top-7 w-0.5 h-10 transition-all ${done?'bg-indigo-400':'bg-slate-100 dark:bg-slate-700'}`}/>}
                      <div className={`mt-1 shrink-0 w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 transition-all ${
                        done   ?'bg-indigo-600 border-indigo-600 shadow-md shadow-indigo-200':
                        active ?'bg-white dark:bg-slate-800 border-indigo-500 ring-4 ring-indigo-50':
                                'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700'}`}>
                        {done  ?<CheckCircle2 className="w-4 h-4 text-white"/>:
                         active?<div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"/>:
                                <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-600"/>}
                      </div>
                      <div className="pb-10 last:pb-3">
                        <p className={`text-sm font-bold leading-tight ${done||active?'text-slate-900 dark:text-slate-100':'text-slate-300 dark:text-slate-600'}`}>{step.label}</p>
                        <p className={`text-xs mt-0.5 ${done||active?'text-slate-500 dark:text-slate-400':'text-slate-300 dark:text-slate-600'}`}>{step.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── REPORTS TAB ──────────────────────────────────────────────────── */}
      {tab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* History */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Report History</h2>
                  <p className="text-[10px] text-slate-400 mt-0.5">Visible to client &amp; admin</p>
                </div>
                <span className="text-xs font-bold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-full">{reports.length}</span>
              </div>
              {reports.length === 0 ? (
                <div className="py-12 text-center px-5">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <FileBarChart2 className="w-5 h-5 text-indigo-400"/>
                  </div>
                  <p className="text-sm font-medium text-slate-500">No reports yet</p>
                  <p className="text-xs text-slate-400 mt-1">Submit your first update →</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-700 max-h-[520px] overflow-y-auto">
                  {reports.map(rep => {
                    const s = REP_STATUS[rep.status] || REP_STATUS.PENDING;
                    const cr = responseMap[rep._id?.toString()];
                    return (
                      <div key={rep._id} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] text-slate-500 font-medium">{fmtLong(rep.submittedAt)}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div className={`h-1.5 rounded-full ${progressColor(rep.completionPercent)}`} style={{width:`${rep.completionPercent}%`}}/>
                          </div>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums w-8 text-right">{rep.completionPercent}%</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">{rep.description}</p>
                        {rep.evidenceUrls?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {rep.evidenceUrls.map((url,i)=>(
                              <a key={i} href={url} target="_blank" rel="noreferrer"
                                className="text-[10px] text-indigo-600 hover:underline truncate max-w-[140px]">Evidence {i+1}</a>
                            ))}
                          </div>
                        )}
                        {!cr && (
                          <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-amber-50 border border-amber-200 rounded-lg">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-400"/>
                            <span className="text-[10px] font-semibold text-amber-700">Awaiting Client</span>
                          </div>
                        )}
                        {cr?.decision === 'ACCEPTED' && (
                          <div className="mt-2 flex items-center gap-1 px-2 py-1 bg-emerald-50 border border-emerald-200 rounded-lg">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"/>
                            <span className="text-[10px] font-semibold text-emerald-700">Client Accepted</span>
                          </div>
                        )}
                        {cr?.decision === 'DECLINED' && (
                          <div className="mt-2 px-3 py-2 bg-rose-50 border border-rose-200 rounded-lg">
                            <div className="flex items-center gap-1 mb-0.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-rose-500"/>
                              <span className="text-[10px] font-bold text-rose-700">Client Declined</span>
                            </div>
                            {cr.declineReason && <p className="text-[10px] text-rose-600 leading-relaxed">{cr.declineReason}</p>}
                          </div>
                        )}
                        {rep.adminNote && (
                          <div className="mt-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                            <p className="text-[10px] font-bold text-amber-700 uppercase mb-0.5">Admin Note</p>
                            <p className="text-[10px] text-amber-800">{rep.adminNote}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Submit form */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-4">
                <h2 className="text-sm font-bold text-white">Submit Progress Report</h2>
                <p className="text-indigo-200 text-xs mt-0.5">Saved to database — client and admin can view all reports</p>
              </div>
              {!canReport ? (
                <div className="p-8 text-center">
                  <p className="text-slate-500 text-sm font-medium">Reports require an active funded task.</p>
                  <p className="text-xs text-slate-400 mt-1">Current status: {task?.status}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReport} className="p-5 space-y-5">
                  {submitted && (
                    <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm font-semibold">
                      <CheckCircle2 className="w-4 h-4 shrink-0"/>
                      Report submitted! Client and admin have been notified.
                    </div>
                  )}
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completion %</label>
                      <span className={`text-3xl font-black ${form.completionPercent>=100?'text-emerald-600':form.completionPercent>=50?'text-indigo-600':'text-amber-600'}`}>
                        {form.completionPercent}<span className="text-sm font-bold">%</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
                      <div className={`h-2 rounded-full transition-all ${progressColor(form.completionPercent)}`} style={{width:`${form.completionPercent}%`}}/>
                    </div>
                    <input type="range" min={0} max={100} step={5} value={form.completionPercent}
                      onChange={e => setForm(f=>({...f,completionPercent:+e.target.value}))}
                      className="w-full accent-indigo-600 cursor-pointer"/>
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1 select-none">
                      <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Description <span className="text-rose-400">*</span>
                      <span className="ml-2 text-slate-400 normal-case font-normal">min 10 chars</span>
                    </label>
                    <textarea rows={5} value={form.description}
                      onChange={e=>setForm(f=>({...f,description:e.target.value}))}
                      placeholder="What did you complete? Any blockers? Plan for next phase…"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-400 resize-none leading-relaxed"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Evidence Links <span className="text-slate-400 normal-case font-normal">(optional, one per line)</span>
                    </label>
                    <textarea rows={2} value={form.evidenceUrls}
                      onChange={e=>setForm(f=>({...f,evidenceUrls:e.target.value}))}
                      placeholder="https://github.com/your-pr&#10;https://figma.com/your-design"
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-400 resize-none font-mono"/>
                  </div>
                  {submitErr && (
                    <div className="flex items-center gap-2 px-3.5 py-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-600 text-sm">
                      <AlertCircle className="w-4 h-4 shrink-0"/>{submitErr}
                    </div>
                  )}
                  <button type="submit" disabled={submitting}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white text-sm font-bold rounded-xl transition-all shadow-sm">
                    {submitting
                      ?<><Loader2 className="w-4 h-4 animate-spin"/> Saving…</>
                      :<><Send className="w-4 h-4"/> Submit Report</>}
                  </button>
                </form>
              )}
            </div>

            {/* Mark complete / dispute */}
            {task && (
              <div className="mt-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">Task Actions</h3>
                <div className="flex flex-wrap gap-2.5">
                  {canComplete && (
                    <button onClick={handleMarkComplete}
                      className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors">
                      <CheckCircle2 className="w-4 h-4"/> Mark Work Complete
                    </button>
                  )}
                  {canDispute && (
                    <button onClick={() => setDisputeModal(true)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors">
                      <ShieldAlert className="w-4 h-4"/> Raise Dispute
                    </button>
                  )}
                  {canMessage && (
                    <button onClick={() => setTab('messages')}
                      className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition-colors">
                      <MessageCircle className="w-4 h-4"/> Message Client
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MESSAGES TAB ──────────────────────────────────────────────────── */}
      {tab === 'messages' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col overflow-hidden" style={{height:560}}>
          <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 shrink-0">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ring-2 ring-white/30 ${avatarBg(clientName)}`}>{initials(clientName)}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">{clientName}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_4px_#4ade80]"/>
                <span className="text-[11px] text-emerald-300 font-medium">Client</span>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
            {msgLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-slate-300"/></div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-slate-400 opacity-40"/>
                </div>
                <p className="text-xs text-center text-slate-400 dark:text-slate-500">No messages yet.<br/>Start a conversation!</p>
              </div>
            ) : messages.map(msg => {
              const sid  = msg.senderId?._id ?? msg.senderId;
              const myId = user?.id || user?._id;
              const mine = Boolean(sid && myId && String(sid) === String(myId));
              const sn   = msg.senderId?.name || (mine ? user.name : clientName);
              const time = new Date(msg.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
              return (
                <div key={msg._id} className={`flex items-end gap-1.5 ${mine?'flex-row-reverse':'flex-row'}`}>
                  {!mine&&<div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-white text-[10px] font-bold mb-0.5 ${avatarBg(sn)}`}>{initials(sn)}</div>}
                  <div className={`max-w-[78%] flex flex-col ${mine?'items-end':'items-start'}`}>
                    <div className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-sm break-words whitespace-pre-wrap leading-relaxed ${
                      mine?'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-br-[4px]'
                          :'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-100 rounded-bl-[4px]'
                    }`}>{msg.message}</div>
                    <div className={`flex items-center gap-1 mt-0.5 px-1 ${mine?'flex-row-reverse':''}`}>
                      <span className={`text-[10px] ${mine?'text-indigo-300':'text-slate-400 dark:text-slate-500'}`}>{time}</span>
                      {mine&&<CheckCircle2 className="w-3 h-3 text-indigo-300"/>}
                    </div>
                  </div>
                  {mine&&<div className="w-7 shrink-0"/>}
                </div>
              );
            })}
            <div ref={bottomRef}/>
          </div>

          {!canMessage ? (
            <div className="px-4 py-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 text-center text-xs text-slate-400">
              Messaging available once the job is funded.
            </div>
          ) : (
            <form onSubmit={handleSend} className="flex items-center gap-2 p-3.5 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 shrink-0">
              <input value={msgText} onChange={e=>setMsgText(e.target.value)} disabled={sending}
                placeholder="Type a message…"
                className="flex-1 px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/25 focus:border-indigo-400 disabled:opacity-60 transition-all"
                autoComplete="off"/>
              <button type="submit" disabled={sending||!msgText.trim()}
                className="w-9 h-9 shrink-0 flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                {sending?<Loader2 className="w-3.5 h-3.5 animate-spin"/>:<Send className="w-3.5 h-3.5"/>}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Dispute modal */}
      {disputeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-amber-600"/>
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Raise a Dispute</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">This will escalate to admin review</p>
              </div>
            </div>
            <textarea rows={4} value={disputeReason} onChange={e=>setDisputeReason(e.target.value)}
              placeholder="Describe the issue clearly (min 20 characters)…"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400 resize-none"/>
            <p className="text-[11px] text-slate-400">{disputeReason.trim().length}/20 min characters</p>
            {disputeErr && (
              <div className="flex items-center gap-2 px-3 py-2 bg-rose-50 border border-rose-200 rounded-xl text-rose-600 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0"/>{disputeErr}
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <button onClick={()=>{setDisputeModal(false);setDisputeErr('');setDisputeReason('');}}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl transition-colors">
                Cancel
              </button>
              <button onClick={handleRaiseDispute} disabled={disputeSubmitting}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-sm font-bold rounded-xl transition-colors">
                {disputeSubmitting?'Submitting…':'Raise Dispute'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

