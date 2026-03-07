import { useEffect, useState } from 'react';
import { proposalsApi } from '../../lib/api';
import {
  IndianRupee, Clock, FileText, Send, TrendingUp,
  CheckCircle2, Eye, Briefcase,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STATUS_META = {
  PENDING:   { label: 'Pending',   cls: 'bg-amber-100 text-amber-700 border-amber-200',     dot: 'bg-amber-400'   },
  ACCEPTED:  { label: 'Accepted',  cls: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-400' },
  REJECTED:  { label: 'Rejected',  cls: 'bg-rose-100 text-rose-700 border-rose-200',         dot: 'bg-rose-400'    },
  WITHDRAWN: { label: 'Withdrawn', cls: 'bg-slate-100 text-slate-500 border-slate-200',      dot: 'bg-slate-300'   },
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1,2,3,4].map(i => <div key={i} className="h-20 bg-slate-100 animate-pulse rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-44 bg-slate-100 animate-pulse rounded-2xl" />)}
      </div>
    </div>
  );

  // Analytics
  const total      = proposals.length;
  const accepted   = proposals.filter(p => p.status === 'ACCEPTED').length;
  const pending    = proposals.filter(p => p.status === 'PENDING').length;
  const rejected   = proposals.filter(p => p.status === 'REJECTED').length;
  const rate       = total > 0 ? Math.round((accepted / total) * 100) : 0;

  const filtered = tab === 'All'
    ? proposals
    : proposals.filter(p => p.status === tab.toUpperCase());

  return (
    <div className="space-y-5">

      {/* Analytics banner */}
      {total > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Total Sent',       value: total,    icon: FileText,     cls: 'text-slate-700',   bg: 'bg-slate-50',    border: 'border-slate-200' },
            { label: 'Accepted',         value: accepted, icon: CheckCircle2, cls: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
            { label: 'Acceptance Rate',  value: `${rate}%`, icon: TrendingUp, cls: 'text-indigo-700',  bg: 'bg-indigo-50',  border: 'border-indigo-200' },
          ].map(({ label, value, icon: Icon, cls, bg, border }) => (
            <div key={label} className={`${bg} border ${border} rounded-2xl p-4 flex items-center gap-3`}>
              <div className={`w-9 h-9 rounded-xl ${bg} border ${border} flex items-center justify-center`}>
                <Icon className={`w-4.5 h-4.5 ${cls}`} size={18} />
              </div>
              <div>
                <p className={`text-xl font-extrabold ${cls}`}>{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      {total > 0 && (
        <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl w-fit flex-wrap">
          {TABS.map(t => {
            const count = t === 'All' ? total
              : proposals.filter(p => p.status === t.toUpperCase()).length;
            return (
              <button key={t} onClick={() => setTab(t)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  tab === t ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}>
                {t}{count > 0 && (
                  <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                    tab === t ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'
                  }`}>{count}</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Proposal grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
            <FileText className="w-6 h-6 text-slate-300" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-slate-700">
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
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors">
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
              const sm = STATUS_META[p.status] || { label: p.status, cls: 'bg-slate-100 text-slate-500 border-slate-200', dot: 'bg-slate-300' };
              const accentColor = p.status === 'ACCEPTED' ? 'bg-emerald-400'
                : p.status === 'REJECTED' ? 'bg-rose-400'
                : p.status === 'PENDING' ? 'bg-amber-400'
                : 'bg-slate-300';
              return (
                <div key={p._id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col">
                  <div className={`h-0.5 ${accentColor}`} />
                  <div className="p-5 flex flex-col flex-1">

                    {/* Title + status */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="font-bold text-slate-800 text-sm leading-snug flex-1 capitalize">
                        {p.taskId?.title || 'Job Title Unavailable'}
                      </h3>
                      <span className={`shrink-0 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${sm.cls}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />
                        {sm.label}
                      </span>
                    </div>

                    {/* Cover letter preview */}
                    {(p.message || p.coverLetter) && (
                      <p className="text-xs text-slate-500 line-clamp-2 mb-3 italic border-l-2 border-slate-200 pl-2.5">
                        {p.message || p.coverLetter}
                      </p>
                    )}

                    {/* Tech tags */}
                    {p.taskId?.techSkills?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {p.taskId.techSkills.slice(0, 4).map(s => (
                          <span key={s} className="bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded text-[10px] font-semibold">{s}</span>
                        ))}
                        {p.taskId.techSkills.length > 4 && (
                          <span className="bg-slate-100 text-slate-400 px-2 py-0.5 rounded text-[10px]">+{p.taskId.techSkills.length - 4}</span>
                        )}
                      </div>
                    )}

                    {/* Meta row */}
                    <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap mt-auto mb-4">
                      <span className="flex items-center gap-1 font-bold text-emerald-600">
                        <IndianRupee className="w-3 h-3" />{p.bidAmount ? Number(p.bidAmount).toLocaleString('en-IN') : '—'}
                      </span>
                      {(p.deliveryTime || p.estimatedDuration) && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />{p.deliveryTime || p.estimatedDuration}
                        </span>
                      )}
                      <span className="ml-auto text-slate-400 tabular-nums">{fmt(p.createdAt)}</span>
                    </div>

                    {/* Action */}
                    {p.taskId?._id && (
                      <button
                        onClick={() => navigate(`/developer/find-jobs/${p.taskId._id}`)}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 text-xs font-bold rounded-xl transition-colors border border-slate-200 hover:border-indigo-200">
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
