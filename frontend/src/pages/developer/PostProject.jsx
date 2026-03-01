import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectsApi } from '../../lib/api';
import { Loader2, PlusSquare, Code2, Download, Wrench, Globe, Github, Lock, Tag, X, Image } from 'lucide-react';
import { TECH_TAGS } from '../../constants/techTags';
import Swal from 'sweetalert2';

export default function PostProject() {
  const navigate   = useNavigate();
  const CATEGORIES = [
    'Web Application', 'Mobile App', 'E-Commerce', 'API / Backend',
    'UI/UX Template', 'Dashboard', 'CMS', 'DevTools', 'Machine Learning', 'Other',
  ];
  const [form, setForm] = useState({
    title: '', description: '', techStack: [], price: '', category: '',
    type: 'READY_MADE',
    githubLink: '', demoLink: '',
    downloadUrl: '', repoInviteUrl: '',
  });
  const [loading, setLoading] = useState(false);
  const [techPicker, setTechPicker] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [images, setImages] = useState([]);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const isReady = form.type === 'READY_MADE';

  const addImage = () => {
    const url = imageInput.trim();
    if (!url) return;
    setImages(prev => prev.includes(url) ? prev : [...prev, url]);
    setImageInput('');
  };

  const addTech = () => {
    if (!techPicker) return;
    setForm((prev) => ({
      ...prev,
      techStack: prev.techStack.includes(techPicker)
        ? prev.techStack
        : [...prev.techStack, techPicker],
    }));
    setTechPicker('');
  };

  const removeTech = (skill) => {
    setForm((prev) => ({
      ...prev,
      techStack: prev.techStack.filter((s) => s !== skill),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isReady && !form.downloadUrl && !form.repoInviteUrl) {
      Swal.fire({ icon: 'warning', title: 'Delivery URLs required',
        text: 'For a Ready-Made project, add at least a Download URL or a GitHub Repo Invite URL so buyers can receive the project.',
        confirmButtonColor: '#9333ea' });
      return;
    }
    if (form.techStack.length === 0) {
      Swal.fire({ icon: 'warning', title: 'Select tech stack',
        text: 'Please choose at least one predefined tech tag.',
        confirmButtonColor: '#9333ea' });
      return;
    }
    setLoading(true);
    try {
      const res = await projectsApi.create({
        title:       form.title,
        description: form.description,
        price:       parseFloat(form.price),
        category:    form.category,
        type:        form.type,
        techStack:   form.techStack,
        ...(images.length > 0            && { images }),
        ...(form.githubLink    && { githubLink:    form.githubLink    }),
        ...(form.demoLink      && { demoLink:      form.demoLink      }),
        ...(form.downloadUrl   && { downloadUrl:   form.downloadUrl   }),
        ...(form.repoInviteUrl && { repoInviteUrl: form.repoInviteUrl }),
      });
      if (res.success) {
        Swal.fire({
          icon: 'success', title: 'Project Listed!',
          text: 'Your project was submitted for admin approval before going live.',
          timer: 2000, showConfirmButton: false, toast: true, position: 'top-end',
        });
        navigate('/marketplace');
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed to list project',
        text: err.message || 'Please check your inputs and try again.',
        confirmButtonColor: '#9333ea' });
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
          <Code2 className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sell a Project</h1>
          <p className="text-slate-500 text-sm mt-1">List your project on the marketplace.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Type */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">Project Type</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: 'READY_MADE',   icon: Download, title: 'Ready-Made',   desc: 'Buyer gets source code/repo immediately after payment' },
                { val: 'CUSTOMIZABLE', icon: Wrench,   title: 'Customizable', desc: 'Buyer requests modifications; you work directly with them' },
              ].map(({ val, icon: Icon, title, desc }) => (
                <button key={val} type="button" onClick={() => setForm(f => ({ ...f, type: val }))}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                    form.type === val
                      ? val === 'READY_MADE'
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-amber-500 bg-amber-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}>
                  <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${form.type === val ? (val === 'READY_MADE' ? 'text-emerald-600' : 'text-amber-600') : 'text-slate-400'}`}/>
                  <div>
                    <p className={`font-semibold text-sm ${form.type === val ? (val === 'READY_MADE' ? 'text-emerald-800' : 'text-amber-800') : 'text-slate-700'}`}>{title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Basic info */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Project Title</label>
            <input type="text" value={form.title} onChange={set('title')} placeholder="e.g. Full-Stack E-Commerce App" required
              className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"/>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
            <textarea value={form.description} onChange={set('description')} required rows={5}
              placeholder="Describe what the project does, features included, and what the buyer gets..."
              className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 resize-none transition-all shadow-sm"/>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
              <select value={form.category} onChange={set('category')} required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-white transition-all shadow-sm">
                <option value="">Select a category…</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Price (₹)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₹</span>
                <input type="number" value={form.price} onChange={set('price')} placeholder="2999" required min="1"
                  className="w-full pl-9 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"/>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Tech Stack</label>
            <div className="flex gap-2">
              <select
                value={techPicker}
                onChange={(e) => setTechPicker(e.target.value)}
                className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-white transition-all shadow-sm"
              >
                <option value="">Select a tech tag</option>
                {TECH_TAGS.map((tag) => (
                  <option key={tag} value={tag} disabled={form.techStack.includes(tag)}>
                    {tag}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addTech}
                disabled={!techPicker}
                className="px-4 py-3 rounded-xl border border-purple-300 bg-purple-50 text-purple-700 text-sm font-semibold hover:bg-purple-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 min-h-[1.75rem]">
              {form.techStack.map((skill) => (
                <span key={skill} className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-full text-xs font-semibold">
                  <Tag className="w-3 h-3" />
                  {skill}
                  <button type="button" onClick={() => removeTech(skill)} className="hover:text-purple-900">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
              {form.techStack.length === 0 && (
                <p className="text-xs text-slate-400">No tech tags selected yet.</p>
              )}
            </div>
          </div>

          {/* Public preview links */}
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <Image className="w-4 h-4 text-slate-400"/> Project Images
              <span className="font-normal text-slate-400 text-xs">(screenshot/preview URLs — optional)</span>
            </p>
            <div className="flex gap-2">
              <input
                type="url"
                value={imageInput}
                onChange={e => setImageInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addImage())}
                placeholder="https://i.imgur.com/screenshot.png"
                className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
              />
              <button type="button" onClick={addImage}
                disabled={!imageInput.trim()}
                className="px-4 py-3 rounded-xl border border-purple-300 bg-purple-50 text-purple-700 text-sm font-semibold hover:bg-purple-100 disabled:opacity-50 disabled:cursor-not-allowed">
                Add
              </button>
            </div>
            {images.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {images.map((url, i) => (
                  <div key={i} className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-video">
                    <img src={url} alt={`preview-${i}`} className="w-full h-full object-cover" onError={e => { e.target.style.display='none'; }}/>
                    <button type="button" onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-3 h-3"/>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Public preview links */}
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-1 flex items-center gap-2">
              <Globe className="w-4 h-4 text-slate-400"/> Public Preview Links
              <span className="font-normal text-slate-400 text-xs">(visible to all buyers before purchase)</span>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Live Demo URL <span className="text-slate-400">(optional)</span></label>
                <input type="url" value={form.demoLink} onChange={set('demoLink')} placeholder="https://yourproject.com"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"/>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Public GitHub Repo <span className="text-slate-400">(optional)</span></label>
                <input type="url" value={form.githubLink} onChange={set('githubLink')} placeholder="https://github.com/you/project"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"/>
              </div>
            </div>
          </div>

          {/* Delivery links — only for READY_MADE */}
          {isReady && (
            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-4">
              <p className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
                <Lock className="w-4 h-4"/> Delivery Links
                <span className="font-normal text-emerald-700 text-xs">(sent to buyer after purchase — at least one required)</span>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-emerald-700 mb-1.5">
                    <Download className="w-3.5 h-3.5 inline mr-1"/>Download URL (ZIP / Google Drive)
                  </label>
                  <input type="url" value={form.downloadUrl} onChange={set('downloadUrl')} placeholder="https://drive.google.com/..."
                    className="w-full px-4 py-2.5 border border-emerald-300 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"/>
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-700 mb-1.5">
                    <Github className="w-3.5 h-3.5 inline mr-1"/>GitHub Repo Invite URL (private access)
                  </label>
                  <input type="url" value={form.repoInviteUrl} onChange={set('repoInviteUrl')} placeholder="https://github.com/you/project/invitations/..."
                    className="w-full px-4 py-2.5 border border-emerald-300 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"/>
                </div>
              </div>
              <p className="text-xs text-emerald-600">
                These links are <strong>private</strong> — only shown to buyers after the admin confirms delivery. The admin will use these when processing each order.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button type="button" onClick={() => navigate(-1)}
              className="px-6 py-2.5 text-slate-600 font-medium hover:bg-slate-50 rounded-xl transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-8 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <PlusSquare className="w-5 h-5"/>}
              List on Marketplace
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
