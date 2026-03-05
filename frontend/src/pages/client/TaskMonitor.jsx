/**
 * TaskMonitor.jsx — CLIENT portal
 * Production-level monitoring view.
 *
 * What clients can do here:
 *   - View all developer progress reports + evidence
 *   - ACCEPT a report (moves task to SUBMITTED for admin review)
 *   - DECLINE a report (mandatory reason ≥ 20 chars — no vague rejections)
 *   - Raise a dispute (only when IN_PROGRESS — escalates to admin)
 *   - View admin resolution and final payout breakdown (read-only)
 *
 * What clients CANNOT do:
 *   - Release or control any payments
 *   - Access admin arbitration actions
 *   - Modify dispute resolution
 *
 * Route: /client/tasks/:taskId/monitor
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { monitoringApi, disputesApi } from '../../lib/api';

// ── helpers ───────────────────────────────────────────────────────────────────
const fmtDate = d =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtDatetime = d =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const fmtCurrency = n => `₹${(n || 0).toLocaleString('en-IN')}`;

const TASK_STATUS_META = {
  OPEN:         { label: 'Open',            cls: 'bg-blue-100 text-blue-700'      },
  PAYMENT_HELD: { label: 'Funded / Escrow', cls: 'bg-amber-100 text-amber-700'   },
  IN_PROGRESS:  { label: 'In Progress',     cls: 'bg-indigo-100 text-indigo-700'  },
  SUBMITTED:    { label: 'Awaiting Admin',  cls: 'bg-purple-100 text-purple-700'  },
  COMPLETED:    { label: 'Completed',       cls: 'bg-emerald-100 text-emerald-700'},
  DISPUTED:     { label: 'Disputed',        cls: 'bg-rose-100 text-rose-700'      },
  REFUNDED:     { label: 'Refunded',        cls: 'bg-slate-100 text-slate-600'    },
  CANCELLED:    { label: 'Cancelled',       cls: 'bg-slate-100 text-slate-500'    },
};

const progressColor = pct =>
  pct >= 100 ? 'bg-emerald-500' : pct >= 60 ? 'bg-indigo-400' : pct >= 30 ? 'bg-amber-400' : 'bg-rose-400';

// ─────────────────────────────────────────────────────────────────────────────
export default function TaskMonitor() {
  const { taskId } = useParams();
  const navigate   = useNavigate();

  const [data,      setData]      = useState(null);   // { task, reports, clientResponses, adminResolution, declineCount }
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');

  // Per-report decline form state
  const [declineOpen,   setDeclineOpen]   = useState(null);   // reportId being declined
  const [declineReason, setDeclineReason] = useState('');
  const [declineErr,    setDeclineErr]    = useState('');
  const [responding,    setResponding]    = useState(null);   // reportId being acted on

  // Dispute form state
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [dispReason,      setDispReason]      = useState('');
  const [dispErr,         setDispErr]         = useState('');
  const [disputing,       setDisputing]       = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await monitoringApi.getDetail(taskId);
      setData(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => { load(); }, [load]);

  // ── ACCEPT a report ────────────────────────────────────────────────────────
  const handleAccept = async (report) => {
    if (!window.confirm('Accept this progress report? This will mark the task as "Submitted for Admin Review".'))
      return;
    setResponding(report._id);
    try {
      await monitoringApi.respondToReport(taskId, report._id, { decision: 'ACCEPTED' });
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setResponding(null);
    }
  };

  // ── DECLINE a report ───────────────────────────────────────────────────────
  const handleDeclineSubmit = async (e, reportId) => {
    e.preventDefault();
    setDeclineErr('');
    if (!declineReason.trim() || declineReason.trim().length < 20)
      return setDeclineErr('Please provide a detailed reason (minimum 20 characters) for declining.');
    setResponding(reportId);
    try {
      await monitoringApi.respondToReport(taskId, reportId, {
        decision:      'DECLINED',
        declineReason: declineReason.trim(),
      });
      setDeclineOpen(null);
      setDeclineReason('');
      await load();
    } catch (e) {
      setDeclineErr(e.message);
    } finally {
      setResponding(null);
    }
  };

  // ── Raise dispute ──────────────────────────────────────────────────────────
  const handleDispute = async (e) => {
    e.preventDefault();
    setDispErr('');
    if (!dispReason.trim() || dispReason.trim().length < 20)
      return setDispErr('Describe the issue clearly (minimum 20 characters).');
    setDisputing(true);
    try {
      await disputesApi.raise(taskId, { reason: dispReason.trim() });
      setShowDisputeForm(false);
      setDispReason('');
      await load();
    } catch (e) {
      setDispErr(e.message);
    } finally {
      setDisputing(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"/>
    </div>
  );
  if (error) return (
    <div className="max-w-xl mx-auto mt-12 p-6 bg-rose-50 rounded-2xl border border-rose-200 text-center">
      <p className="text-rose-600 font-semibold">{error}</p>
      <button onClick={() => navigate(-1)} className="mt-3 text-sm text-slate-600 underline">← Back</button>
    </div>
  );
  if (!data) return null;

  const { task, reports, clientResponses, adminResolution, declineCount } = data;
  const sm          = TASK_STATUS_META[task.status] || { label: task.status, cls: 'bg-slate-100 text-slate-600' };
  const bid         = task.acceptedBidAmount || task.budget || 0;
  const canRaise    = task.status === 'IN_PROGRESS';
  const isTerminal  = ['COMPLETED', 'REFUNDED', 'CANCELLED'].includes(task.status);
  const latestPct   = [...reports].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))[0]?.completionPercent ?? 0;

  // Build a quick lookup: reportId → clientResponse
  const responseMap = {};
  (clientResponses || []).forEach(r => { responseMap[r.reportId?.toString()] = r; });

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* ── Banner ─────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-900 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex-shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <div>
              <p className="text-indigo-300 text-[10px] uppercase font-bold tracking-widest mb-0.5">Task Monitor</p>
              <h1 className="text-base font-bold leading-snug max-w-md">{task.title}</h1>
              <p className="text-indigo-200 text-xs mt-0.5">
                Developer: <strong>{task.developerId?.name || 'Unassigned'}</strong>
                &nbsp;·&nbsp;Escrow: <strong>{fmtCurrency(bid)}</strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${sm.cls}`}>{sm.label}</span>
            {task.inactivityFlagged && (
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-orange-100 text-orange-700">⚠ Flagged</span>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-indigo-300 mb-1">
            <span>Developer's claimed progress</span>
            <span className="font-bold text-white">{latestPct}%</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div className={`h-2 rounded-full transition-all duration-500 ${progressColor(latestPct)}`}
              style={{ width: `${latestPct}%` }}/>
          </div>
        </div>

        {/* Summary bar */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: 'Reports submitted',  value: reports.length       },
            { label: 'Client declines',    value: declineCount         },
            { label: 'Last report',        value: fmtDate(task.lastReportAt) },
            { label: 'Duration',           value: task.duration || '—' },
          ].map(k => (
            <div key={k.label} className="bg-white/10 rounded-xl px-3 py-2 text-center">
              <p className="text-indigo-300 text-[10px] uppercase tracking-wide">{k.label}</p>
              <p className="text-white font-bold text-sm">{k.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Decline abuse warning ───────────────────────────────────────── */}
      {declineCount >= 3 && !isTerminal && (
        <div className="bg-orange-50 border-l-4 border-orange-500 rounded-xl p-4">
          <p className="text-orange-700 font-bold text-sm">Repeated Decline Warning</p>
          <p className="text-orange-600 text-xs mt-0.5">
            You have declined {declineCount} report(s). Admin may override client decisions if declines appear unfounded.
            All decline reasons are recorded and reviewed.
          </p>
        </div>
      )}

      {/* ── Admin resolution card ───────────────────────────────────────── */}
      {adminResolution && adminResolution.status === 'EXECUTED' && (
        <div className="bg-white rounded-2xl border-2 border-emerald-300 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">Admin Final Resolution</p>
              <p className="text-xs text-slate-500">{fmtDatetime(adminResolution.resolvedAt)}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
            {[
              { label: 'Approved work',    value: `${adminResolution.approvedPercent}%`,            cls: 'text-indigo-700' },
              { label: 'Developer payout', value: fmtCurrency(adminResolution.devPayout),           cls: 'text-emerald-700' },
              { label: 'Your refund',      value: fmtCurrency(adminResolution.clientRefund),        cls: 'text-blue-700'   },
              { label: 'Platform fee',     value: fmtCurrency(adminResolution.platformFee),         cls: 'text-slate-600'  },
            ].map(k => (
              <div key={k.label} className="bg-slate-50 rounded-xl p-3 text-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-wide">{k.label}</p>
                <p className={`text-sm font-bold mt-0.5 ${k.cls}`}>{k.value}</p>
              </div>
            ))}
          </div>
          {adminResolution.reason && (
            <div className="bg-slate-50 rounded-xl p-3">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Admin Reason</p>
              <p className="text-xs text-slate-700 leading-relaxed">{adminResolution.reason}</p>
            </div>
          )}
        </div>
      )}

      {/* ── Dispute state ───────────────────────────────────────────────── */}
      {task.status === 'DISPUTED' && (
        <div className="bg-rose-50 border-l-4 border-rose-500 rounded-xl p-4">
          <p className="text-rose-700 font-bold text-sm">Dispute Active — Under Admin Review</p>
          <p className="text-rose-600 text-xs mt-1">
            Admin is reviewing the evidence. No payment will be made until a resolution is issued.
            {task.disputeReason && <span className="block mt-1"><strong>Reason:</strong> {task.disputeReason}</span>}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── REPORTS (main column) ─────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-3">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-800">Progress Reports</h2>
                <p className="text-xs text-slate-500">Review each submission and respond</p>
              </div>
              <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2 py-1 rounded-full">{reports.length}</span>
            </div>

            {reports.length === 0 ? (
              <div className="py-14 text-center">
                <p className="text-slate-400 text-sm">No reports submitted yet</p>
                <p className="text-slate-400 text-xs mt-1">The developer hasn't submitted any progress reports</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {[...reports].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map((rep, i) => {
                  const cr    = responseMap[rep._id?.toString()];
                  const isDeclineOpen = declineOpen === rep._id;
                  const busy  = responding === rep._id;

                  return (
                    <div key={rep._id} className={`p-5 ${isDeclineOpen ? 'bg-rose-50' : ''}`}>
                      {/* Report header */}
                      <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {reports.length - i}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-700">
                              {fmtDatetime(rep.submittedAt)}
                            </p>
                            <p className="text-[10px] text-slate-400">by {rep.developerId?.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Progress pill */}
                          <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg">
                            <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div className={`h-1.5 rounded-full ${progressColor(rep.completionPercent)}`}
                                style={{ width: `${rep.completionPercent}%` }}/>
                            </div>
                            <span className="text-xs font-bold text-slate-700">{rep.completionPercent}%</span>
                          </div>
                          {/* Client response badge */}
                          {cr ? (
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              cr.decision === 'ACCEPTED'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}>
                              {cr.decision === 'ACCEPTED' ? '✓ You Accepted' : '✗ You Declined'}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
                              Awaiting Your Response
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-sm text-slate-700 leading-relaxed mb-2">{rep.description}</p>

                      {/* Evidence links */}
                      {rep.evidenceUrls?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {rep.evidenceUrls.map((url, ei) => (
                            <a key={ei} href={url} target="_blank" rel="noreferrer"
                              className="text-xs text-indigo-600 hover:underline bg-indigo-50 px-2.5 py-1 rounded-lg">
                              Evidence {ei + 1} ↗
                            </a>
                          ))}
                        </div>
                      )}

                      {/* Your decline reason (if declined) */}
                      {cr?.decision === 'DECLINED' && cr.declineReason && (
                        <div className="mb-3 px-3 py-2 bg-rose-50 border border-rose-200 rounded-lg">
                          <p className="text-[10px] font-bold text-rose-700 uppercase mb-0.5">Your Decline Reason</p>
                          <p className="text-xs text-rose-700">{cr.declineReason}</p>
                        </div>
                      )}

                      {/* Admin note */}
                      {rep.adminNote && (
                        <div className="mb-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-[10px] font-bold text-amber-700 uppercase mb-0.5">Admin Note</p>
                          <p className="text-xs text-amber-800">{rep.adminNote}</p>
                        </div>
                      )}

                      {/* Action buttons — only when no response yet and task is active */}
                      {!cr && !isTerminal && task.status !== 'DISPUTED' && (
                        <>
                          {!isDeclineOpen ? (
                            <div className="flex gap-2 flex-wrap mt-2">
                              <button
                                onClick={() => handleAccept(rep)}
                                disabled={busy}
                                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
                                {busy ? (
                                  <span className="w-3.5 h-3.5 border border-white border-t-transparent rounded-full animate-spin inline-block"/>
                                ) : (
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                                  </svg>
                                )}
                                Accept Report
                              </button>
                              <button
                                onClick={() => { setDeclineOpen(rep._id); setDeclineErr(''); setDeclineReason(''); }}
                                disabled={busy}
                                className="flex items-center gap-1.5 px-4 py-2 bg-white border border-rose-300 text-rose-700 text-xs font-bold rounded-xl hover:bg-rose-50 transition-colors">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                                </svg>
                                Decline
                              </button>
                            </div>
                          ) : (
                            /* Decline form */
                            <form onSubmit={e => handleDeclineSubmit(e, rep._id)} className="mt-3 space-y-2.5 border-t border-rose-200 pt-3">
                              <div>
                                <label className="block text-xs font-bold text-rose-700 mb-1">
                                  Why are you declining this report?
                                  <span className="ml-1 font-normal text-rose-500">Minimum 20 characters required</span>
                                </label>
                                <textarea
                                  rows={3}
                                  value={declineReason}
                                  onChange={e => setDeclineReason(e.target.value)}
                                  placeholder="e.g. The delivered feature does not match the specification. The login form still shows errors on mobile screens…"
                                  className="w-full px-3 py-2 text-xs border border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300 resize-none leading-relaxed bg-white"
                                />
                                <div className="flex justify-between mt-1">
                                  {declineErr ? (
                                    <p className="text-[10px] text-rose-500">{declineErr}</p>
                                  ) : (
                                    <p className="text-[10px] text-slate-400">
                                      {declineReason.trim().length}/20 minimum chars
                                    </p>
                                  )}
                                  <p className={`text-[10px] font-bold ${declineReason.trim().length >= 20 ? 'text-emerald-600' : 'text-slate-400'}`}>
                                    {declineReason.trim().length >= 20 ? '✓ Valid' : `${Math.max(0, 20 - declineReason.trim().length)} more`}
                                  </p>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <button type="button"
                                  onClick={() => { setDeclineOpen(null); setDeclineErr(''); setDeclineReason(''); }}
                                  className="flex-1 py-2 border border-slate-200 text-slate-600 text-xs font-semibold rounded-xl hover:bg-slate-50">
                                  Cancel
                                </button>
                                <button type="submit" disabled={busy}
                                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
                                  {busy ? 'Submitting…' : 'Confirm Decline'}
                                </button>
                              </div>
                            </form>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── SIDE PANEL ─────────────────────────────────────────────── */}
        <div className="space-y-4">

          {/* Task info */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Contract Summary</h3>
            <dl className="space-y-2.5 text-xs">
              {[
                { k: 'Status',      v: sm.label                          },
                { k: 'Developer',   v: task.developerId?.name || '—'     },
                { k: 'Escrow held', v: fmtCurrency(bid)                  },
                { k: 'Duration',    v: task.duration || '—'              },
                { k: 'Last report', v: fmtDate(task.lastReportAt)        },
                { k: 'Declines',    v: `${declineCount} decline(s)`      },
              ].map(({ k, v }) => (
                <div key={k} className="flex justify-between gap-2">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="text-slate-800 font-semibold text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* How it works */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">How Payment Works</p>
            <ul className="space-y-1.5">
              {[
                'You review each progress report',
                'Accept if work is delivered correctly',
                'Decline with a reason if it needs changes',
                'Admin approves the final progress %',
                'Payment is calculated proportionally',
                'Platform retains 10% of work value',
              ].map((t, i) => (
                <li key={i} className="flex items-start gap-2 text-[11px] text-slate-600">
                  <span className="w-4 h-4 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Raise dispute */}
          {canRaise && task.status !== 'DISPUTED' && !isTerminal && (
            <div className="bg-white rounded-2xl border-2 border-rose-200 shadow-sm p-4">
              <p className="text-xs font-bold text-rose-700 mb-1">Raise a Dispute</p>
              <p className="text-[11px] text-slate-500 mb-3">
                Use only if the developer is genuinely unresponsive or delivering incorrect work.
              </p>
              {!showDisputeForm ? (
                <button onClick={() => setShowDisputeForm(true)}
                  className="w-full py-2 border border-rose-300 text-rose-700 text-xs font-bold rounded-xl hover:bg-rose-50">
                  Open Dispute
                </button>
              ) : (
                <form onSubmit={handleDispute} className="space-y-2.5">
                  <textarea rows={3} value={dispReason}
                    onChange={e => setDispReason(e.target.value)}
                    placeholder="Describe the issue in detail (min 20 characters)…"
                    className="w-full px-3 py-2 text-xs border border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 resize-none"/>
                  {dispErr && <p className="text-[10px] text-rose-500">{dispErr}</p>}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setShowDisputeForm(false); setDispErr(''); }}
                      className="flex-1 py-1.5 border border-slate-200 text-slate-600 text-xs rounded-xl hover:bg-slate-50">Cancel</button>
                    <button type="submit" disabled={disputing}
                      className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl">
                      {disputing ? 'Raising…' : 'Submit'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Message developer */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-bold text-slate-700 mb-2">Task Communication</p>
            <Link to={`/client/messages/task/${taskId}`}
              className="flex items-center gap-2 text-xs text-indigo-600 hover:underline py-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
              </svg>
              Message Developer
            </Link>
            <Link to="/client/my-jobs" className="flex items-center gap-2 text-xs text-slate-500 hover:underline py-1">
              ← My Jobs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
