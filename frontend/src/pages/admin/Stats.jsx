import React, { useEffect, useState } from 'react';
import { usersApi, tasksApi, proposalsApi, walletApi } from '../../lib/api';
import { Users, Briefcase, FileText, TrendingUp, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';

export default function AdminStats() {
  const [d, setD] = useState(null);

  useEffect(() => {
    Promise.all([
      usersApi.getAll(),
      tasksApi.getAll(),
      proposalsApi.getAll(),
      walletApi.getAllTransactions(),
    ]).then(([u, t, p, tx]) => setD({
      users:    u.data  || [],
      tasks:    t.data  || [],
      proposals:p.data  || [],
      txns:     tx.data || [],
    })).catch(() => setD({ users:[], tasks:[], proposals:[], txns:[] }));
  }, []);

  if (!d) return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Skeleton className="h-8 w-48"/>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4,5,6].map(i=><Skeleton key={i} className="h-28 rounded-xl"/>)}</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{[1,2].map(i=><Skeleton key={i} className="h-64 rounded-xl"/>)}</div>
    </div>
  );

  const clients   = d.users.filter(u => u.role === 'CLIENT');
  const devs      = d.users.filter(u => u.role === 'DEVELOPER');
  const openTasks = d.tasks.filter(t => t.status === 'OPEN');
  const inProg    = d.tasks.filter(t => t.status === 'IN_PROGRESS');
  const done      = d.tasks.filter(t => t.status === 'COMPLETED');
  const cancelled = d.tasks.filter(t => t.status === 'CANCELLED');
  const revenue   = d.txns.filter(t=>t.type==='COMMISSION').reduce((s,t)=>s+(t.amount||0),0);
  const escrow    = d.txns.filter(t=>t.type==='ESCROW_HOLD').reduce((s,t)=>s+(t.amount||0),0);

  const stats = [
    { label: 'Total Users',     value: d.users.length,   sub: `${clients.length} clients · ${devs.length} devs`,   icon: Users,     color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Total Tasks',     value: d.tasks.length,   sub: `${openTasks.length} open · ${done.length} done`,    icon: Briefcase, color: 'text-emerald-600',bg: 'bg-emerald-50'},
    { label: 'Proposals',       value: d.proposals.length,sub: 'all time',                                         icon: FileText,  color: 'text-amber-600',  bg: 'bg-amber-50'  },
    { label: 'Platform Revenue',value: `₹${revenue.toLocaleString()}`, sub: 'commissions',                         icon: TrendingUp,color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Escrow Held',     value: `₹${escrow.toLocaleString()}`,  sub: 'in escrow',                           icon: TrendingUp,color: 'text-rose-600',   bg: 'bg-rose-50'   },
  ];

  const taskBreakdown = [
    { label: 'Open',        count: openTasks.length, icon: Clock,        cls: 'text-amber-600 bg-amber-50' },
    { label: 'In Progress', count: inProg.length,    icon: TrendingUp,   cls: 'text-blue-600 bg-blue-50' },
    { label: 'Completed',   count: done.length,      icon: CheckCircle,  cls: 'text-emerald-600 bg-emerald-50' },
    { label: 'Cancelled',   count: cancelled.length, icon: XCircle,      cls: 'text-rose-600 bg-rose-50' },
  ];

  const usersByRole = [
    { label: 'Clients',    value: clients.length,                                   pct: d.users.length ? Math.round(clients.length/d.users.length*100) : 0, color: 'bg-emerald-500' },
    { label: 'Developers', value: devs.length,                                      pct: d.users.length ? Math.round(devs.length/d.users.length*100)   : 0, color: 'bg-purple-500' },
    { label: 'Admins',     value: d.users.filter(u=>u.role==='ADMIN').length,       pct: d.users.length ? Math.round(d.users.filter(u=>u.role==='ADMIN').length/d.users.length*100):0, color: 'bg-blue-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Platform Statistics</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Real-time analytics overview.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(({label,value,sub,icon:Icon,color,bg})=>(
          <div key={label} className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-[#2A3446] p-5 shadow-soft hover:shadow-md hover:-translate-y-1 transition-all duration-200">
            <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}><Icon className={`w-5 h-5 ${color}`}/></div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mt-0.5">{label}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Task Breakdown */}
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-[#2A3446] p-6 shadow-soft">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Task Status Breakdown</h2>
          <div className="space-y-3">
            {taskBreakdown.map(({label,count,icon:Icon,cls})=>{
              const pct = d.tasks.length ? Math.round(count/d.tasks.length*100) : 0;
              return(
              <div key={label} className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg ${cls.split(' ')[1]}`}><Icon className={`w-4 h-4 ${cls.split(' ')[0]}`}/></div>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
                    <span className="text-slate-500 dark:text-slate-400">{count} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-700/50 rounded-full overflow-hidden">
                    <div className="h-full bg-current rounded-full transition-all duration-700" style={{width:`${pct}%`, color: cls.split(' ')[0].replace('text-','').startsWith('amber')?'#f59e0b':cls.split(' ')[0].replace('text-','').startsWith('blue')?'#3b82f6':cls.split(' ')[0].replace('text-','').startsWith('emerald')?'#10b981':'#f43f5e'}}/>
                  </div>
                </div>
              </div>
            )})}
          </div>
        </div>

        {/* User Distribution */}
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-[#2A3446] p-6 shadow-soft">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">User Distribution</h2>
          <div className="space-y-4">
            {usersByRole.map(({label,value,pct,color})=>(
              <div key={label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
                  <span className="text-slate-500 dark:text-slate-400">{value} ({pct}%)</span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-700/50 rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{width:`${pct}%`}}/>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/60">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Recent Transactions</h3>
            {d.txns.slice(0,5).map(t=>(
              <div key={t._id} className="flex justify-between items-center py-1.5 text-sm border-b border-slate-50 dark:border-slate-700/40 last:border-0">
                <span className="text-slate-600 dark:text-slate-400 truncate max-w-[180px]">{t.type?.replace(/_/g,' ')}</span>
                <span className="font-semibold text-emerald-600">₹{t.amount?.toLocaleString()}</span>
              </div>
            ))}
            {d.txns.length === 0 && <p className="text-slate-400 text-sm">No transactions yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
