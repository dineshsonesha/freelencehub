import React, { useEffect, useState } from 'react';
import { usersApi, tasksApi, walletApi } from '../../lib/api';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import {
  Users, Briefcase, IndianRupee, TrendingUp, ShieldCheck,
  BarChart3, PieChart as PieIcon, Activity, Globe, CheckCircle2,
} from 'lucide-react';
import { useAppTheme } from '../../context/ThemeContext';

/* ─── helpers ─────────────────────────────────────────────────── */
const fmtCur = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const MONTHS  = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const getDeveloperRef = (task) => task?.developerId || task?.assignedTo || null;
const getEntityId = (entity) => entity?._id || entity?.id || entity;
const getDeveloperName = (entity, index) => entity?.name || entity?.fullName || entity?.email || `Developer ${index + 1}`;

function getLast6Months() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: MONTHS[d.getMonth()] };
  });
}

function bucketByMonth(items, dateField = 'createdAt') {
  const map = {};
  items.forEach(item => {
    const d   = new Date(item[dateField]);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    map[key]  = (map[key] || 0) + 1;
  });
  return map;
}

function sumByMonth(items, amountField, dateField = 'createdAt') {
  const map = {};
  items.forEach(item => {
    const d   = new Date(item[dateField]);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    map[key]  = (map[key] || 0) + (item[amountField] || 0);
  });
  return map;
}

/* ─── tooltip ─────────────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label, currency = false, formatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[150px] rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 text-sm shadow-xl shadow-slate-200/70 backdrop-blur-sm">
      {label && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color || p.fill }} />
          <span className="text-xs text-slate-500">{p.name}:</span>
          <span className="text-xs font-bold text-slate-900">{formatter ? formatter(p.value, p.name) : currency ? fmtCur(p.value) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ─── shared UI ───────────────────────────────────────────────── */
const Skeleton = ({ className }) => (
  <div className={`animate-pulse rounded-2xl border border-slate-200 bg-slate-100 ${className}`} />
);

const ACCENT_MAP = {
  indigo:  { wrap: 'hover:border-indigo-200',  icon: 'bg-indigo-50 text-indigo-600'  },
  emerald: { wrap: 'hover:border-emerald-200', icon: 'bg-emerald-50 text-emerald-600' },
  amber:   { wrap: 'hover:border-amber-200',   icon: 'bg-amber-50 text-amber-600'   },
  violet:  { wrap: 'hover:border-violet-200',  icon: 'bg-violet-50 text-violet-600'  },
  rose:    { wrap: 'hover:border-rose-200',    icon: 'bg-rose-50 text-rose-600'    },
};

function KpiCard({ icon: Icon, label, value, sub, accent = 'indigo', badge }) {
  const c = ACCENT_MAP[accent] || ACCENT_MAP.indigo;
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${c.wrap}`}>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${c.icon}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <p className="text-[1.45rem] font-extrabold leading-none tracking-tight text-slate-900">{value}</p>
          {badge && <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${badge.cls}`}>{badge.text}</span>}
        </div>
        <p className="mt-1 text-xs font-semibold text-slate-600">{label}</p>
        {sub && <p className="mt-0.5 text-[11px] text-slate-400">{sub}</p>}
      </div>
    </div>
  );
}

function ChartCard({ title, sub, icon: Icon, children, className = '', right }) {
  return (
    <div className={`overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/70 transition-all duration-200 hover:shadow-md ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 shrink-0">
              <Icon className="h-4 w-4 text-indigo-600" />
            </div>
          )}
          <div>
            <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
          </div>
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

const GRID = '#e2e8f0';
const TICK = '#64748b';

const EmptyState = ({ icon: Icon, text }) => (
  <div className="flex h-52 flex-col items-center justify-center gap-3 text-slate-400">
    <Icon className="h-10 w-10 opacity-60" />
    <p className="text-sm font-medium">{text}</p>
  </div>
);

const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.07) return null;
  const R = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  return (
    <text x={cx + r * Math.cos(-midAngle * R)} y={cy + r * Math.sin(-midAngle * R)}
      fill="#0f172a" textAnchor="middle" dominantBaseline="central"
      style={{ fontSize: 11, fontWeight: 800 }}>
      {`${Math.round(percent * 100)}%`}
    </text>
  );
};

/* ─── main ────────────────────────────────────────────────────── */
export default function AdminStatistics() {
  const { mode } = useAppTheme();
  const isDark = mode === 'dark';
  const [state, setState] = useState({ users: [], tasks: [], txns: [], loading: true });

  useEffect(() => {
    Promise.all([
      usersApi.getAll().catch(() => ({ data: [] })),
      tasksApi.getAll().catch(() => ({ data: [] })),
      walletApi.getAllTransactions ? walletApi.getAllTransactions().catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
    ]).then(([u, t, w]) =>
      setState({ users: u.data||[], tasks: t.data||[], txns: w.data||[], loading: false })
    ).catch(() => setState(s => ({ ...s, loading: false })));
  }, []);

  if (state.loading) return (
    <div className="space-y-6 pb-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i=><Skeleton key={i} className="h-24"/>)}</div>
      <Skeleton className="h-72" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5"><Skeleton className="h-64"/><Skeleton className="h-64"/></div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5"><Skeleton className="lg:col-span-8 h-72"/><Skeleton className="lg:col-span-4 h-72"/></div>
      <Skeleton className="h-64" />
    </div>
  );

  const { users, tasks, txns } = state;

  /* user breakdown */
  const clients    = users.filter(u => u.role === 'CLIENT').length;
  const devs       = users.filter(u => u.role === 'DEVELOPER').length;
  const admins     = users.filter(u => u.role === 'ADMIN').length;

  /* task breakdown */
  const openTasks      = tasks.filter(t => t.status === 'OPEN').length;
  const activeTasks    = tasks.filter(t => ['IN_PROGRESS','PAYMENT_HELD'].includes(t.status)).length;
  const submittedTasks = tasks.filter(t => t.status === 'SUBMITTED').length;
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
  const disputedTasks  = tasks.filter(t => t.status === 'DISPUTED').length;

  /* revenue from transactions */
  const commissionTxns  = txns.filter(t => t.type === 'COMMISSION');
  const platformRevenue = commissionTxns.reduce((s,t)=>s+(t.amount||0), 0);
  const totalFlow       = txns.filter(t=>['ESCROW_HOLD','PAYMENT'].includes(t.type)).reduce((s,t)=>s+(t.amount||0), 0);
  const activeDevs      = [...new Set(tasks.filter(t=>t.status!=='COMPLETED').map(getDeveloperRef).filter(Boolean).map(getEntityId))].length;

  /* monthly */
  const months         = getLast6Months();
  const taskByMonth    = bucketByMonth(tasks);
  const userByMonth    = bucketByMonth(users);
  const revByMonth     = sumByMonth(commissionTxns, 'amount');
  const flowByMonth    = sumByMonth(txns.filter(t=>['ESCROW_HOLD','PAYMENT'].includes(t.type)), 'amount');

  const revenueData = months.map(m => ({
    month     : m.label,
    Revenue   : revByMonth[m.key]  || 0,
    Volume    : flowByMonth[m.key] || 0,
  }));

  const activityData = months.map(m => ({
    month    : m.label,
    Projects : taskByMonth[m.key] || 0,
    Users    : userByMonth[m.key] || 0,
  }));

  const taskStatusData = months.map(m => {
    const mt = tasks.filter(t => {
      const d = new Date(t.createdAt);
      return `${d.getFullYear()}-${d.getMonth()}` === m.key;
    });
    return {
      month    : m.label,
      Open     : mt.filter(t=>t.status==='OPEN').length,
      Active   : mt.filter(t=>['IN_PROGRESS','PAYMENT_HELD'].includes(t.status)).length,
      Completed: mt.filter(t=>t.status==='COMPLETED').length,
      Disputed : mt.filter(t=>t.status==='DISPUTED').length,
    };
  });

  const userPie = [
    { name: 'Clients',    value: clients, fill: '#6366f1' },
    { name: 'Developers', value: devs,    fill: '#10b981' },
    { name: 'Admins',     value: admins,  fill: '#f59e0b' },
  ].filter(d => d.value > 0);

  const taskStatusPie = [
    { name: 'Open',      value: openTasks,      fill: '#6366f1' },
    { name: 'Active',    value: activeTasks,    fill: '#f59e0b' },
    { name: 'Submitted', value: submittedTasks, fill: '#8b5cf6' },
    { name: 'Completed', value: completedTasks, fill: '#10b981' },
    { name: 'Disputed',  value: disputedTasks,  fill: '#f87171' },
  ].filter(d => d.value > 0);

  /* top developers by completed tasks */
  const devTaskMap = {};
  tasks.filter(t=>t.status==='COMPLETED').forEach(t=>{
    const dev = getDeveloperRef(t);
    if (!dev) return;
    const id = getEntityId(dev);
    if (!devTaskMap[id]) {
      devTaskMap[id] = {
        name  : getDeveloperName(dev, Object.keys(devTaskMap).length),
        count : 0,
        budget: 0,
      };
    }
    devTaskMap[id].count++;
    devTaskMap[id].budget += t.budget || 0;
  });
  const topDevs = Object.values(devTaskMap).sort((a,b)=>b.count-a.count).slice(0,5);

  const completionRate = tasks.length > 0 ? Math.round((completedTasks/tasks.length)*100) : 0;
  const utilizationRate = devs > 0 ? Math.round((activeDevs / devs) * 100) : 0;

  return (
    <div className="space-y-6 pb-8">

      {/* summary strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-slate-50 to-amber-50 px-5 py-4 shadow-sm shadow-slate-200/70 dark:border-white/[0.08] dark:from-slate-900/70 dark:via-slate-900/60 dark:to-amber-950/30 dark:shadow-black/20 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">System-wide analytics and health overview</p>
          <p className="mt-1 text-xs text-slate-500">Platform revenue, delivery health, and user distribution in one place.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Globe className="h-4 w-4" />
            {users.length} total users
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            {utilizationRate}% developer utilization
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Users}       label="Total Users"       value={users.length}         sub={`${clients} clients · ${devs} devs`}   accent="indigo"  />
        <KpiCard icon={Briefcase}   label="Total Projects"    value={tasks.length}          sub={`${completedTasks} completed`}          accent="emerald" />
        <KpiCard icon={IndianRupee} label="Platform Revenue"  value={fmtCur(platformRevenue)} sub="all-time commissions"                accent="amber"   />
        <KpiCard icon={TrendingUp}  label="Total Flow"        value={fmtCur(totalFlow)}     sub="escrow + payments"                      accent="violet"  />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Activity}    label="Active Projects"   value={activeTasks}           sub="in progress"                            accent="indigo"  />
        <KpiCard icon={CheckCircle2} label="Completion Rate"  value={`${completionRate}%`}  sub="completed / total"                      accent="emerald" />
        <KpiCard icon={ShieldCheck} label="Active Developers" value={activeDevs}            sub="working now"                            accent="violet"  />
        <KpiCard icon={BarChart3}   label="Disputed"          value={disputedTasks}         sub="under dispute"                          accent="rose"    />
      </div>

      {/* Revenue area chart */}
      <ChartCard title="Platform Revenue" sub="Monthly commissions vs. total transaction volume" icon={TrendingUp}
        right={<span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">Total: {fmtCur(platformRevenue)}</span>}>
        {revenueData.every(d=>d.Revenue===0&&d.Volume===0)
          ? <EmptyState icon={TrendingUp} text="No revenue data yet" />
          : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={revenueData} margin={{top:10,right:10,left:-6,bottom:0}}>
                <defs>
                  <linearGradient id="gVol" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02}/>
                  </linearGradient>
                  <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#f59e0b" stopOpacity={0.5}/>
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.02}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false}/>
                <XAxis dataKey="month" tick={{fontSize:12,fill:TICK}} axisLine={false} tickLine={false} dy={6}/>
                <YAxis tick={{fontSize:11,fill:TICK}} axisLine={false} tickLine={false} width={54}
                  tickFormatter={v=>v>=1000?`₹${Math.round(v/1000)}k`:`₹${v}`}/>
                <Tooltip content={<ChartTooltip currency/>}/>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:12,paddingTop:14,color:'#64748b'}}/>
                <Area type="natural" dataKey="Volume"  name="Volume"  stroke="#6366f1" strokeWidth={2.5} fill="url(#gVol)"
                  dot={{r:4,fill:'#ffffff',stroke:'#6366f1',strokeWidth:2}}
                  activeDot={{r:6,fill:'#6366f1',stroke:'#ffffff',strokeWidth:2}}/>
                <Area type="natural" dataKey="Revenue" name="Revenue" stroke="#f59e0b" strokeWidth={2.5} fill="url(#gRev)"
                  dot={{r:4,fill:'#ffffff',stroke:'#f59e0b',strokeWidth:2}}
                  activeDot={{r:6,fill:'#f59e0b',stroke:'#ffffff',strokeWidth:2}}/>
              </AreaChart>
            </ResponsiveContainer>
          )}
      </ChartCard>

      {/* Projects activity bar + User distribution pie */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <ChartCard title="Platform Activity" sub="Projects &amp; new users per month" icon={Activity}>
          {activityData.every(d=>d.Projects===0&&d.Users===0)
            ? <EmptyState icon={Activity} text="No activity data yet" />
            : (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={activityData} margin={{top:4,right:8,left:-20,bottom:0}} barCategoryGap="35%">
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false}/>
                  <XAxis dataKey="month" tick={{fontSize:12,fill:TICK}} axisLine={false} tickLine={false}/>
                  <YAxis allowDecimals={false} tick={{fontSize:11,fill:TICK}} axisLine={false} tickLine={false} width={22}/>
                  <Tooltip content={<ChartTooltip/>} cursor={{fill:'#eef2ff'}}/>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:11,paddingTop:12,color:'#64748b'}}/>
                  <Bar dataKey="Projects" fill="#6366f1" radius={[6,6,0,0]}/>
                  <Bar dataKey="Users"    fill="#10b981" radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
        </ChartCard>

        <ChartCard title="User Distribution" sub="Platform users by role" icon={Users}>
          {userPie.length === 0
            ? <EmptyState icon={Users} text="No users yet" />
            : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={userPie} cx="50%" cy="50%" innerRadius={52} outerRadius={84}
                      paddingAngle={3} dataKey="value" labelLine={false} label={renderPieLabel}>
                      {userPie.map((e,i)=><Cell key={i} fill={e.fill}/>)}
                    </Pie>
                    <Tooltip content={<ChartTooltip/>}/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-4 mt-2">
                  {userPie.map(d=>(
                    <div key={d.name} className="flex items-center gap-2 text-sm">
                      <span className="w-3 h-3 rounded-full" style={{background:d.fill}}/>
                      <span className="text-slate-400">{d.name}</span>
                      <span className="font-bold text-slate-200">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </ChartCard>

      </div>

      {/* Task status breakdown stacked bar + Task status pie */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        <ChartCard title="Task Status Breakdown" sub="Monthly project statuses" icon={BarChart3} className="lg:col-span-8">
          {taskStatusData.every(d=>d.Open===0&&d.Active===0&&d.Completed===0)
            ? <EmptyState icon={BarChart3} text="No task data yet" />
            : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={taskStatusData} margin={{top:4,right:8,left:-20,bottom:0}} barCategoryGap="35%">
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false}/>
                  <XAxis dataKey="month" tick={{fontSize:12,fill:TICK}} axisLine={false} tickLine={false}/>
                  <YAxis allowDecimals={false} tick={{fontSize:11,fill:TICK}} axisLine={false} tickLine={false} width={22}/>
                  <Tooltip content={<ChartTooltip/>} cursor={{fill:'#f8fafc'}}/>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:11,paddingTop:12,color:'#64748b'}}/>
                  <Bar dataKey="Open"      stackId="s" fill="#6366f1"/>
                  <Bar dataKey="Active"    stackId="s" fill="#f59e0b"/>
                  <Bar dataKey="Completed" stackId="s" fill="#10b981"/>
                  <Bar dataKey="Disputed"  stackId="s" fill="#f87171" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
        </ChartCard>

        <ChartCard title="All-time Status" sub="Overall distribution" icon={PieIcon} className="lg:col-span-4">
          {taskStatusPie.length === 0
            ? <EmptyState icon={PieIcon} text="No tasks yet" />
            : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={taskStatusPie} cx="50%" cy="50%" innerRadius={48} outerRadius={80}
                      paddingAngle={3} dataKey="value" labelLine={false} label={renderPieLabel}>
                      {taskStatusPie.map((e,i)=><Cell key={i} fill={e.fill}/>)}
                    </Pie>
                    <Tooltip content={<ChartTooltip/>}/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-2 mt-1">
                  {taskStatusPie.map(d=>(
                    <div key={d.name} className="flex items-center gap-1.5 text-xs text-slate-400">
                      <span className="w-2.5 h-2.5 rounded-full" style={{background:d.fill}}/>
                      <span>{d.name}</span>
                      <span className="font-bold text-slate-200">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </ChartCard>

      </div>

      {/* Top developers table + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <ChartCard title="Top Developers" sub="By completed project count" icon={Users}>
          {topDevs.length === 0
            ? <EmptyState icon={Users} text="No completed projects yet" />
            : (
              <div className="space-y-2.5">
                {topDevs.map((d,i)=>(
                  <div key={i} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-sm font-extrabold text-indigo-700 shrink-0">
                      {i+1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{d.name}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{fmtCur(d.budget)} earned</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500"/>
                      <span className="text-sm font-bold text-emerald-600">{d.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </ChartCard>

        <ChartCard title="Platform Health" sub="Key performance indicators" icon={ShieldCheck}>
          <div className="space-y-4">
            {[
              { label:'Project Completion Rate', value: completionRate,                         color:'#10b981' },
              { label:'Developer Utilization',   value: users.length>0?Math.round(activeDevs/Math.max(devs,1)*100):0, color:'#6366f1' },
              { label:'Dispute Rate',            value: tasks.length>0?Math.round(disputedTasks/tasks.length*100):0,  color:'#f87171' },
            ].map(item=>(
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span className="font-bold" style={{color:item.color}}>{item.value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{width:`${item.value}%`,background:item.color}}/>
                </div>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                { label:'Total Clients',    value: clients,            color:'text-indigo-300'  },
                { label:'Total Devs',       value: devs,               color:'text-emerald-300' },
                { label:'Open Tasks',       value: openTasks,          color:'text-amber-300'   },
                { label:'Revenue',          value: fmtCur(platformRevenue), color:'text-violet-300' },
              ].map(item=>(
                <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className={`text-base font-extrabold ${item.color}`}>{item.value}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

      </div>
    </div>
  );
}
