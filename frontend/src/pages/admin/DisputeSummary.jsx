import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { disputesApi, monitoringApi } from '../../lib/api';
import {
  AlertTriangle, Loader2, Scale, CheckCircle2, Users, IndianRupee,
  Clock, FileText, ChevronRight, TrendingUp, MessageCircle, XCircle,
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
      <div className="h-8 w-48 bg-slate-100 animate-pulse rounded-xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1,2,3].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="h-5 w-3/4 bg-slate-100 animate-pulse rounded-lg" />
            <div className="h-4 w-1/2 bg-slate-100 animate-pulse rounded" />
            <div className="h-3 w-full bg-slate-100 animate-pulse rounded-full mt-3" />
            <div className="flex gap-2 pt-2">
              <div className="h-8 flex-1 bg-slate-100 animate-pulse rounded-xl" />
              <div className="h-8 w-24 bg-slate-100 animate-pulse rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </span>
            Dispute Management
          </h1>
          <p className="text-slate-500 text-sm mt-1 ml-10">
            {disputes.length > 0
              ? `${disputes.length} active dispute${disputes.length !== 1 ? 's' : ''} — click any card to review & resolve`
              : 'No active disputes'}
          </p>
        </div>
        {disputes.length > 0 && (
          <span className="px-3 py-1.5 bg-rose-100 text-rose-700 text-xs font-bold rounded-full border border-rose-200">
            {disputes.length} Pending
          </span>
        )}
      </div>

      {/* Empty state */}
      {disputes.length === 0 && (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
          </div>
          <div className="text-center">
            <p className="font-bold text-slate-700">All clear!</p>
            <p className="text-slate-400 text-sm mt-1">No active disputes. All tasks are running smoothly.</p>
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
                className="group bg-white rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer overflow-hidden flex flex-col"
              >
                <div className="p-5 flex flex-col gap-3 flex-1">

                  {/* Row 1 — disputed badge + chevron */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-[11px] font-bold">
                        <AlertTriangle className="w-3 h-3" /> Disputed
                      </span>
                      {declineCount >= 2 && (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-[10px] font-bold">
                          <XCircle className="w-3 h-3" /> {declineCount} declines
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-rose-500 transition-colors" />
                  </div>

                  {/* Row 2 — Title */}
                  <h3 className="font-extrabold text-slate-900 text-[15px] leading-snug capitalize group-hover:text-rose-700 transition-colors line-clamp-2">
                    {t.title}
                  </h3>

                  {/* Row 3 — Parties */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${avatarBg(t.clientId?.name)}`}>
                        {initials(t.clientId?.name)}
                      </div>
                      <span className="text-xs text-slate-600 font-medium">{t.clientId?.name || '—'}</span>
                    </div>
                    <span className="text-slate-300 text-xs">vs</span>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${avatarBg(t.developerId?.name)}`}>
                        {initials(t.developerId?.name)}
                      </div>
                      <span className="text-xs text-slate-600 font-medium">{t.developerId?.name || '—'}</span>
                    </div>
                  </div>

                  {/* Row 4 — Progress bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-medium">Latest report</span>
                      <span className="font-bold text-slate-700">{latestPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-2 rounded-full transition-all duration-500 ${progressColor(latestPct)}`}
                        style={{ width: `${latestPct}%` }} />
                    </div>
                    {acceptedPct > 0 && (
                      <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> Client accepted up to {acceptedPct}%
                      </p>
                    )}
                  </div>

                  {/* Row 5 — Stats row */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                    <div className="flex items-center gap-3 text-[12px] text-slate-500">
                      <span className="flex items-center gap-1 font-bold text-emerald-700">
                        <IndianRupee className="w-3.5 h-3.5" />{escrow.toLocaleString('en-IN')}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />{reports.length} report{reports.length !== 1 ? 's' : ''}
                      </span>
                      {t.duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />{t.duration}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400">{fmt(t.updatedAt || t.createdAt)}</span>
                  </div>

                  {/* Row 6 — CTA */}
                  <button
                    onClick={e => { e.stopPropagation(); navigate(`/admin/tasks/${t._id}/arbitration`); }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm active:scale-95"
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
