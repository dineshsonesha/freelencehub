import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { tasksApi } from '../../lib/api';
import {
  Search, Briefcase, IndianRupee, Clock, SlidersHorizontal,
  Calendar, Users, X, Loader2, ChevronDown, ArrowUpDown, Code2, Wallet,
} from 'lucide-react';
import { TECH_TAGS } from '../../constants/techTags';

const BUDGET_PRESETS = [
  { label: 'Any Budget', min: 0, max: Infinity },
  { label: 'Under Rs.5K',  min: 0, max: 5000 },
  { label: 'Rs.5K - Rs.20K', min: 5000, max: 20000 },
  { label: 'Rs.20K - Rs.50K', min: 20000, max: 50000 },
  { label: 'Rs.50K+',      min: 50000, max: Infinity },
];

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest First',        short: 'Newest'   },
  { value: 'budget_hi',  label: 'Budget: High → Low',  short: '$ High'   },
  { value: 'budget_lo',  label: 'Budget: Low → High',  short: '$ Low'    },
];

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60)  return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)   return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function FindJobs() {
  const [tasks, setTasks]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [skill, setSkill]             = useState('');
  const [budgetIdx, setBudgetIdx]     = useState(0);
  const [sort, setSort]               = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setLoading(true);
    tasksApi.getAll({ status: 'OPEN', techSkills: skill || undefined })
      .then(r => setTasks(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [skill]);

  const filtered = useMemo(() => {
    const preset = BUDGET_PRESETS[budgetIdx];
    let result = tasks.filter(t => {
      const matchSearch = !search ||
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.description?.toLowerCase().includes(search.toLowerCase());
      const matchBudget = (t.budget || 0) >= preset.min && (t.budget || 0) <= preset.max;
      return matchSearch && matchBudget;
    });
    if (sort === 'budget_hi') result = [...result].sort((a, b) => (b.budget||0) - (a.budget||0));
    else if (sort === 'budget_lo') result = [...result].sort((a, b) => (a.budget||0) - (b.budget||0));
    else result = [...result].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return result;
  }, [tasks, search, budgetIdx, sort]);

  const hasActiveFilters = search || skill || budgetIdx !== 0;
  const activeFilterCount = [!!search, !!skill, budgetIdx !== 0].filter(Boolean).length;
  const clearAll = () => { setSearch(''); setSkill(''); setBudgetIdx(0); };

  return (
    <div className="space-y-5">

      {/* â”€â”€ Search + Filter Bar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {/* ── Search + Filter Bar ─────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm overflow-hidden">

        {/* Single row on laptop, stacked on mobile */}
        <div className="flex flex-col sm:flex-row gap-2.5 p-3 sm:p-4">

          {/* Search — grows to fill available space */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"/>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search jobs by title or keywords…"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-emerald-500/20 focus:border-emerald-400 dark:focus:border-emerald-600/60 bg-slate-50 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
            />
          </div>

          {/* Filters + Sort — share second row on mobile, inline on laptop */}
          <div className="flex gap-2.5 shrink-0">
            {/* Filters button */}
            <button
              onClick={() => setShowFilters(v => !v)}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                showFilters
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200 dark:shadow-none'
                  : hasActiveFilters
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700/60'
                    : 'bg-white dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-600/60 hover:text-emerald-600 dark:hover:text-emerald-400'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0"/>
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className={`flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] font-bold px-1 ${
                  showFilters ? 'bg-white/25 text-white' : 'bg-emerald-600 text-white dark:bg-emerald-500'
                }`}>
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort */}
            <div className="relative flex-1 sm:flex-none">
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none"/>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none"/>
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="appearance-none w-full pl-9 pr-8 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-emerald-500/20 focus:border-emerald-400 dark:focus:border-emerald-600/60 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 cursor-pointer hover:border-slate-300 dark:hover:border-slate-600 transition-all"
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

        </div>

        {/* ── Active chips (panel closed) ───────────────────────────────────── */}
        {!showFilters && hasActiveFilters && (
          <div className="flex items-center gap-2 px-3 pb-3 sm:px-4 sm:pb-4 flex-wrap border-t border-slate-100 dark:border-slate-700/60 pt-3">
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Filtered by:</span>
            {search && (
              <span className="inline-flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/50 rounded-full pl-3 pr-2 py-1 text-xs font-semibold">
                <Search className="w-3 h-3 opacity-60"/>
                {search.length > 22 ? search.slice(0, 22) + '…' : search}
                <button onClick={() => setSearch('')} className="w-4 h-4 rounded-full bg-indigo-200 hover:bg-indigo-300 flex items-center justify-center transition-colors ml-0.5">
                  <X className="w-2.5 h-2.5"/>
                </button>
              </span>
            )}
            {skill && (
              <span className="inline-flex items-center gap-1.5 bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-700/50 rounded-full pl-3 pr-2 py-1 text-xs font-semibold">
                <Code2 className="w-3 h-3 opacity-60"/>
                {skill}
                <button onClick={() => setSkill('')} className="w-4 h-4 rounded-full bg-violet-200 hover:bg-violet-300 flex items-center justify-center transition-colors ml-0.5">
                  <X className="w-2.5 h-2.5"/>
                </button>
              </span>
            )}
            {budgetIdx !== 0 && (
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/50 rounded-full pl-3 pr-2 py-1 text-xs font-semibold">
                <Wallet className="w-3 h-3 opacity-60"/>
                {BUDGET_PRESETS[budgetIdx].label}
                <button onClick={() => setBudgetIdx(0)} className="w-4 h-4 rounded-full bg-emerald-200 hover:bg-emerald-300 flex items-center justify-center transition-colors ml-0.5">
                  <X className="w-2.5 h-2.5"/>
                </button>
              </span>
            )}
            <button onClick={clearAll}
              className="ml-auto flex items-center gap-1 text-xs text-rose-500 hover:text-rose-700 font-semibold transition-colors">
              <X className="w-3 h-3"/> Clear all
            </button>
          </div>
        )}

        {/* ── Expanded filter panel ─────────────────────────────────────────── */}
        {showFilters && (
          <div className="border-t border-slate-100 dark:border-slate-700/60">
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-700/60">

              {/* Tech Skill column */}
              <div className="px-5 py-4">
                <p className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                  <Code2 className="w-3.5 h-3.5 text-indigo-400"/>
                  Tech Skill
                </p>
                <div className="relative">
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"/>
                  <select
                    value={skill}
                    onChange={e => setSkill(e.target.value)}
                    className={`appearance-none w-full px-4 pr-10 py-2.5 border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-emerald-500/20 focus:border-emerald-400 bg-white dark:bg-slate-800/60 cursor-pointer transition-all ${
                      skill
                        ? 'border-violet-300 dark:border-violet-700/60 bg-violet-50 dark:bg-violet-900/20 text-violet-800 dark:text-violet-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <option value="">All Skills</option>
                    {TECH_TAGS.map(tag => <option key={tag} value={tag}>{tag}</option>)}
                  </select>
                </div>
                {skill && (
                  <button onClick={() => setSkill('')}
                    className="mt-2 text-[11px] text-violet-500 hover:text-violet-700 font-semibold flex items-center gap-1 transition-colors">
                    <X className="w-3 h-3"/> Remove skill filter
                  </button>
                )}
              </div>

              {/* Budget column */}
              <div className="px-5 py-4">
                <p className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                  <Wallet className="w-3.5 h-3.5 text-indigo-400"/>
                  Budget Range
                </p>
                <div className="flex flex-wrap gap-2">
                  {BUDGET_PRESETS.map((p, i) => (
                    <button key={i} onClick={() => setBudgetIdx(i)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-all duration-150 ${
                        budgetIdx === i
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-900/30 dark:shadow-none'
                          : 'bg-white dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-600/60 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                      }`}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Panel footer */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/30">
              <span className="text-xs text-slate-400">
                {activeFilterCount === 0 ? 'No filters applied' : `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`}
              </span>
              <div className="flex gap-2">
                {hasActiveFilters && (
                  <button onClick={clearAll}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs text-rose-600 hover:text-rose-700 font-bold border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors">
                    <X className="w-3 h-3"/> Clear all
                  </button>
                )}
                <button onClick={() => setShowFilters(false)}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm">
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* â”€â”€ Results count â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {!loading && (
        <p className="text-xs text-slate-400 font-medium px-1">
          {filtered.length} job{filtered.length !== 1 ? 's' : ''} found
        </p>
      )}

      {/* â”€â”€ Results â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-5 shadow-sm animate-pulse space-y-3">
              <div className="h-4 bg-slate-200 dark:bg-slate-700/70 rounded-lg w-1/2"/>
              <div className="h-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg w-full"/>
              <div className="h-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg w-3/4"/>
              <div className="flex gap-2">
                <div className="h-5 bg-slate-100 dark:bg-slate-700/50 rounded-full w-16"/>
                <div className="h-5 bg-slate-100 dark:bg-slate-100/10 rounded-full w-16"/>
              </div>
              <div className="h-9 bg-slate-100 dark:bg-slate-700/50 rounded-xl w-full"/>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-14 text-center shadow-sm">
          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-7 h-7 text-indigo-300"/>
          </div>
          <h3 className="text-base font-bold text-slate-800 mb-1">No jobs found</h3>
          <p className="text-sm text-slate-400 max-w-xs mx-auto mb-5">
            Try adjusting your filters or search keywords.
          </p>
          {hasActiveFilters && (
            <button onClick={clearAll}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-colors">
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(task => (
            <div key={task._id}
              className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm hover:shadow-md dark:hover:shadow-slate-900/50 hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col border-t-4 border-t-emerald-500 dark:border-t-emerald-500">
              <div className="p-4 sm:p-5 flex flex-col flex-1 gap-3">

                {/* Title + meta inline on mobile */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm leading-snug capitalize line-clamp-2">
                      {task.title}
                    </h3>
                    {task.clientId?.name && (
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">by {task.clientId.name}</p>
                    )}
                  </div>
                  {/* Budget badge — visible on all screens */}
                  <span className="flex items-center gap-0.5 font-bold text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800/50 px-2.5 py-1 rounded-lg text-xs shrink-0">
                    <IndianRupee className="w-3 h-3"/>{task.budget?.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {task.description || 'No description provided.'}
                </p>

                {/* Skills */}
                <div className="flex gap-1.5 flex-wrap">
                  {(task.techSkills || []).slice(0, 3).map(s => (
                    <span key={s} className="bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap">
                      {s}
                    </span>
                  ))}
                  {(task.techSkills?.length || 0) > 3 && (
                    <span className="bg-slate-100 dark:bg-slate-700/40 text-slate-400 dark:text-slate-500 px-2 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap">
                      +{task.techSkills.length - 3}
                    </span>
                  )}
                </div>

                {/* Meta row */}
                <div className="flex items-center gap-x-3 gap-y-1 text-xs text-slate-400 flex-wrap">
                  {task.duration && (
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3 shrink-0"/>{task.duration}</span>
                  )}
                  {task.proposalCount > 0 && (
                    <span className="flex items-center gap-1"><Users className="w-3 h-3 shrink-0"/>{task.proposalCount} bids</span>
                  )}
                  <span className="flex items-center gap-1 ml-auto"><Calendar className="w-3 h-3 shrink-0"/>{timeAgo(task.createdAt)}</span>
                </div>

                {/* CTA */}
                <Link
                  to={`/developer/find-jobs/${task._id}`}
                  className="mt-auto w-full flex items-center justify-center py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm shadow-emerald-900/20"
                >
                  View & Apply
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
