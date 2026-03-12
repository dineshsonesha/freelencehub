import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usersApi } from '../../lib/api';
import {
  Loader2, Mail, Phone, Globe, Building2, MapPin, Calendar, Briefcase,
  ChevronLeft, Users, BarChart2, CheckCircle2, Star, Shield,
  TrendingUp, DollarSign, Clock, Tag, ExternalLink,
  Award, Layers, AlertCircle, UserCheck,
  LayoutGrid, FileText, Activity, Hash,
} from 'lucide-react';

// â”€â”€ tiny helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const fmtINR  = n => n ? `â‚¹${Number(n).toLocaleString('en-IN')}` : 'â€”';
const fmtINRk = n => {
  if (!n) return 'â€”';
  if (n >= 100000) return `â‚¹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `â‚¹${(n / 1000).toFixed(0)}k`;
  return `â‚¹${n}`;
};
const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'â€”';
const fmtMon  = d => d ? new Date(d).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'â€”';

const GRAD_PALETTE = [
  'from-indigo-500 to-violet-600',
  'from-sky-500 to-cyan-600',
  'from-teal-500 to-emerald-600',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-purple-500 to-fuchsia-600',
];
const avatarGrad = name => GRAD_PALETTE[(name?.charCodeAt(0) || 0) % GRAD_PALETTE.length];
const initials   = name => (name || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

const STATUS_CFG = {
  OPEN:         { label: 'Open',       cls: 'bg-sky-50 text-sky-700 border-sky-200',            dot: 'bg-sky-400'      },
  PAYMENT_HELD: { label: 'Funded',     cls: 'bg-amber-50 text-amber-700 border-amber-200',       dot: 'bg-amber-400'    },
  IN_PROGRESS:  { label: 'Active',     cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',    dot: 'bg-indigo-400'   },
  SUBMITTED:    { label: 'Review',     cls: 'bg-violet-50 text-violet-700 border-violet-200',    dot: 'bg-violet-400'   },
  COMPLETED:    { label: 'Completed',  cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-400'  },
  DISPUTED:     { label: 'Disputed',   cls: 'bg-rose-50 text-rose-700 border-rose-200',          dot: 'bg-rose-400'     },
  CANCELLED:    { label: 'Cancelled',  cls: 'bg-slate-100 text-slate-500 border-slate-200',      dot: 'bg-slate-300'    },
};

// â”€â”€ StarRow â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function StarRow({ rating, size = 'sm' }) {
  if (!rating) return null;
  const sz      = size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5';
  const full    = Math.floor(rating);
  const halfVal = rating % 1;
  const hasHalf = halfVal >= 0.3 && halfVal < 0.8;
  const empty   = 5 - full - (hasHalf ? 1 : 0);
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: full }).map((_, i) => (
        <Star key={`f${i}`} className={`${sz} fill-amber-400 text-amber-400`} />
      ))}
      {hasHalf && (
        <span className={`relative ${sz} inline-flex shrink-0`}>
          <Star className={`absolute inset-0 ${sz} text-slate-200`} />
          <span className="absolute inset-0 overflow-hidden w-1/2">
            <Star className={`${sz} fill-amber-400 text-amber-400`} />
          </span>
        </span>
      )}
      {Array.from({ length: empty }).map((_, i) => (
        <Star key={`e${i}`} className={`${sz} text-slate-200`} />
      ))}
    </span>
  );
}

// â”€â”€ StatTile â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function StatTile({ icon, label, value, accent = 'text-slate-900' }) {
  return (
    <div className="flex flex-col items-center justify-center py-5 px-3 text-center gap-1 group hover:bg-slate-50/80 transition-colors cursor-default">
      <div className="w-8 h-8 rounded-xl bg-slate-50 group-hover:bg-white border border-slate-100 flex items-center justify-center mb-1 transition-all">
        {icon}
      </div>
      <p className={`text-lg font-black tabular-nums leading-none ${accent}`}>{value}</p>
      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
    </div>
  );
}

// â”€â”€ JobCard â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function JobCard({ job }) {
  const s = STATUS_CFG[job.status] || STATUS_CFG.OPEN;
  return (
    <div className="group p-4 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-sm bg-white hover:bg-indigo-50/20 transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 border rounded-full text-[10px] font-bold ${s.cls}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{s.label}
            </span>
            {job.category && (
              <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full text-[10px] font-semibold">{job.category}</span>
            )}
          </div>
          <h4 className="text-sm font-bold text-slate-800 capitalize line-clamp-1 mb-1">{job.title}</h4>
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{job.description}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-black text-emerald-600">{fmtINRk(job.budget)}</p>
          <p className="text-[10px] text-slate-400 font-medium mt-0.5 flex items-center gap-1 justify-end">
            <Clock className="w-3 h-3" />{job.duration}
          </p>
        </div>
      </div>
      {job.techSkills?.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap mt-3">
          {job.techSkills.slice(0, 6).map(sk => (
            <span key={sk}
              className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-semibold border border-transparent group-hover:border-indigo-100 group-hover:bg-indigo-50 group-hover:text-indigo-700 transition-colors">
              {sk}
            </span>
          ))}
          {job.techSkills.length > 6 && (
            <span className="text-[10px] text-slate-400 font-semibold">+{job.techSkills.length - 6}</span>
          )}
        </div>
      )}
      <p className="text-[10px] text-slate-300 mt-2">{fmtDate(job.createdAt)}</p>
    </div>
  );
}

// â”€â”€ DetailRow â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function DetailRow({ icon, label, value, valueClass = 'text-slate-700' }) {
  if (!value) return null;
  return (
    <div className="flex items-center justify-between py-2.5 gap-3 text-xs border-b border-slate-50 last:border-0">
      <span className="text-slate-400 flex items-center gap-1.5 shrink-0">{icon}{label}</span>
      <span className={`font-semibold text-right truncate max-w-[150px] ${valueClass}`}>{value}</span>
    </div>
  );
}

// â”€â”€ SectionHeader â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function SectionHeader({ icon, title, count }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center">{icon}</div>
        <h2 className="text-sm font-extrabold text-slate-800">{title}</h2>
      </div>
      {count != null && (
        <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full">{count}</span>
      )}
    </div>
  );
}

// â”€â”€ VerifyBadge â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function VerifyBadge({ ok, label }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
      ok
        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
        : 'bg-slate-50 border-slate-200 text-slate-400'
    }`}>
      {ok
        ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        : <AlertCircle  className="w-3.5 h-3.5 text-slate-300 shrink-0" />
      }
      {label}
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• PAGE â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
export default function ClientProfileView() {
  const { clientId } = useParams();
  const navigate     = useNavigate();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!clientId) return;
    setLoading(true);
    usersApi.getClientPublicProfile(clientId)
      .then(resp => {
        if (!resp?.data) { setError('Client not found'); return; }
        setData(resp.data);
      })
      .catch(err => setError(err.message || 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, [clientId]);

  // â”€â”€ Loading skeleton â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (loading) return (
    <div className="max-w-5xl mx-auto space-y-4 animate-pulse">
      <div className="h-40 bg-slate-100 rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-4">
        <div className="space-y-3">
          <div className="h-48 bg-slate-100 rounded-2xl" />
          <div className="h-32 bg-slate-100 rounded-2xl" />
        </div>
        <div className="space-y-3">
          <div className="h-24 bg-slate-100 rounded-2xl" />
          <div className="h-64 bg-slate-100 rounded-2xl" />
          <div className="h-40 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    </div>
  );

  // â”€â”€ Error â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (error) return (
    <div className="max-w-2xl mx-auto mt-10">
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 mb-5 font-semibold transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back
      </button>
      <div className="bg-red-50 border border-red-200 rounded-2xl p-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-3">
          <AlertCircle className="w-7 h-7 text-red-400" />
        </div>
        <p className="font-extrabold text-slate-800 text-lg mb-1">Profile Unavailable</p>
        <p className="text-slate-500 text-sm">{error}</p>
      </div>
    </div>
  );

  const { user, profile: p, recentJobs = [] } = data;
  const isVerified  = p.paymentVerified || p.identityVerified;
  const rating      = p.averageRating;
  const grad        = avatarGrad(user.name);
  const memberSince = fmtMon(user.createdAt);

  // skill set derived from recent jobs
  const allSkills = [...new Set(recentJobs.flatMap(j => j.techSkills || []))].slice(0, 20);

  return (
    <div className="max-w-5xl mx-auto space-y-4">

      {/* â”€â”€ Breadcrumb â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1 hover:text-indigo-600 transition-colors font-semibold">
          <ChevronLeft className="w-3.5 h-3.5" /> Back
        </button>
        <span className="text-slate-200">/</span>
        <span className="text-slate-600 font-semibold">Client Profile</span>
      </nav>

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• HERO CARD â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        {/* Cover banner */}
        <div className="relative h-36 bg-gradient-to-r from-indigo-700 via-violet-600 to-purple-600 overflow-hidden">
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(circle at 15% 50%, #fff 1.5px, transparent 1.5px),
                                radial-gradient(circle at 85% 20%, #fff 1.5px, transparent 1.5px)`,
              backgroundSize: '30px 30px',
            }} />
          <div className="absolute -bottom-10 -right-10 w-52 h-52 rounded-full bg-white/5" />
          <div className="absolute -top-10 left-32 w-40 h-40 rounded-full bg-white/5" />
        </div>

        {/* Avatar + identity */}
        <div className="px-6 pb-5">
          <div className="flex items-end justify-between -mt-10 mb-4 flex-wrap gap-3">
            {/* Avatar */}
            <div className="relative shrink-0">
              {user.profilePicture
                ? <img src={user.profilePicture} alt={user.name}
                    className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-xl" />
                : <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${grad} flex items-center justify-center text-white text-2xl font-black ring-4 ring-white shadow-xl select-none`}>
                    {initials(user.name)}
                  </div>
              }
              {isVerified && (
                <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-sm">
                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                </span>
              )}
            </div>

            {/* Action links */}
            <div className="flex items-center gap-2 mt-2">
              {p.website && (
                <a href={p.website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-slate-500 hover:text-indigo-600 text-xs font-semibold rounded-xl transition-all">
                  <Globe className="w-3.5 h-3.5" /> Website
                </a>
              )}
              {p.linkedinUrl && (
                <a href={p.linkedinUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm">
                  <Users className="w-3.5 h-3.5" /> LinkedIn
                </a>
              )}
            </div>
          </div>

          {/* Name / tagline area */}
          <div>
            <div className="flex items-center gap-2.5 flex-wrap mb-1">
              <h1 className="text-xl font-extrabold text-slate-900 capitalize leading-tight">{user.name}</h1>
              {isVerified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
                  <UserCheck className="w-2.5 h-2.5" /> Verified
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-[10px] font-bold">
                <Building2 className="w-2.5 h-2.5" /> Client
              </span>
            </div>

            {p.companyName && (
              <p className="text-sm font-bold text-indigo-600 mb-1">{p.companyName}</p>
            )}

            <div className="flex items-center gap-3 flex-wrap text-xs text-slate-400 font-medium">
              {p.industry    && <span className="flex items-center gap-1"><Layers   className="w-3 h-3" />{p.industry}</span>}
              {p.companySize && <span className="flex items-center gap-1"><Users    className="w-3 h-3" />{p.companySize} employees</span>}
              {p.location    && <span className="flex items-center gap-1"><MapPin   className="w-3 h-3" />{p.location}</span>}
              <span className="flex items-center gap-1"><Calendar  className="w-3 h-3" />Member since {memberSince}</span>
            </div>

            {rating && (
              <div className="flex items-center gap-2 mt-2">
                <StarRow rating={rating} />
                <span className="text-xs font-black text-amber-600">{rating.toFixed(1)}</span>
                <span className="text-xs text-slate-400">/ 5</span>
              </div>
            )}
          </div>
        </div>

        {/* 6-col stats bar */}
        <div className="border-t border-slate-100 grid grid-cols-3 sm:grid-cols-6 divide-x divide-slate-100 bg-slate-50/50">
          <StatTile icon={<Briefcase    className="w-4 h-4 text-indigo-500"  />} label="Jobs"       value={p.totalJobsPosted ?? 0}  accent="text-slate-900"   />
          <StatTile icon={<Activity     className="w-4 h-4 text-sky-500"     />} label="Active"     value={p.activeJobs ?? 0}       accent="text-sky-600"     />
          <StatTile icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />} label="Completed"  value={p.completedJobs ?? 0}    accent="text-emerald-600" />
          <StatTile icon={<TrendingUp   className="w-4 h-4 text-violet-500"  />} label="Hire Rate"  value={`${p.hireRate ?? 0}%`}   accent="text-violet-600"  />
          <StatTile icon={<DollarSign   className="w-4 h-4 text-emerald-500" />} label="Total Spent" value={fmtINRk(p.totalSpent)}  accent="text-emerald-600" />
          <StatTile icon={<BarChart2    className="w-4 h-4 text-amber-500"   />} label="Avg Budget" value={fmtINRk(p.avgProjectBudget)} accent="text-amber-600" />
        </div>
      </div>

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• BODY GRID â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4">

        {/* â”€â”€â”€ MAIN COLUMN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div className="space-y-4">

          {/* About */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <SectionHeader icon={<FileText className="w-3.5 h-3.5 text-indigo-500" />} title="About" />
            {p.companyDescription
              ? <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{p.companyDescription}</p>
              : <p className="text-sm text-slate-400 italic">No description provided.</p>
            }
          </div>

          {/* Company Details */}
          {(p.industry || p.companySize || p.yearFounded || p.location) && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <SectionHeader icon={<Building2 className="w-3.5 h-3.5 text-indigo-500" />} title="Company Details" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Industry',     value: p.industry,                                       icon: <Layers   className="w-3.5 h-3.5 text-indigo-400" /> },
                { label: 'Company Size', value: p.companySize ? `${p.companySize} employees` : null, icon: <Users className="w-3.5 h-3.5 text-sky-400"    /> },
                { label: 'Founded',      value: p.yearFounded,                                    icon: <Award    className="w-3.5 h-3.5 text-amber-400"  /> },
                { label: 'Location',     value: p.location,                                       icon: <MapPin   className="w-3.5 h-3.5 text-rose-400"   /> },
              ].filter(c => c.value).map(c => (
                <div key={c.label} className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/40 transition-colors">
                  <div className="flex items-center gap-1.5 mb-1.5">{c.icon}
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{c.label}</p>
                  </div>
                  <p className="text-sm font-bold text-slate-700 leading-snug">{c.value}</p>
                </div>
              ))}
            </div>
          </div>
          )}

          {/* Top Skills hired for */}
          {allSkills.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <SectionHeader icon={<Hash className="w-3.5 h-3.5 text-indigo-500" />} title="Frequently Hired Skills" count={allSkills.length} />
            <div className="flex flex-wrap gap-2">
              {allSkills.map(sk => (
                <span key={sk}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 rounded-xl text-xs font-semibold transition-colors cursor-default shadow-sm">
                  {sk}
                </span>
              ))}
            </div>
          </div>
          )}

          {/* Recent Jobs */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <SectionHeader
              icon={<LayoutGrid className="w-3.5 h-3.5 text-indigo-500" />}
              title="Recent Jobs Posted"
              count={recentJobs.length}
            />
            {recentJobs.length === 0
              ? <div className="text-center py-10">
                  <Briefcase className="w-10 h-10 mx-auto mb-2 text-slate-200" />
                  <p className="text-sm text-slate-400">No jobs posted yet.</p>
                </div>
              : <div className="space-y-3">
                  {recentJobs.map(job => <JobCard key={job._id} job={job} />)}
                </div>
            }
          </div>
        </div>

        {/* â”€â”€â”€ SIDEBAR â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div className="space-y-4">

          {/* Trust & Verification */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <SectionHeader icon={<Shield className="w-3.5 h-3.5 text-indigo-500" />} title="Trust & Safety" />
            <div className="space-y-2">
              <VerifyBadge ok={p.paymentVerified}  label="Payment Verified"  />
              <VerifyBadge ok={p.identityVerified} label="Identity Verified" />
              <VerifyBadge ok={user.emailVerified}  label="Email Verified"   />
              <VerifyBadge ok={user.phoneVerified}  label="Phone Verified"   />
            </div>
          </div>

          {/* Contact */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <SectionHeader icon={<Mail className="w-3.5 h-3.5 text-indigo-500" />} title="Contact Info" />
            <div className="space-y-0.5">
              <DetailRow icon={<Mail     className="w-3 h-3" />} label="Email"        value={user.email}    />
              <DetailRow icon={<Phone    className="w-3 h-3" />} label="Phone"        value={user.phone}    />
              <DetailRow icon={<Calendar className="w-3 h-3" />} label="Member since" value={memberSince}   />
              <DetailRow icon={<MapPin   className="w-3 h-3" />} label="Location"     value={p.location}    />
            </div>
            {(p.website || p.linkedinUrl) && (
              <div className="mt-3 pt-3 border-t border-slate-50 space-y-2">
                {p.website && (
                  <a href={p.website} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 py-2 px-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-slate-500 hover:text-indigo-600 text-xs font-semibold rounded-xl transition-all group">
                    <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Website</span>
                    <ExternalLink className="w-3 h-3 opacity-40 group-hover:opacity-100" />
                  </a>
                )}
                {p.linkedinUrl && (
                  <a href={p.linkedinUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm group transition-colors">
                    <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> LinkedIn</span>
                    <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Hiring overview */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <SectionHeader icon={<TrendingUp className="w-3.5 h-3.5 text-indigo-500" />} title="Hiring Overview" />

            {p.hireRate > 0 && (
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-1.5 font-semibold">
                  <span className="text-slate-400">Hire Rate</span>
                  <span className="text-indigo-600">{p.hireRate}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-2 bg-indigo-500 rounded-full transition-all duration-700"
                    style={{ width: `${p.hireRate}%` }} />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Open Jobs',   value: p.activeJobs ?? 0,          cls: 'text-sky-600'             },
                { label: 'Completed',   value: p.completedJobs ?? 0,        cls: 'text-emerald-600'         },
                { label: 'Total Spent', value: fmtINR(p.totalSpent),        cls: 'text-slate-700', span: true },
                { label: 'Avg Budget',  value: fmtINR(p.avgProjectBudget),  cls: 'text-slate-700', span: true },
              ].map(s => (
                <div key={s.label}
                  className={`p-3 bg-slate-50 rounded-xl border border-slate-100 ${s.span ? 'col-span-2' : ''}`}>
                  <p className={`text-sm font-extrabold tabular-nums ${s.cls}`}>{s.value}</p>
                  <p className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-wide">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Rating card */}
          {rating && (
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 text-center">
            <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2">Client Rating</p>
            <p className="text-4xl font-black text-amber-600 tabular-nums">{rating.toFixed(1)}</p>
            <div className="flex justify-center my-2"><StarRow rating={rating} size="lg" /></div>
            <p className="text-xs text-amber-500/70 font-semibold">out of 5.0</p>
          </div>
          )}

        </div>
      </div>
    </div>
  );
}
