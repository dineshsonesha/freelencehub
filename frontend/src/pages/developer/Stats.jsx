import { useEffect, useState } from 'react';
import { tasksApi, proposalsApi, walletApi } from '../../lib/api';
import { BarChart2 as BarChart2Icon, DollarSign, Briefcase, FileText, CheckCircle, Clock, TrendingUp, Star } from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';

export default function DeveloperStats() {
  const [data, setData] = useState({ proposals: [], tasks: [], wallet: null, loading: true });

  useEffect(() => {
    Promise.all([proposalsApi.getMine(), tasksApi.getMyAssigned(), walletApi.get()])
      .then(([p, t, w]) => setData({ proposals: p.data || [], tasks: t.data || [], wallet: w.data, loading: false }))
      .catch(() => setData(d => ({ ...d, loading: false })));
  }, []);

  if (data.loading) return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl"/>)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1,2].map(i => <Skeleton key={i} className="h-64 rounded-xl"/>)}
      </div>
    </div>
  );

  const { proposals, tasks, wallet } = data;

  // Proposal metrics
  const totalProposals  = proposals.length;
  const accepted        = proposals.filter(p => p.status === 'ACCEPTED').length;
  const pending         = proposals.filter(p => p.status === 'PENDING').length;
  const rejected        = proposals.filter(p => p.status === 'REJECTED').length;
  const successRate     = totalProposals > 0 ? Math.round((accepted / totalProposals) * 100) : 0;

  // Task metrics
  const completedTasks  = tasks.filter(t => t.status === 'COMPLETED').length;
  const activeTasks     = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const submittedTasks  = tasks.filter(t => t.status === 'SUBMITTED').length;
  const totalEarnings   = wallet?.balance ?? 0;

  // Average bid
  const avgBid = totalProposals > 0
    ? Math.round(proposals.reduce((s, p) => s + (p.bidAmount || 0), 0) / totalProposals)
    : 0;

  const statCards = [
    { label: 'Total Proposals',  value: totalProposals,                        icon: FileText,    color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Success Rate',     value: `${successRate}%`,                     icon: TrendingUp,  color: 'text-emerald-600',bg: 'bg-emerald-50'},
    { label: 'Active Tasks',     value: activeTasks,                           icon: Briefcase,   color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Wallet Balance',   value: `₹${totalEarnings.toLocaleString()}`,  icon: DollarSign,  color: 'text-amber-600',  bg: 'bg-amber-50'  },
  ];

  // Proposal breakdown bar chart data
  const breakdown = [
    { label: 'Pending',  count: pending,   color: 'bg-amber-400',  pct: totalProposals > 0 ? (pending / totalProposals) * 100 : 0 },
    { label: 'Accepted', count: accepted,  color: 'bg-emerald-500',pct: totalProposals > 0 ? (accepted / totalProposals) * 100 : 0 },
    { label: 'Rejected', count: rejected,  color: 'bg-red-400',    pct: totalProposals > 0 ? (rejected / totalProposals) * 100 : 0 },
  ];

  // Task status breakdown
  const taskBreakdown = [
    { label: 'In Progress', count: activeTasks,    color: 'bg-purple-500' },
    { label: 'Submitted',   count: submittedTasks, color: 'bg-blue-500'   },
    { label: 'Completed',   count: completedTasks, color: 'bg-emerald-500'},
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><BarChart2Icon className="w-6 h-6"/></div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Statistics</h1>
          <p className="text-slate-500 text-sm mt-1">Your performance metrics and earnings overview.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-soft hover:shadow-soft-lg transition-shadow">
            <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}><Icon className={`w-5 h-5 ${color}`}/></div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500 mt-1 font-medium">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Proposal Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft">
          <h2 className="font-semibold text-slate-800 mb-5 flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-400"/>Proposal Breakdown
          </h2>
          {totalProposals === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No proposals submitted yet</p>
          ) : (
            <div className="space-y-4">
              {breakdown.map(({ label, count, color, pct }) => (
                <div key={label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-700">{label}</span>
                    <span className="text-slate-500">{count} ({Math.round(pct)}%)</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }}/>
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t border-slate-100 flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400"/>
                <span className="text-sm font-semibold text-slate-700">Avg Bid: ₹{avgBid.toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>

        {/* Task Status */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft">
          <h2 className="font-semibold text-slate-800 mb-5 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-slate-400"/>Task Status Overview
          </h2>
          {tasks.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No tasks assigned yet</p>
          ) : (
            <div className="space-y-4">
              {taskBreakdown.map(({ label, count, color }) => (
                <div key={label} className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${color} flex-shrink-0`}/>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">{label}</span>
                      <span className="text-slate-500">{count}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full`} style={{ width: tasks.length > 0 ? `${(count / tasks.length) * 100}%` : '0%' }}/>
                    </div>
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500"/>
                <span className="text-sm font-semibold text-slate-700">Completion Rate: {tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0}%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Proposals Table */}
      {proposals.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <h2 className="font-semibold text-slate-800">Recent Proposals</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>{['Job Title','Bid Amount','Delivery Time','Status'].map(h=>(
                  <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {proposals.slice(0, 8).map(p => (
                  <tr key={p._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3 font-medium text-slate-800 truncate max-w-[200px]">{p.taskId?.title || '—'}</td>
                    <td className="px-6 py-3 text-emerald-600 font-semibold">₹{p.bidAmount?.toLocaleString()}</td>
                    <td className="px-6 py-3 text-slate-600">{p.deliveryTime || p.estimatedDuration || '—'}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        p.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' :
                        p.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>{p.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
