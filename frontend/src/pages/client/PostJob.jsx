import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksApi } from '../../lib/api';
import { Loader2, PlusCircle, Tag, X } from 'lucide-react';
import { TECH_TAGS } from '../../constants/techTags';
import swal from '../../utils/swal';

export default function PostJob() {
  const navigate = useNavigate();
  const [loading, setLoading]         = useState(false);
  const [skillPicker, setSkillPicker] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', budget: '', duration: '', techSkills: [],
  });

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const addSkill = () => {
    if (!skillPicker) return;
    setForm(prev => ({
      ...prev,
      techSkills: prev.techSkills.includes(skillPicker)
        ? prev.techSkills
        : [...prev.techSkills, skillPicker],
    }));
    setSkillPicker('');
  };

  const removeSkill = skill =>
    setForm(prev => ({ ...prev, techSkills: prev.techSkills.filter(s => s !== skill) }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.techSkills.length === 0) {
      return swal.show({
        icon: 'warning',
        title: 'Add required skills',
        text: 'Please select at least one skill tag from the list.',
      });
    }
    setLoading(true);
    try {
      const res = await tasksApi.create({
        title:       form.title,
        description: form.description,
        budget:      parseFloat(form.budget),
        duration:    form.duration,
        techSkills:  form.techSkills,
      });
      if (res.success) {
        swal.successToast('Job Posted!', 'Your job has been successfully posted to the marketplace.');
        navigate('/client/my-jobs');
      }
    } catch (err) {
      swal.error('Failed to post job', err.message || 'Please check your inputs and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm overflow-hidden">
        {/* Top gradient bar */}
        <div className="h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />
        <form onSubmit={handleSubmit} className="space-y-6 p-8">
          <div className="space-y-5">

            {/* Job Title */}
            <F label="Job Title" value={form.title} onChange={set('title')}
              placeholder="e.g. Build a React e-commerce website" required />

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Project Description</label>
              <textarea
                value={form.description}
                onChange={set('description')}
                required
                rows={6}
                placeholder="Describe the project requirements, deliverables, and any specific skills needed..."
                className="w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:focus:border-indigo-500/70 resize-none transition-all bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600"
              />
            </div>

            {/* Budget + Duration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Budget (Rs.)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-medium">Rs.</span>
                  <input
                    type="number"
                    value={form.budget}
                    onChange={set('budget')}
                    placeholder="50000"
                    required
                    min="1"
                    className="w-full pl-12 pr-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:focus:border-indigo-500/70 transition-all bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600"
                  />
                </div>
              </div>

              <F label="Expected Duration" value={form.duration} onChange={set('duration')}
                placeholder="e.g. 2 weeks, 1 month" required />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Required Skills</label>
              <div className="flex gap-2">
                <select
                  value={skillPicker}
                  onChange={e => setSkillPicker(e.target.value)}
                  className="flex-1 px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:focus:border-indigo-500/70 bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100 transition-all"
                >
                  <option value="">Select a skill tag</option>
                  {TECH_TAGS.map(tag => (
                    <option key={tag} value={tag} disabled={form.techSkills.includes(tag)}>{tag}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addSkill}
                  disabled={!skillPicker}
                  className="px-4 py-3 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 text-sm font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Add
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 min-h-[1.75rem]">
                {form.techSkills.length > 0 ? (
                  form.techSkills.map(skill => (
                    <span key={skill}
                      className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full text-xs font-semibold">
                      <Tag className="w-3 h-3" />
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)}
                        className="hover:text-indigo-900 transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">No skills selected yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-6 border-t border-slate-100 dark:border-[#2A3446] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-[#2A3446] hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-[#1E293B] rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-8 py-2.5 bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white font-semibold rounded-xl transition-all shadow-md shadow-indigo-200/60 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlusCircle className="w-5 h-5" />}
              Post Job Now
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
        className="w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:focus:border-indigo-500/70 transition-all bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600"
      />
    </div>
  );
}
