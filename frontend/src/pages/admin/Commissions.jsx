import { useEffect, useState, useMemo } from 'react';
import { adminApi } from '../../lib/api';
import { DollarSign, TrendingUp, Briefcase, Users, CheckCircle2, RefreshCw, Search, X, ChevronDown } from 'lucide-react';

const fmtInr  = n => `₹${(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';
const initials = n => (n || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
const avatarBg = n => {
  const p = ['bg-violet-500','bg-indigo-500','bg-sky-500','bg-teal-500','bg-amber-500','bg-rose-500','bg-pink-500','bg-cyan-500'];
  return p[(n?.charCodeAt(0) || 0) % p.length];
};

function KpiCard({ label, value, icon: Icon, iconBg, iconColor, valueColor }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-4 ${iconBg}`}>
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
      <p className={`text-2xl font-black tracking-tight tabular-nums ${valueColor}`}>{value}</p>
      <p className="text-xs text-slate-400 mt-1.5 font-medium">{label}</p>
    </div>
  );
}

export default function Commissions() {
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [stats,    setStats]    = useState(null);
  const [rows,     setRows]     = useState([]);
  const [search,   setSearch]   = useState('');
  const [sortBy,   setSortBy]   = useState('newest');

  const load = () => {
    setLoading(true);
    setError(null);
    adminApi.getCommissions()
      .then(res => {
        const d = res.data?.data || res.data || {};
        setStats(d.stats || {});
        setRows(d.commissions || []);
      })
      .catch(err => setError(err.message || 'Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // ── All hooks must come before any early return ──────────────────────────
  const kpis = [
    { label: 'Total Commission',  value: fmtInr(stats?.total),        icon: DollarSign,  iconBg: 'bg-emerald-50', iconColor: 'text-emerald-500', valueColor: 'text-slate-800' },
    { label: 'Commission MTD',    value: fmtInr(stats?.mtd),          icon: TrendingUp,  iconBg: 'bg-indigo-50',  iconColor: 'text-indigo-500',  valueColor: 'text-slate-800' },
    { label: 'Total Escrow Held', value: fmtInr(stats?.escrow),       icon: Briefcase,   iconBg: 'bg-amber-50',   iconColor: 'text-amber-500',   valueColor: 'text-slate-800' },
    { label: 'Active Escrow',     value: fmtInr(stats?.activeEscrow), icon: Users,       iconBg: 'bg-violet-50',  iconColor: 'text-violet-500',  valueColor: 'text-slate-800' },
  ];

  // Filter + sort pipeline
  const linkedRows = useMemo(() => {
    let r = rows.filter(c => c.taskTitle);

    // Search by job title, client, or developer name
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      r = r.filter(c =>
        c.taskTitle?.toLowerCase().includes(q) ||
        c.clientName?.toLowerCase().includes(q) ||
        c.developerName?.toLowerCase().includes(q)
      );
    }

    // Sort
    r = [...r].sort((a, b) => {
      if (sortBy === 'newest')  return new Date(b.date) - new Date(a.date);
      if (sortBy === 'oldest')  return new Date(a.date) - new Date(b.date);
      if (sortBy === 'highest') return (b.amount || 0) - (a.amount || 0);
      if (sortBy === 'lowest')  return (a.amount || 0) - (b.amount || 0);
      return 0;
    });

    return r;
  }, [rows, search, sortBy]);

  const hasFilters = search || sortBy !== 'newest';

  const clearFilters = () => { setSearch(''); setSortBy('newest'); };

  // ── Early returns AFTER all hooks ────────────────────────────────────────
  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-28 bg-slate-100 rounded-2xl border border-slate-200" />)}
      </div>
      <div className="h-80 bg-slate-100 rounded-2xl border border-slate-200" />
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center">
        <DollarSign className="w-6 h-6 text-rose-400" />
      </div>
      <p className="text-slate-600 font-medium">{error}</p>
      <button onClick={load} className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-500 transition-colors">
        <RefreshCw className="w-4 h-4" /> Retry
      </button>
    </div>
  );

  return (
    <div className="space-y-6">

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => <KpiCard key={k.label} {...k} />)}
      </div>

      {/* Commissions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Table header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800 text-sm">Commission Earnings</h2>
            <p className="text-xs text-slate-400 mt-0.5">Platform 10% fee · one record per completed job</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
              {linkedRows.length} records
            </span>
            <button onClick={load} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors">
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Controls toolbar */}
        <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-3">

          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search job, client, developer…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="relative shrink-0">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest">Highest commission</option>
              <option value="lowest">Lowest commission</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
          </div>

          {/* Clear all */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-100 transition"
            >
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        {linkedRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-slate-300" />
            </div>
            <p className="text-sm text-slate-500 font-medium">No commission records yet</p>
            <p className="text-xs text-slate-400">Commissions appear when jobs are marked complete.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="border-b border-slate-100">
                  {['#', 'Job / Project', 'Client', 'Developer', 'Job Value', 'Commission', 'Date'].map(h => (
                    <th key={h} className="text-center text-[9px] font-bold text-slate-400 uppercase tracking-[0.15em] px-5 py-3"><div className="w-full flex justify-center">{h}</div></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {linkedRows.map((r, i) => (
                  <tr
                    key={String(r.id)}
                    className={`hover:bg-slate-50 transition-colors ${i < linkedRows.length - 1 ? 'border-b border-slate-100' : ''}`}
                  >
                    {/* # */}
                    <td className="px-5 py-4 text-slate-400 text-xs font-mono w-10">{i + 1}</td>

                    {/* Job */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 max-w-[200px] truncate leading-tight text-sm">{r.taskTitle}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Completed job</p>
                        </div>
                      </div>
                    </td>

                    {/* Client */}
                    <td className="px-5 py-4">
                      {r.clientName ? (
                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0 ${avatarBg(r.clientName)}`}>
                            {initials(r.clientName)}
                          </div>
                          <span className="text-slate-600 truncate max-w-[100px] text-xs">{r.clientName}</span>
                        </div>
                      ) : <span className="text-slate-300 text-xs">—</span>}
                    </td>

                    {/* Developer */}
                    <td className="px-5 py-4">
                      {r.developerName ? (
                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0 ${avatarBg(r.developerName)}`}>
                            {initials(r.developerName)}
                          </div>
                          <span className="text-slate-600 truncate max-w-[100px] text-xs">{r.developerName}</span>
                        </div>
                      ) : <span className="text-slate-300 text-xs">—</span>}
                    </td>

                    {/* Job Value */}
                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-700 tabular-nums text-sm">
                        {r.jobValue > 0 ? fmtInr(r.jobValue) : <span className="text-slate-300">—</span>}
                      </span>
                    </td>

                    {/* Commission */}
                    <td className="px-5 py-4">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="font-bold text-emerald-600 tabular-nums">{fmtInr(r.amount)}</span>
                        <span className="text-[9px] bg-emerald-50 border border-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded-md font-bold">10%</span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-xs text-slate-400 whitespace-nowrap">{fmtDate(r.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
