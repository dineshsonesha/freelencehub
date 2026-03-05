/**
 * TaskArbitration.jsx — ADMIN portal
 * Production-level admin arbitration panel.
 *
 * Admin can:
 *   - View full task detail (parties, escrow, tech skills)
 *   - Review all progress reports + client responses + decline reasons
 *   - Flag or mark individual reports as REVIEWED
 *   - Issue AdminResolution: set approved %, see live payout calculation,
 *     confirm to irreversibly settle escrow
 *   - Read all chat messages between client and developer
 *   - View complete financial transaction ledger
 *
 * AdminResolution replaces the old simple "release escrow" button.
 * It works for SUBMITTED, DISPUTED, and IN_PROGRESS tasks.
 * Payment formula: workValue = escrow × (pct/100); fee = workValue × 10%;
 *   dev = workValue - fee; refund = escrow - workValue.
 *
 * Route: /admin/tasks/:taskId/arbitration
 */
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { monitoringApi, messagesApi } from '../../lib/api';

// ── helpers ────────────────────────────────────────────────────────────────
const fmtDate = d =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtDatetime = d =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const fmtCurrency = n => `₹${(n || 0).toLocaleString('en-IN')}`;

const calcPayment = (escrow, pct) => {
  const p           = Math.min(100, Math.max(0, Number(pct) || 0));
  const workValue   = +((escrow * p) / 100).toFixed(2);
  const platformFee = +(workValue * 0.10).toFixed(2);
  const devPayout   = +(workValue - platformFee).toFixed(2);
  const clientRefund= +(escrow - workValue).toFixed(2);
  return { approvedPercent: p, workValue, platformFee, devPayout, clientRefund };
};

const TASK_STATUS_META = {
  OPEN:         { label: 'Open',           cls: 'bg-blue-100 text-blue-700'        },
  PAYMENT_HELD: { label: 'Escrow Held',    cls: 'bg-amber-100 text-amber-700'      },
  IN_PROGRESS:  { label: 'In Progress',    cls: 'bg-indigo-100 text-indigo-700'    },
  SUBMITTED:    { label: 'Submitted',      cls: 'bg-purple-100 text-purple-700'    },
  COMPLETED:    { label: 'Completed',      cls: 'bg-emerald-100 text-emerald-700'  },
  DISPUTED:     { label: 'Disputed',       cls: 'bg-rose-100 text-rose-700'        },
  REFUNDED:     { label: 'Refunded',       cls: 'bg-slate-100 text-slate-600'      },
  CANCELLED:    { label: 'Cancelled',      cls: 'bg-slate-100 text-slate-500'      },
};

const CR_META = {
  ACCEPTED: { label: 'Client Accepted', cls: 'bg-emerald-100 text-emerald-700' },
  DECLINED: { label: 'Client Declined', cls: 'bg-rose-100 text-rose-700'       },
};

const TX_META = {
  ESCROW_HOLD:      { label: 'Escrow Held',    color: 'text-amber-600'   },
  DEBIT_ESCROW:     { label: 'Escrow Closed',  color: 'text-slate-500'   },
  CREDIT_DEVELOPER: { label: 'Dev Payout',     color: 'text-emerald-600' },
  CREDIT_PLATFORM:  { label: 'Commission',     color: 'text-indigo-600'  },
  REFUND:           { label: 'Client Refund',  color: 'text-blue-600'    },
  ESCROW_RELEASE:   { label: 'Release',        color: 'text-emerald-600' },
};

const progressColor = pct =>
  pct >= 100 ? 'bg-emerald-500' : pct >= 60 ? 'bg-indigo-400' : pct >= 30 ? 'bg-amber-400' : 'bg-rose-400';

const RESOLVABLE = ['SUBMITTED', 'DISPUTED', 'IN_PROGRESS'];

// ─────────────────────────────────────────────────────────────────────────────
export default function TaskArbitration() {
  const { taskId } = useParams();
  const navigate   = useNavigate();

  const [data,     setData]    = useState(null);
  const [messages, setMessages]= useState([]);
  const [loading,  setLoading] = useState(true);
  const [error,    setError]   = useState('');

  // Per-report review form
  const [reviewing,    setReviewing]    = useState(null);
  const [reviewStatus, setReviewStatus] = useState('REVIEWED');
  const [reviewNote,   setReviewNote]   = useState('');
  const [reviewBusy,   setReviewBusy]   = useState(false);

  // AdminResolution panel
  const [approvedPct, setApprovedPct] = useState(100);
  const [arbReason,   setArbReason]   = useState('');
  const [arbErr,      setArbErr]      = useState('');
  const [arbBusy,     setArbBusy]     = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [detailRes, msgRes] = await Promise.all([
        monitoringApi.getDetail(taskId),
        messagesApi.getByTask(taskId).catch(() => ({ data: [] })),
      ]);
      setData(detailRes.data);
      setMessages(msgRes.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => { load(); }, [load]);

  // ── Live calc preview (pure frontend formula — no API call needed) ─────────
  const escrow = data?.task ? (data.task.acceptedBidAmount || data.task.budget || 0) : 0;
  const calc   = calcPayment(escrow, approvedPct);

  // ── Review report ─────────────────────────────────────────────────────────
  const handleReview = async (e) => {
    e.preventDefault();
    if (!reviewNote.trim() && reviewStatus === 'FLAGGED')
      return alert('Please provide a note when flagging a report.');
    setReviewBusy(true);
    try {
      await monitoringApi.reviewReport(taskId, reviewing, {
        status:    reviewStatus,
        adminNote: reviewNote,
      });
      setReviewing(null);
      setReviewNote('');
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setReviewBusy(false);
    }
  };

  // ── Execute resolution ────────────────────────────────────────────────────
  const handleExecute = async (e) => {
    e.preventDefault();
    setArbErr('');
    if (!arbReason.trim() || arbReason.trim().length < 10)
      return setArbErr('Reason must be at least 10 characters.');
    if (!confirmOpen) return setConfirmOpen(true);
    setArbBusy(true);
    try {
      await monitoringApi.executeResolution(taskId, {
        approvedPercent: approvedPct,
        reason:          arbReason.trim(),
      });
      setConfirmOpen(false);
      await load();
    } catch (e) {
      setArbErr(e.message);
      setConfirmOpen(false);
    } finally {
      setArbBusy(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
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

  const { task, reports, clientResponses, adminResolution, transactions, declineCount } = data;
  const sm           = TASK_STATUS_META[task.status] || { label: task.status, cls: 'bg-slate-100' };
  const resolutionDone = adminResolution?.status === 'EXECUTED';
  const canResolve   = RESOLVABLE.includes(task.status) && !resolutionDone;
  const latestPct    = [...reports].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))[0]?.completionPercent ?? 0;

  // Build response map for inline display
  const responseMap = {};
  (clientResponses || []).forEach(r => { responseMap[r.reportId?.toString()] = r; });

  return (
    <div className="max-w-7xl mx-auto space-y-5">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/admin/tasks')}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Admin Arbitration</p>
              <h1 className="text-base font-bold mt-0.5 leading-snug max-w-xl">{task.title}</h1>
              <div className="flex items-center gap-3 mt-1 flex-wrap text-slate-300 text-xs">
                <span>Client: <strong className="text-white">{task.clientId?.name}</strong></span>
                <span>Developer: <strong className="text-white">{task.developerId?.name || 'Unassigned'}</strong></span>
                <span>Escrow: <strong className="text-white">{fmtCurrency(escrow)}</strong></span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${sm.cls}`}>{sm.label}</span>
            {task.inactivityFlagged && (
              <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-orange-100 text-orange-700">⚠ Inactivity Flagged</span>
            )}
            {declineCount >= 3 && (
              <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-rose-100 text-rose-700">{declineCount} Declines</span>
            )}
          </div>
        </div>

        {/* KPI summary */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { label: 'Escrow',        value: fmtCurrency(escrow)              },
            { label: 'Max dev pay',   value: fmtCurrency(escrow * 0.9)        },
            { label: 'Reports',       value: reports.length                   },
            { label: 'Declines',      value: declineCount                     },
            { label: 'Latest %',      value: `${latestPct}%`                  },
          ].map((k, i) => (
            <div key={i} className="bg-white/10 rounded-xl px-3 py-2 text-center">
              <p className="text-slate-400 text-[10px] uppercase tracking-wide">{k.label}</p>
              <p className="text-white font-bold text-sm">{typeof k.value === 'function' ? k.value() : k.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Resolved banner ─────────────────────────────────────────── */}
      {resolutionDone && (
        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-800">Resolution Executed</p>
              <p className="text-xs text-emerald-600">{fmtDatetime(adminResolution.resolvedAt)} · by {adminResolution.adminId?.name || 'Admin'}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
            {[
              { label: 'Approved work', value: `${adminResolution.approvedPercent}%`, cls: 'text-indigo-700' },
              { label: 'Dev payout',    value: fmtCurrency(adminResolution.devPayout), cls: 'text-emerald-700' },
              { label: 'Client refund', value: fmtCurrency(adminResolution.clientRefund), cls: 'text-blue-700' },
              { label: 'Platform fee',  value: fmtCurrency(adminResolution.platformFee), cls: 'text-slate-600' },
            ].map(k => (
              <div key={k.label} className="bg-white rounded-xl p-3 text-center border border-emerald-100">
                <p className="text-[10px] text-slate-500 uppercase">{k.label}</p>
                <p className={`text-sm font-bold mt-0.5 ${k.cls}`}>{k.value}</p>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-xl p-3 border border-emerald-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Admin Reason</p>
            <p className="text-xs text-slate-700">{adminResolution.reason}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* ── MAIN COLUMN ─────────────────────────────────────────── */}
        <div className="xl:col-span-2 space-y-5">

          {/* Progress reports */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-800">Progress Reports & Client Responses</h2>
                <p className="text-xs text-slate-500">Review evidence, flag concerns, and see client decisions</p>
              </div>
              <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2 py-1 rounded-full">{reports.length}</span>
            </div>

            {reports.length === 0 ? (
              <p className="text-slate-400 text-sm p-8 text-center">No reports submitted yet</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {[...reports].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map((rep, i) => {
                  const cr = responseMap[rep._id?.toString()];
                  const isOpen = reviewing === rep._id;
                  return (
                    <div key={rep._id} className="p-5">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {reports.length - i}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-700">{fmtDatetime(rep.submittedAt)}</p>
                            <p className="text-[10px] text-slate-400">by {rep.developerId?.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg px-2 py-1">
                            <div className="w-14 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div className={`h-1.5 rounded-full ${progressColor(rep.completionPercent)}`}
                                style={{ width: `${rep.completionPercent}%` }}/>
                            </div>
                            <span className="text-xs font-bold">{rep.completionPercent}%</span>
                          </div>
                          {/* Report admin status */}
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            rep.status === 'REVIEWED' ? 'bg-emerald-100 text-emerald-700' :
                            rep.status === 'FLAGGED'  ? 'bg-rose-100 text-rose-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>{rep.status}</span>
                          {/* Client response badge */}
                          {cr && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${CR_META[cr.decision]?.cls}`}>
                              {CR_META[cr.decision]?.label}
                            </span>
                          )}
                          <button onClick={() => {
                            setReviewing(isOpen ? null : rep._id);
                            setReviewNote(rep.adminNote || '');
                            setReviewStatus(rep.status === 'PENDING' ? 'REVIEWED' : rep.status);
                          }}
                            className="text-[10px] font-bold px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg">
                            {isOpen ? 'Cancel' : 'Review'}
                          </button>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-sm text-slate-700 leading-relaxed">{rep.description}</p>

                      {/* Evidence */}
                      {rep.evidenceUrls?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {rep.evidenceUrls.map((url, ei) => (
                            <a key={ei} href={url} target="_blank" rel="noreferrer"
                              className="text-xs text-indigo-600 hover:underline bg-indigo-50 px-2.5 py-1 rounded-lg">
                              Evidence {ei + 1} ↗
                            </a>
                          ))}
                        </div>
                      )}

                      {/* Client decline reason */}
                      {cr?.decision === 'DECLINED' && cr.declineReason && (
                        <div className="mt-2 px-3 py-2 bg-rose-50 border border-rose-200 rounded-lg">
                          <p className="text-[10px] font-bold text-rose-700 uppercase mb-0.5">Client Decline Reason</p>
                          <p className="text-xs text-rose-700">{cr.declineReason}</p>
                          <p className="text-[10px] text-rose-500 mt-0.5">{fmtDatetime(cr.respondedAt)}</p>
                        </div>
                      )}

                      {/* Current admin note */}
                      {rep.adminNote && !isOpen && (
                        <div className="mt-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-[10px] font-bold text-amber-700 uppercase mb-0.5">Admin Note</p>
                          <p className="text-xs text-amber-800">{rep.adminNote}</p>
                        </div>
                      )}

                      {/* Inline review form */}
                      {isOpen && (
                        <form onSubmit={handleReview} className="mt-3 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                          <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">Review this report</p>
                          <div className="flex gap-2">
                            {['REVIEWED', 'FLAGGED'].map(s => (
                              <label key={s} className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 cursor-pointer text-xs font-bold transition-colors ${
                                reviewStatus === s
                                  ? s === 'REVIEWED' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-rose-500 bg-rose-50 text-rose-700'
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                              }`}>
                                <input type="radio" name="rs" value={s} checked={reviewStatus === s}
                                  onChange={() => setReviewStatus(s)} className="hidden"/>
                                {s === 'REVIEWED' ? '✓ Mark Reviewed' : '⚑ Flag Issue'}
                              </label>
                            ))}
                          </div>
                          <textarea rows={2} value={reviewNote}
                            onChange={e => setReviewNote(e.target.value)}
                            placeholder="Admin note (optional — visible to developer)…"
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none"/>
                          <button type="submit" disabled={reviewBusy}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
                            {reviewBusy ? 'Saving…' : 'Save'}
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Transaction ledger */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-800">Financial Ledger</h2>
              <p className="text-xs text-slate-500">All transactions linked to this task</p>
            </div>
            {transactions?.length === 0 ? (
              <p className="text-slate-400 text-sm p-6 text-center">No transactions yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      {['Type', 'Amount', 'From → To', 'Status', 'Date'].map(h => (
                        <th key={h} className="text-left px-4 py-2.5 text-[10px] font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {[...(transactions || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(tx => {
                      const tm = TX_META[tx.type] || { label: tx.type, color: 'text-slate-600' };
                      return (
                        <tr key={tx._id} className="hover:bg-slate-50/80">
                          <td className={`px-4 py-2.5 font-semibold whitespace-nowrap ${tm.color}`}>{tm.label}</td>
                          <td className={`px-4 py-2.5 font-bold ${tm.color}`}>{fmtCurrency(tx.amount)}</td>
                          <td className="px-4 py-2.5 text-slate-500">
                            {tx.fromUserId?.name || 'System'} → {tx.toUserId?.name || 'Platform'}
                          </td>
                          <td className="px-4 py-2.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              tx.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                              tx.status === 'CLOSED'    ? 'bg-slate-100 text-slate-600' :
                              'bg-amber-100 text-amber-700'
                            }`}>{tx.status}</span>
                          </td>
                          <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">{fmtDate(tx.createdAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Task chat */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-800">Task Chat (Read-Only)</h2>
                <p className="text-xs text-slate-500">Full message history between client and developer</p>
              </div>
              <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2 py-1 rounded-full">{messages.length}</span>
            </div>
            {messages.length === 0 ? (
              <p className="text-slate-400 text-sm p-6 text-center">No messages</p>
            ) : (
              <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
                {[...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).map(msg => {
                  const isClient = (msg.senderId?._id ?? msg.senderId)?.toString() === task.clientId?._id?.toString();
                  return (
                    <div key={msg._id} className={`flex gap-2 ${isClient ? '' : 'flex-row-reverse'}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${isClient ? 'bg-blue-100 text-blue-700' : 'bg-indigo-100 text-indigo-700'}`}>
                        {(msg.senderId?.name || '?')[0].toUpperCase()}
                      </div>
                      <div className={`max-w-xs`}>
                        <div className={`px-3 py-2 rounded-xl text-xs leading-relaxed ${isClient ? 'bg-slate-100 text-slate-700' : 'bg-indigo-50 text-indigo-800'}`}>
                          {msg.message || msg.content}
                        </div>
                        <p className={`text-[9px] text-slate-400 mt-0.5 ${isClient ? '' : 'text-right'}`}>
                          {msg.senderId?.name} · {fmtDatetime(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── SIDE COLUMN ─────────────────────────────────────────── */}
        <div className="space-y-5">

          {/* Task info */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Contract Details</h3>
            <dl className="space-y-2.5 text-xs">
              {[
                { k: 'ID',          v: task._id?.toString().slice(-8).toUpperCase() },
                { k: 'Client',      v: `${task.clientId?.name} (${task.clientId?.email})` },
                { k: 'Developer',   v: task.developerId ? `${task.developerId.name}` : 'Unassigned' },
                { k: 'Budget',      v: fmtCurrency(task.budget)         },
                { k: 'Accepted bid',v: task.acceptedBidAmount ? fmtCurrency(task.acceptedBidAmount) : '—' },
                { k: 'Platform fee',v: fmtCurrency(escrow * 0.1) + ' (10%)' },
                { k: 'Max dev pay', v: fmtCurrency(escrow * 0.9)        },
                { k: 'Duration',    v: task.duration || '—'             },
                { k: 'Created',     v: fmtDate(task.createdAt)          },
                { k: 'Last report', v: fmtDate(task.lastReportAt)       },
              ].map(({ k, v }) => (
                <div key={k} className="flex justify-between gap-2">
                  <dt className="text-slate-500 flex-shrink-0">{k}</dt>
                  <dd className="text-slate-800 font-semibold text-right break-all">{v}</dd>
                </div>
              ))}
            </dl>
            {task.techSkills?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {task.techSkills.map(s => (
                  <span key={s} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{s}</span>
                ))}
              </div>
            )}
          </div>

          {/* ADMIN RESOLUTION PANEL */}
          {canResolve && (
            <div className="bg-white rounded-2xl border-2 border-indigo-300 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-7 h-7 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Issue Admin Resolution</h3>
                  <p className="text-xs text-slate-500">Set approved %, system calculates payouts</p>
                </div>
              </div>

              {/* Slider */}
              <div className="mt-4">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700">Approved Progress %</label>
                  <span className={`text-2xl font-black tabular-nums ${
                    approvedPct >= 80 ? 'text-emerald-600' : approvedPct >= 40 ? 'text-amber-600' : 'text-rose-600'
                  }`}>{approvedPct}<span className="text-sm">%</span></span>
                </div>
                <input type="range" min={0} max={100} step={1}
                  value={approvedPct}
                  onChange={e => setApprovedPct(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"/>
                <div className="flex justify-between text-[9px] text-slate-400 mt-0.5">
                  <span>0% (full refund)</span><span>50% (split)</span><span>100% (full release)</span>
                </div>
              </div>

              {/* Live calculation */}
              <div className="mt-4 p-3 bg-indigo-50 rounded-xl border border-indigo-100 space-y-2">
                <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide mb-2">Payout Breakdown</p>
                {[
                  { label: 'Escrow total',   value: fmtCurrency(calc.escrow ?? escrow), cls: 'text-slate-600' },
                  { label: `Work value (${approvedPct}%)`, value: fmtCurrency(calc.workValue), cls: 'text-slate-700' },
                  { label: 'Platform fee (10% of work)', value: fmtCurrency(calc.platformFee),  cls: 'text-indigo-600' },
                  { label: 'Developer receives', value: fmtCurrency(calc.devPayout),     cls: 'text-emerald-700 font-black' },
                  { label: 'Client refund',  value: fmtCurrency(calc.clientRefund),      cls: 'text-blue-700 font-black'    },
                ].map(k => (
                  <div key={k.label} className="flex justify-between items-center">
                    <span className="text-[11px] text-slate-500">{k.label}</span>
                    <span className={`text-[11px] font-bold ${k.cls}`}>{k.value}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-indigo-200 flex justify-between text-[11px]">
                  <span className="text-slate-500">Sum check</span>
                  <span className="font-bold text-slate-600">
                    {fmtCurrency(calc.platformFee + calc.devPayout + calc.clientRefund)} = {fmtCurrency(escrow)} ✓
                  </span>
                </div>
              </div>

              {/* Reason */}
              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Admin Reason <span className="text-rose-400">*</span>
                  <span className="ml-1 font-normal text-slate-400">min 10 chars</span>
                </label>
                <textarea rows={3} value={arbReason}
                  onChange={e => setArbReason(e.target.value)}
                  placeholder="Explain the decision based on reports, client responses, and evidence…"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none leading-relaxed"/>
              </div>

              {arbErr && <p className="text-xs text-rose-500 mt-1">{arbErr}</p>}

              {!confirmOpen ? (
                <button
                  onClick={handleExecute}
                  disabled={arbBusy || arbReason.trim().length < 10}
                  className="mt-3 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors">
                  Calculate & Review Resolution
                </button>
              ) : (
                <div className="mt-3 p-3 bg-rose-50 border-2 border-rose-400 rounded-xl space-y-2">
                  <p className="text-xs font-bold text-rose-700">⚠ Final Confirmation Required</p>
                  <p className="text-[11px] text-rose-600">
                    This will <strong>irreversibly</strong> settle the escrow:
                    &nbsp;Developer receives <strong>{fmtCurrency(calc.devPayout)}</strong>,
                    &nbsp;Client refund <strong>{fmtCurrency(calc.clientRefund)}</strong>,
                    &nbsp;Platform keeps <strong>{fmtCurrency(calc.platformFee)}</strong>.
                    Cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => setConfirmOpen(false)}
                      className="flex-1 py-2 border border-rose-300 text-rose-700 text-xs font-bold rounded-xl">Cancel</button>
                    <button onClick={handleExecute} disabled={arbBusy}
                      className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
                      {arbBusy ? 'Executing…' : 'Execute & Settle Escrow'}
                    </button>
                  </div>
                </div>
              )}

              <p className="text-[10px] text-slate-400 mt-2 text-center">
                This action is logged and irreversible. Both parties will be notified.
              </p>
            </div>
          )}

          {/* Quick links */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Quick Links</p>
            <Link to="/admin/tasks" className="flex items-center gap-2 text-xs text-indigo-600 hover:underline py-1">
              ← All Monitor Tasks
            </Link>
            <Link to="/admin/disputes" className="flex items-center gap-2 text-xs text-indigo-600 hover:underline py-1">
              View All Disputes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
