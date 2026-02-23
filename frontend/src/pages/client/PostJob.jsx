import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksApi } from '../../lib/api';
import { Loader2, PlusCircle, Briefcase, Tag, X } from 'lucide-react';
import { TECH_TAGS } from '../../constants/techTags';
import Swal from 'sweetalert2';

export default function PostJob() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState({ title:'',description:'',budget:'',duration:'',techSkills:[] });
  const [skillPicker, setSkillPicker] = useState('');
  const set = k => e => setForm(f => ({...f,[k]:e.target.value}));

  const addSkill = () => {
    if (!skillPicker) return;
    setForm((prev) => ({
      ...prev,
      techSkills: prev.techSkills.includes(skillPicker)
        ? prev.techSkills
        : [...prev.techSkills, skillPicker],
    }));
    setSkillPicker('');
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      techSkills: prev.techSkills.filter((s) => s !== skill),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    if (form.techSkills.length === 0) {
      setLoading(false);
      return Swal.fire({
        icon: 'warning',
        title: 'Add required skills',
        text: 'Please select at least one skill tag from the predefined list.',
        confirmButtonColor: '#059669',
      });
    }
    try {
      const res = await tasksApi.create({
        title: form.title, description: form.description,
        budget: parseFloat(form.budget), duration: form.duration,
        techSkills: form.techSkills,
      });
      if (res.success) {
        Swal.fire({
          icon: 'success',
          title: 'Job Posted!',
          text: 'Your job has been successfully posted to the marketplace.',
          timer: 2000,
          showConfirmButton: false,
          toast: true,
          position: 'top-end',
        });
        navigate('/client/my-jobs');
      }
    } catch (err) { 
      Swal.fire({
        icon: 'error',
        title: 'Failed to post job',
        text: err.message || 'Please check your inputs and try again.',
        confirmButtonColor: '#059669',
      });
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
          <Briefcase className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Post a Job</h1>
          <p className="text-slate-500 text-sm mt-1">Describe your project and find the right developer.</p>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-5">
            <F label="Job Title" value={form.title} onChange={set('title')} placeholder="e.g. Build a React e-commerce website" required />
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Project Description</label>
              <textarea value={form.description} onChange={set('description')} required rows={6}
                placeholder="Describe the project requirements, deliverables, and any specific skills needed..."
                className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none transition-all shadow-sm"/>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Budget (₹)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₹</span>
                  <input type="number" value={form.budget} onChange={set('budget')} placeholder="50000" required min="1"
                    className="w-full pl-9 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"/>
                </div>
              </div>
              <F label="Expected Duration" value={form.duration} onChange={set('duration')} placeholder="e.g. 2 weeks, 1 month" required />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Required Skills</label>
              <div className="flex gap-2">
                <select
                  value={skillPicker}
                  onChange={(e) => setSkillPicker(e.target.value)}
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white transition-all shadow-sm"
                >
                  <option value="">Select a skill tag</option>
                  {TECH_TAGS.map((tag) => (
                    <option key={tag} value={tag} disabled={form.techSkills.includes(tag)}>
                      {tag}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addSkill}
                  disabled={!skillPicker}
                  className="px-4 py-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-700 text-sm font-semibold hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 min-h-[1.75rem]">
                {form.techSkills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-xs font-semibold">
                    <Tag className="w-3 h-3" />
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-emerald-900">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
                {form.techSkills.length === 0 && (
                  <p className="text-xs text-slate-400">No skills selected yet.</p>
                )}
              </div>
            </div>
          </div>
          
          <div className="pt-6 border-t border-slate-100 flex justify-end">
            <button type="button" onClick={() => navigate(-1)} className="px-6 py-2.5 text-slate-600 font-medium hover:bg-slate-50 rounded-xl transition-colors mr-3">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-8 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <PlusCircle className="w-5 h-5"/>}
              Post Job Now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function F({label,type='text',value,onChange,placeholder,required=false}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
        className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"/>
    </div>
  );
}
