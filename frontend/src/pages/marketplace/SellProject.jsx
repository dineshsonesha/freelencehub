import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, UploadCloud } from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import swal from '../../utils/swal';

const CATEGORIES = [
  'E-commerce',
  'SaaS',
  'Dashboard',
  'AI Tool',
  'Mobile App',
  'Portfolio Template',
  'Other',
];

export default function SellProject() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: '',
    price: '',
    shortDescription: '',
    description: '',
    techStackText: '',
    featuresText: '',
    thumbnailUrl: '',
    demoVideoUrl: '',
    liveDemoUrl: '',
    repoUrl: '',
    filesIncludedText: 'source code, documentation, assets',
    filesBundleUrl: '',
  });

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.price) {
      return swal.error('Missing required fields', 'Please provide title, description and price.');
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category || 'Other',
        price: Number(form.price),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        techStack: form.techStackText.split(',').map((value) => value.trim()).filter(Boolean),
        features: form.featuresText.split('\n').map((value) => value.trim()).filter(Boolean),
        thumbnailUrl: form.thumbnailUrl.trim(),
        demoVideoUrl: form.demoVideoUrl.trim(),
        liveDemoUrl: form.liveDemoUrl.trim(),
        repoUrl: form.repoUrl.trim(),
        filesIncluded: form.filesIncludedText.split(',').map((value) => value.trim()).filter(Boolean),
        filesBundleUrl: form.filesBundleUrl.trim(),
      };

      await marketplaceApi.createProject(payload);
      swal.successToast('Project submitted for approval');
      navigate('/marketplace/projects');
    } catch (error) {
      swal.error('Failed to submit project', error.message || 'Please try again');
    } finally {
      setSaving(false);
    }
  };

  const inputCls = 'w-full px-3 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40';

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-indigo-700/35 via-blue-700/20 to-purple-700/35 p-6 sm:p-8">
        <h1 className="text-3xl font-black text-white">Sell a Project</h1>
        <p className="text-indigo-100/90 mt-2">Submit your completed project for admin approval and start earning.</p>
      </section>

      <form onSubmit={submit} className="rounded-2xl border border-slate-700 bg-slate-800/60 p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Project Title *</label>
            <input className={inputCls} value={form.title} onChange={set('title')} placeholder="AI SaaS Admin Dashboard" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Category *</label>
            <select className={inputCls} value={form.category} onChange={set('category')}>
              <option value="">Select category</option>
              {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Price (INR) *</label>
            <input type="number" min="1" className={inputCls} value={form.price} onChange={set('price')} placeholder="5000" />
          </div>
          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Short Description</label>
            <input className={inputCls} value={form.shortDescription} onChange={set('shortDescription')} placeholder="One-line value proposition for listing cards" />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description *</label>
          <textarea rows={5} className={`${inputCls} resize-none`} value={form.description} onChange={set('description')} placeholder="Describe project architecture, modules, setup instructions..." />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tech Stack (comma separated)</label>
            <input className={inputCls} value={form.techStackText} onChange={set('techStackText')} placeholder="React, Node.js, MongoDB, Tailwind" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Files Included (comma separated)</label>
            <input className={inputCls} value={form.filesIncludedText} onChange={set('filesIncludedText')} placeholder="Source code, docs, assets" />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Features (one per line)</label>
          <textarea rows={4} className={`${inputCls} resize-none`} value={form.featuresText} onChange={set('featuresText')} placeholder={'Authentication\nDashboard\nAPI integrations'} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Thumbnail URL</label>
            <input className={inputCls} value={form.thumbnailUrl} onChange={set('thumbnailUrl')} placeholder="https://..." />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Demo Video URL</label>
            <input className={inputCls} value={form.demoVideoUrl} onChange={set('demoVideoUrl')} placeholder="https://youtube.com/..." />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Demo URL</label>
            <input className={inputCls} value={form.liveDemoUrl} onChange={set('liveDemoUrl')} placeholder="https://demo.example.com" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Repository URL (optional)</label>
            <input className={inputCls} value={form.repoUrl} onChange={set('repoUrl')} placeholder="https://github.com/..." />
          </div>
          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Project Files URL (zip)</label>
            <input className={inputCls} value={form.filesBundleUrl} onChange={set('filesBundleUrl')} placeholder="https://storage.example.com/project.zip" />
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-slate-600 bg-slate-900/40 p-4 text-sm text-slate-400 flex items-center gap-2">
          <UploadCloud className="w-4 h-4 text-indigo-400" />
          For production, connect secure object storage upload + malware scan pipeline.
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/marketplace/projects')} className="px-4 py-2.5 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-700/40 text-sm font-semibold">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {saving ? 'Submitting...' : 'Submit for Approval'}
          </button>
        </div>
      </form>
    </div>
  );
}
