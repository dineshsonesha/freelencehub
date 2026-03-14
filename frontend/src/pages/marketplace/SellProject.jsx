import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const isEdit = Boolean(projectId);

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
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

  useEffect(() => {
    if (!projectId) return;

    let active = true;
    setLoading(true);
    marketplaceApi.getProject(projectId)
      .then((res) => {
        if (!active) return;
        const project = res?.data || {};
        setForm({
          title: project.title || '',
          category: project.category || '',
          price: project.price || '',
          shortDescription: project.shortDescription || '',
          description: project.description || '',
          techStackText: (project.techStack || []).join(', '),
          featuresText: (project.features || []).join('\n'),
          thumbnailUrl: project.thumbnailUrl || '',
          demoVideoUrl: project.demoVideoUrl || '',
          liveDemoUrl: project.liveDemoUrl || '',
          repoUrl: project.repoUrl || '',
          filesIncludedText: (project.filesIncluded || []).join(', '),
          filesBundleUrl: project.filesBundleUrl || '',
        });
      })
      .catch(() => swal.error('Failed to load project', 'Project not found or inaccessible'))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [projectId]);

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

      if (isEdit) {
        await marketplaceApi.updateProject(projectId, payload);
        swal.successToast('Project updated successfully');
      } else {
        await marketplaceApi.createProject(payload);
        swal.successToast('Project submitted for approval');
      }
      navigate('/marketplace/projects');
    } catch (error) {
      swal.error('Failed to submit project', error.message || 'Please try again');
    } finally {
      setSaving(false);
    }
  };

  const inputCls = 'w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:focus:border-indigo-500/70 transition-all bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600';
  const labelCls = 'block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />
        {loading ? (
          <div className="p-8 text-sm text-slate-500 dark:text-slate-400"><Loader2 className="w-4 h-4 inline animate-spin mr-2" />Loading project data...</div>
        ) : (
        <form onSubmit={submit} className="p-8 space-y-6">
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
                <label className={labelCls}>Project Title *</label>
            <input className={inputCls} value={form.title} onChange={set('title')} placeholder="AI SaaS Admin Dashboard" />
          </div>
          <div>
                <label className={labelCls}>Project Category *</label>
            <select className={inputCls} value={form.category} onChange={set('category')}>
              <option value="">Select category</option>
              {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>
        </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div>
                <label className={labelCls}>Price (Rs.) *</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-medium">Rs.</span>
                  <input type="number" min="1" className={`${inputCls} pl-12`} value={form.price} onChange={set('price')} placeholder="5000" />
                </div>
          </div>
          <div className="lg:col-span-2">
                <label className={labelCls}>Short Description</label>
            <input className={inputCls} value={form.shortDescription} onChange={set('shortDescription')} placeholder="One-line value proposition for listing cards" />
          </div>
        </div>

        <div>
              <label className={labelCls}>Project Description *</label>
              <textarea rows={6} className={`${inputCls} resize-none`} value={form.description} onChange={set('description')} placeholder="Describe project architecture, modules, setup instructions..." />
        </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
                <label className={labelCls}>Tech Stack (comma separated)</label>
            <input className={inputCls} value={form.techStackText} onChange={set('techStackText')} placeholder="React, Node.js, MongoDB, Tailwind" />
          </div>
          <div>
                <label className={labelCls}>Files Included (comma separated)</label>
            <input className={inputCls} value={form.filesIncludedText} onChange={set('filesIncludedText')} placeholder="Source code, docs, assets" />
          </div>
        </div>

        <div>
              <label className={labelCls}>Features (one per line)</label>
          <textarea rows={4} className={`${inputCls} resize-none`} value={form.featuresText} onChange={set('featuresText')} placeholder={'Authentication\nDashboard\nAPI integrations'} />
        </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
                <label className={labelCls}>Thumbnail URL</label>
            <input className={inputCls} value={form.thumbnailUrl} onChange={set('thumbnailUrl')} placeholder="https://..." />
          </div>
          <div>
                <label className={labelCls}>Demo Video URL</label>
            <input className={inputCls} value={form.demoVideoUrl} onChange={set('demoVideoUrl')} placeholder="https://youtube.com/..." />
          </div>
          <div>
                <label className={labelCls}>Live Demo URL</label>
            <input className={inputCls} value={form.liveDemoUrl} onChange={set('liveDemoUrl')} placeholder="https://demo.example.com" />
          </div>
          <div>
                <label className={labelCls}>Git Repository URL (optional)</label>
            <input className={inputCls} value={form.repoUrl} onChange={set('repoUrl')} placeholder="https://github.com/..." />
          </div>
          <div className="lg:col-span-2">
                <label className={labelCls}>Project Files URL (zip)</label>
            <input className={inputCls} value={form.filesBundleUrl} onChange={set('filesBundleUrl')} placeholder="https://storage.example.com/project.zip" />
          </div>
        </div>

            <div className="rounded-xl border border-dashed border-slate-300 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] p-4 text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-indigo-400" />
              For production, connect secure object storage upload + malware scan pipeline.
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-[#2A3446] flex items-center justify-end gap-3">
            <button type="button" onClick={() => navigate('/marketplace/projects')} className="px-6 py-2.5 text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-[#2A3446] hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-[#1E293B] rounded-xl transition-all">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-8 py-2.5 bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white font-semibold rounded-xl transition-all shadow-md shadow-indigo-200/60 disabled:opacity-60 disabled:cursor-not-allowed">
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {saving ? (isEdit ? 'Saving...' : 'Submitting...') : (isEdit ? 'Update Project' : 'Submit for Approval')}
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
