import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../lib/api';
import {
  Users, Briefcase, DollarSign, AlertTriangle,
  Trophy, Shield, ArrowUpRight, ArrowDownRight, Activity,
  CheckCircle2, Clock, Zap, ExternalLink,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  Legend, ResponsiveContainer,
} from 'recharts';

const round2   = n => Math.round((n || 0) * 100) / 100;
const fmtCur   = n => `₹${round2(n).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const fmtShort = n => {
  const v = round2(n);
  if (v >= 1_00_00_000) return `₹${(v / 1_00_00_000).toFixed(1)}Cr`;
  if (v >= 1_00_000)    return `₹${(v / 1_00_000).toFixed(1)}L`;
  if (v >= 1_000)       return `₹${(v / 1_000).toFixed(1)}k`;
  return `₹${v}`;
};
const fmtDate  = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';
const avatarBg = n => {
  const p = ['bg-violet-500','bg-indigo-500','bg-sky-500','bg-teal-500','bg-amber-500','bg-rose-500','bg-pink-500','bg-cyan-500'];
  return p[(n?.charCodeAt(0) || 0) % p.length];
};
const initials   = n => (n || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
const capitalize = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const firstImage = (...vals) => vals.find(v => typeof v === 'string' && v.trim());

const PRIORITY_BADGE = {
  high:   'bg-rose-50 text-rose-600 border-rose-200',
  medium: 'bg-amber-50 text-amber-600 border-amber-200',
  low:    'bg-sky-50 text-sky-600 border-sky-200',
};
const ROLE_BADGE = {
  DEVELOPER: 'bg-violet-50 text-violet-600 border-violet-200',
  CLIENT:    'bg-emerald-50 text-emerald-600 border-emerald-200',
  ADMIN:     'bg-slate-100 text-slate-600 border-slate-200',
};
const tooltipStyle = {
  borderRadius: 8, fontSize: 11,
  backgroundColor: '#FFFFFF', color: '#374151',
  border: '1px solid #E2E8F0',
  boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
  padding: '8px 12px',
};

function Badge({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${className}`}>
      {children}
    </span>
  );
}

function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function SectionHeader({ title, subtitle, badge }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
      <div>
        <h3 className="font-bold text-slate-800 text-sm">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {badge}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-3">
      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
        <Activity className="w-5 h-5 text-slate-300" />
      </div>
      <p className="text-xs text-slate-400 font-medium">{message}</p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5 pb-8 animate-pulse">
      <div className="h-36 bg-slate-100 rounded-2xl border border-slate-200" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-slate-100 rounded-2xl border border-slate-200" />)}
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-xl border border-slate-200" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 h-72 bg-slate-100 rounded-2xl border border-slate-200" />
        <div className="lg:col-span-2 h-72 bg-slate-100 rounded-2xl border border-slate-200" />
      </div>
    </div>
  );
}

function KpiCard({ title, value, subtitle, icon: Icon, gradient, iconColor, trend, trendLabel, trendUp = true }) {
  return (
    <div className="relative bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md p-5 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.15em] mb-3">{title}</p>
          <p className="text-[28px] font-black text-slate-800 tracking-tight leading-none tabular-nums">{value}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-2 leading-snug">{subtitle}</p>}
          {trend != null && (
            <div className={`inline-flex items-center gap-1 mt-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              trendUp
                ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                : 'bg-rose-50 text-rose-600 border-rose-200'
            }`}>
              {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              <span>{trend}</span>
              {trendLabel && <span className="font-normal opacity-70">&nbsp;{trendLabel}</span>}
            </div>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br ${gradient}`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}

const AxisTick = ({ x, y, payload }) => (
  <text x={x} y={y + 14} fill="#94A3B8" textAnchor="middle" fontSize={10} fontWeight={500}>
    {payload.value}
  </text>
);

export default function AdminDashboard() {
  const [data, setData]   = useState(null);
  const [error, setError] = useState(null);
  const navigate          = useNavigate();
  const goToArbitration = (taskId, tab = 'overview') => {
    if (!taskId) return;
    navigate(`/admin/tasks/${taskId}/arbitration?tab=${tab}`);
  };

  const load = useCallback(() => {
    setError(null);
    adminApi.getDashboard()
      .then(res => setData(res.data?.data || res.data))
      .catch(err => setError(err.message || 'Failed to load dashboard'));
  }, []);

  useEffect(load, [load]);

  if (error) return (
    <div className="flex flex-col items-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center">
        <AlertTriangle className="w-6 h-6 text-rose-500" />
      </div>
      <p className="font-semibold text-slate-500">{error}</p>
      <button onClick={load} className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-500 transition-colors">
        Retry
      </button>
    </div>
  );

  if (!data) return <DashboardSkeleton />;

  const {
    stats, revenueChart, projectActivityChart, userGrowthChart,
    latestCommissions, topDevelopers, recentUsers, activeDisputes,
  } = data;

  const maxJobs = topDevelopers[0]?.completedProjects || 1;
  const devPerfChart = topDevelopers.map(d => ({
    name:     (d.name || 'Dev').split(' ')[0],
    jobs:     d.completedProjects,
    earnings: round2(d.totalEarnings),
  }));
  const completionRate = stats.totalProjects > 0
    ? `${Math.round((stats.completedProjects / stats.totalProjects) * 100)}%`
    : '—';

  return (
    <div className="space-y-5 pb-10">

      <div
        className="relative overflow-hidden rounded-2xl p-6 text-white"
        style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #3730a3 55%, #312e81 100%)' }}
      >
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10 blur-3xl bg-indigo-300 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-48 h-48 rounded-full opacity-5 blur-3xl bg-violet-400 pointer-events-none" />
        <div className="relative flex items-center justify-between flex-wrap gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-5 h-5 rounded-md bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
                <Shield className="w-3 h-3 text-indigo-300" />
              </div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-indigo-300/70 font-semibold">Admin Control Center</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight mb-1.5">Platform Overview</h1>
            <p className="text-white/50 text-sm">
              {stats.totalUsers.toLocaleString()} users
              <span className="mx-2 opacity-30">&middot;</span>
              {stats.activeProjects} active jobs
              <span className="mx-2 opacity-30">&middot;</span>
              {stats.activeDisputes} open disputes
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { label: 'Revenue MTD',   value: fmtShort(stats.revenueMTD),   color: 'text-amber-300'   },
              { label: 'Escrow MTD',    value: fmtShort(stats.escrowMTD),    color: 'text-sky-300'     },
              { label: 'Total Revenue', value: fmtShort(stats.totalRevenue), color: 'text-emerald-300' },
              { label: 'Completed',     value: stats.completedProjects,       color: 'text-pink-300'    },
            ].map(({ label, value, color }) => (
              <div key={label} className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/[0.08] transition-colors">
                <p className="text-[9px] text-white/35 uppercase tracking-[0.15em] mb-1 font-medium">{label}</p>
                <p className={`text-sm font-black leading-none ${color}`}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          subtitle={`${stats.totalClients} clients · ${stats.totalDevelopers} devs`}
          icon={Users}
          gradient="from-indigo-500/15 to-indigo-600/5"
          iconColor="text-indigo-500"
          trend={`+${stats.totalDevelopers}`}
          trendLabel="developers"
          trendUp={true}
        />
        <KpiCard
          title="Platform Revenue"
          value={fmtShort(stats.totalRevenue)}
          subtitle="All-time commissions"
          icon={DollarSign}
          gradient="from-amber-500/15 to-amber-600/5"
          iconColor="text-amber-500"
          trend={fmtShort(stats.revenueMTD)}
          trendLabel="this month"
          trendUp={stats.revenueMTD > 0}
        />
        <KpiCard
          title="Total Projects"
          value={stats.totalProjects.toLocaleString()}
          subtitle={`${stats.activeProjects} active · ${stats.completedProjects} done`}
          icon={Briefcase}
          gradient="from-emerald-500/15 to-emerald-600/5"
          iconColor="text-emerald-500"
          trend={`${stats.completedProjects}`}
          trendLabel="completed"
          trendUp={true}
        />
        <KpiCard
          title="Active Disputes"
          value={stats.activeDisputes}
          subtitle="Requires attention"
          icon={AlertTriangle}
          gradient="from-rose-500/15 to-rose-600/5"
          iconColor="text-rose-500"
          trend={stats.activeDisputes > 0 ? `${stats.activeDisputes} open` : 'All clear'}
          trendUp={stats.activeDisputes === 0}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: Zap,
            label: 'Escrow Balance',
            value: fmtShort(stats.escrowTotal),
            sub: `${fmtShort(stats.escrowMTD)} this month`,
            color: 'text-violet-600',
            iconBg: 'bg-violet-50 border-violet-200',
          },
          {
            icon: CheckCircle2,
            label: 'Completion Rate',
            value: completionRate,
            sub: `${stats.completedProjects} of ${stats.totalProjects} projects`,
            color: 'text-emerald-600',
            iconBg: 'bg-emerald-50 border-emerald-200',
          },
          {
            icon: Clock,
            label: 'Active Jobs',
            value: stats.activeProjects,
            sub: 'Currently in progress',
            color: 'text-sky-600',
            iconBg: 'bg-sky-50 border-sky-200',
          },
        ].map(({ icon: Icon, label, value, sub, color, iconBg }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-4 flex items-center gap-4">
            <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${iconBg}`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div>
              <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-[0.12em]">{label}</p>
              <p className={`text-lg font-black leading-tight ${color}`}>{value}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <Card className="lg:col-span-3 p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800">Revenue &amp; Escrow Volume</h3>
              <p className="text-xs text-slate-400 mt-0.5">Last 6 months · INR</p>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-600">Live</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-6 mb-5">
            {[
              { label: 'Total Revenue', val: fmtShort(stats.totalRevenue), color: 'text-amber-500'    },
              { label: 'Revenue MTD',   val: fmtShort(stats.revenueMTD),   color: 'text-amber-400' },
              { label: 'Escrow Total',  val: fmtShort(stats.escrowTotal),  color: 'text-indigo-500'   },
            ].map(k => (
              <div key={k.label}>
                <p className="text-[9px] text-slate-400 uppercase tracking-[0.12em] font-medium mb-1">{k.label}</p>
                <p className={`text-base font-black ${k.color}`}>{k.val}</p>
              </div>
            ))}
          </div>
          {revenueChart.every(r => r.commission === 0 && r.escrow === 0) ? (
            <EmptyState message="No revenue data yet" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueChart} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gComm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#F59E0B" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gEsc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366F1" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={<AxisTick />} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                <ReTooltip formatter={v => [fmtCur(v)]} contentStyle={tooltipStyle} cursor={{ stroke: '#E2E8F0', strokeWidth: 1 }} />
                <Legend iconType="circle" iconSize={6} wrapperStyle={{ fontSize: 11, color: '#94A3B8', paddingTop: 8 }} />
                <Area type="monotone" dataKey="commission" name="Commission"    stroke="#F59E0B" strokeWidth={2} fill="url(#gComm)" dot={false} activeDot={{ r: 4, fill: '#F59E0B', strokeWidth: 0 }} />
                <Area type="monotone" dataKey="escrow"     name="Escrow Volume" stroke="#6366F1" strokeWidth={2} fill="url(#gEsc)"  dot={false} activeDot={{ r: 4, fill: '#6366F1', strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="lg:col-span-2 p-6">
          <h3 className="font-bold text-slate-800">User Growth</h3>
          <p className="text-xs text-slate-400 mt-0.5 mb-4">New signups · last 6 months</p>
          <div className="flex gap-5 mb-4">
            {[
              { label: 'Clients', val: stats.totalClients,    color: 'text-emerald-600', dot: 'bg-emerald-500' },
              { label: 'Devs',    val: stats.totalDevelopers, color: 'text-indigo-600',  dot: 'bg-indigo-500'  },
              { label: 'Total',   val: stats.totalUsers,      color: 'text-sky-600',     dot: 'bg-sky-500'     },
            ].map(k => (
              <div key={k.label} className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full shrink-0 ${k.dot}`} />
                <div>
                  <p className="text-[9px] text-slate-400 uppercase tracking-wide font-medium">{k.label}</p>
                  <p className={`text-sm font-black ${k.color}`}>{k.val}</p>
                </div>
              </div>
            ))}
          </div>
          {userGrowthChart.every(r => r.clients === 0 && r.developers === 0) ? (
            <EmptyState message="No signup data for last 6 months" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={userGrowthChart} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={<AxisTick />} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <ReTooltip contentStyle={tooltipStyle} cursor={{ stroke: '#E2E8F0' }} />
                <Legend iconType="circle" iconSize={6} wrapperStyle={{ fontSize: 11, color: '#94A3B8', paddingTop: 8 }} />
                <Line type="monotone" dataKey="clients"    name="Clients"    stroke="#10B981" strokeWidth={2} dot={{ r: 3, fill: '#10B981', strokeWidth: 0 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="developers" name="Developers" stroke="#6366F1" strokeWidth={2} dot={{ r: 3, fill: '#6366F1', strokeWidth: 0 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-6">
          <h3 className="font-bold text-slate-800 mb-0.5">Project Activity</h3>
          <p className="text-xs text-slate-400 mb-5">Jobs posted per month · last 6 months</p>
          {projectActivityChart.every(r => r.projects === 0) ? (
            <EmptyState message="No project activity yet" />
          ) : (
            <ResponsiveContainer width="100%" height={195}>
              <BarChart data={projectActivityChart} margin={{ top: 5, right: 5, left: 0, bottom: 0 }} barSize={30}>
                <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="month" tick={<AxisTick />} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <ReTooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
                <Bar dataKey="projects" name="Projects Posted" radius={[5, 5, 0, 0]}>
                  {projectActivityChart.map((_, i) => (
                    <Cell key={i} fill={`rgba(99,102,241,${0.4 + i * 0.1})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="font-bold text-slate-800 mb-0.5">Developer Performance</h3>
          <p className="text-xs text-slate-400 mb-5">Top 5 by completed projects</p>
          {devPerfChart.length === 0 ? (
            <EmptyState message="No completed projects yet" />
          ) : (
            <ResponsiveContainer width="100%" height={195}>
              <BarChart data={devPerfChart} layout="vertical" margin={{ top: 0, right: 5, left: 0, bottom: 0 }} barSize={18}>
                <CartesianGrid strokeDasharray="2 4" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} width={55} />
                <ReTooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(245,158,11,0.05)' }} />
                <Bar dataKey="jobs" name="Completed Projects" radius={[0, 5, 5, 0]}>
                  {devPerfChart.map((_, i) => (
                    <Cell key={i} fill={['#F59E0B','#6366F1','#10B981','#0EA5E9','#8B5CF6'][i] || '#CBD5E1'} fillOpacity={0.9} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      <Card>
        <SectionHeader
          title="Latest Commissions"
          subtitle="Most recent platform earnings"
          badge={
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 text-[10px] font-bold">
              {fmtShort(stats.totalRevenue)} total
            </span>
          }
        />
        {latestCommissions.filter(c => c.taskTitle).length === 0 ? (
          <EmptyState message="No commission records yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Project', 'Client', 'Developer', 'Project Value', 'Commission', 'Date'].map(h => (
                    <th key={h} className="text-center text-[9px] font-bold text-slate-400 uppercase tracking-[0.15em] px-6 py-3"><div className="w-full flex justify-center">{h}</div></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {latestCommissions.filter(c => c.taskTitle).map((c, idx, arr) => (
                  <tr
                    key={String(c.id)}
                    onClick={() => c.taskId && goToArbitration(c.taskId, 'overview')}
                    className={`hover:bg-slate-50 transition-colors ${c.taskId ? 'cursor-pointer' : ''} ${idx < arr.length - 1 ? 'border-b border-slate-100' : ''}`}
                  >
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-800 max-w-[160px] truncate">{c.taskTitle}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                          {c.clientPfp ? (
                            <img src={c.clientPfp} alt="Client" className="w-6 h-6 rounded-full object-cover shrink-0 shadow-sm"
                              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(c.clientName || 'Client')}&background=6366f1&color=ffffff&size=64`; }} />
                          ) : (
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0 ${avatarBg(c.clientName)}`}>
                              {initials(c.clientName || 'C')}
                            </div>
                          )}
                        <span className="text-slate-500 truncate max-w-[110px]">{c.clientName || '—'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                          {c.developerPfp ? (
                            <img src={c.developerPfp} alt="Developer" className="w-6 h-6 rounded-full object-cover shrink-0 shadow-sm"
                              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(c.developerName || 'Developer')}&background=6366f1&color=ffffff&size=64`; }} />
                          ) : (
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0 ${avatarBg(c.developerName)}`}>
                              {initials(c.developerName || 'D')}
                            </div>
                          )}
                        <span className="text-slate-500 truncate max-w-[110px]">{c.developerName || '—'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-slate-600">{c.projectValue > 0 ? fmtShort(c.projectValue) : '—'}</td>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-bold text-emerald-600">
                        +{fmtCur(c.commissionAmount)}
                        <span className="text-[9px] bg-emerald-50 border border-emerald-200 text-emerald-600 px-1.5 py-0.5 rounded font-bold">10%</span>
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-400">{fmtDate(c.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <SectionHeader
          title="Active Disputes"
          subtitle="Projects requiring admin attention"
          badge={
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
              stats.activeDisputes > 0
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-emerald-50 border-emerald-200 text-emerald-600'
            }`}>
              {stats.activeDisputes > 0 ? `${stats.activeDisputes} open` : 'All clear'}
            </span>
          }
        />
        {activeDisputes.length === 0 ? (
          <EmptyState message="No active disputes — great news! 🎉" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Project', 'Client', 'Developer', 'Amount', 'Days Open', 'Status', ''].map(h => (
                    <th key={h} className="text-center text-[9px] font-bold text-slate-400 uppercase tracking-[0.15em] px-6 py-3"><div className="w-full flex justify-center">{h}</div></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeDisputes.map((d, idx) => (
                  <tr
                    key={String(d.id)}
                    onClick={() => goToArbitration(d.id, 'resolution')}
                    className={`hover:bg-slate-50 transition-colors cursor-pointer ${idx < activeDisputes.length - 1 ? 'border-b border-slate-100' : ''}`}
                  >
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-800 max-w-[160px] truncate">{d.title}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                          {d.clientPfp ? (
                            <img src={d.clientPfp} alt="Client" className="w-6 h-6 rounded-full object-cover shrink-0 shadow-sm"
                              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(d.clientName || 'Client')}&background=6366f1&color=ffffff&size=64`; }} />
                          ) : (
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0 ${avatarBg(d.clientName)}`}>
                              {initials(d.clientName)}
                            </div>
                          )}
                        <span className="text-slate-500 truncate max-w-[110px]">{d.clientName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                          {d.developerPfp ? (
                            <img src={d.developerPfp} alt="Developer" className="w-6 h-6 rounded-full object-cover shrink-0 shadow-sm"
                              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(d.developerName || 'Developer')}&background=6366f1&color=ffffff&size=64`; }} />
                          ) : (
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0 ${avatarBg(d.developerName)}`}>
                              {initials(d.developerName)}
                            </div>
                          )}
                        <span className="text-slate-500 truncate max-w-[110px]">{d.developerName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 font-bold text-rose-600">{fmtShort(d.amount)}</td>
                    <td className="px-6 py-3.5">
                      <span className={`font-bold text-sm ${
                        d.daysOpen >= 7 ? 'text-rose-500' : d.daysOpen >= 3 ? 'text-amber-500' : 'text-slate-400'
                      }`}>{d.daysOpen}d</span>
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge className="bg-amber-50 text-amber-600 border-amber-200">In Review</Badge>
                    </td>
                    <td className="px-6 py-3.5">
                      <button
                        onClick={(e) => { e.stopPropagation(); goToArbitration(d.id, 'resolution'); }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-100 hover:border-indigo-300 text-xs font-semibold transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        <Card className="lg:col-span-3 overflow-hidden">
          <SectionHeader
            title="Recent Sign-ups"
            subtitle="Latest users joining the platform"
            badge={
              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-600 text-[10px] font-bold">
                {stats.totalUsers} total
              </span>
            }
          />
          {recentUsers.length === 0 ? (
            <EmptyState message="No users yet" />
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  {['User', 'Role', 'Status', 'Joined'].map(h => (
                    <th key={h} className="text-center text-[9px] font-bold text-slate-400 uppercase tracking-[0.15em] px-6 py-3"><div className="w-full flex justify-center">{h}</div></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((u, idx) => (
                  <tr
                    key={String(u._id)}
                    className={`hover:bg-slate-50 transition-colors ${idx < recentUsers.length - 1 ? 'border-b border-slate-100' : ''}`}
                  >
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                          {firstImage(u.profilePicture, u.photoURL, u.picture, u.avatar, u.googleImage, u.googlePhotoUrl) ? (
                            <img src={firstImage(u.profilePicture, u.photoURL, u.picture, u.avatar, u.googleImage, u.googlePhotoUrl)} alt="User" className="w-8 h-8 rounded-full object-cover shrink-0 shadow-sm"
                              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || 'User')}&background=6366f1&color=ffffff&size=72`; }} />
                          ) : (
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(u.name)}`}>
                              {initials(u.name)}
                            </div>
                          )}
                        <div>
                          <p className="font-semibold text-slate-800 leading-tight">{u.name || '—'}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <Badge className={ROLE_BADGE[u.role] || ROLE_BADGE.ADMIN}>{u.role}</Badge>
                    </td>
                    <td className="px-6 py-3">
                      <Badge className={
                        u.isActive !== false
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                          : 'bg-slate-100 text-slate-400 border-slate-200'
                      }>
                        {u.isActive !== false ? 'active' : 'inactive'}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-400">{fmtDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card className="lg:col-span-2 overflow-hidden">
          <SectionHeader
            title="Top Developers"
            subtitle="Ranked by completed projects"
            badge={<Trophy className="w-4 h-4 text-amber-500" />}
          />
          {topDevelopers.length === 0 ? (
            <EmptyState message="No completed projects yet" />
          ) : (
            <div>
              {topDevelopers.map((dev, idx) => {
                const pct       = maxJobs > 0 ? (dev.completedProjects / maxJobs) * 100 : 0;
                const barColor  = ['bg-amber-500','bg-indigo-500','bg-emerald-500','bg-sky-500','bg-slate-400'][idx] || 'bg-slate-300';
                const rankColor = idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-slate-400' : idx === 2 ? 'text-amber-700' : 'text-slate-300';
                return (
                  <div
                    key={String(dev.userId)}
                    className={`px-6 py-4 hover:bg-slate-50 transition-colors ${idx < topDevelopers.length - 1 ? 'border-b border-slate-100' : ''}`}
                  >
                    <div className="flex items-center gap-3 mb-2.5">
                      <span className={`text-sm font-black w-5 text-center shrink-0 tabular-nums ${rankColor}`}>#{idx + 1}</span>
                        {dev.profilePicture ? (
                          <img src={dev.profilePicture} alt="User" className="w-7 h-7 rounded-full object-cover shrink-0 shadow-sm" />
                        ) : (
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(dev.name)}`}>
                            {initials(dev.name)}
                          </div>
                        )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-800 truncate">{dev.name}</p>
                          <p className="text-sm font-black text-emerald-600 shrink-0">{fmtShort(dev.totalEarnings)}</p>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {dev.completedProjects} project{dev.completedProjects !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden ml-8">
                      <div className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

    </div>
  );
}
