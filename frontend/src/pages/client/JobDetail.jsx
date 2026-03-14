import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { tasksApi, messagesApi, monitoringApi, disputesApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  ChevronRight, MessageCircle, IndianRupee, Clock,
  CheckCircle2, Send, Loader2, AlertCircle, Calendar, TrendingUp,
  FileText, XCircle, ExternalLink, AlertTriangle, Building2, Mail,
  Briefcase, ShieldAlert, HelpCircle,
} from 'lucide-react';

// ── Helpers ──────────────────────────────────────────────────────────────────
const avatarBg = n => { const p=['bg-violet-500','bg-purple-500','bg-sky-500','bg-teal-500','bg-amber-500','bg-rose-500']; return p[(n?.charCodeAt(0)||0)%p.length]; };
const initials  = n => (n||'').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)||'?';
const fmt       = d => d ? new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : '—';
const fmtTime   = d => d ? new Date(d).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) : '';
function Sk({className=''}) { return <div className={`bg-slate-100 dark:bg-slate-700/50 animate-pulse rounded-xl ${className}`}/>; }

const SC = {
  OPEN:         { label:'Open',            badge:'bg-sky-50 text-sky-700 border-sky-200',           dot:'bg-sky-400'    },
  PAYMENT_HELD: { label:'Funded · Escrow', badge:'bg-amber-50 text-amber-700 border-amber-200',     dot:'bg-amber-400'  },
  IN_PROGRESS:  { label:'In Progress',     badge:'bg-indigo-50 text-indigo-700 border-indigo-200',  dot:'bg-indigo-500' },
  SUBMITTED:    { label:'Work Submitted',  badge:'bg-purple-50 text-purple-700 border-purple-200',  dot:'bg-purple-500' },
  COMPLETED:    { label:'Completed',       badge:'bg-emerald-50 text-emerald-700 border-emerald-200',dot:'bg-emerald-500'},
  DISPUTED:     { label:'Disputed',        badge:'bg-rose-50 text-rose-700 border-rose-200',         dot:'bg-rose-500'   },
  CANCELLED:    { label:'Cancelled',       badge:'bg-slate-50 text-slate-500 border-slate-200',      dot:'bg-slate-400'  },
};

const RS = {
  PENDING:  { label:'Pending Review',  cls:'bg-amber-100 text-amber-700',    dot:'bg-amber-400'   },
  REVIEWED: { label:'Reviewed',        cls:'bg-blue-100 text-blue-700',      dot:'bg-blue-500'    },
  FLAGGED:  { label:'Flagged',         cls:'bg-rose-100 text-rose-700',      dot:'bg-rose-500'    },
  ACCEPTED: { label:'Accepted ✓',      cls:'bg-emerald-100 text-emerald-700',dot:'bg-emerald-500' },
  DECLINED: { label:'Declined',        cls:'bg-red-100 text-red-700',        dot:'bg-red-500'     },
};

const TABS = ['Overview','Reports','Messages','Support'];

export default function JobDetail() {
  const { taskId } = useParams();
  const navigate   = useNavigate();
  const location   = useLocation();
  const { user }   = useAuth();

  const [task,        setTask]        = useState(null);
  const [reports,     setReports]     = useState([]);
  const [responseMap, setResponseMap] = useState({});
  const [resolution,  setResolution]  = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const initialTab = (() => {
    const queryTab = new URLSearchParams(location.search).get('tab');
    if (queryTab?.toLowerCase() === 'messages') return 'Messages';
    if (location.state?.tab) return location.state.tab;
    return 'Overview';
  })();
  const [tab,         setTab]         = useState(initialTab);

  // Messages
  const [messages,   setMessages]   = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [msgText,    setMsgText]    = useState('');
  const [sending,    setSending]    = useState(false);
  const bottomRef = useRef(null);
  const pollRef   = useRef(null);

  // Report review modal state
  const [reviewing,    setReviewing]    = useState(null);   // { reportId, decision }
  const [declineReason,setDeclineReason]= useState('');
  const [reviewLoading,setReviewLoading]= useState(false);
  const [reviewErr,    setReviewErr]    = useState('');

  // Dispute / cancel modal state
  const [disputing,      setDisputing]      = useState(false);
  const [disputeReason,  setDisputeReason]  = useState('');
  const [disputeErr,     setDisputeErr]     = useState('');
  const [disputeLoading, setDisputeLoading] = useState(false);

  // Support (admin) chat state
  const [supportMsgs,    setSupportMsgs]    = useState([]);
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportText,    setSupportText]    = useState('');
  const [supportSending, setSupportSending] = useState(false);
  const supportBottomRef = useRef(null);
  const supportPollRef   = useRef(null);

  // ── Load data ─────────────────────────────────────────────────────────────
  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      tasksApi.getById(taskId),
      monitoringApi.getDetail(taskId),
    ])
      .then(([taskRes, monRes]) => {
        setTask(taskRes.data);
        const d = monRes.data;
        setReports(d.reports || []);
        setResolution(d.adminResolution || null);
        const map = {};
        (d.clientResponses || []).forEach(cr => {
          map[String(cr.reportId?._id || cr.reportId)] = cr;
        });
        setResponseMap(map);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [taskId]);

  // Silent background refresh — no loading skeleton, used after user actions
  const silentRefresh = useCallback(() => {
    Promise.all([tasksApi.getById(taskId), monitoringApi.getDetail(taskId)])
      .then(([taskRes, monRes]) => {
        setTask(taskRes.data);
        const d = monRes.data;
        setReports(d.reports || []);
        setResolution(d.adminResolution || null);
        const map = {};
        (d.clientResponses || []).forEach(cr => {
          map[String(cr.reportId?._id || cr.reportId)] = cr;
        });
        setResponseMap(map);
      })
      .catch(() => {});
  }, [taskId]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const queryTab = new URLSearchParams(location.search).get('tab');
    if (queryTab?.toLowerCase() === 'messages') setTab('Messages');
  }, [location.search]);

  // ── Messages polling ──────────────────────────────────────────────────────
  const fetchMessages = useCallback(() =>
    messagesApi.getByTask(taskId).then(r => setMessages(r.data || [])).catch(() => {}),
  [taskId]);

  useEffect(() => {
    if (tab !== 'Messages') { clearInterval(pollRef.current); return; }
    setMsgLoading(true);
    fetchMessages().finally(() => setMsgLoading(false));
    pollRef.current = setInterval(fetchMessages, 8000);
    return () => clearInterval(pollRef.current);
  }, [tab, fetchMessages]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // ── Support chat polling ──────────────────────────────────────────────────
  const fetchSupport = useCallback(() =>
    messagesApi.getSupportMessages(taskId).then(r => setSupportMsgs(r.data || [])).catch(() => {}),
  [taskId]);

  useEffect(() => {
    if (tab !== 'Support') { clearInterval(supportPollRef.current); return; }
    setSupportLoading(true);
    fetchSupport().finally(() => setSupportLoading(false));
    supportPollRef.current = setInterval(fetchSupport, 8000);
    return () => clearInterval(supportPollRef.current);
  }, [tab, fetchSupport]);

  useEffect(() => {
    if (tab === 'Support') supportBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [supportMsgs, tab]);

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSend = async e => {
    e.preventDefault();
    const content = msgText.trim();
    if (!content || sending) return;
    const receiverId = task?.developerId?._id || task?.developerId;
    if (!receiverId) return;
    setSending(true);
    const temp = {
      _id: `opt-${Date.now()}`,
      senderId: { _id: user.id||user._id, name: user.name },
      message: content,
      createdAt: new Date().toISOString(),
    };
    setMessages(p => [...p, temp]);
    setMsgText('');
    try {
      const res = await messagesApi.send(taskId, receiverId, content);
      setMessages(p => p.map(m => m._id === temp._id ? (res.data||res) : m));
    } catch {
      setMessages(p => p.filter(m => m._id !== temp._id));
    } finally { setSending(false); }
  };

  // ── Open review modal ─────────────────────────────────────────────────────
  const openReview = (reportId, decision) => {
    setReviewing({ reportId, decision });
    setDeclineReason('');
    setReviewErr('');
  };

  // ── Submit accept/decline ─────────────────────────────────────────────────
  const submitReview = async () => {
    if (!reviewing) return;
    if (reviewing.decision === 'DECLINED' && declineReason.trim().length < 20)
      return setReviewErr('Decline reason must be at least 20 characters.');
    setReviewLoading(true);
    setReviewErr('');
    try {
      await monitoringApi.respondToReport(taskId, reviewing.reportId, {
        decision: reviewing.decision,
        declineReason: declineReason.trim() || undefined,
      });
      setReviewing(null);
      silentRefresh();
    } catch (e) {
      setReviewErr(e.message);
    } finally { setReviewLoading(false); }
  };

  // ── Raise dispute ─────────────────────────────────────────────────────────
  const handleDispute = async () => {
    if (disputeReason.trim().length < 5)
      return setDisputeErr('Please provide a reason (min 5 characters).');
    setDisputeLoading(true);
    setDisputeErr('');
    try {
      await disputesApi.raise(taskId, { reason: disputeReason });
      setDisputing(false);
      load();
    } catch (e) {
      setDisputeErr(e.message);
    } finally { setDisputeLoading(false); }
  };

  // ── Send support message ──────────────────────────────────────────────────
  const handleSendSupport = async e => {
    e.preventDefault();
    const content = supportText.trim();
    if (!content || supportSending) return;
    setSupportSending(true);
    const temp = { _id: `supp-${Date.now()}`, senderId: { _id: user?.id||user?._id, name: user?.name, role: 'CLIENT' }, message: content, createdAt: new Date().toISOString() };
    setSupportMsgs(prev => [...prev, temp]);
    setSupportText('');
    try {
      const res = await messagesApi.sendSupport(taskId, content);
      setSupportMsgs(prev => prev.map(m => m._id === temp._id ? (res.data||res) : m));
    } catch {
      setSupportMsgs(prev => prev.filter(m => m._id !== temp._id));
      setSupportText(content);
    } finally { setSupportSending(false); }
  };

  // ── Derived values ────────────────────────────────────────────────────────
  const st       = SC[task?.status] || SC.OPEN;
  const devName  = task?.developerId?.name || 'Developer';
  const devEmail = task?.developerId?.email || '';
  const canMsg   = task && ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED','COMPLETED','DISPUTED'].includes(task.status);

  // Highest accepted % across all accepted client responses
  const acceptedPct = reports.reduce((max, r) => {
    const cr = responseMap[String(r._id)];
    if (cr?.decision === 'ACCEPTED') return Math.max(max, r.completionPercent || 0);
    return max;
  }, 0);

  const pendingCount = reports.filter(r => !responseMap[String(r._id)]).length;

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading) return (
    <div className="max-w-5xl mx-auto space-y-4">
      <Sk className="h-8 w-32"/>
      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-3 space-y-3"><Sk className="h-40"/><Sk className="h-28"/></div>
        <div className="col-span-2"><Sk className="h-72"/></div>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center py-20 gap-4">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center">
        <AlertCircle className="w-7 h-7 text-rose-500"/>
      </div>
      <p className="text-slate-700 font-semibold">{error}</p>
      <Link to="/client/my-jobs" className="text-sm text-indigo-600 hover:underline">← My Jobs</Link>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* ── Header card ──────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className={`h-1 w-full ${st.dot}`} />
        <div className="px-6 py-4">
          <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
            <Link to="/client/my-jobs" className="hover:text-indigo-600 font-semibold transition-colors flex items-center gap-1">
              <Briefcase className="w-3 h-3" />My Jobs
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-slate-600 font-semibold truncate max-w-xs capitalize">{task?.title}</span>
          </nav>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 leading-tight capitalize">{task?.title}</h1>
              <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Posted {fmt(task?.createdAt)}
              </p>
            </div>
            <span className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${st.badge}`}>
              <span className={`w-2 h-2 rounded-full ${st.dot}`}/>{st.label}
            </span>
          </div>
        </div>
      </div>

      {/* ── Summary stat cards ───────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-3 hover:border-emerald-300 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
            <IndianRupee className="w-4.5 h-4.5 text-emerald-600"/>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Budget</p>
            <p className="text-sm font-extrabold text-emerald-700">Rs.{(task?.acceptedBidAmount||task?.budget)?.toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-3 hover:border-sky-300 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
            <Clock className="w-4.5 h-4.5 text-sky-500"/>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Duration</p>
            <p className="text-sm font-extrabold text-slate-800">{task?.duration || '—'}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-3 hover:border-indigo-300 transition-colors">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${acceptedPct>=100?'bg-emerald-100':'bg-indigo-100'}`}>
            <TrendingUp className={`w-4.5 h-4.5 ${acceptedPct>=100?'text-emerald-600':'text-indigo-500'}`}/>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Progress</p>
            <div className="flex items-center gap-2">
              <p className={`text-sm font-extrabold ${acceptedPct>=100?'text-emerald-600':'text-indigo-600'}`}>{acceptedPct}%</p>
              <div className="w-14 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-1.5 rounded-full transition-all ${acceptedPct>=100?'bg-emerald-500':acceptedPct>=50?'bg-indigo-500':'bg-amber-400'}`} style={{width:`${acceptedPct}%`}}/>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-3 hover:border-violet-300 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
            <Calendar className="w-4.5 h-4.5 text-violet-500"/>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Posted</p>
            <p className="text-sm font-extrabold text-slate-800">{fmt(task?.createdAt)}</p>
          </div>
        </div>
      </div>

      {/* ── System banners ───────────────────────────────────────────────── */}
      {task?.status === 'DISPUTED' && (
        <div className="flex items-center gap-3 px-4 py-3 bg-rose-50 border border-rose-200 rounded-2xl">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0"/>
          <div>
            <p className="text-sm font-bold text-rose-700">Dispute Active — Under Admin Review</p>
            <p className="text-xs text-rose-500 mt-0.5">Admin will review all reports and GitHub evidence before making a payment decision</p>
          </div>
        </div>
      )}
      {resolution?.status === 'EXECUTED' && (
        <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-2xl">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0"/>
          <div>
            <p className="text-sm font-bold text-emerald-700">Project Closed by Admin</p>
            <p className="text-xs text-emerald-600 mt-0.5">
              {resolution.approvedPercent}% work approved · Developer received Rs.{resolution.devPayout?.toLocaleString('en-IN')} · Your refund: Rs.{resolution.clientRefund?.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      )}

      {/* ── Tab container ────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#1F2937] shadow-sm overflow-hidden">

        {/* Tab bar */}
        <div className="flex border-b border-slate-100 dark:border-[#1F2937]">
          {TABS.map(t => (
            <button key={t} onClick={()=>setTab(t)}
              className={`relative flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-colors ${tab===t?'text-indigo-600':'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
              {t}
              {t==='Reports' && pendingCount>0 &&
                <span className="bg-amber-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">{pendingCount}</span>
              }
              {t==='Messages' && canMsg &&
                <MessageCircle className="w-3.5 h-3.5 opacity-60"/>
              }
              {t==='Support' &&
                <HelpCircle className="w-3.5 h-3.5 opacity-60"/>
              }
              {tab===t && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t"/>}
            </button>
          ))}
        </div>

        {/* ══════════════════════════════════════════════════
            TAB: Overview
        ══════════════════════════════════════════════════ */}
        {tab === 'Overview' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Left: Description + Skills + Progress + Dispute */}
              <div className="lg:col-span-2 space-y-5">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1.5">Project Description</p>
                  <p className="text-slate-600 text-sm leading-relaxed">{task?.description}</p>
                </div>
                {task?.techSkills?.length > 0 && (
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2">Required Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {task.techSkills.map(s => (
                        <span key={s} className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-bold px-3 py-1 rounded-lg">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Progress */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Work Progress (Client-Accepted)</p>
                    <span className="text-base font-extrabold text-indigo-600">{acceptedPct}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-700 ${
                        acceptedPct>=100?'bg-emerald-500':acceptedPct>=60?'bg-indigo-500':acceptedPct>=30?'bg-amber-500':'bg-rose-400'
                      }`}
                      style={{width:`${acceptedPct}%`}}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5">Progress updates only when you accept a work report. Developer cannot edit this.</p>
                </div>

                {['IN_PROGRESS','SUBMITTED','PAYMENT_HELD'].includes(task?.status) && (
                  <button onClick={()=>setDisputing(true)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-rose-600 border border-rose-200 rounded-xl hover:bg-rose-50 transition-colors">
                    <AlertTriangle className="w-4 h-4"/>Request Cancellation / Dispute
                  </button>
                )}
              </div>

              {/* Right: Developer card + Client (Posted By) card */}
              <div className="space-y-4">

                {/* Developer card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-4 pt-3.5 pb-2.5 bg-slate-50 border-b border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Assigned Developer</p>
                  </div>
                  {task?.developerId ? (
                    <div className="p-4 space-y-3">
                      <Link
                        to={`/client/developer/${task.developerId._id || task.developerId}`}
                        className="flex items-center gap-3 group hover:bg-indigo-50 -m-1 p-1 rounded-xl transition-colors"
                      >
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold shrink-0 ${avatarBg(devName)}`}>
                          {initials(devName)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{devName}</p>
                          {devEmail && <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 truncate"><Mail className="w-3 h-3 shrink-0"/>{devEmail}</p>}
                        </div>
                      </Link>
                    </div>
                  ) : (
                    <div className="p-4 text-center">
                      <p className="text-xs text-slate-400 font-semibold">No developer assigned yet</p>
                    </div>
                  )}
                </div>

                {/* Client / Posted By card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-4 pt-3.5 pb-2.5 bg-slate-50 border-b border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Posted By (Client)</p>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold shrink-0 ${avatarBg(user?.name)}`}>
                        {initials(user?.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 truncate"><Mail className="w-3 h-3 shrink-0"/>{user?.email}</p>
                      </div>
                    </div>
                    {(user?.company || user?.companyName) && (
                      <div className="flex items-center gap-2 text-xs text-slate-600 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2">
                        <Building2 className="w-3.5 h-3.5 text-indigo-400 shrink-0"/>
                        <span className="font-semibold">{user.company || user.companyName}</span>
                      </div>
                    )}
                    <div className="border-t border-slate-100 pt-3 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Budget</span>
                        <span className="font-bold text-emerald-600">Rs.{(task?.acceptedBidAmount||task?.budget)?.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Duration</span>
                        <span className="font-semibold text-slate-700">{task?.duration}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Posted</span>
                        <span className="font-semibold text-slate-600">{fmt(task?.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* ══════════════════════════════════════════════════
            TAB: Reports
        ══════════════════════════════════════════════════ */}
        {tab === 'Reports' && (
          <div className="p-6">
            {reports.length === 0 ? (
              <div className="flex flex-col items-center py-16 gap-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center">
                  <FileText className="w-7 h-7 text-slate-300"/>
                </div>
                <p className="text-slate-400 text-sm font-semibold">No work reports submitted yet</p>
                <p className="text-slate-300 text-xs text-center">
                  The developer will submit progress reports here.<br/>You can accept or decline each one.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                    {reports.length} Report{reports.length!==1?'s':''}
                  </p>
                  {pendingCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"/>
                      {pendingCount} awaiting your review
                    </span>
                  )}
                </div>
                {[...reports].sort((a,b)=>new Date(b.submittedAt)-new Date(a.submittedAt)).map((r,i) => {
                  const repNum = reports.length - i;
                  const rId = String(r._id);
                  const cr  = responseMap[rId];
                  const rs  = cr ? (cr.decision==='ACCEPTED' ? RS.ACCEPTED : RS.DECLINED) : RS[r.status] || RS.PENDING;
                  const hasResponded    = Boolean(cr);
                  const canReview = !hasResponded && ['IN_PROGRESS','SUBMITTED','PAYMENT_HELD'].includes(task?.status);
                  return (
                    <div key={r._id} className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
                      <div className="flex items-center justify-between gap-4 px-4 py-3 bg-white border-b border-slate-100 flex-wrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-extrabold text-indigo-700 shrink-0">
                            #{repNum}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-black text-indigo-600">{r.completionPercent}%</span>
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${rs.cls}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${rs.dot}`}/>{rs.label}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">{fmt(r.submittedAt)}</p>
                          </div>
                        </div>
                        {canReview && (
                          <div className="flex gap-2 shrink-0">
                            <button onClick={()=>openReview(r._id,'DECLINED')}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors">
                              <XCircle className="w-3.5 h-3.5"/> Decline
                            </button>
                            <button onClick={()=>openReview(r._id,'ACCEPTED')}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg shadow-sm transition-colors">
                              <CheckCircle2 className="w-3.5 h-3.5"/> Accept
                            </button>
                          </div>
                        )}
                        {hasResponded && (
                          <span className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${cr.decision==='ACCEPTED'?'bg-emerald-100 text-emerald-700':'bg-red-100 text-red-700'}`}>
                            {cr.decision==='ACCEPTED' ? <CheckCircle2 className="w-3.5 h-3.5"/> : <XCircle className="w-3.5 h-3.5"/>}
                            {cr.decision==='ACCEPTED' ? 'You accepted' : 'You declined'}
                          </span>
                        )}
                      </div>
                      <div className="px-4 py-3 space-y-2.5">
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-1.5 rounded-full transition-all duration-500 ${r.completionPercent>=100?'bg-emerald-500':r.completionPercent>=60?'bg-indigo-500':r.completionPercent>=30?'bg-amber-500':'bg-rose-400'}`}
                            style={{width:`${r.completionPercent}%`}}/>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{r.description}</p>
                        {r.evidenceUrls?.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-0.5">
                            {r.evidenceUrls.map((u,ei) => (
                              <a key={ei} href={u} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100 hover:bg-indigo-100 transition-colors">
                                <ExternalLink className="w-3 h-3"/> Evidence {ei+1}
                              </a>
                            ))}
                          </div>
                        )}
                        {cr?.declineReason && (
                          <div className="bg-red-50 border border-red-100 rounded-lg px-3 py-2.5">
                            <p className="text-[10px] font-bold text-red-600 uppercase tracking-wide mb-1">Your Decline Reason</p>
                            <p className="text-xs text-red-500 leading-relaxed">{cr.declineReason}</p>
                          </div>
                        )}
                        {r.adminNote && (
                          <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2.5">
                            <AlertCircle className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5"/>
                            <div>
                              <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wide mb-0.5">Admin Note</p>
                              <p className="text-xs text-blue-600 leading-relaxed">{r.adminNote}</p>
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
        )}

        {/* ══════════════════════════════════════════════════
            TAB: Messages
        ══════════════════════════════════════════════════ */}
        {tab === 'Messages' && (
          <div className="flex flex-col" style={{height:500}}>
            <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-100 dark:border-[#1F2937] bg-white dark:bg-white/[0.03] shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${avatarBg(devName)}`}>
                {initials(devName)}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{devName}</p>
                <p className="text-xs text-slate-400">Project messaging</p>
              </div>
            </div>

            {!canMsg ? (
              <div className="flex flex-col items-center justify-center flex-1 gap-2">
                <MessageCircle className="w-8 h-8 text-slate-200"/>
                <p className="text-xs text-slate-400 font-semibold">Messaging is available once the job is funded.</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-4 bg-white dark:bg-[#070f1f] space-y-2">
                  {msgLoading ? (
                    <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-slate-300"/></div>
                  ) : messages.length===0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-2">
                      <MessageCircle className="w-8 h-8 text-slate-200"/>
                      <p className="text-xs text-slate-400">No messages yet. Start the conversation!</p>
                    </div>
                  ) : messages.filter(m => {
                    const sid = String(m.senderId?._id ?? m.senderId ?? '');
                    const clientId = String(user?.id || user?._id || '');
                    const devId    = String(task?.developerId?._id || task?.developerId || '');
                    return sid && (sid === clientId || (devId && sid === devId));
                  }).map(msg => {
                    const mine = String(msg.senderId?._id ?? msg.senderId)===String(user?.id||user?._id);
                    const sn   = msg.senderId?.name || (mine ? user.name : devName);
                    return (
                      <div key={msg._id} className={`flex items-end gap-1.5 ${mine?'flex-row-reverse':'flex-row'}`}>
                        {!mine && (
                          <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-white text-[10px] font-bold ${avatarBg(sn)}`}>
                            {initials(sn)}
                          </div>
                        )}
                        <div className={`max-w-[75%] flex flex-col ${mine?'items-end':'items-start'}`}>
                          <div className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-sm break-words leading-relaxed ${mine?'bg-[#6366F1] text-white rounded-br-[4px]':'bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#1F2937] text-slate-800 dark:text-slate-100 rounded-bl-[4px]'}`}>
                            {msg.message}
                          </div>
                          <span className="text-[10px] text-slate-400 mt-0.5 px-1">{fmtTime(msg.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef}/>
                </div>
                <form onSubmit={handleSend} className="flex items-center gap-2 p-3.5 border-t border-slate-100 dark:border-[#1F2937] bg-white dark:bg-[#0e1c35] shrink-0">
                  <input
                    value={msgText} onChange={e=>setMsgText(e.target.value)} disabled={sending}
                    placeholder="Type a message…"
                    className="flex-1 px-3.5 py-2.5 text-sm border border-slate-200 dark:border-white/[0.1] rounded-xl bg-white dark:bg-white/[0.06] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400/25 focus:border-indigo-400 disabled:opacity-60 transition-all"
                  />
                  <button type="submit" disabled={sending || !msgText.trim()}
                    className="w-9 h-9 flex items-center justify-center bg-[#6366F1] hover:bg-indigo-500 active:scale-95 text-white rounded-xl transition-all disabled:opacity-40">
                    {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin"/> : <Send className="w-3.5 h-3.5"/>}
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════
            TAB: Support
        ══════════════════════════════════════════════════ */}
        {tab === 'Support' && (
          <div className="flex flex-col overflow-hidden" style={{height:500}}>

            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-100 dark:border-white/[0.07] shrink-0 bg-white dark:bg-white/[0.03]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#6366F1] flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">Admin Support</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Direct line to the platform team</p>
                </div>
              </div>
              {canMsg && task?.status !== 'DISPUTED' && (
                <button onClick={() => setDisputing(true)}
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
                      Payment issue, account help, or flagging a problem? Send a message and the admin team will reply here.
                    </p>
                  </div>
                </div>
              ) : supportMsgs.map(msg => {
                const sid  = msg.senderId?._id ?? msg.senderId;
                const myId = user?.id || user?._id;
                const mine = Boolean(sid && myId && String(sid) === String(myId));
                const isAdminMsg = (msg.senderId?.role || '').toUpperCase() === 'ADMIN';
                const sn   = msg.senderId?.name || (mine ? user?.name : 'Admin');
                const time = new Date(msg.createdAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
                return (
                  <div key={msg._id} className={`flex items-end gap-1.5 ${mine?'flex-row-reverse':'flex-row'}`}>
                    {!mine && (
                      <div className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center bg-[#6366F1] text-white mb-0.5">
                        <ShieldAlert className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <div className={`max-w-[78%] flex flex-col ${mine?'items-end':'items-start'}`}>
                      {isAdminMsg && <p className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 px-1 mb-0.5">Admin Support</p>}
                      <div className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-sm break-words whitespace-pre-wrap leading-relaxed ${
                        mine
                          ? 'bg-sky-600 text-white rounded-br-[4px]'
                          : 'bg-[#6366F1] text-white rounded-bl-[4px]'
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
            <form onSubmit={handleSendSupport} className="flex items-center gap-2.5 p-3.5 border-t border-slate-100 dark:border-[#1F2937] bg-white dark:bg-[#0e1c35] shrink-0">
              <input value={supportText} onChange={e => setSupportText(e.target.value)} disabled={supportSending}
                placeholder="Describe your issue to the platform team…"
                className="flex-1 px-4 py-2.5 text-sm border border-slate-200 dark:border-white/[0.1] rounded-xl bg-white dark:bg-white/[0.06] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400/25 focus:border-indigo-500 disabled:opacity-60 transition-all"
                autoComplete="off"
              />
              <button type="submit" disabled={supportSending || !supportText.trim()}
                className="w-9 h-9 shrink-0 flex items-center justify-center bg-[#6366F1] hover:bg-indigo-500 active:scale-95 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                {supportSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* ── Accept / Decline modal ──────────────────────────────────────────── */}
      {reviewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 border border-slate-200 dark:border-[#1F2937]">
            <h3 className={`text-lg font-extrabold ${reviewing.decision==='ACCEPTED'?'text-emerald-700 dark:text-emerald-400':'text-rose-700 dark:text-rose-400'}`}>
              {reviewing.decision==='ACCEPTED' ? '✅ Accept Work Report' : '❌ Decline Work Report'}
            </h3>
            {reviewing.decision==='ACCEPTED' ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                The progress bar will update. Payment remains locked in escrow — only admin can release it.
              </p>
            ) : (
              <>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Provide a clear reason so the developer knows what to improve. Minimum 20 characters.
                </p>
                <textarea
                  rows={4} value={declineReason} onChange={e=>setDeclineReason(e.target.value)}
                  placeholder="Explain what needs to be improved…"
                  className="w-full text-sm border border-slate-200 dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-slate-100 rounded-xl px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-rose-300 dark:focus:ring-rose-800 focus:border-rose-400 dark:placeholder:text-slate-500"
                />
                <p className="text-xs text-slate-400">{declineReason.length} / 20 chars minimum</p>
              </>
            )}
            {reviewErr && <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">{reviewErr}</p>}
            <div className="flex gap-3 pt-2">
              <button onClick={()=>setReviewing(null)} disabled={reviewLoading}
                className="flex-1 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#1F2937] dark:bg-[#1E293B] rounded-xl hover:bg-slate-50 dark:hover:bg-[#374151] transition-colors">
                Cancel
              </button>
              <button onClick={submitReview} disabled={reviewLoading}
                className={`flex-1 py-2.5 text-sm font-bold text-white rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2 ${reviewing.decision==='ACCEPTED'?'bg-emerald-500 hover:bg-emerald-600':'bg-rose-500 hover:bg-rose-600'}`}>
                {reviewLoading && <Loader2 className="w-4 h-4 animate-spin"/>}
                Confirm {reviewing.decision==='ACCEPTED' ? 'Acceptance' : 'Decline'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Dispute / Cancel modal ──────────────────────────────────────────── */}
      {disputing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-[#1F2937]">
            <div className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-slate-100 dark:border-[#1F2937]">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Raise a Dispute</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">This will escalate to admin review</p>
              </div>
              <button onClick={()=>{setDisputing(false);setDisputeErr('');setDisputeReason('');}} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-3">
                <p className="text-xs text-amber-700 dark:text-amber-400 font-medium leading-relaxed">
                  Raising a dispute will pause all project actions and trigger an admin review. All reports, messages, and evidence will be examined.
                </p>
              </div>
              <textarea
                rows={4} value={disputeReason} onChange={e=>setDisputeReason(e.target.value)}
                placeholder="Describe the issue clearly. What went wrong? (minimum 5 characters)"
                className="w-full text-sm border border-slate-200 dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-slate-100 rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400 transition-colors dark:placeholder:text-slate-500"
              />
              {disputeErr && <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">{disputeErr}</p>}
            </div>
            <div className="flex gap-2.5 px-6 pb-6">
              <button onClick={()=>{setDisputing(false);setDisputeErr('');setDisputeReason('');}} disabled={disputeLoading}
                className="flex-1 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#1E293B] hover:bg-slate-200 dark:hover:bg-[#374151] rounded-xl transition-colors disabled:opacity-50">
                Cancel
              </button>
              <button onClick={handleDispute} disabled={disputeLoading || disputeReason.trim().length < 5}
                className="flex-1 py-2.5 text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {disputeLoading && <Loader2 className="w-3.5 h-3.5 animate-spin"/>}
                Raise Dispute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
