import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { tasksApi, proposalsApi } from '../../lib/api';
import {
  DollarSign, Clock, Tag, Loader2, ChevronLeft, ChevronRight, Send,
  Building2, Calendar, CheckCircle2, AlertCircle, Briefcase,
  Users, FileText, TrendingUp, Star, Shield,
  Globe, MapPin, BarChart2, Award, UserCheck, Layers, ExternalLink,
} from 'lucide-react';
import swal from '../../utils/swal';

// removed DURATION_OPTIONS

const fmtCur = n => n ? `₹${Number(n).toLocaleString('en-IN')}` : '—';
const fmt    = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtMon = d => d ? new Date(d).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—';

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

function ClientCard({ client, profile }) {
  const isVerified = profile?.paymentVerified || profile?.identityVerified;
  const rating     = profile?.averageRating;
  const headline   = profile?.industry || profile?.companyName || null;
  const avatarInit = (client.name || 'C').charAt(0).toUpperCase();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

      <div className="h-16 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 relative">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 60%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 30%, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
      </div>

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

        {rating && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-full mt-8">
            <StarRow rating={rating} />
            <span className="text-[11px] font-black text-amber-700 tabular-nums">{rating.toFixed(1)}</span>
          </div>
        )}
      </div>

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

        {profile?.companyDescription && (
          <p className="mt-3 text-[11.5px] text-slate-500 leading-relaxed line-clamp-3 border-t border-dashed border-slate-100 pt-3">
            {profile.companyDescription}
          </p>
        )}
      </div>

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

function DetailRow({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between px-5 py-2.5 text-xs gap-3">
      <span className="text-slate-400 flex items-center gap-1.5 shrink-0">{icon}{label}</span>
      <span className="font-semibold text-slate-700 text-right truncate max-w-[140px]">{value ?? '—'}</span>
    </div>
  );
}

const STATUS_META = {
  OPEN:         { label: 'Open for Proposals',  cls: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800/50',                         dot: 'bg-sky-400',     accent: 'bg-emerald-500' },
  PAYMENT_HELD: { label: 'Funded – In Progress',cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800/50',            dot: 'bg-amber-400',   accent: 'bg-amber-500'  },
  IN_PROGRESS:  { label: 'In Progress',          cls: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800/50',      dot: 'bg-indigo-400',  accent: 'bg-indigo-500' },
  SUBMITTED:    { label: 'Awaiting Review',       cls: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800/50',    dot: 'bg-violet-400',  accent: 'bg-violet-500' },
  auto_submitted: { label: 'Auto Submitted',     cls: 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-700/50',          dot: 'bg-slate-500',   accent: 'bg-slate-600'  },
  COMPLETED:    { label: 'Project Completed',     cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800/50', dot: 'bg-emerald-400', accent: 'bg-emerald-500' },
  DISPUTED:     { label: 'Under Dispute',         cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800/50',               dot: 'bg-rose-400',    accent: 'bg-rose-500'   },
  CANCELLED:    { label: 'Cancelled',             cls: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-700/40 dark:text-slate-400 dark:border-slate-600/50',         dot: 'bg-slate-400',   accent: 'bg-slate-500'  },
};

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task,       setTask]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [myProposal, setMyProposal] = useState(null);
  const [form, setForm] = useState({ bidAmount: '', coverLetter: '', deliveryDate: '' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      tasksApi.getById(id).catch(err => { console.error('Task fetch error:', err); return null; }),
      proposalsApi.getByTask(id).catch(err => { console.error('Proposal fetch error:', err); return null; })
    ])
      .then(([taskRes, propRes]) => {
        if (taskRes?.data) setTask(taskRes.data);
        if (propRes?.data) {
          const proposals = Array.isArray(propRes.data) ? propRes.data : [propRes.data];
          if (proposals.length > 0) {
            setMyProposal(proposals[0]);
          }
        }
      })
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
        deliveryDate: new Date(form.deliveryDate).toISOString(),
      });
      if (res.success) {
        swal.show({
          icon: 'success',
          title: 'Proposal Submitted!',
          html: 'The client will review your proposal and get back to you.<br/><small style="color:#94a3b8">You can track the status under My Proposals.</small>',
        }).then(() => navigate('/developer/my-proposals'));
      }
    } catch (err) {
      swal.error('Submission Failed', err.message || 'Could not submit proposal. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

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
        className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors">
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
  const progressColor    = task.status === 'COMPLETED' ? 'bg-emerald-500' : isRose ? 'bg-rose-400' : 'bg-emerald-500';
  const progressGradient = task.status === 'COMPLETED' ? 'from-emerald-500 to-teal-400' : isRose ? 'from-rose-500 to-rose-400' : 'from-emerald-600 to-emerald-400';

  return (
    <div className="space-y-5">
      <nav className="flex items-center gap-1.5 text-sm">
        <Link to="/developer/find-jobs"
          className="text-slate-400 hover:text-emerald-600 font-medium transition-colors">
          Find Jobs
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
        <span className="font-semibold text-slate-700 dark:text-slate-200 truncate max-w-xs">{task.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        <div className="lg:col-span-2 flex flex-col gap-5">

          <div className="bg-white dark:bg-[#111827] rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden flex-1 flex flex-col">

            <div className="p-5 sm:p-6 flex flex-col flex-1">
              <div className="flex items-start justify-between gap-4 flex-wrap mb-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
                <h1 className="text-2xl font-black text-slate-900 dark:text-slate-50 capitalize tracking-tight">
                  {task.title}
                </h1>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 border rounded-lg text-xs font-bold shrink-0 shadow-sm ${sm.cls}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} /> {sm.label}
                </span>
              </div>

              <div className="pt-2">
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap text-[0.95rem]">
                  {task.description}
                </p>
              </div>
            </div>

            {task.techSkills?.length > 0 && (
              <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800/80 mt-auto">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Tag className="w-4 h-4 text-slate-400 shrink-0" />
                  {task.techSkills.map(s => (
                    <span key={s} className="px-3 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 shadow-sm">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {myProposal && (myProposal.coverLetter || myProposal.message) && (
            <div className="bg-white dark:bg-[#111827] rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden flex-shrink-0">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800/50 flex items-center justify-center shrink-0 shadow-inner">
                  <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h2 className="text-lg font-black text-slate-900 dark:text-slate-50">Your Cover Letter</h2>
              </div>
              <div className="p-5 sm:p-6">
                <div className="bg-slate-50 dark:bg-slate-800/40 p-4 sm:p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap text-[0.95rem] font-medium">
                    {(() => {
                      const txt = myProposal.coverLetter || myProposal.message || '';
                      return txt.charAt(0).toUpperCase() + txt.slice(1);
                    })()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {isOpen ? (
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm dark:shadow-slate-900/50 overflow-hidden">
            <div className="h-0.5 bg-gradient-to-r from-emerald-500 to-teal-400" />
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/60 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-900/20 border border-emerald-800/30 flex items-center justify-center shrink-0">
                <Send className="w-4 h-4 text-emerald-400" />
              </div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-50">Submit Your Proposal</h2>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Your Bid (₹) <span className="text-rose-400">*</span></label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-semibold text-sm">₹</span>
                      <input
                        type="number" value={form.bidAmount} onChange={set('bidAmount')}
                        placeholder="e.g. 45000" required min="1"
                        className="w-full pl-8 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all bg-slate-50 dark:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-slate-100 dark:placeholder:text-slate-600"
                      />
                    </div>
                    {devFee && (
                      <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                        You'll receive <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{devFee}</span> after 10% platform fee
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Delivery Date <span className="text-rose-400">*</span></label>
                    <input
                      type="date" value={form.deliveryDate} onChange={set('deliveryDate')} required 
                      min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                      className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all bg-slate-50 dark:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Cover Letter <span className="text-rose-400">*</span></label>
                  <textarea
                    value={form.coverLetter} onChange={set('coverLetter')} required rows={6}
                    placeholder="Describe your relevant experience, your approach to this project, similar work you've done, and why you're the best fit…"
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 resize-none transition-all bg-slate-50 dark:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-slate-100 dark:placeholder:text-slate-600"
                  />
                  <p className="text-xs text-slate-400 mt-1">{form.coverLetter.length} / 1000 characters</p>
                </div>

                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={submitting}
                    className="flex items-center gap-2 px-7 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-emerald-900/30 hover:shadow-lg hover:shadow-emerald-900/40 hover:-translate-y-px disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Submit Proposal
                  </button>
                </div>
              </form>
            </div>
          </div>
          ) : (
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm dark:shadow-slate-900/50 overflow-hidden">
            <div className={`h-0.5 bg-gradient-to-r ${progressGradient}`} />

            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-100">Project Progress</h2>
              <span className={`flex items-center gap-1.5 px-3 py-1 border rounded-full text-xs font-bold ${sm.cls}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />{sm.label}
              </span>
            </div>

            <div className="px-6 pt-5 pb-4">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Overall completion</span>
                <span className="text-sm font-black tabular-nums text-emerald-600 dark:text-emerald-400">{progressPct}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-700/60 rounded-full overflow-hidden">
                <div className={`h-2.5 rounded-full transition-all duration-700 bg-gradient-to-r ${progressGradient}`} style={{ width: `${progressPct}%` }} />
              </div>
            </div>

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
                        done   ? 'bg-emerald-600 border-emerald-600' :
                        active ? (isRose ? 'bg-rose-900/20 border-rose-400' : 'bg-emerald-900/20 border-emerald-500') :
                                 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600'
                      }`}>
                        {done
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          : <div className={`w-2 h-2 rounded-full ${active ? (isRose ? 'bg-rose-400' : 'bg-emerald-400 animate-pulse') : 'bg-slate-300 dark:bg-slate-600'}`} />}
                      </div>
                      <span className={`text-[10px] font-semibold text-center leading-tight ${
                        done||active ? (isRose&&active ? 'text-rose-500' : 'text-slate-700 dark:text-slate-200') : 'text-slate-300 dark:text-slate-600'
                      }`}>{step.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700/60">
              <button onClick={() => navigate('/developer/find-jobs')}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-emerald-900/30 hover:shadow-lg hover:shadow-emerald-900/40 hover:-translate-y-px w-full justify-center">
                <Briefcase className="w-4 h-4" /> Browse Other Jobs
              </button>
            </div>
          </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm dark:shadow-slate-900/50 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700/60">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">Project Details</h3>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-700/50 text-sm">
              <div className="flex items-center justify-between px-5 py-3">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><DollarSign className="w-4 h-4 text-emerald-500" />Budget</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{fmtCur(task.budget)}</span>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><Clock className="w-4 h-4" />Deadline</span>
                <span className={`font-semibold ${
                  task.daysLeft < 0 ? 'text-rose-500 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'
                }`}>
                  {task.daysLeft !== undefined 
                    ? (task.daysLeft < 0 ? 'Deadline passed' : `${task.daysLeft} days`) 
                    : (task.proposalDeadline ? new Date(task.proposalDeadline).toLocaleDateString('en-IN') : 'Not started')
                  }
                </span>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><Calendar className="w-4 h-4" />Posted</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">{fmt(task.createdAt)}</span>
              </div>
              {task.clientId?.name && (
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><Building2 className="w-4 h-4" />Client</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{task.clientId.name}</span>
                </div>
              )}
            </div>
          </div>



          {!isOpen && (
          <div className="flex flex-col flex-1 gap-4">
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm dark:shadow-slate-900/50 overflow-hidden flex-1 flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700/60">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Project Status</h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-500 dark:text-slate-400">Overall progress</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{progressPct}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-700/60 rounded-full overflow-hidden">
                  <div className={`h-2 rounded-full transition-all duration-700 bg-gradient-to-r ${progressGradient}`} style={{ width:`${progressPct}%` }} />
                </div>
              </div>
              <div className="space-y-2.5">
                {[
                  { key:'PAYMENT_HELD', label:'Funded',    sub:'Escrow secured'    },
                  { key:'IN_PROGRESS',  label:'In Progress',sub:'Work underway'     },
                  { key:'SUBMITTED',    label:'Submitted',  sub:'Awaiting approval' },
                  { key:'COMPLETED',    label:'Completed',  sub:'Payment released'  },
                ].map(step => {
                  const order = ['PAYMENT_HELD','IN_PROGRESS','SUBMITTED','COMPLETED'];
                  const stepIdx = order.indexOf(step.key);
                  const currIdx = order.indexOf(task.status === 'DISPUTED' ? 'IN_PROGRESS' : task.status);
                  const done    = stepIdx < currIdx || (task.status === 'COMPLETED' && stepIdx === currIdx);
                  const active  = stepIdx === currIdx && task.status !== 'COMPLETED';
                  return (
                    <div key={step.key} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                        done   ? 'bg-emerald-600 border-emerald-600' :
                        active ? (isRose ? 'border-rose-400 bg-rose-900/20' : 'border-emerald-500 bg-emerald-900/20') :
                                 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800'
                      }`}>
                        {done
                          ? <CheckCircle2 className="w-3 h-3 text-white" />
                          : <div className={`w-1.5 h-1.5 rounded-full ${active ? (isRose ? 'bg-rose-400' : 'bg-emerald-400 animate-pulse') : 'bg-slate-300 dark:bg-slate-600'}`} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold ${
                          done||active ? (isRose&&active ? 'text-rose-500' : 'text-slate-800 dark:text-slate-200') : 'text-slate-300 dark:text-slate-600'
                        }`}>{step.label}</p>
                        <p className={`text-[10px] ${ done||active ? 'text-slate-400 dark:text-slate-500' : 'text-slate-200 dark:text-slate-700'}`}>{step.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {agreedBid && (
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm dark:shadow-slate-900/50 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700/60">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Earnings Summary</h3>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
              <div className="flex items-center justify-between px-5 py-3 text-sm">
                <span className="text-slate-500 dark:text-slate-400">Agreed bid</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">{fmtCur(agreedBid)}</span>
              </div>
              <div className="flex items-center justify-between px-5 py-3 text-sm">
                <span className="text-slate-500 dark:text-slate-400">Platform fee (10%)</span>
                <span className="font-semibold text-rose-500">− {fmtCur(Math.round(agreedBid * 0.1))}</span>
              </div>
              <div className="flex items-center justify-between px-5 py-3.5">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  {task.status === 'COMPLETED' ? 'Received' : 'Your payout'}
                </span>
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{fmtCur(devPayout)}</span>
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

