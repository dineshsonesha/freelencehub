import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { tasksApi, disputesApi, monitoringApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

const fmt = d =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
const today = () => new Date().toISOString().slice(0, 10);

const REPORT_STATUS = {
  PENDING:  { label: 'Pending Review',  cls: 'bg-amber-100 text-amber-700',    dot: 'bg-amber-400'   },
  REVIEWED: { label: 'Reviewed',        cls: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  FLAGGED:  { label: 'Flagged by Admin',cls: 'bg-rose-100 text-rose-700',       dot: 'bg-rose-500'    },
};

const TASK_STATUS = {
  PAYMENT_HELD: { label: 'Funded — Ready to Start', cls: 'bg-amber-100 text-amber-700'   },
  IN_PROGRESS:  { label: 'In Progress',              cls: 'bg-indigo-100 text-indigo-700' },
  SUBMITTED:    { label: 'Submitted — Awaiting Approval',cls: 'bg-purple-100 text-purple-700' },
  DISPUTED:     { label: 'Disputed — Under Admin Review',cls: 'bg-rose-100 text-rose-700' },
  COMPLETED:    { label: 'Completed',                cls: 'bg-emerald-100 text-emerald-700'},
};

const progressColor = pct =>
  pct >= 100  ? 'bg-emerald-500'
  : pct >= 60 ? 'bg-indigo-500'
  : pct >= 30 ? 'bg-amber-500'
  : 'bg-rose-400';

export default function ProjectReport() {
  const { taskId } = useParams();
  const navigate   = useNavigate();
  const { user }   = useAuth();
  const isDev      = user?.role?.toUpperCase() === 'DEVELOPER';

  const [task,          setTask]          = useState(null);
  const [taskErr,       setTaskErr]       = useState('');
  const [reports,       setReports]       = useState([]);
  const [responseMap,   setResponseMap]   = useState({});
  const [adminResolution, setAdminResolution] = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [form,       setForm]       = useState({ completionPercent: 0, description: '', evidenceUrls: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitErr,  setSubmitErr]  = useState('');
  const [submitted,  setSubmitted]  = useState(false);
  const [disputing,  setDisputing]  = useState(false);

  const loadReports = useCallback(() => {
    setLoading(true);
    monitoringApi.getDetail(taskId)
      .then(r => {
        const d = r.data;
        setTask(d.task || null);
        setReports(d.reports || []);
        setAdminResolution(d.adminResolution || null);
        const map = {};
        (d.clientResponses || []).forEach(cr => { map[cr.reportId?.toString()] = cr; });
        setResponseMap(map);
      })
      .catch(e => setTaskErr(e.message))
      .finally(() => setLoading(false));
  }, [taskId]);

  useEffect(() => { loadReports(); }, [loadReports]);

  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitErr('');
    if (form.description.trim().length < 10)
      return setSubmitErr('Description must be at least 10 characters.');
    const evidenceUrls = form.evidenceUrls.split('\n').map(s => s.trim()).filter(Boolean);
    setSubmitting(true);
    try {
      await tasksApi.submitReport(taskId, {
        completionPercent: Number(form.completionPercent),
        description: form.description.trim(),
        evidenceUrls,
      });
      setForm({ completionPercent: 0, description: '', evidenceUrls: '' });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 4000);
      loadReports();
    } catch (err) {
      setSubmitErr(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDispute = async () => {
    if (!window.confirm('Raise a formal dispute? This escalates to admin. Confirm?')) return;
    setDisputing(true);
    try {
      await disputesApi.raise(taskId);
      const r = await tasksApi.getById(taskId);
      setTask(r.data);
    } catch (err) {
      alert(err.message);
    } finally {
      setDisputing(false);
    }
  };

  const canReport  = task && ['PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED'].includes(task.status);
  const latestPct  = reports[0]?.completionPercent ?? 0;
  const tsInfo     = TASK_STATUS[task?.status] || { label: task?.status?.replace(/_/g, ' ') || '', cls: 'bg-slate-100 text-slate-600' };

  return (
    <div className="max-w-6xl mx-auto space-y-5 animate-fade-in">

      {/* Banner */}
      <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)}
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors flex-shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <div>
              <p className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest mb-0.5">Progress Reporting</p>
              <h1 className="text-base font-bold leading-tight">{task?.title || 'Loading…'}</h1>
              {task && <p className="text-indigo-200 text-xs mt-0.5">Client: {task.clientId?.name}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {task && <span className={`text-xs font-bold px-3 py-1 rounded-full ${tsInfo.cls}`}>{tsInfo.label}</span>}
            <div className="text-right bg-white/10 rounded-xl px-3 py-2">
              <p className="text-indigo-200 text-[10px]">Latest</p>
              <p className="text-xl font-black leading-none">{latestPct}<span className="text-sm">%</span></p>
            </div>
          </div>
        </div>
        <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
          <div className={`h-2 rounded-full transition-all duration-700 ${progressColor(latestPct)}`}
            style={{ width: `${latestPct}%` }}/>
        </div>
        {taskErr && <p className="text-rose-200 text-xs mt-2">{taskErr}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* LEFT — report history */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm h-full overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-800">Report History</h2>
                <p className="text-[10px] text-slate-400 mt-0.5">Persisted on server — visible to client &amp; admin</p>
              </div>
              <span className="text-xs font-bold bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full">{reports.length}</span>
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"/>
              </div>
            ) : reports.length === 0 ? (
              <div className="py-12 text-center px-5">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
                <p className="text-sm font-medium text-slate-500">No reports yet</p>
                <p className="text-xs text-slate-400 mt-1">Submit your first update ↓</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
                {reports.map(rep => {
                  const s = REPORT_STATUS[rep.status] || REPORT_STATUS.PENDING;
                  return (
                    <div key={rep._id} className="p-4 hover:bg-slate-50/80 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${s.dot}`}/>
                          <span className="text-[10px] text-slate-500 font-medium">{fmt(rep.submittedAt)}</span>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-1.5 rounded-full ${progressColor(rep.completionPercent)}`}
                            style={{ width: `${rep.completionPercent}%` }}/>
                        </div>
                        <span className="text-xs font-bold text-slate-700 tabular-nums w-8 text-right">{rep.completionPercent}%</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{rep.description}</p>
                      {rep.evidenceUrls?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {rep.evidenceUrls.map((url, i) => (
                            <a key={i} href={url} target="_blank" rel="noreferrer"
                              className="text-[10px] text-indigo-600 hover:underline truncate max-w-[140px]">
                              Evidence {i+1}
                            </a>
                          ))}
                        </div>
                      )}
                      {/* Client response badge */}
                      {(() => {
                        const cr = responseMap[rep._id?.toString()];
                        if (!cr) return (
                          <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-amber-50 border border-amber-200 rounded-lg">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-400"/>
                            <span className="text-[10px] font-semibold text-amber-700">Awaiting Client Response</span>
                          </div>
                        );
                        if (cr.decision === 'ACCEPTED') return (
                          <div className="mt-2 flex items-center gap-1 px-2 py-1 bg-emerald-50 border border-emerald-200 rounded-lg">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"/>
                            <span className="text-[10px] font-semibold text-emerald-700">Client Accepted</span>
                          </div>
                        );
                        return (
                          <div className="mt-2 px-3 py-2 bg-rose-50 border border-rose-200 rounded-lg">
                            <div className="flex items-center gap-1 mb-0.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-rose-500"/>
                              <span className="text-[10px] font-bold text-rose-700">Client Declined</span>
                            </div>
                            {cr.declineReason && <p className="text-[10px] text-rose-600 leading-relaxed">{cr.declineReason}</p>}
                          </div>
                        );
                      })()}
                      {rep.adminNote && (
                        <div className="mt-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-[10px] font-bold text-amber-700 uppercase mb-0.5">Admin Note</p>
                          <p className="text-xs text-amber-800">{rep.adminNote}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — submit + actions */}
        <div className="lg:col-span-3 space-y-4">

          {/* Report form */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-4">
              <h2 className="text-sm font-bold text-white">Submit Progress Report</h2>
              <p className="text-indigo-200 text-xs mt-0.5">Saved to database — client and admin can view all reports</p>
            </div>

            {!isDev ? (
              <p className="text-slate-500 text-sm p-8 text-center">Only the assigned developer can submit reports.</p>
            ) : !canReport ? (
              <div className="p-8 text-center">
                <p className="text-slate-500 text-sm font-medium">Reports require an active task.</p>
                <p className="text-xs text-slate-400 mt-1">Status: {task?.status}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-5">
                {submitted && (
                  <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm font-semibold">
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                    </svg>
                    Report submitted and saved! Client and admin have been notified.
                  </div>
                )}

                {/* Completion % */}
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completion %</label>
                    <span className={`text-3xl font-black ${form.completionPercent >= 100 ? 'text-emerald-600' : form.completionPercent >= 50 ? 'text-indigo-600' : 'text-amber-600'}`}>
                      {form.completionPercent}<span className="text-sm font-bold">%</span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
                    <div className={`h-2 rounded-full transition-all ${progressColor(form.completionPercent)}`}
                      style={{ width: `${form.completionPercent}%` }}/>
                  </div>
                  <input type="range" min={0} max={100} step={5} value={form.completionPercent}
                    onChange={e => setForm(f => ({ ...f, completionPercent: +e.target.value }))}
                    className="w-full accent-indigo-600 cursor-pointer"/>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 select-none">
                    <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Description <span className="text-rose-400">*</span>
                    <span className="ml-2 text-slate-400 normal-case font-normal">min 10 chars</span>
                  </label>
                  <textarea rows={5} value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="What did you complete? Any blockers? Plan for next phase…"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-400 resize-none leading-relaxed"
                  />
                </div>

                {/* Evidence */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Evidence Links <span className="text-slate-400 normal-case font-normal">(optional, one per line, max 5)</span>
                  </label>
                  <textarea rows={2} value={form.evidenceUrls}
                    onChange={e => setForm(f => ({ ...f, evidenceUrls: e.target.value }))}
                    placeholder="https://github.com/your-pr&#10;https://figma.com/your-design"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-400 resize-none font-mono"
                  />
                </div>

                {submitErr && (
                  <div className="flex items-center gap-2 px-3.5 py-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-600 text-sm">
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    {submitErr}
                  </div>
                )}

                <button type="submit" disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white text-sm font-bold rounded-xl transition-all shadow-sm">
                  {submitting
                    ? <><div className="w-4 h-4 border-2 border-white/70 border-t-transparent rounded-full animate-spin"/> Saving to server…</>
                    : <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg> Submit Report</>
                  }
                </button>
              </form>
            )}
          </div>

          {/* Task actions */}
          {isDev && task && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 className="text-sm font-bold text-slate-800 mb-3">Task Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {['PAYMENT_HELD','IN_PROGRESS'].includes(task.status) && (
                  <button onClick={async () => {
                      if (!window.confirm('Submit task for client approval?')) return;
                      try { await tasksApi.submit(taskId); const r = await tasksApi.getById(taskId); setTask(r.data); }
                      catch (err) { alert(err.message); }
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    Mark Work Complete
                  </button>
                )}
                {task.status === 'IN_PROGRESS' && (
                  <button onClick={handleDispute} disabled={disputing}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"/></svg>
                    {disputing ? 'Raising…' : 'Raise Dispute'}
                  </button>
                )}
                <Link to={`/developer/active-projects/${taskId}?tab=messages`}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                  Message Client
                </Link>
              </div>
              {task.status === 'DISPUTED' && (
                <div className="mt-3 flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                  <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                  <span><strong>Dispute active.</strong> Admin is reviewing. Await resolution before any further action.</span>
                </div>
              )}
              {task.status === 'COMPLETED' && (
                <div className="mt-3 flex items-start gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs">
                  <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  <span><strong>Task completed.</strong> Payment has been released to your wallet.</span>
                </div>
              )}

              {/* Admin Resolution Summary */}
              {adminResolution?.status === 'EXECUTED' && (
                <div className="mt-3 p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 bg-indigo-100 rounded-md flex items-center justify-center">
                      <svg className="w-3 h-3 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                    </div>
                    <p className="text-xs font-bold text-indigo-800">Admin Final Resolution</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white rounded-lg p-2 border border-indigo-100 text-center">
                      <p className="text-[10px] text-slate-500">Approved</p>
                      <p className="font-black text-indigo-700">{adminResolution.approvedPercent}%</p>
                    </div>
                    <div className="bg-white rounded-lg p-2 border border-indigo-100 text-center">
                      <p className="text-[10px] text-slate-500">You Receive</p>
                      <p className="font-black text-emerald-700">₹{(adminResolution.devPayout || 0).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                  {adminResolution.reason && (
                    <p className="mt-2 text-[10px] text-indigo-600 italic">"{adminResolution.reason}"</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}