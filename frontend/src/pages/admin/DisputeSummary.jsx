import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { disputesApi, monitoringApi } from '../../lib/api';
import {
  AlertTriangle, Loader2, Scale, CheckCircle2, Users, IndianRupee,
  Clock, FileText, ChevronRight, TrendingUp, MessageCircle, XCircle, UserCheck,
} from 'lucide-react';

// helpers
const fmt = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';
const avatarBg = n => {
  const p = ['bg-violet-500','bg-sky-500','bg-teal-500','bg-rose-500','bg-amber-500','bg-indigo-500'];
  return p[(n?.charCodeAt(0) || 0) % p.length];
};
const initials = n => (n || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
const progressColor = p => p >= 80 ? 'bg-emerald-500' : p >= 50 ? 'bg-indigo-500' : p >= 25 ? 'bg-amber-400' : 'bg-rose-400';

export default function DisputeSummary() {
  const navigate = useNavigate();
  const [disputes,  setDisputes]  = useState([]);
  const [monData,   setMonData]   = useState({});  // taskId → monitoring detail
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const r = await disputesApi.getAll();
        const list = r.data || [];
        setDisputes(list);
        // fetch monitoring detail for each dispute in parallel
        const results = await Promise.allSettled(list.map(t => monitoringApi.getDetail(t._id)));
        const map = {};
        list.forEach((t, i) => {
          if (results[i].status === 'fulfilled') map[t._id] = results[i].value.data;
        });
        setMonData(map);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1,2,3].map(i => (
          <div key={i} className="bg-[#0f172a] rounded-2xl border border-white/[0.07] overflow-hidden">
            <div className="h-1 w-full bg-white/10" />
            <div className="p-5 space-y-4 animate-pulse">
              <div className="flex justify-between gap-3">
                <div className="h-5 w-2/3 bg-white/10 rounded-lg" />
                <div className="h-5 w-24 bg-white/10 rounded-full" />
              </div>
              <div className="h-4 w-full bg-white/10 rounded" />
              <div className="h-4 w-4/5 bg-white/10 rounded" />
              <div className="h-2 w-full bg-white/10 rounded-full" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-12 bg-white/10 rounded-xl" />
                <div className="h-12 bg-white/10 rounded-xl" />
              </div>
              <div className="h-9 w-full bg-white/10 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">

      {/* Empty state */}
      {disputes.length === 0 && (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 dark:text-emerald-400" />
          </div>
          <div className="text-center">
            <p className="font-bold text-slate-800 dark:text-white">All clear!</p>
            <p className="text-slate-500 text-sm mt-1">No active disputes. All tasks are running smoothly.</p>
          </div>
        </div>
      )}

      {/* Dispute cards grid */}
      {disputes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {disputes.map(t => {
            const mon         = monData[t._id];
            const reports     = mon?.reports     || [];
            const responses   = mon?.clientResponses || [];
            const messages    = mon?.messages    || [];
            const escrow      = t.acceptedBidAmount || t.budget || 0;
            const declineCount = responses.filter(r => r.decision === 'DECLINED').length;
            const acceptedPct  = responses
              .filter(r => r.decision === 'ACCEPTED')
              .reduce((max, cr) => {
                const rep = reports.find(r => r._id?.toString() === (cr.reportId?._id || cr.reportId)?.toString());
                return Math.max(max, rep?.completionPercent ?? 0);
              }, 0);
            const latestReport = [...reports].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))[0];
            const latestPct    = latestReport?.completionPercent ?? 0;

            return (
              <div
                key={t._id}
                onClick={() => navigate(`/admin/tasks/${t._id}/arbitration`)}
                className="group rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col bg-white border border-slate-200 dark:bg-[#0f172a] dark:border-white/[0.07]"
              >
                {/* Top bar */}
                <div className="h-[3px] w-full bg-rose-500" />

                <div className="p-5 flex flex-col gap-4 flex-1">

                  {/* Row 1 — Title + disputed badge */}
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-slate-900 dark:text-white text-[15px] leading-snug capitalize line-clamp-2 flex-1">
                      {t.title}
                    </h3>
                    <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-600 dark:bg-rose-500/15 dark:border-rose-500/25 dark:text-rose-400 text-[11px] font-semibold whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 dark:bg-rose-400 animate-pulse" />
                      Disputed
                    </span>
                  </div>

                  {/* Row 2 — Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Progress</span>
                      <span className="font-bold text-slate-800 dark:text-white">{latestPct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400 transition-all duration-500"
                        style={{ width: `${latestPct}%` }}
                      />
                    </div>
                    {acceptedPct > 0 && (
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> Client accepted up to {acceptedPct}%
                      </p>
                    )}
                  </div>

                  {/* Row 3 — Parties (two chips) */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200 dark:bg-white/5 dark:border-white/[0.06]">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 ${avatarBg(t.clientId?.name)}`}>
                        {initials(t.clientId?.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">Client</p>
                        <p className="text-xs text-slate-800 dark:text-white font-semibold truncate">{t.clientId?.name || '—'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200 dark:bg-white/5 dark:border-white/[0.06]">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 ${avatarBg(t.developerId?.name)}`}>
                        {initials(t.developerId?.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">Developer</p>
                        <p className="text-xs text-slate-800 dark:text-white font-semibold truncate">{t.developerId?.name || '—'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Row 4 — Meta */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-4 text-slate-500">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                        <IndianRupee className="w-3.5 h-3.5" />{escrow.toLocaleString('en-IN')}
                      </span>
                      {t.duration && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />{t.duration}
                        </span>
                      )}
                      {reports.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />{reports.length} report{reports.length !== 1 ? 's' : ''}
                        </span>
                      )}
                      {declineCount >= 2 && (
                        <span className="inline-flex items-center gap-1 text-amber-500 dark:text-amber-400 font-semibold">
                          <XCircle className="w-3.5 h-3.5" />{declineCount} declines
                        </span>
                      )}
                    </div>
                    <span className="text-slate-400">{fmt(t.updatedAt || t.createdAt)}</span>
                  </div>

                  {/* Row 5 — CTA */}
                  <button
                    onClick={e => { e.stopPropagation(); navigate(`/admin/tasks/${t._id}/arbitration`); }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-600 border border-slate-200 hover:border-rose-600 text-slate-700 hover:text-white dark:bg-white/10 dark:hover:bg-rose-600 dark:border-white/10 dark:hover:border-rose-600 dark:text-white text-xs font-bold transition-all duration-200 active:scale-95 mt-auto"
                  >
                    <Scale className="w-3.5 h-3.5" /> Review Reports &amp; Resolve
                  </button>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
