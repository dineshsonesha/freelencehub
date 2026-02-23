import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { tasksApi, walletApi, proposalsApi } from '../../lib/api';
import { Briefcase, DollarSign, Clock, CheckCircle, PlusCircle, ChevronRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

const STATUS_COLOR = {
  OPEN: 'bg-blue-100 text-blue-700',
  PAYMENT_HELD: 'bg-amber-100 text-amber-700',
  IN_PROGRESS: 'bg-indigo-100 text-indigo-700',
  SUBMITTED: 'bg-purple-100 text-purple-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export default function ClientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ tasks: [], wallet: null, loading: true });

  useEffect(() => {
    Promise.all([tasksApi.getMyTasks(), walletApi.get()])
      .then(([t, w]) => setData({ tasks: t.data || [], wallet: w.data, loading: false }))
      .catch(() => setData(d => ({ ...d, loading: false })));
  }, []);

  const stats = {
    active: data.tasks.filter(t => ['OPEN','PAYMENT_HELD','IN_PROGRESS'].includes(t.status)).length,
    completed: data.tasks.filter(t => t.status === 'COMPLETED').length,
    pending: data.tasks.filter(t => t.status === 'SUBMITTED').length,
    balance: data.wallet?.balance ?? 0,
  };

  if (data.loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-slate-500 text-sm mt-1">Here's what's happening with your projects today.</p>
        </div>
        <Link to="/client/post-job"
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-all shadow-soft hover:shadow-soft-lg">
          <PlusCircle className="w-4 h-4"/>Post a Job
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Jobs',    value: stats.active,    icon: Briefcase, color: 'text-indigo-600',  bg: 'bg-indigo-50' },
          { label: 'Awaiting Review',value: stats.pending,   icon: Clock,      color: 'text-amber-600',   bg: 'bg-amber-50'  },
          { label: 'Completed',      value: stats.completed, icon: CheckCircle,color: 'text-emerald-600',   bg: 'bg-emerald-50'  },
          { label: 'Wallet Balance', value: '₹'+stats.balance.toLocaleString(), icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-soft hover:shadow-soft-lg transition-shadow">
            <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>
              <Icon className={`w-5 h-5 ${color}`}/>
            </div>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">{value}</p>
            <p className="text-sm text-slate-500 mt-1 font-medium">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent jobs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="font-semibold text-slate-800">Recent Jobs</h2>
          <Link to="/client/my-jobs" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1 transition-colors">
            View all <ChevronRight className="w-4 h-4"/>
          </Link>
        </div>
        {data.tasks.length === 0 ? (
          <EmptyState 
            icon={Briefcase}
            title="No jobs posted yet"
            description="You haven't posted any jobs. Create your first job posting to start receiving proposals from top developers."
            actionLabel="Post Your First Job"
            onAction={() => navigate('/client/post-job')}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {data.tasks.slice(0, 5).map(task => (
              <div key={task._id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50/80 transition-colors">
                <div>
                  <p className="font-semibold text-slate-900">{task.title}</p>
                  <p className="text-sm text-slate-500 mt-1">Budget: <span className="font-medium text-slate-700">₹{task.budget?.toLocaleString()}</span> • {task.techSkills?.slice(0,3).join(', ')}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${STATUS_COLOR[task.status] || 'bg-slate-100 text-slate-600'}`}>
                  {task.status?.replace('_',' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const Loader = () => (
  <div className="flex items-center justify-center h-64">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"/>
  </div>
);
