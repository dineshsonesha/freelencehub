import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { tasksApi, walletApi, proposalsApi } from '../../lib/api';
import { Briefcase, DollarSign, FileText, CheckCircle, Search, ChevronRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

const STATUS_COLOR = {
  OPEN:'bg-blue-100 text-blue-700', IN_PROGRESS:'bg-indigo-100 text-indigo-700',
  SUBMITTED:'bg-purple-100 text-purple-700', COMPLETED:'bg-green-100 text-green-700',
};

export default function DeveloperDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ proposals:[], assigned:[], wallet:null, loading:true });

  useEffect(() => {
    Promise.all([proposalsApi.getMine(), tasksApi.getMyAssigned(), walletApi.get()])
      .then(([p,t,w]) => setData({ proposals:p.data||[], assigned:t.data||[], wallet:w.data, loading:false }))
      .catch(() => setData(d => ({...d, loading:false})));
  }, []);

  const stats = {
    proposals: data.proposals.length,
    active: data.assigned.filter(t => t.status === 'IN_PROGRESS').length,
    completed: data.assigned.filter(t => t.status === 'COMPLETED').length,
    balance: data.wallet?.balance ?? 0,
  };

  if (data.loading) return <Loader />;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-slate-500 text-sm mt-1">Your development dashboard — here's your current status.</p>
        </div>
        <Link to="/developer/find-work"
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-lg transition-colors">
          <Search className="w-4 h-4"/>Find Work
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label:'My Proposals',    value:stats.proposals, icon:FileText,   color:'text-indigo-600',  bg:'bg-indigo-50' },
          { label:'Active Projects', value:stats.active,    icon:Briefcase,  color:'text-purple-600',  bg:'bg-purple-50' },
          { label:'Completed',       value:stats.completed, icon:CheckCircle,color:'text-green-600',   bg:'bg-green-50' },
          { label:'Earnings',        value:'₹'+stats.balance.toLocaleString(), icon:DollarSign, color:'text-emerald-600', bg:'bg-emerald-50' },
        ].map(({ label, value, icon:Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}><Icon className={`w-5 h-5 ${color}`}/></div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Active projects */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Active Projects</h2>
          <Link to="/developer/projects" className="text-sm text-purple-600 hover:underline flex items-center gap-1">View all <ChevronRight className="w-3 h-3"/></Link>
        </div>
        {data.assigned.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3"/>
            <p className="text-slate-500 font-medium">No assigned projects yet</p>
            <Link to="/developer/find-work" className="mt-3 inline-flex items-center gap-1 text-sm text-purple-600 hover:underline">
              Browse available jobs <ChevronRight className="w-3 h-3"/>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.assigned.slice(0,5).map(task => (
              <div key={task._id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50">
                <div>
                  <p className="font-medium text-slate-800">{task.title}</p>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Budget: ₹{task.budget?.toLocaleString()} •
                    Client: {task.clientId?.name || 'Unknown'}
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLOR[task.status]||'bg-slate-100 text-slate-600'}`}>
                  {task.status?.replace(/_/g,' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent proposals */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="font-semibold text-slate-800">Recent Proposals</h2>
          <Link to="/developer/proposals" className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1 transition-colors">View all <ChevronRight className="w-4 h-4"/></Link>
        </div>
        {data.proposals.length === 0 ? (
          <EmptyState 
            icon={FileText}
            title="No proposals submitted"
            description="You haven't submitted any proposals yet. Find a job that matches your skills and apply."
            actionLabel="Find Work"
            onAction={() => navigate('/developer/find-work')}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {data.proposals.slice(0,5).map(p => (
              <div key={p._id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50/80 transition-colors">
                <div>
                  <p className="font-semibold text-slate-900">{p.taskId?.title || 'Job'}</p>
                  <p className="text-sm text-slate-500 mt-1">Bid: <span className="font-medium text-slate-700">₹{p.bidAmount?.toLocaleString()}</span></p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
                  p.status==='ACCEPTED'?'bg-emerald-100 text-emerald-700':
                  p.status==='REJECTED'?'bg-rose-100 text-rose-700':'bg-slate-100 text-slate-600'
                }`}>{p.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
const Loader = () => <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"/></div>;
