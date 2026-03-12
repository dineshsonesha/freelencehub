import React, { useEffect, useState } from 'react';
import { tasksApi, walletApi } from '../../lib/api';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import {
  Briefcase, TrendingUp, CheckCircle2, IndianRupee,
  BarChart3, PieChart as PieIcon, Activity, Users, ArrowUpRight,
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
    const d = new Date(item[dateField]);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    map[key] = (map[key] || 0) + 1;
  });
  return map;
}

function sumByMonth(items, amountField, dateField = 'createdAt') {
  const map = {};
  items.forEach(item => {
    const d = new Date(item[dateField]);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    map[key] = (map[key] || 0) + (item[amountField] || 0);
  });
  return map;
}

/* ─── chart tooltip ───────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label, currency = false, formatter, isDark = false }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={`min-w-[150px] rounded-2xl px-4 py-3 text-sm backdrop-blur-sm ${isDark ? 'border border-white/[0.10] bg-slate-900/95 text-slate-100 shadow-2xl' : 'border border-slate-200 bg-white/95 text-slate-900 shadow-xl shadow-slate-200/70'}`}>
      {label && <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.18em] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color || p.fill }} />
          <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{p.name}:</span>
          <span className={`text-xs font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
            {formatter ? formatter(p.value, p.name) : currency ? fmtCur(p.value) : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

/* ─── sub-components ──────────────────────────────────────────── */
const Skeleton = ({ className }) => (
  <div className={`animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-white/[0.08] dark:bg-slate-800/70 ${className}`} />
);

function KpiCard({ icon: Icon, label, value, sub, accent = 'indigo', trend }) {
  const accentMap = {
    indigo:  { icon: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',  border: 'hover:border-indigo-200 dark:hover:border-indigo-500/30' },
    emerald: { icon: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400', border: 'hover:border-emerald-200 dark:hover:border-emerald-500/30' },
    amber:   { icon: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',    border: 'hover:border-amber-200 dark:hover:border-amber-500/30' },
    violet:  { icon: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',  border: 'hover:border-violet-200 dark:hover:border-violet-500/30' },
  };
  const c = accentMap[accent] || accentMap.indigo;
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/[0.08] dark:bg-slate-900/60 dark:shadow-black/20 dark:backdrop-blur-sm ${c.border}`}>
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
      {trend != null && (
        <div className="mt-4 inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
          <ArrowUpRight className="w-3 h-3" />
          {trend}%
        </div>
      )}
    </div>
  );
}

function ChartCard({ title, sub, icon: Icon, children, className = '' }) {
  return (
    <div className={`overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/70 transition-all duration-200 hover:shadow-md dark:border-white/[0.08] dark:bg-slate-900/60 dark:shadow-black/20 dark:backdrop-blur-sm ${className}`}>
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4 dark:border-white/[0.06]">
        {Icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 shrink-0 dark:bg-white/[0.05]">
            <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
        )}
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
          {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

const EmptyState = ({ icon: Icon, text }) => (
  <div className="flex h-52 flex-col items-center justify-center gap-3 text-slate-400 dark:text-slate-600">
    <Icon className="h-10 w-10 opacity-60 dark:opacity-40" />
    <p className="text-sm font-medium">{text}</p>
  </div>
);

const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, fill = '#0f172a' }) => {
  if (percent < 0.06) return null;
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
export default function ClientStatistics() {
  const { mode } = useAppTheme();
  const isDark = mode === 'dark';
  const [tasks, setTasks]      = useState([]);
  const [txns, setTxns]        = useState([]);
  const [loading, setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([tasksApi.getMyTasks(), walletApi.getTransactions()])
      .then(([t, w]) => {
        setTasks(t.data || []);
        setTxns(w.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6 pb-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-24" />)}
      </div>
      <Skeleton className="h-72" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Skeleton className="h-72" /><Skeleton className="h-72" />
      </div>
      <Skeleton className="h-80" />
    </div>
  );

  /* ── metrics ── */
  const total     = tasks.length;
  const open      = tasks.filter(t => t.status === 'OPEN').length;
  const active    = tasks.filter(t => ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED','DISPUTED'].includes(t.status)).length;
  const completed = tasks.filter(t => t.status === 'COMPLETED').length;
  const cancelled = tasks.filter(t => t.status === 'CANCELLED').length;

  const spending  = txns.filter(t => ['ESCROW_HOLD','PAYMENT'].includes(t.type))
                       .reduce((s, t) => s + (t.amount || 0), 0);

  const activeDevelopers = [...new Set(
    tasks.map(getDeveloperRef).filter(Boolean).map(getEntityId)
  )].length;

  /* ── monthly data ── */
  const months       = getLast6Months();
  const tasksByMonth = bucketByMonth(tasks);
  const spendByMonth = sumByMonth(
    txns.filter(t => ['ESCROW_HOLD','PAYMENT'].includes(t.type)),
    'amount'
  );

  const monthlyData = months.map(m => ({
    month   : m.label,
    Projects: tasksByMonth[m.key] || 0,
    Spending: spendByMonth[m.key] || 0,
  }));

  /* ── pie data ── */
  const statusPie = [
    { name: 'Open',        value: open,      fill: '#6366f1' },
    { name: 'Active',      value: active,    fill: '#3b82f6' },
    { name: 'Completed',   value: completed, fill: '#10b981' },
    { name: 'Cancelled',   value: cancelled, fill: '#f87171' },
  ].filter(d => d.value > 0);

  /* ── top devs from completed tasks ── */
  const devMap = {};
  tasks.filter(t => t.status === 'COMPLETED').forEach(t => {
    const dev = getDeveloperRef(t);
    if (!dev) return;
    const id  = getEntityId(dev);
    const name = getDeveloperName(dev, Object.keys(devMap).length);
    if (!devMap[id]) devMap[id] = { name, jobs: 0, spent: t.budget || 0 };
    devMap[id].jobs++;
    devMap[id].spent += t.budget || 0;
  });
  const topDevs = Object.values(devMap).sort((a, b) => b.jobs - a.jobs).slice(0, 5);
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const avgMonthlySpend = monthlyData.reduce((sum, item) => sum + item.Spending, 0) / Math.max(monthlyData.length, 1);
  const GRID  = isDark ? '#243652' : '#e2e8f0';
  const TICK  = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-6 pb-8">

      {/* summary strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-slate-50 to-indigo-50 px-5 py-4 shadow-sm shadow-slate-200/70 dark:border-white/[0.08] dark:from-slate-900/70 dark:via-slate-900/60 dark:to-indigo-950/40 dark:shadow-black/20">
        <div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Your project and spending analytics</p>
          <p className="mt-1 text-xs text-slate-500">Live client metrics across projects, spend, and delivery progress.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            {completionRate}% completion rate
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
            Avg monthly spend {fmtCur(avgMonthlySpend)}
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Briefcase}    label="Total Projects"     value={total}          sub={`${open} open · ${active} active`}    accent="indigo" />
        <KpiCard icon={CheckCircle2} label="Completed"          value={completed}      sub={`${completionRate}% completion rate`} accent="emerald" />
        <KpiCard icon={IndianRupee}  label="Total Spent"        value={fmtCur(spending)} sub="escrow + payments"                  accent="amber" />
        <KpiCard icon={Users}        label="Active Developers"  value={activeDevelopers} sub="currently working with"            accent="violet" />
      </div>

      {/* Projects Posted Over Time + Spending Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <ChartCard title="Projects Posted" sub="Monthly project creation (last 6 months)" icon={BarChart3}>
          {monthlyData.every(d => d.Projects === 0)
            ? <EmptyState icon={BarChart3} text="No project data yet" />
            : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={monthlyData} margin={{ top: 4, right: 10, left: -18, bottom: 0 }} barCategoryGap="38%">
                  <defs>
                    <linearGradient id="barProj" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: TICK }} axisLine={false} tickLine={false} dy={6} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: TICK }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip content={<ChartTooltip isDark={isDark} />} cursor={{ fill: isDark ? 'rgba(255,255,255,0.03)' : '#eef2ff' }} />
                  <Bar dataKey="Projects" fill="url(#barProj)" radius={[6,6,0,0]}>
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
        </ChartCard>

        <ChartCard title="Spending Overview" sub="Monthly spend via escrow & direct payments (last 6 months)" icon={TrendingUp}>
          {monthlyData.every(d => d.Spending === 0)
            ? <EmptyState icon={TrendingUp} text="No spending data yet" />
            : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: TICK }} axisLine={false} tickLine={false} dy={6} />
                  <YAxis tick={{ fontSize: 11, fill: TICK }} axisLine={false} tickLine={false} width={48}
                    tickFormatter={v => v >= 1000 ? `₹${Math.round(v/1000)}k` : `₹${v}`} />
                  <Tooltip content={<ChartTooltip currency isDark={isDark} />} />
                  <Area type="monotoneX" dataKey="Spending" name="Spending" stroke="#10b981" strokeWidth={3}
                    fill="url(#gSpend)"
                    dot={{ r: 5, fill: isDark ? '#0f172a' : '#ffffff', stroke: '#10b981', strokeWidth: 2.5 }}
                    activeDot={{ r: 7, fill: '#10b981', stroke: isDark ? '#0f172a' : '#ffffff', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
        </ChartCard>

      </div>

      {/* Project Status Distribution + Top Developers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        <ChartCard title="Project Status Distribution" sub="All-time breakdown by status" icon={PieIcon} className="lg:col-span-5">
          {statusPie.length === 0
            ? <EmptyState icon={PieIcon} text="No projects yet" />
            : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={statusPie} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                      paddingAngle={3} dataKey="value" labelLine={false} label={(props) => renderPieLabel({ ...props, fill: isDark ? '#ffffff' : '#0f172a' })}>
                      {statusPie.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip isDark={isDark} />} />
                  </PieChart>
                </ResponsiveContainer>
                {/* legend */}
                <div className="flex flex-wrap justify-center gap-3 mt-2">
                  {statusPie.map(d => (
                    <div key={d.name} className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.fill }} />
                      {d.name} <span className="font-bold text-slate-900 dark:text-slate-200">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </ChartCard>

        <ChartCard title="Top Developers" sub="By completed projects" icon={Users} className="lg:col-span-7">
          {topDevs.length === 0
            ? <EmptyState icon={Users} text="No completed projects yet" />
            : (
              <div className="space-y-3">
                {topDevs.map((dev, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 transition-colors hover:bg-white dark:border-white/[0.06] dark:bg-white/[0.03] dark:hover:bg-white/[0.05]">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 shrink-0">
                      {dev.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-200">{dev.name}</p>
                      <p className="text-xs text-slate-500">{dev.jobs} project{dev.jobs !== 1 ? 's' : ''} completed</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{fmtCur(dev.spent)}</p>
                      <p className="text-[10px] text-slate-500">total paid</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </ChartCard>

      </div>

      {/* Activity overview - combined area */}
      <ChartCard title="Activity Overview" sub="Projects created vs spending trend (last 6 months)" icon={Activity}>
        {monthlyData.every(d => d.Projects === 0 && d.Spending === 0)
          ? <EmptyState icon={Activity} text="No activity yet" />
          : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gAP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: TICK }} axisLine={false} tickLine={false} dy={6} />
                <YAxis yAxisId="left"  tick={{ fontSize: 11, fill: TICK }} axisLine={false} tickLine={false} width={24} allowDecimals={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: TICK }} axisLine={false} tickLine={false} width={50}
                  tickFormatter={v => v >= 1000 ? `₹${Math.round(v/1000)}k` : `₹${v}`} />
                <Tooltip content={<ChartTooltip isDark={isDark} formatter={(value, name) => name.includes('Spending') ? fmtCur(value) : value} />} />
                <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 12, paddingTop: 16, color: isDark ? '#94a3b8' : '#64748b' }} />
                <Area yAxisId="left"  type="natural" dataKey="Projects" name="Projects" stroke="#6366f1" strokeWidth={2.5} fill="url(#gAP)"
                  dot={{ r: 4, fill: isDark ? '#0f172a' : '#ffffff', stroke: '#6366f1', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#6366f1', stroke: isDark ? '#0f172a' : '#ffffff', strokeWidth: 2 }} />
                <Area yAxisId="right" type="natural" dataKey="Spending" name="Spending (₹)" stroke="#10b981" strokeWidth={2.5} fill="none"
                  dot={{ r: 4, fill: isDark ? '#0f172a' : '#ffffff', stroke: '#10b981', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#10b981', stroke: isDark ? '#0f172a' : '#ffffff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
      </ChartCard>

    </div>
  );
}
