import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { tasksApi } from '../../lib/api';
import { Loader2, Save, Tag, X, Pencil } from 'lucide-react';
import { TECH_TAGS } from '../../constants/techTags';
import swal from '../../utils/swal';

export default function UpdateJob() {
  const navigate = useNavigate();
  const { taskId } = useParams();
  const [loading,     setLoading]     = useState(false);
  const [fetching,    setFetching]    = useState(true);
  const [skillPicker, setSkillPicker] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', budget: '', duration: '', techSkills: [],
  });

  useEffect(() => {
    tasksApi.getById(taskId)
      .then(r => {
        const t = r.data;
        if (t.status !== 'OPEN') {
          swal.show({ icon: 'warning', title: 'Cannot Edit', text: 'Only OPEN jobs can be edited.' });
          navigate('/client/my-jobs');
          return;
        }
        setForm({
          title:       t.title       || '',
          description: t.description || '',
          budget:      t.budget      || '',
          duration:    t.duration    || '',
          techSkills:  t.techSkills  || [],
        });
      })
      .catch(e => {
        swal.error('Failed to load job', e.message);
        navigate('/client/my-jobs');
      })
      .finally(() => setFetching(false));
  }, [taskId]);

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
      await tasksApi.update(taskId, {
        title:       form.title,
        description: form.description,
        budget:      parseFloat(form.budget),
        duration:    form.duration,
        techSkills:  form.techSkills,
      });
      swal.successToast('Job Updated!', 'Your job listing has been updated successfully.');
      navigate('/client/my-jobs');
    } catch (err) {
      swal.error('Update failed', err.message || 'Please check your inputs and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-8 space-y-6">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="h-12 bg-slate-100 dark:bg-slate-700/50 animate-pulse rounded-xl" />
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] border-t-4 border-t-indigo-500 p-8 shadow-sm">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-center shrink-0">
            <Pencil className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Update Job</h1>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">Edit your job listing details below.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-5">

            {/* Job Title */}
            <F label="Job Title" value={form.title} onChange={set('title')}
              placeholder="e.g. Build a React e-commerce website" required />

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Project Description
              </label>
              <textarea
                value={form.description}
                onChange={set('description')}
                required
                rows={6}
                placeholder="Describe the project requirements, deliverables, and any specific skills needed..."
                className="w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] dark:bg-[#0d1526] dark:text-slate-100 dark:placeholder-slate-500 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none transition-all shadow-sm"
              />
            </div>

            {/* Budget + Duration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Budget (₹)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-medium">₹</span>
                  <input
                    type="number"
                    value={form.budget}
                    onChange={set('budget')}
                    placeholder="50000"
                    required
                    min="1"
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 dark:border-[#2A3446] dark:bg-[#0d1526] dark:text-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                  />
                </div>
              </div>
              <F label="Expected Duration" value={form.duration} onChange={set('duration')}
                placeholder="e.g. 2 weeks, 1 month" required />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Required Skills</label>
              <div className="flex gap-2">
                <select
                  value={skillPicker}
                  onChange={e => setSkillPicker(e.target.value)}
                  className="flex-1 px-4 py-3 border border-slate-300 dark:border-[#2A3446] dark:bg-[#0d1526] dark:text-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all shadow-sm"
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
                  className="px-4 py-3 rounded-xl border border-indigo-300 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 text-sm font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Add
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 min-h-[1.75rem]">
                {form.techSkills.length > 0 ? (
                  form.techSkills.map(skill => (
                    <span key={skill}
                      className="inline-flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900/50 px-2.5 py-1 rounded-full text-xs font-semibold">
                      <Tag className="w-3 h-3" />
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)}
                        className="hover:text-indigo-900 dark:hover:text-indigo-100 transition-colors">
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
              onClick={() => navigate('/client/my-jobs')}
              className="px-6 py-2.5 text-slate-600 dark:text-slate-400 font-semibold border border-slate-200 dark:border-[#2A3446] hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-[#1A2332] rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-8 py-2.5 bg-indigo-500 hover:bg-indigo-600 hover:-translate-y-px hover:shadow-lg active:scale-95 text-white font-semibold rounded-xl transition-all shadow-md shadow-indigo-200/60 dark:shadow-indigo-900/30 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Update Job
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
      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full px-4 py-3 border border-slate-300 dark:border-[#2A3446] dark:bg-[#0d1526] dark:text-slate-100 dark:placeholder-slate-500 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
      />
    </div>
  );
}
