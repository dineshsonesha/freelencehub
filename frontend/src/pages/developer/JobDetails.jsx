import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tasksApi, proposalsApi } from '../../lib/api';
import { DollarSign, Clock, Tag, Loader2, ChevronLeft, Send } from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';
import Swal from 'sweetalert2';

export default function JobDetails() {
  const { taskId } = useParams();
  const navigate   = useNavigate();
  const [task, setTask]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm]       = useState({ bidAmount:'', coverLetter:'', estimatedDuration:'' });
  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));

  useEffect(() => {
    tasksApi.getById(taskId)
      .then(r => setTask(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [taskId]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const res = await proposalsApi.create({
        taskId, bidAmount: parseFloat(form.bidAmount),
        coverLetter: form.coverLetter, estimatedDuration: form.estimatedDuration,
      });
      if (res.success) {
        Swal.fire({
          icon: 'success',
          title: 'Proposal Submitted!',
          text: 'The client will review your proposal and get back to you.',
          confirmButtonColor: '#9333ea',
        }).then(() => {
          navigate('/developer/my-proposals');
        });
      }
    } catch (err) { 
      Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: err.message || 'Could not submit proposal. Please try again.',
        confirmButtonColor: '#9333ea',
      });
    } finally { setSubmitting(false); }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <Skeleton className="w-32 h-6 rounded-lg" />
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft">
          <Skeleton className="w-3/4 h-8 rounded-lg mb-4" />
          <Skeleton className="w-full h-4 rounded-lg mb-2" />
          <Skeleton className="w-5/6 h-4 rounded-lg mb-6" />
          <div className="flex gap-4">
            <Skeleton className="w-24 h-6 rounded-full" />
            <Skeleton className="w-24 h-6 rounded-full" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft">
          <Skeleton className="w-48 h-6 rounded-lg mb-6" />
          <div className="grid grid-cols-2 gap-6 mb-6">
            <Skeleton className="w-full h-12 rounded-xl" />
            <Skeleton className="w-full h-12 rounded-xl" />
          </div>
          <Skeleton className="w-full h-32 rounded-xl mb-6" />
          <Skeleton className="w-40 h-12 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!task) return (
    <div className="max-w-4xl mx-auto text-center py-16">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
        <Tag className="w-8 h-8 text-slate-400" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-2">Job Not Found</h2>
      <p className="text-slate-500 mb-6">The job you are looking for does not exist or has been removed.</p>
      <button onClick={() => navigate('/developer/find-jobs')} className="px-6 py-2.5 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors">
        Browse Other Jobs
      </button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm w-fit">
        <ChevronLeft className="w-4 h-4"/> Back to jobs
      </button>

      {/* Job card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft">
        <div className="flex items-start justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{task.title}</h1>
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-semibold whitespace-nowrap">
            <DollarSign className="w-5 h-5"/>
            ₹{task.budget?.toLocaleString()}
          </div>
        </div>
        
        <div className="prose prose-slate max-w-none mb-8">
          <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{task.description}</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-2 text-slate-600 font-medium">
            <Clock className="w-5 h-5 text-slate-400"/>
            {task.duration}
          </div>
          
          {task.techSkills?.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="w-5 h-5 text-slate-400"/>
              {task.techSkills.map(s=>(
                <span key={s} className="px-3 py-1 bg-purple-50 text-purple-700 rounded-lg text-sm font-medium border border-purple-100">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Proposal form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-purple-100 text-purple-600 rounded-xl">
            <Send className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Submit Your Proposal</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Your Bid (₹)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₹</span>
                <input type="number" value={form.bidAmount} onChange={set('bidAmount')} placeholder="45000" required min="1"
                  className="w-full pl-9 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"/>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Estimated Duration</label>
              <input type="text" value={form.estimatedDuration} onChange={set('estimatedDuration')} placeholder="e.g. 3 weeks" required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"/>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Cover Letter</label>
            <textarea value={form.coverLetter} onChange={set('coverLetter')} required rows={6}
              placeholder="Describe your relevant experience, approach to this project, and why you're the best fit..."
              className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 resize-none transition-all shadow-sm"/>
          </div>
          
          <div className="pt-4 flex justify-end">
            <button type="submit" disabled={submitting}
              className="flex items-center gap-2 px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed">
              {submitting ? <Loader2 className="w-5 h-5 animate-spin"/> : <Send className="w-5 h-5"/>}
              Submit Proposal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
