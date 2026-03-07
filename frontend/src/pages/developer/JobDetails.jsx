import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tasksApi, proposalsApi } from '../../lib/api';
import {
  DollarSign, Clock, Tag, Loader2, ChevronLeft, Send,
  Building2, Calendar, CheckCircle2, AlertCircle, Briefcase,
  Users, FileText, TrendingUp, Star, Shield,
  Globe, MapPin, BarChart2, Award, UserCheck, Layers, ExternalLink,
} from 'lucide-react';
import Swal from 'sweetalert2';

const DURATION_OPTIONS = [
  'Less than 1 week', '1–2 weeks', '2–4 weeks',
  '1–2 months', '3–6 months', 'More than 6 months',
];

const fmtCur = n => n ? `₹${Number(n).toLocaleString('en-IN')}` : '—';
const fmt    = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtMon = d => d ? new Date(d).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—';

// ─── StarRow ──────────────────────────────────────────────────────────────────
function StarRow({ rating }) {
  if (!rating) return null;
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.3 && rating % 1 < 0.8;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: full  }).map((_, i) => <Star key={`f${i}`} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />)}
      {half && (
        <span className="relative w-3.5 h-3.5 inline-flex shrink-0">
          <Star className="absolute inset-0 w-3.5 h-3.5 text-slate-200" />
          <span className="absolute inset-0 overflow-hidden w-1/2"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /></span>
        </span>
      )}
      {Array.from({ length: empty }).map((_, i) => <Star key={`e${i}`} className="w-3.5 h-3.5 text-slate-200" />)}
    </span>
  );
}

// ─── ClientCard ───────────────────────────────────────────────────────────────
function ClientCard({ client, profile }) {
  const isVerified = profile?.paymentVerified || profile?.identityVerified;
  const rating     = profile?.averageRating;
  const headline   = profile?.industry || profile?.companyName || null;
  const avatarInit = (client.name || 'C').charAt(0).toUpperCase();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

      {/* ── Cover banner ── */}
      <div className="h-16 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 relative">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 60%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 30%, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
      </div>

      {/* ── Avatar row ── */}
      <div className="px-5 pb-4 -mt-7 flex items-end justify-between">
        <div className="relative">
          {client.profilePicture
            ? <img src={client.profilePicture} alt={client.name}
                className="w-14 h-14 rounded-2xl object-cover ring-4 ring-white shadow-md" />
            : <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-2xl ring-4 ring-white shadow-md shadow-indigo-200/50 select-none">
                {avatarInit}
              </div>
          }
          {isVerified && (
            <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
              <CheckCircle2 className="w-3 h-3 text-white" />
            </span>
          )}
        </div>

        {/* Rating pill */}
        {rating && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-full mt-8">
            <StarRow rating={rating} />
            <span className="text-[11px] font-black text-amber-700 tabular-nums">{rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* ── Identity ── */}
      <div className="px-5 pb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-extrabold text-slate-900 text-base capitalize leading-tight">{client.name}</h3>
          {isVerified && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
              <UserCheck className="w-2.5 h-2.5" /> Verified Client
            </span>
          )}
        </div>

        {profile?.companyName && (
          <p className="text-xs font-semibold text-indigo-600 mt-0.5 flex items-center gap-1 truncate">
            <Building2 className="w-3 h-3 shrink-0" />{profile.companyName}
            {profile.companySize && <span className="text-slate-400 font-normal">· {profile.companySize} people</span>}
          </p>
        )}

        {headline && (
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
            <Layers className="w-3 h-3 shrink-0" />{headline}
          </p>
        )}

        {/* Bio */}
        {profile?.companyDescription && (
          <p className="mt-3 text-[11.5px] text-slate-500 leading-relaxed line-clamp-3 border-t border-dashed border-slate-100 pt-3">
            {profile.companyDescription}
          </p>
        )}
      </div>

      {/* ── Stats grid ── */}
      <div className="grid grid-cols-4 border-t border-slate-100 bg-slate-50/50">
        {[
          { val: profile?.jobsPosted  ?? 0,     label: 'Jobs',   cls: 'text-slate-900'  },
          { val: profile?.activeJobs  ?? 0,     label: 'Active', cls: 'text-sky-600'    },
          { val: `${profile?.hireRate ?? 0}%`,  label: 'Hire',   cls: 'text-indigo-600' },
          { val: profile?.avgProjectBudget > 0
              ? `₹${Math.round(profile.avgProjectBudget / 1000)}k`
              : '—',
            label: 'Avg Bid', cls: 'text-emerald-600' },
        ].map((s, i, arr) => (
          <div key={s.label}
            className={`flex flex-col items-center py-3 ${i < arr.length - 1 ? 'border-r border-slate-100' : ''}`}>
            <span className={`text-sm font-extrabold tabular-nums ${s.cls}`}>{s.val}</span>
            <span className="text-[9px] font-semibold text-slate-400 mt-0.5 uppercase tracking-wide">{s.label}</span>
          </div>
        ))}
      </div>

      {/* ── Details list ── */}
      <div className="border-t border-slate-100 divide-y divide-slate-50/80">
        {profile?.location && (
          <DetailRow icon={<MapPin className="w-3.5 h-3.5" />} label="Location" value={profile.location} />
        )}
        {profile?.totalSpent > 0 && (
          <DetailRow icon={<DollarSign className="w-3.5 h-3.5" />} label="Total Spent"
            value={<span className="text-emerald-600 font-bold">₹{Number(profile.totalSpent).toLocaleString('en-IN')}</span>} />
        )}
        {profile?.yearFounded && (
          <DetailRow icon={<Award className="w-3.5 h-3.5" />} label="Est." value={profile.yearFounded} />
        )}
        <DetailRow
          icon={<Calendar className="w-3.5 h-3.5" />}
          label="Member since"
          value={fmtMon(client.createdAt)}
        />
      </div>

      {/* ── Links ── */}
      {(profile?.website || profile?.linkedinUrl) && (
        <div className="border-t border-slate-100 px-5 py-3 flex items-center gap-4">
          {profile.website && (
            <a href={profile.website} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-indigo-600 transition-colors group">
              <Globe className="w-3.5 h-3.5 group-hover:text-indigo-600" />
              Website <ExternalLink className="w-2.5 h-2.5 opacity-60" />
            </a>
          )}
          {profile.linkedinUrl && (
            <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-blue-600 transition-colors group">
              <Users className="w-3.5 h-3.5 group-hover:text-blue-600" />
              LinkedIn <ExternalLink className="w-2.5 h-2.5 opacity-60" />
            </a>
          )}
        </div>
      )}

    </div>
  );
}

// tiny detail row helper
function DetailRow({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between px-5 py-2.5 text-xs gap-3">
      <span className="text-slate-400 flex items-center gap-1.5 shrink-0">{icon}{label}</span>
      <span className="font-semibold text-slate-700 text-right truncate max-w-[140px]">{value ?? '—'}</span>
    </div>
  );
}

const STATUS_META = {
  OPEN:         { label: 'Open for Proposals',  cls: 'bg-sky-50 text-sky-700 border-sky-100',           dot: 'bg-sky-400',     accent: 'bg-indigo-400' },
  PAYMENT_HELD: { label: 'Funded – In Progress',cls: 'bg-amber-50 text-amber-700 border-amber-100',      dot: 'bg-amber-400',   accent: 'bg-amber-400'  },
  IN_PROGRESS:  { label: 'In Progress',          cls: 'bg-indigo-50 text-indigo-700 border-indigo-100',  dot: 'bg-indigo-400',  accent: 'bg-indigo-400' },
  SUBMITTED:    { label: 'Awaiting Review',       cls: 'bg-violet-50 text-violet-700 border-violet-100', dot: 'bg-violet-400',  accent: 'bg-violet-400' },
  COMPLETED:    { label: 'Project Completed',     cls: 'bg-emerald-50 text-emerald-700 border-emerald-100', dot: 'bg-emerald-400', accent: 'bg-emerald-400' },
  DISPUTED:     { label: 'Under Dispute',         cls: 'bg-rose-50 text-rose-700 border-rose-100',       dot: 'bg-rose-400',    accent: 'bg-rose-400'   },
  CANCELLED:    { label: 'Cancelled',             cls: 'bg-slate-100 text-slate-500 border-slate-200',   dot: 'bg-slate-300',   accent: 'bg-slate-300'  },
};

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task,       setTask]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ bidAmount: '', coverLetter: '', estimatedDuration: '' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (!id) return;
    tasksApi.getById(id)
      .then(r => setTask(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await proposalsApi.create({
        taskId: id,
        bidAmount: parseFloat(form.bidAmount),
        coverLetter: form.coverLetter,
        estimatedDuration: form.estimatedDuration,
      });
      if (res.success) {
        Swal.fire({
          icon: 'success',
          title: 'Proposal Submitted!',
          html: 'The client will review your proposal and get back to you.<br/><small style="color:#94a3b8">You can track the status under My Proposals.</small>',
          confirmButtonColor: '#4f46e5',
        }).then(() => navigate('/developer/my-proposals'));
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: err.message || 'Could not submit proposal. Please try again.',
        confirmButtonColor: '#4f46e5',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading ─────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="space-y-5">
      <div className="h-9 w-36 bg-slate-100 animate-pulse rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="h-7 w-3/4 bg-slate-100 animate-pulse rounded-lg" />
            <div className="h-4 w-full bg-slate-100 animate-pulse rounded" />
            <div className="h-4 w-5/6 bg-slate-100 animate-pulse rounded" />
            <div className="h-4 w-4/6 bg-slate-100 animate-pulse rounded" />
            <div className="flex gap-2 mt-3">
              {[1,2,3].map(i => <div key={i} className="h-6 w-20 bg-slate-100 animate-pulse rounded-full" />)}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="h-6 w-44 bg-slate-100 animate-pulse rounded-lg" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-11 bg-slate-100 animate-pulse rounded-xl" />
              <div className="h-11 bg-slate-100 animate-pulse rounded-xl" />
            </div>
            <div className="h-28 bg-slate-100 animate-pulse rounded-xl" />
            <div className="h-11 w-40 bg-slate-100 animate-pulse rounded-xl ml-auto" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            {[1,2,3,4].map(i => <div key={i} className="h-10 bg-slate-100 animate-pulse rounded-xl" />)}
          </div>
        </div>
      </div>
    </div>
  );

  // ── Not found ────────────────────────────────────────────────────────────
  if (!task) return (
    <div className="flex flex-col items-center py-24 gap-4">
      <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
        <Tag className="w-6 h-6 text-slate-300" />
      </div>
      <div className="text-center">
        <p className="font-bold text-slate-800 text-lg">Job Not Found</p>
        <p className="text-slate-400 text-sm mt-1">The job you are looking for does not exist or has been removed.</p>
      </div>
      <button onClick={() => navigate('/developer/find-jobs')}
        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors">
        <Briefcase className="w-4 h-4" /> Browse Other Jobs
      </button>
    </div>
  );

  const isOpen = task.status === 'OPEN';
  const sm = STATUS_META[task.status] || { label: task.status, cls: 'bg-slate-100 text-slate-500 border-slate-200', dot: 'bg-slate-300', accent: 'bg-slate-300' };
  const devFee = form.bidAmount ? (parseFloat(form.bidAmount) * 0.9).toLocaleString('en-IN', { maximumFractionDigits: 0 }) : null;
  const agreedBid  = task.acceptedBidAmount || task.budget;
  const devPayout  = agreedBid ? Math.round(agreedBid * 0.9) : null;
  const PROGRESS_MAP = { PAYMENT_HELD: 20, IN_PROGRESS: 50, SUBMITTED: 75, COMPLETED: 100, DISPUTED: 50 };
  const progressPct  = PROGRESS_MAP[task.status] || 0;
  const isRose = task.status === 'DISPUTED';
  const progressColor = task.status === 'COMPLETED' ? 'bg-emerald-500' : isRose ? 'bg-rose-400' : 'bg-indigo-500';

  return (
    <div className="space-y-5">
      {/* Back */}
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm w-fit">
        <ChevronLeft className="w-4 h-4" /> Back to jobs
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Left col (2/3) ──────────────────────────────────────── */}
        <div className="lg:col-span-2 flex flex-col gap-5">

          {/* Job card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex-1 flex flex-col">

            {/* Accent bar */}
            <div className={`h-1.5 ${sm.accent}`} />

            {/* Header row */}
            <div className="px-7 pt-5 pb-4 flex items-center justify-between gap-3 flex-wrap">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 border rounded-full text-xs font-bold ${sm.cls}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} /> {sm.label}
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> {fmt(task.createdAt)}
              </span>
            </div>

            {/* Title + description */}
            <div className="px-7 pb-5 flex flex-col flex-1">
              <h1 className="text-[1.65rem] font-extrabold text-slate-900 leading-snug mb-3 capitalize tracking-tight">
                {task.title}
              </h1>

              <p className="text-slate-500 leading-relaxed whitespace-pre-wrap text-[0.9rem] flex-1">
                {task.description}
              </p>
            </div>

            {/* Skills footer */}
            {task.techSkills?.length > 0 && (
              <div className="px-7 py-4 border-t border-slate-100 bg-slate-50/60 flex items-center gap-2 flex-wrap">
                <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {task.techSkills.map(s => (
                  <span key={s} className="px-3 py-1 bg-white text-indigo-700 rounded-lg text-xs font-semibold border border-indigo-100 shadow-sm">
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Proposal form — only when OPEN */}
          {isOpen ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="h-0.5 bg-emerald-400" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                  <Send className="w-4 h-4 text-indigo-600" />
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">Submit Your Proposal</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Bid */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Your Bid (₹) <span className="text-rose-400">*</span></label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">₹</span>
                      <input
                        type="number" value={form.bidAmount} onChange={set('bidAmount')}
                        placeholder="e.g. 45000" required min="1"
                        className="w-full pl-8 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all bg-slate-50 focus:bg-white"
                      />
                    </div>
                    {devFee && (
                      <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                        You'll receive <span className="font-bold text-emerald-600">₹{devFee}</span> after 10% platform fee
                      </p>
                    )}
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Estimated Duration <span className="text-rose-400">*</span></label>
                    <select
                      value={form.estimatedDuration} onChange={set('estimatedDuration')} required
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all bg-slate-50 focus:bg-white appearance-none">
                      <option value="">Select timeline…</option>
                      {DURATION_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>

                {/* Cover letter */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Cover Letter <span className="text-rose-400">*</span></label>
                  <textarea
                    value={form.coverLetter} onChange={set('coverLetter')} required rows={6}
                    placeholder="Describe your relevant experience, your approach to this project, similar work you've done, and why you're the best fit…"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 resize-none transition-all bg-slate-50 focus:bg-white"
                  />
                  <p className="text-xs text-slate-400 mt-1">{form.coverLetter.length} / 1000 characters</p>
                </div>

                {/* Submit */}
                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={submitting}
                    className="flex items-center gap-2 px-7 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Submit Proposal
                  </button>
                </div>
              </form>
            </div>
          </div>
          ) : (
          /* ── Non-open: project status card ── */
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className={`h-0.5 ${sm.accent}`} />

            {/* Card header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-slate-800">Project Progress</h2>
              </div>
              <span className={`flex items-center gap-1.5 px-3 py-1 border rounded-full text-xs font-bold ${sm.cls}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />{sm.label}
              </span>
            </div>

            {/* Progress bar */}
            <div className="px-6 pt-5 pb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">Overall completion</span>
                <span className="text-sm font-black tabular-nums text-slate-700">{progressPct}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-2.5 rounded-full transition-all duration-700 ${progressColor}`} style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            {/* Stage steps */}
            <div className="px-6 pb-5">
              <div className="grid grid-cols-4 gap-1">
                {[
                  { key: 'PAYMENT_HELD', label: 'Funded'    },
                  { key: 'IN_PROGRESS',  label: 'Working'   },
                  { key: 'SUBMITTED',    label: 'Submitted' },
                  { key: 'COMPLETED',    label: 'Paid Out'  },
                ].map(step => {
                  const order = ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED','COMPLETED'];
                  const stepIdx = order.indexOf(step.key);
                  const currIdx = order.indexOf(task.status === 'DISPUTED' ? 'IN_PROGRESS' : task.status);
                  const done    = stepIdx < currIdx || (task.status === 'COMPLETED' && stepIdx === currIdx);
                  const active  = stepIdx === currIdx && task.status !== 'COMPLETED';
                  return (
                    <div key={step.key} className="flex flex-col items-center gap-1">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                        done   ? 'bg-indigo-600 border-indigo-600' :
                        active ? (isRose ? 'bg-rose-50 border-rose-400' : 'bg-indigo-50 border-indigo-500') :
                                 'bg-white border-slate-200'
                      }`}>
                        {done
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          : <div className={`w-2 h-2 rounded-full ${active ? (isRose ? 'bg-rose-400' : 'bg-indigo-500 animate-pulse') : 'bg-slate-200'}`} />}
                      </div>
                      <span className={`text-[10px] font-semibold text-center leading-tight ${
                        done||active ? (isRose&&active ? 'text-rose-600' : 'text-slate-700') : 'text-slate-300'
                      }`}>{step.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer action */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60">
              <p className="text-xs text-slate-400 mb-3">Looking for more opportunities?</p>
              <button onClick={() => navigate('/developer/find-jobs')}
                className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-sm font-bold rounded-xl transition-colors border border-slate-200 hover:border-indigo-200 w-full justify-center">
                <Briefcase className="w-4 h-4" /> Browse Other Jobs
              </button>
            </div>
          </div>
          )}
        </div>

        {/* ── Right sidebar (1/3) ─────────────────────────────────── */}
        <div className="flex flex-col gap-4">
          {/* Project snapshot */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-extrabold text-slate-800 mb-4">Project Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-2"><DollarSign className="w-4 h-4" />Budget</span>
                <span className="font-bold text-emerald-600">{fmtCur(task.budget)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-2"><Clock className="w-4 h-4" />Duration</span>
                <span className="font-semibold text-slate-700">{task.duration}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-2"><Calendar className="w-4 h-4" />Posted</span>
                <span className="font-semibold text-slate-700">{fmt(task.createdAt)}</span>
              </div>
              {task.clientId?.name && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-2"><Building2 className="w-4 h-4" />Client</span>
                  <span className="font-semibold text-slate-700">{task.clientId.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* ── Client Profile Card ── */}
          {task.clientId && (
          <ClientCard client={task.clientId} profile={task.clientProfile} />
          )}

          {!isOpen && (
          <div className="flex flex-col flex-1 gap-4">
          {/* Project progress card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex-1 flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">Project Status</h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-500">Overall progress</span>
                  <span className={progressColor.replace('bg-','text-')}>{progressPct}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-2 rounded-full transition-all duration-700 ${progressColor}`} style={{ width:`${progressPct}%` }} />
                </div>
              </div>
              <div className="space-y-2.5">
                {[
                  { key:'PAYMENT_HELD', label:'Funded',    sub:'Escrow secured'       },
                  { key:'IN_PROGRESS',  label:'In Progress',sub:'Work underway'        },
                  { key:'SUBMITTED',    label:'Submitted',  sub:'Awaiting approval'    },
                  { key:'COMPLETED',    label:'Completed',  sub:'Payment released'     },
                ].map(step => {
                  const order = ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED','COMPLETED'];
                  const stepIdx = order.indexOf(step.key);
                  const currIdx = order.indexOf(task.status === 'DISPUTED' ? 'IN_PROGRESS' : task.status);
                  const done    = stepIdx < currIdx || (task.status === 'COMPLETED' && stepIdx === currIdx);
                  const active  = stepIdx === currIdx && task.status !== 'COMPLETED';
                  return (
                    <div key={step.key} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 ${
                        done   ? 'bg-indigo-600 border-indigo-600' :
                        active ? (isRose ? 'border-rose-400 bg-rose-50' : 'border-indigo-500 bg-indigo-50') :
                                 'border-slate-200 bg-white'
                      }`}>
                        {done
                          ? <CheckCircle2 className="w-3 h-3 text-white" />
                          : <div className={`w-1.5 h-1.5 rounded-full ${active ? (isRose ? 'bg-rose-400' : 'bg-indigo-500 animate-pulse') : 'bg-slate-200'}`} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold ${
                          done||active ? (isRose&&active ? 'text-rose-700' : 'text-slate-800') : 'text-slate-300'
                        }`}>{step.label}</p>
                        <p className={`text-[10px] ${ done||active ? 'text-slate-400' : 'text-slate-200'}`}>{step.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Earnings breakdown */}
          {agreedBid && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">Earnings Summary</h3>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Agreed bid</span>
                <span className="font-bold text-slate-700">{fmtCur(agreedBid)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Platform fee (10%)</span>
                <span className="font-semibold text-rose-500">− {fmtCur(Math.round(agreedBid * 0.1))}</span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">
                  {task.status === 'COMPLETED' ? 'Received' : 'Your payout'}
                </span>
                <span className="text-lg font-black text-emerald-600">{fmtCur(devPayout)}</span>
              </div>
            </div>
          </div>
          )}
          </div>
          )}
        </div>
      </div>
    </div>
  );
}

