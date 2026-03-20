import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle, ChevronRight, DollarSign, ExternalLink,
  Loader2, MessageSquare, Search, ShoppingCart, Star, TrendingUp, X,
  AlertTriangle, Store, Pencil, Trash2, Download, LinkIcon, Percent, ChevronDown
} from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { buildMediaCandidates, normalizeMediaUrl } from '../../utils/mediaUrl';

/* ── helpers ─────────────────────────────────────────────────── */
const fmtInr = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const fmtDateShort = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';
const capitalize = (v) => { const t = String(v || '').trim(); return t ? t[0].toUpperCase() + t.slice(1) : ''; };
const getInitials = (n) => String(n || '').trim().split(' ').filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('') || 'U';
const getUserName = (u) => { if (!u) return 'User'; if (typeof u === 'string') return u; return u?.name || u?.fullName || u?.username || 'User'; };
const getAvatarValue = (u) => (u && typeof u !== 'string') ? (u?.profilePicture || u?.avatar || u?.profileImage || u?.photoUrl || u?.image || u?.picture || '') : '';

const COMMISSION_RATE = 10;

const STATUS_COLORS = {
  ACTIVE: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30',
  PENDING_APPROVAL: 'text-amber-700   dark:text-amber-400   bg-amber-50   dark:bg-amber-500/10   border-amber-200   dark:border-amber-500/30',
  REJECTED: 'text-rose-700    dark:text-rose-400    bg-rose-50    dark:bg-rose-500/10    border-rose-200    dark:border-rose-500/30',
  DISABLED: 'text-slate-600   dark:text-slate-400   bg-slate-100  dark:bg-slate-500/10   border-slate-200   dark:border-slate-500/30',
};

function StatusBadge({ status }) {
  const label = { ACTIVE: 'Active', PENDING_APPROVAL: 'Pending', REJECTED: 'Rejected', DISABLED: 'Disabled' }[status] || status;
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-xs font-bold ${STATUS_COLORS[status] || STATUS_COLORS.DISABLED}`}>
      {label}
    </span>
  );
}

function Avatar({ userInfo, size = 'w-8 h-8', textSize = 'text-xs' }) {
  const sources = useMemo(() => buildMediaCandidates(getAvatarValue(userInfo)), [userInfo]);
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); }, [sources]);
  const name = getUserName(userInfo);
  const src = sources[idx] || '';
  if (src) return (
    <img src={src} alt={name} className={`${size} rounded-full object-cover shrink-0 bg-slate-700`}
      onError={() => setIdx(p => (p + 1 < sources.length ? p + 1 : p))} />
  );
  return (
    <div className={`${size} rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center ${textSize} font-bold text-white shrink-0 shadow-sm`}>
      {getInitials(name)}
    </div>
  );
}

function AdminActionPanel({ project, onUpdateStatus, onDelete }) {
  const zipUrl = normalizeMediaUrl(project?.filesBundleUrl);
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] p-6 flex flex-col gap-3 w-full lg:w-[320px] shrink-0">
      <p className="card-label text-slate-400 mb-1">Quick Actions</p>
      
      {zipUrl && (
        <a href={zipUrl} target="_blank" rel="noreferrer"
          className="w-full h-11 rounded-xl bg-emerald-600 hover:brightness-110 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all">
          <Download className="w-4 h-4" /> Download ZIP
        </a>
      )}

      {project?.repoUrl && (
        <a href={project.repoUrl} target="_blank" rel="noreferrer"
          className="w-full h-10 rounded-xl border border-slate-200 dark:border-[#2A3446] hover:bg-white dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-300 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors">
          <ExternalLink className="w-4 h-4" /> GitHub Repository
        </a>
      )}

      {project?.liveDemoUrl && (
        <a href={normalizeMediaUrl(project.liveDemoUrl)} target="_blank" rel="noreferrer"
          className="w-full h-10 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors hover:brightness-105">
          <LinkIcon className="w-4 h-4" /> Open Live Demo
        </a>
      )}

    </div>
  );
}

function RatingStars({ rating = 0, size = 'w-3 h-3' }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`${size} ${i <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-500 dark:text-slate-600'}`} />
      ))}
    </div>
  );
}

/* ── Main ──────────────────────────────────────────────────────── */
export default function AdminMarketplaceDetail() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [comments, setComments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewFilter, setReviewFilter] = useState('ALL');
  const [updateModal, setUpdateModal] = useState(false);
  const [action, setAction] = useState('ACTIVE');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusSelectOpen, setStatusSelectOpen] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [projRes, revRes, comRes] = await Promise.all([
        marketplaceApi.getProject(projectId),
        marketplaceApi.listReviews(projectId, { limit: 50 }),
        marketplaceApi.listComments(projectId, { limit: 50 }),
      ]);
      const proj = projRes?.data || null;
      setProject(proj);
      setReviews(revRes?.data?.items || []);
      setComments(comRes?.data?.items || []);

      // Try to load purchases if admin API exposes it
      try {
        const purRes = await marketplaceApi.getProjectPurchases?.(projectId);
        setPurchases(purRes?.data?.purchases || purRes?.data || []);
      } catch { setPurchases([]); }
    } catch {
      setProject(null);
    } finally { setLoading(false); }
  };

  useEffect(() => { loadAll(); }, [projectId]);

  const stats = useMemo(() => {
    const price = project?.price || 0;
    const sales = project?.totalSales || 0;
    const gross = price * sales;
    const commission = Math.round(gross * COMMISSION_RATE / 100);
    return { price, sales, gross, commission };
  }, [project]);

  const reviewStats = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(r => { const s = Math.min(5, Math.max(1, Math.round(Number(r?.rating || 0)))); counts[s]++; });
    return { counts, total: reviews.length };
  }, [reviews]);
  const filteredReviews = useMemo(() => reviewFilter === 'ALL' ? reviews : reviews.filter(r => Math.round(Number(r?.rating || 0)) === Number(reviewFilter)), [reviews, reviewFilter]);

  const handleUpdateStatus = async () => {
    setSaving(true);
    try {
      await marketplaceApi.updateProjectStatus(projectId, { status: action, reason });
      setProject(p => ({ ...p, status: action }));
      setUpdateModal(false);
    } catch (err) {
      alert(err.message || 'Failed to update status');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this project? This cannot be undone.')) return;
    try {
      await marketplaceApi.deleteProject(projectId);
      navigate('/admin/marketplace');
    } catch (err) {
      alert(err.message || 'Failed to delete project');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center gap-2 p-16 text-slate-400 text-sm">
      <Loader2 className="w-5 h-5 animate-spin" /> Loading project details…
    </div>
  );

  if (!project) return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-12 text-center text-slate-400 dark:text-slate-500">
      Project not found.
    </div>
  );

  return (
    <div className="space-y-5">
      {/* ── Breadcrumb / header ──────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <nav className="flex items-center gap-1.5 text-sm text-slate-400 dark:text-slate-500">
          <Link to="/admin/marketplace" className="hover:text-indigo-500 transition-colors font-medium">Admin</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/admin/marketplace" className="hover:text-indigo-500 transition-colors font-medium">Marketplace</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-700 dark:text-slate-300 font-semibold truncate max-w-[200px]">{capitalize(project.title)}</span>
        </nav>
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      {/* ── Header Info Card ──────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-stretch justify-between gap-6">
          <div className="min-w-0 flex-1 flex flex-col">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">{capitalize(project.title)}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              <span className="text-slate-400 dark:text-slate-500">Owner:</span>{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-300">{getUserName(project.ownerId)}</span>
              {project.category && <> &nbsp;·&nbsp; <span className="font-medium">{project.category}</span></>}
            </p>

            <div className="flex-1 min-h-0">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-none">
                {project.description || project.shortDescription || 'No description provided.'}
              </p>
            </div>

            {project.rejectionReason && (
              <div className="mt-6 flex items-start gap-2 px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-sm">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span><span className="font-bold">Rejection reason:</span> {project.rejectionReason}</span>
              </div>
            )}
          </div>
          <AdminActionPanel project={project} onUpdateStatus={() => setUpdateModal(true)} onDelete={handleDelete} />
        </div>
      </div>

      {/* ── KPI Stat Cards ──────────────────────────────────── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Listing Price', value: fmtInr(stats.price), icon: Store, fg: 'text-indigo-600 dark:text-indigo-400', accent: 'accent-indigo' },
          { label: 'Total Sales', value: stats.sales, icon: ShoppingCart, fg: 'text-slate-900 dark:text-white', accent: 'accent-violet' },
          { label: 'Gross Revenue', value: fmtInr(stats.gross), icon: TrendingUp, fg: 'text-emerald-600 dark:text-emerald-400', accent: 'accent-emerald' },
          { label: 'Platform Commission', value: fmtInr(stats.commission), icon: DollarSign, fg: 'text-amber-600 dark:text-amber-400', accent: 'accent-amber' },
        ].map(({ label, value, icon: Icon, fg, accent }) => (
          <div key={label} className={`stat-card ${accent} flex flex-col gap-3`}>
            <div className="flex items-center justify-between">
              <p className="card-label text-slate-400 dark:text-slate-500">{label}</p>
              <Icon className={`w-4 h-4 ${fg} opacity-70`} />
            </div>
            <p className={`text-2xl font-black tabular-nums leading-none ${fg}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* ── Purchases + Comments (split grid) ────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_0.85fr] gap-5 items-stretch">
        {/* Purchases table */}
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden flex flex-col h-[520px]">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-[#2A3446] bg-slate-50/50 dark:bg-[#0F172A]/50 flex items-center gap-2 shrink-0">
            <ShoppingCart className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Purchases</h2>
            {purchases.length > 0 && <span className="ml-auto text-xs text-slate-400">{purchases.length} total</span>}
          </div>
          {purchases.length === 0 ? (
            <div className="p-10 text-center text-slate-400 dark:text-slate-500 text-sm">
              <ShoppingCart className="w-7 h-7 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
              No purchases yet
            </div>
          ) : (
            <>
              <div className="flex-1 min-h-0 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
                <table className="data-table w-full relative table-fixed">
                  <thead className="table-header border-b border-slate-100 dark:border-[#2A3446] sticky top-0 bg-white dark:bg-[#111827] z-10">
                    <tr>
                      <th className="w-[25%] text-center py-3 text-xs font-bold text-slate-500 uppercase"><div className="w-full flex justify-center">Buyer</div></th>
                      <th className="w-[25%] text-center py-3 text-xs font-bold text-slate-500 uppercase"><div className="w-full flex justify-center">Amount</div></th>
                      <th className="w-[25%] text-center py-3 text-xs font-bold text-slate-500 uppercase"><div className="w-full flex justify-center">Date</div></th>
                      <th className="w-[25%] text-center py-3 text-xs font-bold text-slate-500 uppercase"><div className="w-full flex justify-center">Action</div></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#2A3446]">
                    {purchases.map((p, idx) => (
                      <tr key={p._id || idx} className="table-row hover:bg-slate-50 dark:hover:bg-[#0F172A] transition-colors">
                        <td className="text-center py-3">
                          <div className="flex items-center justify-center gap-2">
                            <Avatar userInfo={p.buyerId} size="w-7 h-7" textSize="text-[10px]" />
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{getUserName(p.buyerId)}</span>
                          </div>
                        </td>
                        <td className="text-center py-3 font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{fmtInr(p.amountPaid)}</td>
                        <td className="text-center py-3 text-xs text-slate-400 dark:text-slate-500">{fmtDate(p.purchaseDate || p.createdAt)}</td>
                        <td className="text-center py-3">
                          <button onClick={() => {
                            const text = `RECEIPT\n\nProject: ${project?.title}\nBuyer: ${getUserName(p.buyerId)}\nAmount: ${fmtInr(p.amountPaid)}\nDate: ${fmtDate(p.purchaseDate || p.createdAt)}\nPayment ID: ${p.paymentId || p._id}`;
                            const blob = new Blob([text], { type: 'text/plain' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `Receipt_${p.paymentId || p._id}.txt`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }} className="text-indigo-600 hover:text-indigo-500 font-semibold text-xs inline-flex items-center justify-center gap-1 transition-colors group">
                            <Download className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform" /> Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="shrink-0 px-5 py-2.5 text-xs text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-[#2A3446]">
                Total purchases: {purchases.length}
              </p>
            </>
          )}
        </div>

        {/* Comments panel */}
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5 flex flex-col h-[520px]">
          <div className="flex items-center gap-2 mb-4 shrink-0">
            <MessageSquare className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">Comments</h3>
            <span className="ml-auto text-xs text-slate-400 dark:text-slate-500">{comments.length} total</span>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-4" style={{ scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
            {comments.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 gap-2 text-sm">
                <MessageSquare className="w-7 h-7 text-slate-300 dark:text-slate-600" />
                <p>No comments yet.</p>
              </div>
            ) : (
              comments.map((comment) => (
                <div key={comment._id} className="bg-transparent">
                  <div className="flex items-start gap-2.5">
                    <Avatar userInfo={comment?.authorId} size="w-8 h-8" textSize="text-[10px]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{getUserName(comment?.authorId)}</p>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">{fmtDateShort(comment?.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">{comment.content}</p>
                    </div>
                  </div>
                  {/* Replies */}
                  {Array.isArray(comment?.replies) && comment.replies.length > 0 && (
                    <div className="mt-3 ml-10 border-l-2 border-indigo-200 dark:border-indigo-500/30 pl-3 space-y-3">
                      {comment.replies.map((reply) => (
                        <div key={reply._id} className="flex items-start gap-2.5">
                          <Avatar userInfo={reply?.authorId} size="w-6 h-6" textSize="text-[10px]" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{getUserName(reply?.authorId)}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-300 break-words mt-0.5">{reply?.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── Reviews Section ───────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">Reviews</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">{reviewStats.total} reviews · {Number(project.ratingAverage || 0).toFixed(1)} average</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {['ALL', '5', '4', '3', '2', '1'].map((key) => (
              <button key={key} onClick={() => setReviewFilter(key)}
                className={`h-8 px-3.5 rounded-xl text-xs font-bold transition-all ${reviewFilter === key
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-900/20'
                  : 'bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#243552]'
                  }`}>
                {key === 'ALL' ? 'All' : `${key}★`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[2fr_0.85fr] gap-5 items-start">
          <div className="overflow-y-auto pr-1" style={{ maxHeight: '480px', scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
            {filteredReviews.length === 0 ? (
              <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-sm">No reviews match this filter.</div>
            ) : (
              <div className="space-y-3">
                {filteredReviews.map(r => (
                  <div key={r._id} className="rounded-xl border border-slate-100 dark:border-[#1F2F4D] bg-slate-50 dark:bg-[#0F172A] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <Avatar userInfo={r.buyerId} size="w-9 h-9" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{getUserName(r.buyerId) || 'Verified Buyer'}</p>
                            <RatingStars rating={r.rating} size="w-3.5 h-3.5" />
                          </div>
                          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{r.reviewText || 'Great project.'}</p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{fmtDate(r.createdAt)}</p>
                        </div>
                      </div>
                    </div>
                    {r?.developerReply?.text && (
                      <div className="mt-3 ml-11 flex items-start gap-2 pl-3 border-l-2 border-indigo-300 dark:border-indigo-500/40">
                        <Avatar userInfo={r?.developerReply?.repliedBy || project?.ownerId} size="w-6 h-6" textSize="text-[10px]" />
                        <div>
                          <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            {r?.developerReply?.repliedBy ? getUserName(r.developerReply.repliedBy) : (getUserName(project?.ownerId) || 'Owner')}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{r.developerReply.text}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-100 dark:border-[#1F2F4D] bg-slate-50 dark:bg-[#0F172A] p-5 sticky top-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Rating Summary</h3>
              <span className="text-xs text-slate-400 dark:text-slate-500">{reviewStats.total} reviews</span>
            </div>
            <div className="flex items-center gap-3 mb-5">
              <p className="text-[2.5rem] leading-none font-black text-slate-900 dark:text-white tabular-nums">
                {Number(project.ratingAverage || 0).toFixed(1)}
              </p>
              <div>
                <RatingStars rating={project.ratingAverage} size="w-4 h-4" />
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">out of 5</p>
              </div>
            </div>
            <div className="space-y-2.5">
              {[5, 4, 3, 2, 1].map((score) => {
                const count = reviewStats.counts[score] || 0;
                const pct = reviewStats.total ? (count / reviewStats.total) * 100 : 0;
                return (
                  <button key={score} onClick={() => setReviewFilter(String(score))}
                    className="w-full flex items-center gap-2.5 hover:opacity-80 transition-opacity group">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 w-6 text-right shrink-0">{score}★</span>
                    <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-[#1E293B] overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                        style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 w-3 text-right shrink-0">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Update Status Modal ───────────────────────────────── */}
      {updateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-[#2A3446] shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#2A3446]">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Update Project Status</h3>
              <button onClick={() => setUpdateModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1E293B] transition-colors">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-[10px] tracking-[0.15em] text-slate-500 font-bold uppercase mb-1.5">Project</p>
                <p className="text-sm font-extrabold text-slate-800 dark:text-white">{capitalize(project.title)}</p>
              </div>
              
              <div className="relative">
                <label className="text-[10px] tracking-[0.15em] text-slate-500 font-bold uppercase block mb-2">New Status</label>
                
                {/* Custom Select Button */}
                <button
                  type="button"
                  onClick={() => setStatusSelectOpen(!statusSelectOpen)}
                  className={`w-full px-4 py-2.5 rounded-xl bg-transparent border ${statusSelectOpen ? 'border-indigo-500 ring-4 ring-indigo-500/20' : 'border-slate-300 dark:border-[#334155] hover:border-slate-400 dark:hover:border-[#475569]'} text-left text-sm text-slate-800 dark:text-slate-200 font-medium flex items-center justify-between transition-all`}
                >
                  <span className="flex items-center gap-2.5">
                    {action === 'ACTIVE' && <span>✅ Approve — Set Active</span>}
                    {action === 'REJECTED' && <span>❌ Reject</span>}
                    {action === 'DISABLED' && <span>🚫 Disable</span>}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${statusSelectOpen ? 'rotate-180 text-indigo-500' : ''}`} />
                </button>

                {/* Dropdown Options List */}
                {statusSelectOpen && (
                  <div className="absolute left-0 right-0 mt-2 p-1.5 rounded-xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-[#334155] shadow-2xl z-50 flex flex-col">
                    {[
                      { val: 'ACTIVE', label: '✅ Approve — Set Active' },
                      { val: 'REJECTED', label: '❌ Reject' },
                      { val: 'DISABLED', label: '🚫 Disable' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => { setAction(opt.val); setStatusSelectOpen(false); }}
                        className={`w-full px-3 py-2 rounded-lg text-sm text-left transition-colors font-medium flex items-center justify-between
                          ${action === opt.val 
                            ? 'bg-blue-600 text-white shadow-md' 
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1e293b] hover:text-slate-900 dark:hover:text-white'
                          }
                        `}
                      >
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {(action === 'REJECTED' || action === 'DISABLED') && (
                <div>
                  <label className="text-xs text-slate-400 font-semibold block mb-2">Reason</label>
                  <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3}
                    placeholder="Explain the reason for rejection/disabling..."
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] text-slate-800 dark:text-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 px-6 pb-5">
              <button onClick={() => setUpdateModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2A3446] text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1E293B] transition-colors">
                Cancel
              </button>
              <button onClick={handleUpdateStatus} disabled={saving}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-bold inline-flex items-center gap-1.5 transition-colors">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
