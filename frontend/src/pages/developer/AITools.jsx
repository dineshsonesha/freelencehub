import { useState } from 'react';
import { aiApi, tasksApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, Search, Zap, ChevronDown, ChevronUp, Loader2, Copy, Check } from 'lucide-react';
import Swal from 'sweetalert2';

/* ───────────────────────────────────────────────── helpers ── */
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-xl border border-slate-200 shadow-soft ${className}`}>{children}</div>
);

/* ───────────────────────────────────────────────── Proposal Generator ── */
function ProposalGenerator() {
  const [tasks, setTasks]        = useState([]);
  const [loaded, setLoaded]      = useState(false);
  const [taskId, setTaskId]      = useState('');
  const [result, setResult]      = useState(null);
  const [loading, setLoading]    = useState(false);
  const [copied, setCopied]      = useState(false);

  const loadTasks = async () => {
    if (loaded) return;
    try { const r = await tasksApi.getAll(); setTasks(r.data || []); setLoaded(true); }
    catch { setTasks([]); setLoaded(true); }
  };

  const generate = async () => {
    if (!taskId) return Swal.fire('Select a task', 'Please choose a task first.', 'warning');
    setLoading(true); setResult(null);
    try {
      const r = await aiApi.generateProposal(taskId);
      setResult(r.data);
    } catch {
      Swal.fire('Error', 'Failed to generate proposal.', 'error');
    } finally { setLoading(false); }
  };

  const copy = () => {
    if (!result?.coverLetter) return;
    navigator.clipboard.writeText(result.coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 rounded-lg"><Zap className="w-5 h-5 text-purple-600"/></div>
        <div><h2 className="font-semibold text-slate-900">AI Proposal Generator</h2>
          <p className="text-xs text-slate-500">Auto-generate a cover letter &amp; bid amount for any task.</p></div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Select Task</label>
        <select value={taskId} onChange={e => setTaskId(e.target.value)} onFocus={loadTasks}
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
          <option value="">-- click to load tasks --</option>
          {tasks.map(t => <option key={t._id} value={t._id}>{t.title} (₹{t.budget?.toLocaleString()})</option>)}
        </select>
      </div>

      <button onClick={generate} disabled={loading}
        className="flex items-center gap-2 bg-purple-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-purple-700 disabled:opacity-60 transition-colors">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin"/>Generating…</> : <><Sparkles className="w-4 h-4"/>Generate Proposal</>}
      </button>

      {result && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-center">
              <p className="text-xs text-emerald-600 font-medium">Suggested Bid</p>
              <p className="text-xl font-bold text-emerald-700">₹{result.suggestedBid?.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-center">
              <p className="text-xs text-slate-500 font-medium">Min Range</p>
              <p className="text-lg font-bold text-slate-700">₹{result.bidRange?.min?.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-center">
              <p className="text-xs text-slate-500 font-medium">Max Range</p>
              <p className="text-lg font-bold text-slate-700">₹{result.bidRange?.max?.toLocaleString()}</p>
            </div>
          </div>

          {result.matchedSkills?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5">Matched Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {result.matchedSkills.map(s=>(
                  <span key={s} className="bg-purple-100 text-purple-700 text-xs font-medium px-2.5 py-0.5 rounded-full">{s}</span>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-500 uppercase">Cover Letter</p>
              <button onClick={copy} className="flex items-center gap-1 text-xs text-slate-500 hover:text-purple-600 transition-colors">
                {copied ? <><Check className="w-3.5 h-3.5"/>Copied!</> : <><Copy className="w-3.5 h-3.5"/>Copy</>}
              </button>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {result.coverLetter}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

/* ───────────────────────────────────────────────── Task Recommender ── */
function TaskRecommender() {
  const { user }             = useAuth();
  const [skills, setSkills]  = useState('');
  const [results, setResults]= useState(null);
  const [loading, setLoading]= useState(false);
  const [expanded, setExpanded] = useState(null);

  const recommend = async () => {
    const arr = skills.split(',').map(s=>s.trim()).filter(Boolean);
    if (!arr.length) return Swal.fire('Enter skills','Add at least one skill (comma-separated).','warning');
    setLoading(true); setResults(null);
    try {
      const r = await aiApi.recommendTasks(arr);
      setResults(r.data?.recommendations || []);
    } catch { Swal.fire('Error','Failed to fetch recommendations.','error'); }
    finally  { setLoading(false); }
  };

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-100 rounded-lg"><Search className="w-5 h-5 text-indigo-600"/></div>
        <div><h2 className="font-semibold text-slate-900">AI Task Recommender</h2>
          <p className="text-xs text-slate-500">Find tasks that best match your skill-set.</p></div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Your Skills <span className="text-slate-400">(comma-separated)</span></label>
        <input value={skills} onChange={e=>setSkills(e.target.value)} placeholder="e.g. React, Node.js, MongoDB"
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
      </div>

      <button onClick={recommend} disabled={loading}
        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin"/>Finding Matches…</> : <><Search className="w-4 h-4"/>Find Matching Tasks</>}
      </button>

      {results !== null && (
        <div className="space-y-2 animate-fade-in">
          {results.length === 0 && <p className="text-slate-500 text-sm text-center py-6">No matching tasks found for those skills.</p>}
          {results.map((t, i) => (
            <div key={t._id || i} className="border border-slate-200 rounded-lg overflow-hidden">
              <button onClick={() => setExpanded(expanded === i ? null : i)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors text-left">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${i===0?'bg-emerald-100 text-emerald-700':i===1?'bg-amber-100 text-amber-700':'bg-slate-100 text-slate-600'}`}>#{i+1}</span>
                  <span className="font-medium text-slate-800 truncate">{t.title}</span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                  <span className="text-sm font-semibold text-emerald-600">₹{t.budget?.toLocaleString()}</span>
                  {expanded===i ? <ChevronUp className="w-4 h-4 text-slate-400"/> : <ChevronDown className="w-4 h-4 text-slate-400"/>}
                </div>
              </button>
              {expanded === i && (
                <div className="px-4 pb-4 bg-slate-50 border-t border-slate-100 space-y-2">
                  <p className="text-sm text-slate-600 mt-2">{t.description}</p>
                  {t.techSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {t.techSkills.map(s=><span key={s} className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full">{s}</span>)}
                    </div>
                  )}
                  {t.matchScore !== undefined && (
                    <p className="text-xs text-slate-500">Match score: <span className="font-bold text-indigo-600">{t.matchScore}</span></p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

/* ───────────────────────────────────────────────── Page ── */
export default function AITools() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-purple-600"/>AI Tools
        </h1>
        <p className="text-slate-500 text-sm mt-1">Use AI to write better proposals and discover the best-matching jobs.</p>
      </div>
      <ProposalGenerator/>
      <TaskRecommender/>
    </div>
  );
}
