import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tasksApi, proposalsApi } from '../../lib/api';
import { Briefcase, Users, ChevronRight, IndianRupee, Clock, Plus } from 'lucide-react';

const STATUS_META = {
  OPEN:         { label: 'Open',              cls: 'bg-sky-100 text-sky-700 border-sky-200',         gradient: 'from-sky-400 to-cyan-400'      },
  PAYMENT_HELD: { label: 'Funded',            cls: 'bg-amber-100 text-amber-700 border-amber-200',   gradient: 'from-amber-400 to-orange-400'  },
  IN_PROGRESS:  { label: 'In Progress',       cls: 'bg-indigo-100 text-indigo-700 border-indigo-200',gradient: 'from-indigo-400 to-violet-400' },
  SUBMITTED:    { label: 'Awaiting Approval', cls: 'bg-violet-100 text-violet-700 border-violet-200', gradient: 'from-violet-400 to-purple-400' },
};

const fmtCur = n => n ? `₹${Number(n).toLocaleString('en-IN')}` : '—';

export default function AllProposals() {
  const [tasks,   setTasks]   = useState([]);
  const [counts,  setCounts]  = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const r = await tasksApi.getMyTasks();
        const all = r.data || [];
        const relevant = all.filter(t => ['OPEN','PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(t.status));
        setTasks(relevant);
        const results = await Promise.allSettled(relevant.map(t => proposalsApi.getByTask(t._id)));
        const countMap = {};
        relevant.forEach((t, i) => {
          const res = results[i];
          countMap[t._id] = res.status === 'fulfilled' ? (res.value?.data?.length || 0) : 0;
        });
        setCounts(countMap);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="h-8 w-36 bg-slate-100 animate-pulse rounded-xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-5 w-48 bg-slate-100 animate-pulse rounded-lg" />
              <div className="h-5 w-16 bg-slate-100 animate-pulse rounded-full" />
            </div>
            <div className="h-4 w-3/4 bg-slate-100 animate-pulse rounded" />
            <div className="h-4 w-1/2 bg-slate-100 animate-pulse rounded" />
          </div>
        ))}
      </div>
    </div>
  );

  const totalProposals = Object.values(counts).reduce((s, c) => s + c, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-end flex-wrap gap-3">
        <Link to="/client/post-job"
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Post New Job
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-slate-300" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-slate-700">No active jobs</p>
            <p className="text-slate-400 text-sm mt-1">Post a job to start receiving proposals from developers.</p>
          </div>
          <Link to="/client/post-job"
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors">
            <Plus className="w-4 h-4" /> Post a Job
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map(task => {
            const count = counts[task._id] ?? 0;
            const sm = STATUS_META[task.status] || { label: task.status, cls: 'bg-slate-100 text-slate-500 border-slate-200', gradient: 'from-slate-300 to-slate-400' };
            return (
              <Link key={task._id} to={`/client/proposals/${task._id}`}
                className="flex flex-col bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden group">
                {/* Top status gradient bar */}
                <div className={`h-0.5 bg-gradient-to-r ${sm.gradient}`} />
                <div className="flex flex-col flex-1 p-5 gap-3">

                  {/* Row 1 — Title + status + chevron */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm leading-snug capitalize flex-1 min-w-0 line-clamp-2">
                      {task.title}
                    </h3>
                    <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                  </div>

                  {/* Row 2 — Description */}
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{task.description}</p>

                  {/* Row 3 — Budget + Duration */}
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1 font-bold text-emerald-600">
                      <IndianRupee className="w-3.5 h-3.5" />{fmtCur(task.budget)}
                    </span>
                    <span className="flex items-center gap-1 text-slate-500">
                      <Clock className="w-3.5 h-3.5" />{task.duration || '—'}
                    </span>
                  </div>

                  {/* Row 4 — Skills + proposal count */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {task.techSkills?.slice(0, 3).map(s => (
                        <span key={s} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-[10px] font-medium">{s}</span>
                      ))}
                      {(task.techSkills?.length ?? 0) > 3 && (
                        <span className="text-[10px] text-slate-400 font-medium">+{task.techSkills.length - 3}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${sm.cls}`}>
                        {sm.label}
                      </span>
                      {count > 0 ? (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full text-[10px] font-bold">
                          <Users className="w-3 h-3" />{count}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 bg-slate-50 text-slate-400 border border-slate-100 rounded-full text-[10px] font-medium">
                          <Users className="w-3 h-3" />0
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

