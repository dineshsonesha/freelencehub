import { useState } from 'react';
import { aiApi } from '../../lib/api';
import { Sparkles, Wand2, Loader2, Copy, Check, Lightbulb } from 'lucide-react';
import Swal from 'sweetalert2';

export default function AIAssistant() {
  const [desc, setDesc]        = useState('');
  const [title, setTitle]      = useState('');
  const [result, setResult]    = useState(null);
  const [loading, setLoading]  = useState(false);
  const [copied, setCopied]    = useState(false);

  const improve = async () => {
    if (desc.trim().length < 20) return Swal.fire('Too short','Enter at least 20 characters of task description.','warning');
    setLoading(true); setResult(null);
    try {
      const r = await aiApi.improveTask({
        title: title.trim() || 'Task Request',
        description: desc.trim(),
      });
      setResult(r.data);
    } catch (e) {
      Swal.fire('Error', e.message || 'Failed to improve description.','error');
    } finally { setLoading(false); }
  };

  const copyImproved = () => {
    if (!result?.improvedDescription) return;
    navigator.clipboard.writeText(result.improvedDescription);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const useImproved = () => {
    if (result?.improvedDescription) setDesc(result.improvedDescription);
    if (result?.improvedTitle) setTitle(result.improvedTitle);
    Swal.fire({ icon:'success', title:'Applied!', text:'Improved description loaded into the editor.', timer:1500, showConfirmButton:false });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-emerald-600"/>AI Job Description Assistant
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Paste a rough task description and get an AI-polished, professional version that attracts top developers.
        </p>
      </div>

      {/* Input card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Task Title</label>
          <input value={title} onChange={e=>setTitle(e.target.value)}
            placeholder="e.g. Build responsive restaurant website"
            className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"/>
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Your Draft Description</label>
          <textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={7}
            placeholder="e.g. I need someone to build a website for my restaurant. It should look good and have a menu page and contact form. Mobile friendly too."
            className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"/>
          <p className="text-xs text-slate-400 mt-1">{desc.length} characters</p>
        </div>

        <button onClick={improve} disabled={loading}
          className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors">
          {loading ? <><Loader2 className="w-4 h-4 animate-spin"/>Improving…</> : <><Wand2 className="w-4 h-4"/>Improve with AI</>}
        </button>
      </div>

      {/* Result card */}
      {result && (
        <div className="space-y-5 animate-fade-in">
          {/* Improved description */}
          <div className="bg-white rounded-xl border border-emerald-200 p-6 shadow-soft space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-emerald-600"/>Improved Description
              </h2>
              <div className="flex gap-2">
                <button onClick={copyImproved}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-600">
                  {copied ? <><Check className="w-3.5 h-3.5 text-emerald-500"/>Copied</> : <><Copy className="w-3.5 h-3.5"/>Copy</>}
                </button>
                <button onClick={useImproved}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold">
                  Use This
                </button>
              </div>
            </div>
            {result.improvedTitle && (
              <div className="rounded-lg border border-emerald-100 bg-white px-3 py-2">
                <p className="text-xs font-semibold text-slate-500 mb-1">Suggested Title</p>
                <p className="text-sm font-semibold text-slate-800">{result.improvedTitle}</p>
              </div>
            )}
            <div className="bg-emerald-50/60 border border-emerald-100 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed font-mono">
              {result.improvedDescription}
            </div>
          </div>

          {/* Suggestions */}
          {result.suggestions?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft space-y-3">
              <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500"/>AI Suggestions
              </h2>
              <ul className="space-y-2">
                {result.suggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center">{i+1}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.estimatedProposals !== undefined && (
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-soft text-sm text-slate-700">
              Estimated proposal volume: <span className="font-bold text-emerald-700">~{result.estimatedProposals}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
