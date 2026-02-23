import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tasksApi } from '../../lib/api';
import { Search, Briefcase, DollarSign, Clock, Tag } from 'lucide-react';
import { TECH_TAGS } from '../../constants/techTags';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

export default function FindJobs() {
  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [skill, setSkill]     = useState('');

  useEffect(() => {
    tasksApi.getAll({ status:'OPEN', techSkills: skill || undefined })
      .then(r => setTasks(r.data||[]))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [skill]);

  const filtered = tasks.filter(t =>
    !search || t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Find Jobs</h1>
        <p className="text-slate-500 text-sm mt-1">Browse available projects and submit your proposals.</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search jobs by title or keywords..."
            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </div>
        <select value={skill} onChange={e=>setSkill(e.target.value)}
          className="w-56 px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white">
          <option value="">All Skills</option>
          {TECH_TAGS.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                  <div className="flex gap-4 pt-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <Skeleton className="h-10 w-28" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState 
          icon={Briefcase}
          title="No jobs found"
          description="We couldn't find any jobs matching your current search criteria. Try adjusting your filters or keywords."
          actionLabel="Clear Filters"
          onAction={() => { setSearch(''); setSkill(''); }}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map(task => (
            <div key={task._id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-soft hover:shadow-soft-lg transition-all duration-200">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">{task.title}</h3>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">{task.description}</p>
                  <div className="flex items-center gap-4 mt-3 flex-wrap">
                    <span className="flex items-center gap-1 text-sm text-emerald-600 font-semibold">
                      <DollarSign className="w-4 h-4"/>₹{task.budget?.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1 text-sm text-slate-500">
                      <Clock className="w-4 h-4"/>{task.duration}
                    </span>
                    {task.techSkills?.length > 0 && (
                      <div className="flex gap-1.5 flex-wrap">
                        {task.techSkills.map(s=>(
                          <span key={s} className="flex items-center gap-0.5 bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-xs font-medium">
                            <Tag className="w-3 h-3"/>{s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <Link to={`/developer/job/${task._id}`}
                  className="flex-shrink-0 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-lg transition-colors">
                  View & Apply
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
