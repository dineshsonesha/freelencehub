import { useEffect, useState } from 'react';
import { tasksApi, proposalsApi, walletApi } from '../../lib/api';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList, ReferenceLine,
} from 'recharts';
import {
  TrendingUp, FileText, Briefcase, DollarSign, CheckCircle2,
  Clock, AlertCircle, Award, Activity, Target,
} from 'lucide-react';

/* helpers */
const fmtCur = n => `\u20b9${Number(n).toLocaleString('en-IN')}`;

const fmtDate = iso => {
  if (!iso) return '__';
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' });
};

const fmtDuration = p => {
  const raw = p.estimatedDuration ?? p.deliveryTime ?? p.duration ?? p.timeline ?? null;
  if (!raw) return '__';
  if (typeof raw === 'number') return `${raw}d`;
  return String(raw);
};

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function getLast6Months() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: MONTH_NAMES[d.getMonth()] };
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

function avgBidByMonth(items) {
  const sum = {}, cnt = {};
  items.forEach(item => {
    const d = new Date(item.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    sum[key] = (sum[key] || 0) + (item.bidAmount || 0);
    cnt[key] = (cnt[key] || 0) + 1;
  });
  const out = {};
  Object.keys(sum).forEach(k => { out[k] = Math.round(sum[k] / cnt[k]); });
  return out;
}

/* tooltips */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-xl px-4 py-3 text-sm min-w-[130px]">
      {label && <p className="font-bold text-slate-600 text-xs uppercase tracking-wide mb-2">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-slate-500 text-xs">{p.name}:</span>
          <span className="font-bold text-slate-800 text-xs">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const BidTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-bold text-slate-700 mb-1 truncate max-w-[160px]">{label}</p>
      <p className="text-indigo-600 font-semibold">{fmtCur(payload[0].value)}</p>
    </div>
  );
};

const CurrencyTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3 text-sm min-w-[150px]">
      <p className="font-bold text-slate-600 text-xs mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-slate-500 text-xs">{p.name}:</span>
          <span className="font-bold text-slate-800 text-xs">{fmtCur(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

/* skeleton */
const SkeletonBox = ({ className }) => (
  <div className={`bg-slate-100 animate-pulse rounded-2xl ${className}`} />
);

/* card header */
function CardHeader({ title, sub, icon: Icon, right }) {
  return (
    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-8 h-8 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-slate-500" />
          </div>
        )}
        <div>
          <h2 className="text-sm font-extrabold text-slate-800">{title}</h2>
          {sub && <p className="text-xs text-slate-400">{sub}</p>}
        </div>
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

/* stat card */
function StatCard({ icon: Icon, label, value, sub, color, bg }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${bg}`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[1.45rem] font-extrabold text-slate-900 leading-none tracking-tight">{value}</p>
        <p className="text-xs font-semibold text-slate-500 mt-1">{label}</p>
        {sub && <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

/* main */
export default function DeveloperStats() {
  const [data, setData] = useState({ proposals: [], tasks: [], wallet: null, loading: true });

  useEffect(() => {
    Promise.all([proposalsApi.getMine(), tasksApi.getMyAssigned(), walletApi.get()])
      .then(([p, t, w]) => setData({ proposals: p.data || [], tasks: t.data || [], wallet: w.data, loading: false }))
      .catch(() => setData(d => ({ ...d, loading: false })));
  }, []);

  if (data.loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <SkeletonBox key={i} className="h-24" />)}
      </div>
      <SkeletonBox className="h-72" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <SkeletonBox className="h-64" />
        <SkeletonBox className="h-64" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SkeletonBox className="h-72 md:col-span-2" />
        <SkeletonBox className="h-72" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SkeletonBox className="h-64" />
        <SkeletonBox className="h-64 md:col-span-2" />
      </div>
    </div>
  );

  const { proposals, tasks, wallet } = data;

  /* metrics */
  const totalProposals = proposals.length;
  const accepted       = proposals.filter(p => p.status === 'ACCEPTED').length;
  const pending        = proposals.filter(p => p.status === 'PENDING').length;
  const rejected       = proposals.filter(p => p.status === 'REJECTED').length;
  const successRate    = totalProposals > 0 ? Math.round((accepted / totalProposals) * 100) : 0;

  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
  const activeTasks    = tasks.filter(t => ['IN_PROGRESS','PAYMENT_HELD'].includes(t.status)).length;
  const submittedTasks = tasks.filter(t => t.status === 'SUBMITTED').length;
  const disputedTasks  = tasks.filter(t => t.status === 'DISPUTED').length;

  const totalEarnings = wallet?.balance ?? 0;
  const totalBidValue = proposals.reduce((s, p) => s + (p.bidAmount || 0), 0);
  const avgBid        = totalProposals > 0 ? Math.round(totalBidValue / totalProposals) : 0;
  const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  /* monthly data */
  const months       = getLast6Months();
  const propByMonth  = bucketByMonth(proposals);
  const taskByMonth  = bucketByMonth(tasks);
  const bidAvgMonth  = avgBidByMonth(proposals);

  const monthlyData = months.map(m => ({
    month    : m.label,
    Proposals: propByMonth[m.key] || 0,
    Tasks    : taskByMonth[m.key] || 0,
    AvgBid   : bidAvgMonth[m.key] || 0,
  }));

  const monthlyStatusData = months.map(m => {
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

  /* chart data */
  const allStatusData = [
    { name: 'Accepted', value: accepted,  fill: '#10b981' },
    { name: 'Pending',  value: pending,   fill: '#f59e0b' },
    { name: 'Rejected', value: rejected,  fill: '#f87171' },
  ];
  const pieData = allStatusData.filter(d => d.value > 0);

  const bidData = [...proposals]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8)
    .map(p => ({
      name  : (p.taskId?.title || 'Job').slice(0, 22) + (p.taskId?.title?.length > 22 ? '\u2026' : ''),
      Bid   : p.bidAmount || 0,
      status: p.status,
    }));

  const taskOverview = [
    { name: 'Active',    value: activeTasks,    fill: '#6366f1' },
    { name: 'Submitted', value: submittedTasks,  fill: '#8b5cf6' },
    { name: 'Completed', value: completedTasks,  fill: '#10b981' },
    { name: 'Disputed',  value: disputedTasks,   fill: '#f87171' },
  ];

  const statCards = [
    { icon: FileText,     label: 'Total Proposals', value: totalProposals,                color: 'text-indigo-600',  bg: 'bg-indigo-50'  },
    { icon: CheckCircle2, label: 'Accepted',         value: accepted,                       color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { icon: Briefcase,    label: 'Active Projects',  value: activeTasks,        color: 'text-purple-600',  bg: 'bg-purple-50'  },
    { icon: DollarSign,   label: 'Wallet Balance',   value: fmtCur(totalEarnings),      color: 'text-amber-600',   bg: 'bg-amber-50'   },
  ];

  const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.08) return null;
    const RADIAN = Math.PI / 180;
    const r = innerRadius + (outerRadius - innerRadius) * 0.52;
    const x = cx + r * Math.cos(-midAngle * RADIAN);
    const y = cy + r * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
        style={{ fontSize: 11, fontWeight: 800 }}>
        {`${Math.round(percent * 100)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6 pb-6">

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => <StatCard key={card.label} {...card} />)}
      </div>

      {/* Activity Area Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <CardHeader
          title="Activity Overview"
          sub="Proposals and tasks over the last 6 months"
          icon={Activity}
          right={
            <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-5 h-0.5 rounded bg-indigo-500 inline-block" /> Proposals
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-5 h-0.5 rounded bg-emerald-500 inline-block" /> Tasks
              </span>
            </div>
          }
        />
        <div className="px-6 pb-6 pt-4">
          {monthlyData.every(d => d.Proposals === 0 && d.Tasks === 0) ? (
            <div className="flex flex-col items-center justify-center h-52 text-slate-400 gap-2">
              <Activity className="w-8 h-8 opacity-30" />
              <p className="text-sm">No activity data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gProposals" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"  stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"  stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} dy={6} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip content={<ChartTooltip />} />
                <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 12, paddingTop: 16, paddingLeft: 8 }} />
                <Area type="natural" dataKey="Proposals" stroke="#6366f1" strokeWidth={3} fill="url(#gProposals)"
                  dot={{ r: 5, fill: '#fff', stroke: '#6366f1', strokeWidth: 2.5 }}
                  activeDot={{ r: 7, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }} />
                <Area type="natural" dataKey="Tasks" stroke="#10b981" strokeWidth={3} fill="url(#gTasks)"
                  dot={{ r: 5, fill: '#fff', stroke: '#10b981', strokeWidth: 2.5 }}
                  activeDot={{ r: 7, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Proposal status by month (stacked bar) + Avg Bid Trend (line) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Stacked bar: proposals by status per month */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <CardHeader
            title="Proposal Status by Month"
            sub="Accepted / Pending / Rejected per month"
            icon={FileText}
          />
          <div className="px-4 pb-5 pt-3">
            {totalProposals === 0 ? (
              <div className="flex flex-col items-center justify-center h-52 text-slate-400 gap-2">
                <FileText className="w-8 h-8 opacity-30" />
                <p className="text-sm">No proposals yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={monthlyStatusData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }} barCategoryGap="32%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                  <Bar dataKey="Accepted" stackId="s" fill="#10b981" />
                  <Bar dataKey="Pending"  stackId="s" fill="#f59e0b" />
                  <Bar dataKey="Rejected" stackId="s" fill="#f87171" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Line chart: avg bid per month */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <CardHeader
            title="Avg Bid Trend"
            sub="Monthly average bid amount"
            icon={TrendingUp}
            right={
              <span className="text-xs font-bold text-amber-600 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-lg">
                Overall avg: {fmtCur(avgBid)}
              </span>
            }
          />
          <div className="px-4 pb-5 pt-3">
            {monthlyData.every(d => d.AvgBid === 0) ? (
              <div className="flex flex-col items-center justify-center h-52 text-slate-400 gap-2">
                <TrendingUp className="w-8 h-8 opacity-30" />
                <p className="text-sm">No bid data yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={monthlyData} margin={{ top: 14, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} dy={6} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={44}
                    tickFormatter={v => v > 0 ? `\u20b9${Math.round(v / 1000)}k` : '0'}
                  />
                  <Tooltip content={<CurrencyTooltip />} />
                  {avgBid > 0 && (
                    <ReferenceLine y={avgBid} stroke="#cbd5e1" strokeDasharray="5 4"
                      label={{ value: 'avg', position: 'insideTopRight', fontSize: 10, fill: '#94a3b8' }} />
                  )}
                  <Line
                    type="natural" dataKey="AvgBid" name="Avg Bid" stroke="#f59e0b" strokeWidth={3}
                    dot={{ r: 5, fill: '#fff', stroke: '#f59e0b', strokeWidth: 2.5 }}
                    activeDot={{ r: 7, fill: '#f59e0b', stroke: '#fff', strokeWidth: 2 }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* Bid amounts horizontal bar + Proposal status pie */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Bid amounts */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden md:col-span-2">
          <CardHeader
            title="Bid Amounts"
            sub="Your 8 most recent proposals"
            icon={Target}
            right={
              <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-400">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Accepted</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" /> Pending</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400 inline-block" /> Rejected</span>
              </div>
            }
          />
          <div className="px-6 pt-4 pb-2">
            {bidData.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-52 text-slate-400 gap-2">
                <Target className="w-8 h-8 opacity-30" />
                <p className="text-sm">No proposals yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={bidData.length * 44 + 16}>
                <BarChart data={bidData} layout="vertical" margin={{ top: 4, right: 56, left: 4, bottom: 4 }} barCategoryGap="28%">
                  <defs>
                    <linearGradient id="barAccepted" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.85} />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                    <linearGradient id="barPending" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.85} />
                      <stop offset="100%" stopColor="#818cf8" />
                    </linearGradient>
                    <linearGradient id="barRejected" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#f87171" stopOpacity={0.85} />
                      <stop offset="100%" stopColor="#fca5a5" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                    tickFormatter={v => `\u20b9${(v / 1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="name"
                    tick={{ fontSize: 12, fill: '#475569', fontWeight: 500 }}
                    axisLine={false} tickLine={false} width={130} />
                  <Tooltip content={<BidTooltip />} cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="Bid" radius={[0,6,6,0]} maxBarSize={22}>
                    <LabelList dataKey="Bid" position="right"
                      formatter={v => `\u20b9${Number(v).toLocaleString('en-IN')}`}
                      style={{ fontSize: 11, fontWeight: 700, fill: '#475569' }} />
                    {bidData.map((entry, i) => (
                      <Cell key={i} fill={
                        entry.status === 'ACCEPTED' ? 'url(#barAccepted)' :
                        entry.status === 'REJECTED' ? 'url(#barRejected)' : 'url(#barPending)'
                      } />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Proposal Status pie — shows ALL statuses in breakdown bars even if 0 */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <CardHeader title="Proposal Status" sub="Full distribution" icon={FileText} />
          <div className="p-5">
            {totalProposals === 0 ? (
              <div className="flex flex-col items-center justify-center h-52 text-slate-400 gap-2">
                <FileText className="w-8 h-8 opacity-30" />
                <p className="text-sm">No proposals yet</p>
              </div>
            ) : (
              <>
                <div className="relative mb-4">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={pieData.length ? pieData : [{ name: 'None', value: 1, fill: '#e2e8f0' }]}
                        cx="50%" cy="50%"
                        innerRadius={54} outerRadius={80}
                        dataKey="value" labelLine={false} label={renderPieLabel}
                        stroke="none" paddingAngle={pieData.length > 1 ? 4 : 0}
                      >
                        {(pieData.length ? pieData : [{ name: 'None', value: 1, fill: '#e2e8f0' }]).map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val, name) => [val, name]}
                        contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-extrabold text-slate-900 leading-none">{totalProposals}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Total</span>
                  </div>
                </div>
                {/* ALL statuses always shown, including 0-value ones */}
                <div className="space-y-2.5">
                  {allStatusData.map(d => (
                    <div key={d.name}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.fill }} />
                          <span className="text-slate-600 font-semibold">{d.name}</span>
                        </div>
                        <span className="font-bold text-slate-700">
                          {d.value}{' '}
                          <span className="text-slate-400 font-normal">
                            ({totalProposals > 0 ? Math.round((d.value / totalProposals) * 100) : 0}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${totalProposals > 0 ? (d.value / totalProposals) * 100 : 0}%`,
                            background: d.fill,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

      </div>

      {/* Task Overview bar + Recent Proposals table */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Task status bar chart */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <CardHeader title="Task Overview" sub={`${tasks.length} total projects`} icon={Briefcase} />
          <div className="px-4 pb-5 pt-3">
            {tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-36 text-slate-400 gap-2">
                <Briefcase className="w-8 h-8 opacity-30" />
                <p className="text-sm">No tasks yet</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={taskOverview} margin={{ top: 22, right: 8, left: -30, bottom: 0 }} barCategoryGap="35%">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={26} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
                    <Bar dataKey="value" name="Projects" radius={[7,7,0,0]} maxBarSize={52}>
                      <LabelList dataKey="value" position="top" style={{ fontSize: 14, fontWeight: 800, fill: '#1e293b' }} />
                      {taskOverview.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="text-xs font-bold text-slate-700">{completionRate}% Completion</span>
                  </div>
                  <div className="flex gap-3 flex-wrap justify-end">
                    {taskOverview.filter(t => t.value > 0).map(({ name, fill }) => (
                      <span key={name} className="flex items-center gap-1 text-[11px] text-slate-500 font-semibold">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: fill }} />{name}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Recent proposals table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden md:col-span-2">
          <CardHeader
            title="Recent Proposals"
            sub={`Last ${Math.min(proposals.length, 8)} submissions`}
            icon={Award}
          />
          {proposals.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400 gap-2">
              <FileText className="w-8 h-8 opacity-30" />
              <p className="text-sm">No proposals submitted yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    {['Job Title','Bid','Duration','Status'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {[...proposals]
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 8)
                    .map(p => (
                      <tr key={p._id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-5 py-3">
                          <p className="font-semibold text-slate-800 capitalize truncate max-w-[160px]">{p.taskId?.title || '__'}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{fmtDate(p.createdAt)}</p>
                        </td>
                        <td className="px-5 py-3 font-bold text-emerald-600 whitespace-nowrap">{fmtCur(p.bidAmount)}</td>
                        <td className="px-5 py-3 text-slate-600 whitespace-nowrap text-xs font-medium">{fmtDuration(p)}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            p.status === 'ACCEPTED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                            p.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                            'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {p.status === 'ACCEPTED' ? <CheckCircle2 className="w-3 h-3" /> :
                             p.status === 'REJECTED' ? <AlertCircle className="w-3 h-3" /> :
                             <Clock className="w-3 h-3" />}
                            {p.status.charAt(0) + p.status.slice(1).toLowerCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}