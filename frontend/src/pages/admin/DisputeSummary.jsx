import { useState, useEffect } from 'react';
import { aiApi, tasksApi, disputesApi } from '../../lib/api';
import { AlertTriangle, Loader2, Sparkles, ChevronRight, MessageSquare, Scale, CheckCircle } from 'lucide-react';
import Swal from 'sweetalert2';

export default function DisputeSummary() {
  const [tasks, setTasks]             = useState([]);
  const [disputed, setDisputed]       = useState([]);
  const [taskId, setTaskId]           = useState('');
  const [result, setResult]           = useState(null);
  const [loading, setLoading]         = useState(false);
  const [resolving, setResolving]     = useState(null);

  const loadAll = () => {
    tasksApi.getAll().then(r => setTasks(r.data || [])).catch(() => {});
    disputesApi.getAll().then(r => setDisputed(r.data || [])).catch(() => {});
  };
  useEffect(() => { loadAll(); }, []);

  const analyze = async () => {
    if (!taskId) return Swal.fire('Select task', 'Choose a task to analyze.', 'warning');
    setLoading(true); setResult(null);
    try {
      const r = await aiApi.summarizeDispute(taskId);
      setResult(r.data);
    } catch {
      Swal.fire('Error', 'Failed to summarize dispute.', 'error');
    } finally { setLoading(false); }
  };

  const resolveDispute = async (task) => {
    const bid = task.acceptedBidAmount || task.budget;
    const { value } = await Swal.fire({
      title: 'Resolve Dispute',
      html: `
        <p class="text-sm text-slate-500 mb-3"><b>${task.title.slice(0,60)}</b> — Escrow: <b>₹${bid?.toLocaleString()}</b></p>
        <label class="block text-left text-xs font-semibold text-slate-500 mb-1">Resolution Type <span class="text-red-500">*</span></label>
        <select id="swal-res-type" class="swal2-select !mt-0 w-full text-sm">
          <option value="">— select —</option>
          <option value="REFUND_CLIENT">Refund Client (full refund, no platform cut)</option>
          <option value="RELEASE_DEVELOPER">Release to Developer (standard 10% fee)</option>
          <option value="SPLIT">Split (specify developer %, 10% platform fee applies)</option>
        </select>
        <div id="swal-split-wrap" class="hidden mt-2">
          <label class="block text-left text-xs font-semibold text-slate-500 mb-1">Developer Share % (of amount after 10% fee)</label>
          <input id="swal-split-pct" class="swal2-input !mt-0 w-full" type="number" min="0" max="100" value="50" placeholder="50"/>
        </div>
        <label class="block text-left text-xs font-semibold text-slate-500 mt-3 mb-1">Admin Reason <span class="text-red-500">*</span></label>
        <textarea id="swal-reason" class="swal2-textarea !mt-0 w-full text-sm" rows="2"
          placeholder="Explain how the dispute was resolved…"></textarea>`,
      confirmButtonText: 'Resolve Dispute',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      didOpen: () => {
        document.getElementById('swal-res-type').addEventListener('change', (e) => {
          document.getElementById('swal-split-wrap').classList.toggle('hidden', e.target.value !== 'SPLIT');
        });
      },
      preConfirm: () => {
        const resolutionType = document.getElementById('swal-res-type')?.value;
        const reason         = document.getElementById('swal-reason')?.value?.trim();
        const splitPercent   = Number(document.getElementById('swal-split-pct')?.value || 50);
        if (!resolutionType) { Swal.showValidationMessage('Select a resolution type'); return false; }
        if (!reason || reason.length < 5) { Swal.showValidationMessage('Reason must be at least 5 characters'); return false; }
        return { resolutionType, reason, splitPercent };
      },
    });
    if (!value) return;
    setResolving(task._id);
    try {
      await disputesApi.resolve(task._id, value);
      loadAll();
      Swal.fire({ icon: 'success', title: 'Dispute Resolved!', text: value.resolutionType, timer: 2500, showConfirmButton: false, toast: true, position: 'top-end' });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Resolution Failed', text: e.message });
    }
    setResolving(null);
  };

  const sentimentColor = s => {
    if (!s) return 'text-slate-600';
    const l = s.toLowerCase();
    if (l === 'positive') return 'text-emerald-600';
    if (l === 'negative') return 'text-rose-600';
    return 'text-amber-600';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-rose-500"/>Dispute Management
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Resolve active disputes or use AI to analyze and get recommendations.
        </p>
      </div>

      {/* ── Live Disputed Tasks ─────────────────────────────────────────────── */}
      {disputed.length > 0 && (
        <div className="bg-white rounded-xl border border-rose-200 p-4 shadow-soft space-y-3">
          <h2 className="font-semibold text-rose-700 flex items-center gap-2 text-sm uppercase tracking-wide">
            <AlertTriangle className="w-4 h-4"/>Active Disputes ({disputed.length})
          </h2>
          <div className="divide-y divide-slate-100">
            {disputed.map(t => (
              <div key={t._id} className="flex items-center justify-between py-3 gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{t.title}</p>
                  <p className="text-xs text-slate-500">
                    Client: {t.clientId?.name || '—'} · Developer: {t.developerId?.name || '—'} · ₹{(t.acceptedBidAmount || t.budget)?.toLocaleString()}
                  </p>
                </div>
                <button onClick={() => resolveDispute(t)} disabled={resolving === t._id}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap">
                  {resolving === t._id ? <Loader2 className="w-3.5 h-3.5 animate-spin"/> : <Scale className="w-3.5 h-3.5"/>}
                  Resolve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {disputed.length === 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3 text-sm text-emerald-700">
          <CheckCircle className="w-5 h-5"/><span>No active disputes. All tasks are running smoothly.</span>
        </div>
      )}

      {/* ── AI Analysis Section ─────────────────────────────────────────────── */}
      <h2 className="font-semibold text-slate-700 flex items-center gap-2 text-sm uppercase tracking-wide border-t border-slate-200 pt-4">
        <Sparkles className="w-4 h-4 text-amber-500"/>AI Dispute Analyzer
      </h2>

      {/* Selector */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Task to Analyze</label>
          <select value={taskId} onChange={e => setTaskId(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400">
            <option value="">-- select a task --</option>
            {tasks.map(t => (
              <option key={t._id} value={t._id}>{t.title} [{t.status}]</option>
            ))}
          </select>
        </div>
        <button onClick={analyze} disabled={loading}
          className="flex items-center gap-2 bg-rose-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-rose-700 disabled:opacity-60 transition-colors">
          {loading
            ? <><Loader2 className="w-4 h-4 animate-spin"/>Analyzing…</>
            : <><Sparkles className="w-4 h-4"/>Analyze Dispute</>}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4 animate-fade-in">
          {/* Overview */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-slate-50 rounded-lg">
              <MessageSquare className="w-5 h-5 text-slate-400 mx-auto mb-1"/>
              <p className="text-2xl font-bold text-slate-900">{result.messageCount ?? '—'}</p>
              <p className="text-xs text-slate-500 font-medium">Messages</p>
            </div>
            <div className="text-center p-3 bg-slate-50 rounded-lg">
              <Scale className="w-5 h-5 text-slate-400 mx-auto mb-1"/>
              <p className={`text-lg font-bold capitalize ${sentimentColor(result.sentiment)}`}>{result.sentiment ?? '—'}</p>
              <p className="text-xs text-slate-500 font-medium">Overall Sentiment</p>
            </div>
            <div className="text-center p-3 bg-slate-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-amber-400 mx-auto mb-1"/>
              <p className="text-2xl font-bold text-slate-900">{result.issueCount ?? result.keywords?.length ?? '—'}</p>
              <p className="text-xs text-slate-500 font-medium">Issues Detected</p>
            </div>
          </div>

          {/* Summary */}
          {result.summary && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft">
              <h2 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><ChevronRight className="w-4 h-4 text-rose-500"/>Summary</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{result.summary}</p>
            </div>
          )}

          {/* Keywords */}
          {result.keywords?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft">
              <h2 className="font-semibold text-slate-800 mb-3">Key Topics / Issues</h2>
              <div className="flex flex-wrap gap-2">
                {result.keywords.map(k => (
                  <span key={k} className="bg-rose-100 text-rose-700 text-xs font-semibold px-2.5 py-1 rounded-full">{k}</span>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations?.length > 0 && (
            <div className="bg-white rounded-xl border border-emerald-200 p-6 shadow-soft">
              <h2 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600"/>AI Recommendations
              </h2>
              <ol className="space-y-2">
                {result.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center mt-0.5">{i+1}</span>
                    {r}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Parties */}
          {(result.clientSummary || result.developerSummary) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.clientSummary && (
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-soft">
                  <p className="text-xs font-bold text-emerald-600 uppercase mb-2">Client's Perspective</p>
                  <p className="text-sm text-slate-700">{result.clientSummary}</p>
                </div>
              )}
              {result.developerSummary && (
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-soft">
                  <p className="text-xs font-bold text-purple-600 uppercase mb-2">Developer's Perspective</p>
                  <p className="text-sm text-slate-700">{result.developerSummary}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
