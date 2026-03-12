import React, { useEffect, useState } from 'react';
import { proposalsApi } from '../../lib/api';
import {
  IndianRupee, Clock, FileText, TrendingUp,
  CheckCircle2, Eye, Briefcase, XCircle, RotateCcw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STATUS_META = {
  PENDING:   { label: 'Pending',   cls: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800/50',       dot: 'bg-amber-400',   gradient: 'from-amber-500 to-orange-400'  },
  ACCEPTED:  { label: 'Accepted',  cls: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800/50', dot: 'bg-emerald-400', gradient: 'from-emerald-500 to-teal-400'  },
  REJECTED:  { label: 'Rejected',  cls: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800/50',             dot: 'bg-rose-400',    gradient: 'from-rose-500 to-rose-400'    },
  WITHDRAWN: { label: 'Withdrawn', cls: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-700/40 dark:text-slate-400 dark:border-slate-600/50',       dot: 'bg-slate-400',   gradient: 'from-slate-500 to-slate-400'  },
};

const TABS = ['All', 'Pending', 'Accepted', 'Rejected', 'Withdrawn'];
const fmt = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';

export default function MyProposals() {
  const [proposals, setProposals] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [tab,       setTab]       = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    proposalsApi.getMine()
      .then(r => setProposals(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1,2,3].map(i => <div key={i} className="h-24 bg-slate-800/60 animate-pulse rounded-2xl" />)}
      </div>
      <div className="h-11 w-80 bg-slate-800/60 animate-pulse rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-52 bg-slate-800/60 animate-pulse rounded-2xl" />)}
      </div>
    </div>
  );

  const total    = proposals.length;
  const accepted = proposals.filter(p => p.status === 'ACCEPTED').length;
  const pending  = proposals.filter(p => p.status === 'PENDING').length;
  const rejected = proposals.filter(p => p.status === 'REJECTED').length;
  const rate     = total > 0 ? Math.round((accepted / total) * 100) : 0;

  const filtered = tab === 'All'
    ? proposals
    : proposals.filter(p => p.status === tab.toUpperCase());

  return (
    <div className="space-y-6">

      {/* ── Stats cards ─────────────────────────────────────────── */}
      {total > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total Sent',      value: total,      icon: FileText,     iconCls: 'text-slate-500 dark:text-slate-400',    iconBg: 'bg-slate-100 border-slate-200 dark:bg-slate-700/60 dark:border-slate-600/50',    bar: 'from-slate-400 to-slate-300 dark:from-slate-500 dark:to-slate-400', valueCls: 'text-slate-800 dark:text-slate-100' },
            { label: 'Accepted',        value: accepted,   icon: CheckCircle2, iconCls: 'text-emerald-600 dark:text-emerald-400', iconBg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800/50', bar: 'from-emerald-500 to-teal-400', valueCls: 'text-emerald-700 dark:text-emerald-400' },
            { label: 'Acceptance Rate', value: `${rate}%`, icon: TrendingUp,   iconCls: 'text-sky-600 dark:text-sky-400',         iconBg: 'bg-sky-50 border-sky-200 dark:bg-sky-900/30 dark:border-sky-800/50',             bar: 'from-sky-500 to-indigo-400',  valueCls: 'text-sky-700 dark:text-sky-400' },
          ].map(({ label, value, icon: Icon, iconCls, iconBg, bar, valueCls }) => (
            <div key={label}
              className="group bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm hover:shadow-md dark:hover:shadow-slate-900/70 hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
              <div className={`h-0.5 bg-gradient-to-r ${bar}`} />
              <div className="p-5 flex items-center gap-4">
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${iconBg} group-hover:scale-105 transition-transform duration-200`}>
                  <Icon className={`w-5 h-5 ${iconCls}`} />
                </div>
                <div>
                  <p className={`text-2xl font-extrabold tabular-nums leading-none ${valueCls}`}>{value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-500 mt-0.5 font-medium">{label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Filter tabs ───────────────────────────────────────── */}
      {total > 0 && (
        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl w-fit flex-wrap border border-slate-200 dark:border-slate-700/50">
          {TABS.map(t => {
            const count = t === 'All' ? total
              : proposals.filter(p => p.status === t.toUpperCase()).length;
            const isActive = tab === t;
            return (
              <button key={t} onClick={() => setTab(t)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm dark:shadow-slate-900/50'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}>
                {t}
                {count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                    isActive
                      ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400'
                      : 'bg-slate-200 dark:bg-slate-700/60 text-slate-500 dark:text-slate-400'
                  }`}>{count}</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* ── Proposal grid / empty state ───────────────────────── */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-center">
            <FileText className="w-6 h-6 text-slate-500" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              {tab === 'All' ? 'No proposals yet' : `No ${tab.toLowerCase()} proposals`}
            </p>
            <p className="text-slate-400 text-sm mt-1">
              {tab === 'All'
                ? 'Browse available jobs and submit your first proposal.'
                : `Switch to "All" to see all your proposals.`}
            </p>
          </div>
          {tab === 'All' && (
            <button onClick={() => navigate('/developer/find-jobs')}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-all shadow-md shadow-emerald-900/30 hover:shadow-lg hover:shadow-emerald-900/40 hover:-translate-y-px">
              <Briefcase className="w-4 h-4" /> Browse Jobs
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered
            .slice()
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map(p => {
              const sm = STATUS_META[p.status] || { label: p.status, cls: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-700/40 dark:text-slate-400 dark:border-slate-600/50', dot: 'bg-slate-400', gradient: 'from-slate-500 to-slate-400' };
              return (
                <div key={p._id}
                  className="group bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col">

                  {/* Status accent gradient bar */}
                  <div className={`h-0.5 bg-gradient-to-r ${sm.gradient}`} />

                  <div className="p-5 flex flex-col flex-1">

                    {/* ── Title + Status badge inline ── */}
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-extrabold text-slate-800 dark:text-slate-50 text-[0.95rem] leading-snug flex-1 capitalize">
                        {p.taskId?.title || 'Job Title Unavailable'}
                      </h3>
                      <span className={`shrink-0 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${sm.cls}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />
                        {sm.label}
                      </span>
                    </div>

                    {/* Cover letter preview */}
                    {(p.message || p.coverLetter) && (
                      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 italic border-l-2 border-slate-200 dark:border-slate-700 pl-2.5">
                        {p.message || p.coverLetter}
                      </p>
                    )}

                    {/* Tech tags */}
                    {p.taskId?.techSkills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {p.taskId.techSkills.slice(0, 4).map(s => (
                          <span key={s}
                            className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800/50 px-2.5 py-0.5 rounded-lg text-[10px] font-semibold transition-colors">
                            {s}
                          </span>
                        ))}
                        {p.taskId.techSkills.length > 4 && (
                          <span className="bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500 px-2.5 py-0.5 rounded-lg text-[10px] font-semibold">
                            +{p.taskId.techSkills.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Meta row: bid + duration + date */}
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap mt-auto pt-4 mb-4">
                      <span className="flex items-center gap-1 font-extrabold text-emerald-600 dark:text-emerald-400">
                        <IndianRupee className="w-3 h-3" />{p.bidAmount ? Number(p.bidAmount).toLocaleString('en-IN') : '—'}
                      </span>
                      {(p.deliveryTime || p.estimatedDuration) && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />{p.deliveryTime || p.estimatedDuration}
                        </span>
                      )}
                      <span className="ml-auto tabular-nums text-slate-400 dark:text-slate-500">{fmt(p.createdAt)}</span>
                    </div>

                    {/* View Job Posting button */}
                    {p.taskId?._id && (
                      <button
                        onClick={() => navigate(`/developer/find-jobs/${p.taskId._id}`)}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-slate-600 dark:text-slate-300 hover:text-white dark:hover:text-white text-xs font-bold rounded-xl transition-all duration-200 border border-slate-200 dark:border-slate-700/60 hover:border-emerald-600 dark:hover:border-emerald-600 hover:shadow-md hover:shadow-emerald-900/25 group-hover:scale-[1.01]">
                        <Eye className="w-3.5 h-3.5" /> View Job Posting
                      </button>
                    )}

                  </div>
                </div>
              );
          })}
        </div>
      )}
    </div>
  );
}
