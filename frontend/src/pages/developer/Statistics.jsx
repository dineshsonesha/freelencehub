import React, { useEffect, useState } from 'react';
import { tasksApi, proposalsApi, walletApi } from '../../lib/api';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts';
import {
  TrendingUp, FileText, Briefcase, IndianRupee, CheckCircle2,
  Clock, Activity, Target, BarChart3, PieChart as PieIcon,
  Star, Users,
} from 'lucide-react';
import { useAppTheme } from '../../context/ThemeContext';

/* ─── helpers ─────────────────────────────────────────────────── */
const fmtCur = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const MONTHS  = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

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

function avgBidByMonth(proposals) {
  const sum = {}, cnt = {};
  proposals.forEach(p => {
    const d   = new Date(p.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    sum[key]  = (sum[key] || 0) + (p.bidAmount || 0);
    cnt[key]  = (cnt[key] || 0) + 1;
  });
  const out = {};
  Object.keys(sum).forEach(k => { out[k] = Math.round(sum[k] / cnt[k]); });
  return out;
}

/* ─── tooltip ─────────────────────────────────────────────────── */
const DarkTooltip = ({ active, payload, label, currency = false, isDark = true }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={`min-w-[140px] rounded-xl px-4 py-3 text-sm shadow-2xl ${isDark ? 'border border-white/[0.10] bg-slate-900 text-slate-100' : 'border border-slate-200 bg-white text-slate-900 shadow-slate-200/80'}`}>
      {label && <p className={`mb-2 text-xs font-semibold uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color || p.fill }} />
          <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{p.name}:</span>
          <span className={`text-xs font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{currency ? fmtCur(p.value) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ─── shared UI ───────────────────────────────────────────────── */
const Skeleton = ({ className }) => (
  <div className={`animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-white/[0.08] dark:bg-slate-800/70 ${className}`} />
);

function KpiCard({ icon: Icon, label, value, sub, accent = 'indigo' }) {
  const map = {
    indigo:  { wrap: 'hover:border-indigo-200 dark:hover:border-indigo-500/30',  icon: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400'   },
    emerald: { wrap: 'hover:border-emerald-200 dark:hover:border-emerald-500/30', icon: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'  },
    amber:   { wrap: 'hover:border-amber-200 dark:hover:border-amber-500/30',   icon: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'    },
    violet:  { wrap: 'hover:border-violet-200 dark:hover:border-violet-500/30',  icon: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400'   },
  };
  const c = map[accent] || map.indigo;
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/[0.08] dark:bg-slate-900/60 dark:shadow-black/20 dark:backdrop-blur-sm ${c.wrap}`}>
      <div className="flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${c.icon}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[1.45rem] font-extrabold leading-none tracking-tight text-slate-900 dark:text-slate-100">{value}</p>
        <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-400">{label}</p>
        {sub && <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">{sub}</p>}
      </div>
      </div>
    </div>
  );
}

function ChartCard({ title, sub, icon: Icon, children, className = '', right }) {
  return (
    <div className={`overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/60 transition-all duration-200 hover:shadow-md dark:border-white/[0.08] dark:bg-slate-900/60 dark:shadow-black/20 dark:backdrop-blur-sm ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-white/[0.06]">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-slate-100 dark:bg-white/[0.05]">
              <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
          )}
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
            {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
          </div>
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

const EmptyState = ({ icon: Icon, text }) => (
  <div className="flex flex-col items-center justify-center h-52 gap-3 text-slate-400 dark:text-slate-600">
    <Icon className="w-10 h-10 opacity-60 dark:opacity-40" />
    <p className="text-sm font-medium">{text}</p>
  </div>
);

const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, fill = '#0f172a' }) => {
  if (percent < 0.07) return null;
  const R = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  return (
    <text x={cx + r * Math.cos(-midAngle * R)} y={cy + r * Math.sin(-midAngle * R)}
      fill={fill} textAnchor="middle" dominantBaseline="central"
      style={{ fontSize: 11, fontWeight: 800 }}>
      {`${Math.round(percent * 100)}%`}
    </text>
  );
};

/* ─── main ────────────────────────────────────────────────────── */
export default function DeveloperStatistics() {
  const { mode } = useAppTheme();
  const isDark = mode === 'dark';
  const [state, setState] = useState({ proposals: [], tasks: [], txns: [], loading: true });

  useEffect(() => {
    Promise.all([proposalsApi.getMine(), tasksApi.getMyAssigned(), walletApi.getTransactions()])
      .then(([p, t, w]) => setState({ proposals: p.data||[], tasks: t.data||[], txns: w.data||[], loading: false }))
      .catch(() => setState(s => ({ ...s, loading: false })));
  }, []);

  if (state.loading) return (
    <div className="space-y-6 pb-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i=><Skeleton key={i} className="h-24"/>)}</div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i=><Skeleton key={i} className="h-24"/>)}</div>
      <Skeleton className="h-72" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5"><Skeleton className="h-64"/><Skeleton className="h-64"/></div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5"><Skeleton className="h-72 lg:col-span-8"/><Skeleton className="h-72 lg:col-span-4"/></div>
    </div>
  );

  const { proposals, tasks, txns } = state;

  /* metrics */
  const totalProposals  = proposals.length;
  const accepted        = proposals.filter(p => p.status === 'ACCEPTED').length;
  const pending         = proposals.filter(p => p.status === 'PENDING').length;
  const rejected        = proposals.filter(p => p.status === 'REJECTED').length;
  const successRate     = totalProposals > 0 ? Math.round((accepted / totalProposals) * 100) : 0;
  const completedTasks  = tasks.filter(t => t.status === 'COMPLETED').length;
  const activeTasks     = tasks.filter(t => ['IN_PROGRESS','PAYMENT_HELD'].includes(t.status)).length;
  const submittedTasks  = tasks.filter(t => t.status === 'SUBMITTED').length;
  const disputedTasks   = tasks.filter(t => t.status === 'DISPUTED').length;
  const completionRate  = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const earnings        = txns.filter(t => ['CREDIT','PAYMENT','RELEASE'].includes(t.type)).reduce((s,t) => s+(t.amount||0), 0);
  const totalBidValue   = proposals.reduce((s, p) => s + (p.bidAmount || 0), 0);
  const avgBid          = totalProposals > 0 ? Math.round(totalBidValue / totalProposals) : 0;
  const uniqueClients   = [...new Set(tasks.filter(t=>t.clientId).map(t=>t.clientId?._id||t.clientId))].length;

  /* monthly */
  const months         = getLast6Months();
  const propByMonth    = bucketByMonth(proposals);
  const taskByMonth    = bucketByMonth(tasks);
  const bidAvgMonth    = avgBidByMonth(proposals);
  const earnByMonth    = sumByMonth(txns.filter(t=>['CREDIT','PAYMENT','RELEASE'].includes(t.type)), 'amount');

  const monthlyData = months.map(m => ({
    month    : m.label,
    Proposals: propByMonth[m.key]  || 0,
    Tasks    : taskByMonth[m.key]  || 0,
    AvgBid   : bidAvgMonth[m.key]  || 0,
    Earnings : earnByMonth[m.key]  || 0,
  }));

  const monthlyStatus = months.map(m => {
    const mp = proposals.filter(p => {
      const d = new Date(p.createdAt);
      return `${d.getFullYear()}-${d.getMonth()}` === m.key;
    });
    return {
      month   : m.label,
      Accepted: mp.filter(p => p.status === 'ACCEPTED').length,
      Pending : mp.filter(p => p.status === 'PENDING').length,
      Rejected: mp.filter(p => p.status === 'REJECTED').length,
    };
  });

  const completedByMonth = months.map(m => ({
    month    : m.label,
    Completed: tasks.filter(t => {
      const d = new Date(t.updatedAt || t.createdAt);
      return t.status === 'COMPLETED' && `${d.getFullYear()}-${d.getMonth()}` === m.key;
    }).length,
  }));

  /* pie */
  const proposalPie = [
    { name: 'Accepted', value: accepted,  fill: '#10b981' },
    { name: 'Pending',  value: pending,   fill: '#f59e0b' },
    { name: 'Rejected', value: rejected,  fill: '#f87171' },
  ].filter(d => d.value > 0);

  const taskPie = [
    { name: 'Active',    value: activeTasks,    fill: '#6366f1' },
    { name: 'Submitted', value: submittedTasks, fill: '#8b5cf6' },
    { name: 'Completed', value: completedTasks, fill: '#10b981' },
    { name: 'Disputed',  value: disputedTasks,  fill: '#f87171' },
  ].filter(d => d.value > 0);

  const recentBids   = [...proposals].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,6);
  const GRID = isDark ? '#243652' : '#e2e8f0';
  const TICK = isDark ? '#64748b' : '#6b7280';
  const BID_STATUS   = {
    ACCEPTED: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
    PENDING:  'bg-amber-500/15  text-amber-300  border-amber-400/25',
    REJECTED: 'bg-rose-500/15   text-rose-300   border-rose-400/25',
  };

  return (
    <div className="space-y-6 pb-8">

      {/* summary strip */}
      <div className="flex items-start justify-between flex-wrap gap-3 rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-slate-50 to-indigo-50 px-5 py-4 shadow-sm shadow-slate-200/60 dark:border-white/[0.08] dark:bg-none dark:bg-slate-900/60 dark:shadow-black/20 dark:backdrop-blur-sm">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Your performance and earnings analytics</p>
          <p className="mt-1 text-xs text-slate-500">Track proposal outcomes, delivery health, and earning momentum.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 dark:bg-indigo-500/10 dark:border-indigo-500/20">
          <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">{successRate}% Success Rate</span>
        </div>
      </div>

      {/* KPIs row 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={FileText}    label="Total Proposals"   value={totalProposals}   sub={`${accepted} accepted · ${rejected} rejected`} accent="indigo"  />
        <KpiCard icon={CheckCircle2} label="Completed"         value={completedTasks}  sub={`${completionRate}% completion rate`}           accent="emerald" />
        <KpiCard icon={IndianRupee} label="Total Earnings"    value={fmtCur(earnings)} sub="wallet credits"                                accent="amber"   />
        <KpiCard icon={Users}       label="Clients Worked"    value={uniqueClients}    sub="unique clients"                                accent="violet"  />
      </div>

      {/* KPIs row 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Activity}    label="Active Projects"   value={activeTasks}      sub="in progress now"   accent="indigo"  />
        <KpiCard icon={Clock}       label="Pending Proposals" value={pending}          sub="awaiting response" accent="amber"   />
        <KpiCard icon={Briefcase}   label="Total Projects"    value={tasks.length}     sub="all assigned"      accent="violet"  />
        <KpiCard icon={Star}        label="Avg Bid"           value={fmtCur(avgBid)}   sub="per proposal"      accent="emerald" />
      </div>

      {/* Earnings area */}
      <ChartCard title="Earnings Overview" sub="Monthly credited earnings (last 6 months)" icon={TrendingUp}
        right={<span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 dark:bg-emerald-500/10 dark:border-emerald-500/20">Total: {fmtCur(earnings)}</span>}>
        {monthlyData.every(d => d.Earnings === 0)
          ? <EmptyState icon={TrendingUp} text="No earnings data yet" />
          : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyData} margin={{ top:10, right:10, left:-10, bottom:0 }}>
                <defs>
                  <linearGradient id="gEarn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#10b981" stopOpacity={0.45}/>
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.02}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false}/>
                <XAxis dataKey="month" tick={{fontSize:12,fill:TICK}} axisLine={false} tickLine={false} dy={6}/>
                <YAxis tick={{fontSize:11,fill:TICK}} axisLine={false} tickLine={false} width={52}
                  tickFormatter={v=>v>=1000?`₹${Math.round(v/1000)}k`:`₹${v}`}/>
                <Tooltip content={<DarkTooltip currency isDark={isDark} />}/>
                <Area type="monotoneX" dataKey="Earnings" name="Earnings" stroke="#10b981" strokeWidth={3}
                  fill="url(#gEarn)"
                  dot={{r:5,fill:isDark ? '#0f172a' : '#ffffff',stroke:'#10b981',strokeWidth:2.5}}
                  activeDot={{r:7,fill:'#10b981',stroke:isDark ? '#0f172a' : '#ffffff',strokeWidth:2}}/>
              </AreaChart>
            </ResponsiveContainer>
          )}
      </ChartCard>

      {/* Proposals stacked bar + Completed bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <ChartCard title="Proposals by Month" sub="Status breakdown per month" icon={FileText}>
          {totalProposals === 0
            ? <EmptyState icon={FileText} text="No proposals yet" />
            : (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={monthlyStatus} margin={{top:4,right:8,left:-20,bottom:0}} barCategoryGap="35%">
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false}/>
                  <XAxis dataKey="month" tick={{fontSize:12,fill:TICK}} axisLine={false} tickLine={false}/>
                  <YAxis allowDecimals={false} tick={{fontSize:11,fill:TICK}} axisLine={false} tickLine={false} width={22}/>
                  <Tooltip content={<DarkTooltip isDark={isDark} />} cursor={{fill:isDark ? 'rgba(255,255,255,0.03)' : '#eef2ff'}}/>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:11,paddingTop:12,color:isDark ? '#94a3b8' : '#64748b'}}/>
                  <Bar dataKey="Accepted" stackId="s" fill="#10b981"/>
                  <Bar dataKey="Pending"  stackId="s" fill="#f59e0b"/>
                  <Bar dataKey="Rejected" stackId="s" fill="#f87171" radius={[5,5,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
        </ChartCard>

        <ChartCard title="Projects Completed" sub="Completions per month" icon={BarChart3}>
          {completedByMonth.every(d=>d.Completed===0)
            ? <EmptyState icon={BarChart3} text="No completed projects yet" />
            : (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={completedByMonth} margin={{top:4,right:8,left:-20,bottom:0}} barCategoryGap="38%">
                  <defs>
                    <linearGradient id="barC" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#10b981" stopOpacity={0.9}/>
                      <stop offset="100%" stopColor="#059669" stopOpacity={0.7}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false}/>
                  <XAxis dataKey="month" tick={{fontSize:12,fill:TICK}} axisLine={false} tickLine={false}/>
                  <YAxis allowDecimals={false} tick={{fontSize:11,fill:TICK}} axisLine={false} tickLine={false} width={22}/>
                  <Tooltip content={<DarkTooltip isDark={isDark} />} cursor={{fill:isDark ? 'rgba(16,185,129,0.06)' : '#ecfdf5'}}/>
                  <Bar dataKey="Completed" fill="url(#barC)" radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
        </ChartCard>

      </div>

      {/* Activity area + Task Status pie */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        <ChartCard title="Activity Overview" sub="Proposals &amp; tasks last 6 months" icon={Activity} className="lg:col-span-8">
          {monthlyData.every(d=>d.Proposals===0&&d.Tasks===0)
            ? <EmptyState icon={Activity} text="No activity yet" />
            : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={monthlyData} margin={{top:10,right:10,left:-10,bottom:0}}>
                  <defs>
                    <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#6366f1" stopOpacity={0.35}/>
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02}/>
                    </linearGradient>
                    <linearGradient id="gT" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#10b981" stopOpacity={0.35}/>
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0.02}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false}/>
                  <XAxis dataKey="month" tick={{fontSize:12,fill:TICK}} axisLine={false} tickLine={false} dy={6}/>
                  <YAxis allowDecimals={false} tick={{fontSize:11,fill:TICK}} axisLine={false} tickLine={false} width={24}/>
                  <Tooltip content={<DarkTooltip isDark={isDark} />}/>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:12,paddingTop:14,color:isDark ? '#94a3b8' : '#64748b'}}/>
                  <Area type="natural" dataKey="Proposals" stroke="#6366f1" strokeWidth={2.5} fill="url(#gP)"
                    dot={{r:4,fill:isDark ? '#0f172a' : '#ffffff',stroke:'#6366f1',strokeWidth:2}}
                    activeDot={{r:6,fill:'#6366f1',stroke:isDark ? '#0f172a' : '#ffffff',strokeWidth:2}}/>
                  <Area type="natural" dataKey="Tasks" stroke="#10b981" strokeWidth={2.5} fill="url(#gT)"
                    dot={{r:4,fill:isDark ? '#0f172a' : '#ffffff',stroke:'#10b981',strokeWidth:2}}
                    activeDot={{r:6,fill:'#10b981',stroke:isDark ? '#0f172a' : '#ffffff',strokeWidth:2}}/>
                </AreaChart>
              </ResponsiveContainer>
            )}
        </ChartCard>

        <ChartCard title="Project Status" sub="All-time distribution" icon={PieIcon} className="lg:col-span-4">
          {taskPie.length===0
            ? <EmptyState icon={PieIcon} text="No projects yet" />
            : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={taskPie} cx="50%" cy="50%" innerRadius={48} outerRadius={80}
                      paddingAngle={3} dataKey="value" labelLine={false} label={(props) => renderPieLabel({ ...props, fill: isDark ? '#ffffff' : '#0f172a' })}>
                      {taskPie.map((e,i)=><Cell key={i} fill={e.fill}/>)}
                    </Pie>
                    <Tooltip content={<DarkTooltip isDark={isDark} />}/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-2 mt-1">
                  {taskPie.map(d=>(
                    <div key={d.name} className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="w-2.5 h-2.5 rounded-full" style={{background:d.fill}}/>
                      <span>{d.name}</span>
                      <span className="font-bold text-slate-900 dark:text-slate-200">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </ChartCard>

      </div>

      {/* Avg Bid Trend + Recent bids table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        <ChartCard title="Average Bid Trend" sub="Monthly average bid amount" icon={Target} className="lg:col-span-7"
          right={<span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300 dark:bg-amber-500/10 dark:border-amber-500/20">Avg: {fmtCur(avgBid)}</span>}>
          {monthlyData.every(d=>d.AvgBid===0)
            ? <EmptyState icon={Target} text="No bid data yet" />
            : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={monthlyData} margin={{top:14,right:16,left:-6,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false}/>
                  <XAxis dataKey="month" tick={{fontSize:12,fill:TICK}} axisLine={false} tickLine={false} dy={6}/>
                  <YAxis tick={{fontSize:11,fill:TICK}} axisLine={false} tickLine={false} width={50}
                    tickFormatter={v=>v>=1000?`₹${Math.round(v/1000)}k`:`₹${v}`}/>
                  <Tooltip content={<DarkTooltip currency isDark={isDark} />}/>
                  {avgBid>0&&<ReferenceLine y={avgBid} stroke="#475569" strokeDasharray="5 4"
                    label={{value:'avg',position:'insideTopRight',fontSize:10,fill:'#64748b'}}/>}
                  <Line type="natural" dataKey="AvgBid" name="Avg Bid" stroke="#f59e0b" strokeWidth={3}
                    dot={{r:5,fill:isDark ? '#0f172a' : '#ffffff',stroke:'#f59e0b',strokeWidth:2.5}}
                    activeDot={{r:7,fill:'#f59e0b',stroke:isDark ? '#0f172a' : '#ffffff',strokeWidth:2}} connectNulls/>
                </LineChart>
              </ResponsiveContainer>
            )}
        </ChartCard>

        <ChartCard title="Recent Proposals" sub="Latest 6 bids" icon={FileText} className="lg:col-span-5">
          {recentBids.length===0
            ? <EmptyState icon={FileText} text="No proposals yet" />
            : (
              <div className="space-y-2.5">
                {recentBids.map((p,i)=>(
                  <div key={p._id||i} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 dark:bg-white/[0.03] dark:border-white/[0.06]">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate">{p.taskId?.title||`Job #${i+1}`}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {new Date(p.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{fmtCur(p.bidAmount)}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${BID_STATUS[p.status]||BID_STATUS.PENDING}`}>
                        {p.status?.charAt(0)+p.status?.slice(1).toLowerCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </ChartCard>

      </div>

      {/* Proposal Pie + Performance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <ChartCard title="Proposal Distribution" sub="All-time outcome breakdown" icon={PieIcon}>
          {proposalPie.length===0
            ? <EmptyState icon={PieIcon} text="No proposals yet" />
            : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={proposalPie} cx="50%" cy="50%" innerRadius={55} outerRadius={88}
                      paddingAngle={3} dataKey="value" labelLine={false} label={(props) => renderPieLabel({ ...props, fill: isDark ? '#ffffff' : '#0f172a' })}>
                      {proposalPie.map((e,i)=><Cell key={i} fill={e.fill}/>)}
                    </Pie>
                    <Tooltip content={<DarkTooltip isDark={isDark} />}/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-4 mt-2">
                  {proposalPie.map(d=>(
                    <div key={d.name} className="flex items-center gap-2 text-sm">
                      <span className="w-3 h-3 rounded-full" style={{background:d.fill}}/>
                      <span className="text-slate-500 dark:text-slate-400">{d.name}</span>
                      <span className="font-bold text-slate-900 dark:text-slate-200">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </ChartCard>

        <ChartCard title="Performance Summary" sub="Key metrics at a glance" icon={Star}>
          <div className="space-y-4">
            {[
              { label:'Proposal Success Rate',  value:successRate,    color:'#6366f1' },
              { label:'Project Completion Rate', value:completionRate, color:'#10b981' },
              { label:'Acceptance Rate',         value:totalProposals>0?Math.round(accepted/totalProposals*100):0, color:'#f59e0b' },
            ].map(item=>(
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">{item.label}</span>
                  <span className="font-bold" style={{color:item.color}}>{item.value}%</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{width:`${item.value}%`,background:item.color}}/>
                </div>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                {label:'Avg Bid',        value:fmtCur(avgBid),       color:'text-amber-300'  },
                {label:'Total Earnings', value:fmtCur(earnings),     color:'text-emerald-300'},
                {label:'Total Bids Val', value:fmtCur(totalBidValue),color:'text-indigo-300' },
                {label:'Unique Clients', value:uniqueClients,         color:'text-violet-300' },
              ].map(item=>(
                <div key={item.label} className="p-3 rounded-xl border border-slate-200 bg-slate-50 dark:bg-white/[0.03] dark:border-white/[0.06]">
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
