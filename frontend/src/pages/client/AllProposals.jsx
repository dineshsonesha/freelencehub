import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tasksApi, proposalsApi } from '../../lib/api';
import { Briefcase, Users, ChevronRight, Loader2 } from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';
import { EmptyState } from '../../components/ui/empty-state';

const STATUS_COLOR = {
  OPEN:         'bg-blue-100 text-blue-700',
  PAYMENT_HELD: 'bg-amber-100 text-amber-700',
  IN_PROGRESS:  'bg-indigo-100 text-indigo-700',
  SUBMITTED:    'bg-purple-100 text-purple-700',
  COMPLETED:    'bg-green-100 text-green-700',
  CANCELLED:    'bg-red-100 text-red-700',
};
const STATUS_LABEL = {
  OPEN: 'Open', PAYMENT_HELD: 'In Progress', IN_PROGRESS: 'In Progress',
  SUBMITTED: 'Awaiting Approval', COMPLETED: 'Completed', CANCELLED: 'Cancelled',
};

export default function AllProposals() {
  const [tasks, setTasks]   = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const r = await tasksApi.getMyTasks();
        const all = r.data || [];
        // Only show tasks that can have proposals (OPEN or developer already assigned)
        const relevant = all.filter(t => ['OPEN', 'PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED'].includes(t.status));
        setTasks(relevant);

        // Fetch proposal counts in parallel
        const results = await Promise.allSettled(relevant.map(t => proposalsApi.getByTask(t._id)));
        const countMap = {};
        relevant.forEach((t, i) => {
          const res = results[i];
          countMap[t._id] = res.status === 'fulfilled' ? (res.value?.data?.length || 0) : 0;
        });
        setCounts(countMap);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return (
    <div className="max-w-4xl mx-auto space-y-4">
      <Skeleton className="h-8 w-40 mb-6" />
      {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Proposals</h1>
        <p className="text-slate-500 text-sm mt-1">Select a job to view and manage its proposals.</p>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No active jobs"
          description="Post a job to start receiving proposals from developers."
          actionLabel="Post a Job"
          onAction={() => window.location.href = '/client/post-job'}
        />
      ) : (
        <div className="space-y-3">
          {tasks.map(task => {
            const count = counts[task._id] ?? 0;
            return (
              <Link
                key={task._id}
                to={`/client/proposals/${task._id}`}
                className="flex items-center justify-between gap-4 bg-white rounded-xl border border-slate-200 p-4 shadow-soft hover:shadow-soft-lg hover:border-emerald-200 transition-all duration-200 group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors truncate">
                      {task.title}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLOR[task.status] || 'bg-slate-100 text-slate-600'}`}>
                      {STATUS_LABEL[task.status] || task.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-1">{task.description}</p>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-sm font-semibold rounded-lg">
                    <Users className="w-4 h-4" />
                    {count} proposal{count !== 1 ? 's' : ''}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
