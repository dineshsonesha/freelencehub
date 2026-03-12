import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { marketplaceApi } from '../../lib/api';
import { TECH_TAGS } from '../../constants/techTags';
import { Loader2, PlusCircle, Tag, X } from 'lucide-react';
import swal from '../../utils/swal';

const CATEGORIES = ['Web App', 'Mobile App', 'Dashboard', 'SaaS', 'E-commerce', 'AI/ML', 'DevOps', 'Other'];

export default function SellProject() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [skillPicker, setSkillPicker] = useState('');
  const [form, setForm] = useState({
    title: '',
    shortDescription: '',
    description: '',
    category: '',
    price: '',
    techStack: [],
    thumbnail: '',
    liveDemoUrl: '',
    repoUrl: '',
    filesUrl: '',
    featuresText: '',
    filesIncludedText: '',
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const addSkill = () => {
    if (!skillPicker) return;
    setForm((prev) => ({
      ...prev,
      techStack: prev.techStack.includes(skillPicker) ? prev.techStack : [...prev.techStack, skillPicker],
    }));
    setSkillPicker('');
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({ ...prev, techStack: prev.techStack.filter((s) => s !== skill) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) return swal.errorToast('Required', 'Please select a project category');
    if (form.techStack.length === 0) return swal.errorToast('Required', 'Please add at least one tech tag');

    setLoading(true);
    try {
      const payload = {
        title: form.title,
        shortDescription: form.shortDescription,
        description: form.description,
        category: form.category,
        price: Number(form.price),
        techStack: form.techStack,
        thumbnail: form.thumbnail,
        liveDemoUrl: form.liveDemoUrl,
        repoUrl: form.repoUrl,
        filesUrl: form.filesUrl,
        features: form.featuresText.split('\n').map((x) => x.trim()).filter(Boolean),
        filesIncluded: form.filesIncludedText.split('\n').map((x) => x.trim()).filter(Boolean),
      };

      const res = await marketplaceApi.create(payload);
      if (res.success) {
        swal.successToast('Project submitted', 'Your listing is now pending admin approval');
        navigate('/developer/marketplace-manage');
      }
    } catch (err) {
      swal.error('Failed to submit', err.message || 'Please check the form and try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />

        <form onSubmit={handleSubmit} className="space-y-6 p-8">
          <F label="Project Title" value={form.title} onChange={set('title')} placeholder="e.g. Multi-vendor E-commerce SaaS" required />
          <F label="Short Description" value={form.shortDescription} onChange={set('shortDescription')} placeholder="One line summary for listing cards" required />

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Project Description</label>
            <textarea
              value={form.description}
              onChange={set('description')}
              required
              rows={5}
              placeholder="Explain architecture, use-cases, deliverables, and setup steps"
              className="w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Category</label>
              <select value={form.category} onChange={set('category')} className="w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100">
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <F label="Price (Rs.)" type="number" value={form.price} onChange={set('price')} placeholder="4999" required />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Tech Stack</label>
            <div className="flex gap-2">
              <select value={skillPicker} onChange={(e) => setSkillPicker(e.target.value)} className="flex-1 px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100">
                <option value="">Select tech tag</option>
                {TECH_TAGS.map((tag) => <option key={tag} value={tag} disabled={form.techStack.includes(tag)}>{tag}</option>)}
              </select>
              <button type="button" onClick={addSkill} className="px-4 py-3 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 text-sm font-semibold">Add</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 min-h-[1.75rem]">
              {form.techStack.length > 0 ? form.techStack.map((skill) => (
                <span key={skill} className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full text-xs font-semibold">
                  <Tag className="w-3 h-3" /> {skill}
                  <button type="button" onClick={() => removeSkill(skill)}><X className="w-3.5 h-3.5" /></button>
                </span>
              )) : <p className="text-xs text-slate-400">No tags selected yet.</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <F label="Thumbnail URL" value={form.thumbnail} onChange={set('thumbnail')} placeholder="https://..." />
            <F label="Live Demo URL" value={form.liveDemoUrl} onChange={set('liveDemoUrl')} placeholder="https://..." />
            <F label="Repository URL" value={form.repoUrl} onChange={set('repoUrl')} placeholder="https://..." />
            <F label="Files/Drive URL" value={form.filesUrl} onChange={set('filesUrl')} placeholder="https://..." />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Features (one per line)</label>
              <textarea value={form.featuresText} onChange={set('featuresText')} rows={5} placeholder="Authentication\nAdmin panel\nPayments" className="w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Files Included (one per line)</label>
              <textarea value={form.filesIncludedText} onChange={set('filesIncludedText')} rows={5} placeholder="Source code\nSetup docs\nDB schema" className="w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-[#2A3446] flex items-center justify-end gap-3">
            <button type="button" onClick={() => navigate(-1)} className="px-6 py-2.5 text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-[#2A3446] rounded-xl">Cancel</button>
            <button type="submit" disabled={loading} className="flex items-center gap-2 px-8 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl disabled:opacity-60">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlusCircle className="w-5 h-5" />} Submit for Approval
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function F({ label, type = 'text', value, onChange, placeholder, required = false }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100"
      />
    </div>
  );
}
