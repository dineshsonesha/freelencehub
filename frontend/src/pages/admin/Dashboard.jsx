import { useEffect, useState } from 'react';
import { usersApi, tasksApi, walletApi, disputesApi } from '../../lib/api';
import {
  Users, Briefcase, DollarSign, AlertTriangle, TrendingUp,
  Trophy, Shield, Star, ChevronRight,
} from 'lucide-react';
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  Legend, ResponsiveContainer,
} from 'recharts';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtCur = n => `₹${(n||0).toLocaleString('en-IN')}`;
const fmtCpct = n => {
  if (n >= 100_000) return `₹${(n/100_000).toFixed(1)}L`;
  if (n >= 1000)    return `₹${(n/1000).toFixed(1)}k`;
  return `₹${(n||0)}`;
};
const avatarBg = n => { const p = ['bg-violet-500','bg-indigo-500','bg-sky-500','bg-teal-500','bg-amber-500','bg-rose-500']; return p[(n?.charCodeAt(0)||0)%p.length]; };
const initials = n => (n||'').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)||'?';
const fmt = d => d ? new Date(d).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'2-digit'}) : '—';

const PRIORITY_COLOR = {
  high:   { bg: 'bg-rose-100',   text: 'text-rose-700'   },
  medium: { bg: 'bg-amber-100',  text: 'text-amber-700'  },
  low:    { bg: 'bg-sky-100',    text: 'text-sky-700'    },
};
const ROLE_CLS = {
  DEVELOPER: { bg: 'bg-violet-100', text: 'text-violet-700' },
  CLIENT:    { bg: 'bg-emerald-100',text: 'text-emerald-700'},
  ADMIN:     { bg: 'bg-slate-100',  text: 'text-slate-600'  },
};

const getLast6Months = () => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { label: d.toLocaleString('en', { month: 'short' }), year: d.getFullYear(), month: d.getMonth() };
  });
};
const groupByMonth = (items, getDate, months) => {
  const map = {};
  months.forEach(m => { map[`${m.year}-${m.month}`] = 0; });
  items.forEach(item => {
    const d = new Date(getDate(item));
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (key in map) map[key] += 1;
  });
  return months.map(m => ({ label: m.label, value: map[`${m.year}-${m.month}`] }));
};
const sumByMonth = (txns, type, months) => {
  const map = {};
  months.forEach(m => { map[`${m.year}-${m.month}`] = 0; });
  txns.filter(t => t.type === type).forEach(t => {
    const d = new Date(t.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (key in map) map[key] += t.amount || 0;
  });
  return months.map(m => ({ label: m.label, value: map[`${m.year}-${m.month}`] }));
};

// ─── Sub-components ───────────────────────────────────────────────────────────
function KpiCard({ title, value, subtitle, icon: Icon, color, iconBg }) {
  return (
    <div className="relative bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${color}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 truncate">{title}</p>
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none">{value}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-2">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-xl shrink-0 ${iconBg}`}>
          <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
    </div>
  );
}

function SectionCard({ title, subtitle, badge, children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-800">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {badge}
      </div>
      {children}
    </div>
  );
}

const tooltipStyle = { borderRadius: 10, fontSize: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)' };

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [data, setData]   = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([usersApi.getAll(), tasksApi.getAll(), walletApi.getAllTransactions(), disputesApi.getAll()])
      .then(([uRes, tRes, txRes, dRes]) => setData({
        users: uRes.data || [], tasks: tRes.data || [], txns: txRes.data || [], disputes: dRes.data || [],
      }))
      .catch(err => setError(err.message));
  }, []);

  if (error) return (
    <div className="flex flex-col items-center py-20 gap-3">
      <AlertTriangle className="w-10 h-10 text-rose-400" />
      <p className="font-semibold text-slate-700">{error}</p>
      <button onClick={() => window.location.reload()} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors">Retry</button>
    </div>
  );

  if (!data) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const { users, tasks, txns, disputes } = data;
  const months = getLast6Months();
  const now    = new Date();

  const clients        = users.filter(u => u.role === 'CLIENT');
  const devs           = users.filter(u => u.role === 'DEVELOPER');
  const activeTasks    = tasks.filter(t => ['OPEN','PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(t.status));
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED');

  const commissionTxns = txns.filter(t => t.type === 'CREDIT_PLATFORM');
  const totalRevenue   = commissionTxns.reduce((s, t) => s + (t.amount||0), 0);
  const monthlyRevenue = commissionTxns
    .filter(t => { const d = new Date(t.createdAt); return d.getMonth()===now.getMonth() && d.getFullYear()===now.getFullYear(); })
    .reduce((s, t) => s + (t.amount||0), 0);

  const escrowTxns    = txns.filter(t => t.type === 'ESCROW_HOLD');
  const escrowVolume  = escrowTxns.reduce((s, t) => s + (t.amount||0), 0);
  const monthlyEscrow = escrowTxns
    .filter(t => { const d = new Date(t.createdAt); return d.getMonth()===now.getMonth() && d.getFullYear()===now.getFullYear(); })
    .reduce((s, t) => s + (t.amount||0), 0);

  const escrowByMonth     = sumByMonth(txns, 'ESCROW_HOLD', months);
  const commissionByMonth = sumByMonth(txns, 'CREDIT_PLATFORM', months);
  const revenueChart = months.map((m, i) => ({ month: m.label, revenue: escrowByMonth[i].value, commission: commissionByMonth[i].value }));

  const clientGrowth    = groupByMonth(clients, u => u.createdAt, months);
  const devGrowth       = groupByMonth(devs,    u => u.createdAt, months);
  const userGrowthChart = months.map((m, i) => ({ month: m.label, clients: clientGrowth[i].value, developers: devGrowth[i].value }));

  const latestCommissions = [...commissionTxns]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
    .map(tx => {
      const task = tasks.find(t => t._id === (tx.referenceId?._id || tx.referenceId));
      const dev  = users.find(u => u._id === (task?.developerId?._id || task?.developerId));
      return { id: tx._id, job: task?.title || 'Commission', developer: dev?.name || 'Unknown', commission: tx.amount, date: fmt(tx.createdAt) };
    });

  const devEarnings = {};
  txns.filter(t => t.type === 'CREDIT_DEVELOPER').forEach(t => {
    const uid = t.toUserId?._id || t.toUserId;
    if (!uid) return;
    devEarnings[uid] = (devEarnings[uid]||0) + (t.amount||0);
  });
  const topDevelopers = Object.entries(devEarnings).sort((a,b) => b[1]-a[1]).slice(0,5).map(([uid, earnings]) => {
    const dev  = users.find(u => u._id === uid);
    const jobs = completedTasks.filter(t => (t.developerId?._id||t.developerId) === uid).length;
    return { id: uid, name: dev?.name||'Unknown', avatar: dev?.avatar||'', earnings, jobs };
  });

  const recentUsers = [...users]
    .sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0,6)
    .map(u => ({
      id: u._id, name: u.name, email: u.email, avatar: u.avatar||'',
      role: u.role, status: u.status||'active', joined: fmt(u.createdAt),
    }));

  const enrichedDisputes = disputes.slice(0,4).map(d => {
    const amt = d.acceptedBidAmount||d.budget||0;
    const priority = amt>=15000?'high':amt>=7000?'medium':'low';
    const daysOpen = Math.max(1, Math.floor((Date.now()-new Date(d.updatedAt||d.createdAt))/86400000));
    return { id: d._id, title: d.title, client: d.clientId?.name||'Client', developer: d.developerId?.name||'Developer', amount: amt, priority, daysOpen };
  });

  return (
    <div className="space-y-5 pb-8">

      {/* ── Welcome Banner ───────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-900 rounded-2xl p-6 text-white shadow-xl shadow-indigo-900/30">
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 right-48 w-48 h-48 bg-white/[0.03] rounded-full translate-y-1/3 pointer-events-none" />
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-3.5 h-3.5 text-indigo-300 opacity-80" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-indigo-300 font-bold">Admin Control Center</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight mb-1">Platform Overview</h1>
            <p className="text-indigo-200 text-sm">
              {users.length.toLocaleString()} users &middot; {activeTasks.length} active jobs &middot; {disputes.length} open disputes
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: 'Revenue MTD',   value: fmtCpct(monthlyRevenue), dot: 'bg-amber-400'  },
              { label: 'Escrow MTD',    value: fmtCpct(monthlyEscrow),  dot: 'bg-indigo-300' },
              { label: 'Total Revenue', value: fmtCpct(totalRevenue),   dot: 'bg-emerald-400'},
              { label: 'Completed',     value: completedTasks.length,   dot: 'bg-pink-300'   },
            ].map(({ label, value, dot }) => (
              <div key={label} className="px-3.5 py-2.5 bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl hover:bg-white/[0.15] transition-colors">
                <div className="flex items-center gap-1.5 mb-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                  <span className="text-[10px] text-indigo-200">{label}</span>
                </div>
                <p className="text-base font-extrabold leading-none">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── KPI Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Users"      value={users.length.toLocaleString()}  icon={Users}         color="bg-indigo-500"  iconBg="bg-indigo-50"  subtitle={`${clients.length} clients · ${devs.length} devs`} />
        <KpiCard title="Platform Revenue" value={fmtCpct(totalRevenue)}           icon={DollarSign}    color="bg-amber-500"   iconBg="bg-amber-50"   subtitle="Commissions all-time" />
        <KpiCard title="Active Jobs"      value={activeTasks.length}              icon={Briefcase}     color="bg-emerald-500" iconBg="bg-emerald-50" subtitle={`${completedTasks.length} completed`} />
        <KpiCard title="Open Disputes"    value={disputes.length}                 icon={AlertTriangle} color="bg-rose-500"    iconBg="bg-rose-50"    subtitle="Requires attention" />
      </div>

      {/* ── Charts Row ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Escrow & Commission chart — 3/5 */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-start justify-between mb-1">
            <div>
              <h3 className="font-bold text-slate-800">Escrow Volume & Commission</h3>
              <p className="text-xs text-slate-400 mt-0.5">Last 6 months · INR</p>
            </div>
            <span className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-600">
              <TrendingUp className="w-3 h-3" /> Live
            </span>
          </div>
          <div className="flex gap-6 mb-4 mt-3">
            {[
              { label: 'Total Escrow',    val: fmtCpct(escrowVolume),   color: 'text-amber-600'   },
              { label: 'Escrow (MTD)',    val: fmtCpct(monthlyEscrow),  color: 'text-amber-500'   },
              { label: 'Commission MTD',  val: fmtCpct(monthlyRevenue), color: 'text-indigo-600'  },
            ].map(k => (
              <div key={k.label}>
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">{k.label}</p>
                <p className={`text-base font-extrabold ${k.color}`}>{k.val}</p>
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueChart} margin={{ top: 5, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="rvG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}    />
                </linearGradient>
                <linearGradient id="cmG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
              <ReTooltip formatter={v => [fmtCur(v)]} contentStyle={tooltipStyle} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue"    name="Escrow Volume" stroke="#f59e0b" strokeWidth={2.5} fill="url(#rvG)" dot={false} activeDot={{ r: 5 }} />
              <Area type="monotone" dataKey="commission" name="Commission"    stroke="#6366f1" strokeWidth={2}   fill="url(#cmG)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* User Growth chart — 2/5 */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-bold text-slate-800">User Growth</h3>
          <p className="text-xs text-slate-400 mt-0.5 mb-3">Clients vs Developers · 6 months</p>
          <div className="flex gap-6 mb-4">
            {[
              { label: 'Clients', val: clients.length, color: 'text-emerald-600' },
              { label: 'Devs',    val: devs.length,    color: 'text-indigo-600'  },
              { label: 'Total',   val: users.length,   color: 'text-sky-600'    },
            ].map(k => (
              <div key={k.label}>
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">{k.label}</p>
                <p className={`text-base font-extrabold ${k.color}`}>{k.val}</p>
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={userGrowthChart} margin={{ top: 5, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <ReTooltip contentStyle={tooltipStyle} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="clients"    name="New Clients"    stroke="#10b981" strokeWidth={2.5} dot={{ r: 3, fill: '#10b981' }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="developers" name="New Developers" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3, fill: '#6366f1' }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Commissions + Disputes ────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Latest Commissions */}
        <SectionCard
          title="Latest Commissions"
          subtitle="Most recent platform earnings"
          badge={<span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-500 text-xs font-bold">{commissionTxns.length} total</span>}
        >
          {latestCommissions.length === 0 ? (
            <p className="py-10 text-center text-slate-400 text-sm">No commission records yet</p>
          ) : (
            <div className="divide-y divide-slate-50">
              {latestCommissions.map(c => (
                <div key={c.id} className="flex items-center gap-3 px-6 py-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                    <span className="text-amber-700 text-[11px] font-extrabold">10%</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{c.job}</p>
                    <p className="text-xs text-slate-400">{c.developer} · {c.date}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-emerald-600">+{fmtCpct(c.commission)}</p>
                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded">Collected</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Active Disputes */}
        <SectionCard
          title="Active Disputes"
          subtitle="Requires admin attention"
          badge={<span className="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-600 text-xs font-bold">{disputes.length}</span>}
        >
          {enrichedDisputes.length === 0 ? (
            <p className="py-10 text-center text-slate-400 text-sm">No active disputes 🎉</p>
          ) : (
            <div className="divide-y divide-slate-50">
              {enrichedDisputes.map(d => {
                const pc = PRIORITY_COLOR[d.priority];
                return (
                  <div key={d.id} className="px-6 py-3.5">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold text-slate-800 flex-1">{d.title}</p>
                      <p className="text-sm font-bold text-rose-600 shrink-0">{fmtCpct(d.amount)}</p>
                    </div>
                    <p className="text-xs text-slate-400 mb-2">
                      {d.client} <span className="text-slate-300 mx-1">vs</span> {d.developer} ·{' '}
                      <span className={d.daysOpen >= 5 ? 'text-rose-500 font-semibold' : 'text-amber-500 font-semibold'}>{d.daysOpen}d open</span>
                    </p>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">In Review</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${pc.bg} ${pc.text}`}>{d.priority}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      </div>

      {/* ── Recent Users + Top Developers ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Recent Sign-ups — 3/5 */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-800">Recent Sign-ups</h3>
              <p className="text-xs text-slate-400 mt-0.5">Latest users joining the platform</p>
            </div>
            <span className="px-2.5 py-1 text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg">{users.length} total</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['User','Role','Status','Joined'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider px-6 py-2.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {recentUsers.map(u => {
                const rc = ROLE_CLS[u.role] || ROLE_CLS.ADMIN;
                const statusCls = u.status?.toLowerCase() === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500';
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(u.name)}`}>
                          {initials(u.name)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 leading-tight">{u.name}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${rc.bg} ${rc.text}`}>{u.role}</span>
                    </td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusCls}`}>{u.status || 'active'}</span>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-400">{u.joined}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Top Developers — 2/5 */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100">
            <Trophy className="w-4 h-4 text-amber-500" />
            <div>
              <h3 className="font-bold text-slate-800">Top Developers</h3>
              <p className="text-xs text-slate-400 mt-0.5">Ranked by total earnings</p>
            </div>
          </div>
          {topDevelopers.length === 0 ? (
            <p className="py-10 text-center text-slate-400 text-sm">No payout data yet</p>
          ) : (
            <div className="divide-y divide-slate-50">
              {topDevelopers.map((dev, idx) => {
                const maxEarnings = topDevelopers[0].earnings;
                const pct = maxEarnings > 0 ? (dev.earnings / maxEarnings) * 100 : 0;
                const barColors = ['bg-amber-400','bg-indigo-500','bg-emerald-500','bg-sky-500','bg-slate-400'];
                const barColor  = barColors[idx] || 'bg-slate-400';
                const medalColors = ['text-amber-500','text-slate-400','text-amber-700'];
                return (
                  <div key={dev.id} className="px-6 py-3.5">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${idx < 3 ? 'bg-amber-50' : 'bg-slate-50'}`}>
                        {idx < 3
                          ? <Star className={`w-3.5 h-3.5 ${medalColors[idx]}`} />
                          : <span className="text-[11px] text-slate-400 font-bold">{idx+1}</span>}
                      </div>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg(dev.name)}`}>
                        {initials(dev.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-1">
                          <p className="text-sm font-semibold text-slate-800 truncate">{dev.name}</p>
                          <p className="text-sm font-bold text-emerald-600 shrink-0">{fmtCpct(dev.earnings)}</p>
                        </div>
                        <p className="text-[10px] text-slate-400">{dev.jobs} completed job{dev.jobs !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

