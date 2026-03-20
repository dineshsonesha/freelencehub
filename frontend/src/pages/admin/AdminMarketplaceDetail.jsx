import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle, ChevronRight, DollarSign, ExternalLink,
  Loader2, MessageSquare, Search, ShoppingCart, Star, TrendingUp, X,
  AlertTriangle, Store, Pencil, Trash2
} from 'lucide-react';
import { marketplaceApi } from '../../lib/api';

/* ── helpers ─────────────────────────────────────────────────── */
const fmtInr  = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const fmtDateShort = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—';
const capitalize = (v) => { const t = String(v || '').trim(); return t ? t[0].toUpperCase() + t.slice(1) : ''; };
const getInitials = (n) => String(n || '').trim().split(' ').filter(Boolean).slice(0,2).map(w => w[0]?.toUpperCase()).join('') || 'U';
const getUserName = (u) => { if (!u) return 'User'; if (typeof u === 'string') return u; return u?.name || u?.fullName || 'User'; };

const COMMISSION_RATE = 10;

const STATUS_COLORS = {
  ACTIVE:           'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30',
  PENDING_APPROVAL: 'text-amber-700   dark:text-amber-400   bg-amber-50   dark:bg-amber-500/10   border-amber-200   dark:border-amber-500/30',
  REJECTED:         'text-rose-700    dark:text-rose-400    bg-rose-50    dark:bg-rose-500/10    border-rose-200    dark:border-rose-500/30',
  DISABLED:         'text-slate-600   dark:text-slate-400   bg-slate-100  dark:bg-slate-500/10   border-slate-200   dark:border-slate-500/30',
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
  const name = getUserName(userInfo);
  return (
    <div className={`${size} rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center ${textSize} font-bold text-white shrink-0`}>
      {getInitials(name)}
    </div>
  );
}

function RatingStars({ rating = 0, size = 'w-3 h-3' }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={`${size} ${i <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-500 dark:text-slate-600'}`} />
      ))}
    </div>
  );
}

/* ── Main ──────────────────────────────────────────────────────── */
export default function AdminMarketplaceDetail() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading]   = useState(true);
  const [project, setProject]   = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [comments, setComments] = useState([]);
  const [reviews, setReviews]   = useState([]);
  const [updateModal, setUpdateModal] = useState(false);
  const [action, setAction]     = useState('ACTIVE');
  const [reason, setReason]     = useState('');
  const [saving, setSaving]     = useState(false);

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
      setReviews(revRes?.data?.items  || []);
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

      {/* ── Project Info Card ────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">{capitalize(project.title)}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-slate-400 dark:text-slate-500">Owner:</span>{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-300">{getUserName(project.ownerId)}</span>
              {project.category && <> &nbsp;·&nbsp; <span className="font-medium">{project.category}</span></>}
            </p>
            {project.rejectionReason && (
              <div className="mt-2 flex items-start gap-2 px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-sm">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span><span className="font-bold">Rejection reason:</span> {project.rejectionReason}</span>
              </div>
            )}
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">{project.description || project.shortDescription}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {project.liveDemoUrl && (
              <a href={project.liveDemoUrl} target="_blank" rel="noreferrer"
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 text-sm font-semibold inline-flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-[#243552] transition-colors">
                <ExternalLink className="w-4 h-4" /> Open Demo
              </a>
            )}
            <button onClick={() => setUpdateModal(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors">
              <Pencil className="w-3.5 h-3.5" /> Update Status
            </button>
            <button onClick={handleDelete}
              className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors">
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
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
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_0.8fr] gap-5">
        {/* Purchases table */}
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-[#2A3446] bg-slate-50/50 dark:bg-[#0F172A]/50 flex items-center gap-2">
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
              <div className="overflow-x-auto">
                <table className="data-table w-full">
                  <thead className="table-header">
                    <tr>
                      <th className="text-left pl-5">Buyer</th>
                      <th className="text-center">Amount</th>
                      <th className="text-center">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchases.map((p, idx) => (
                      <tr key={p._id || idx} className="table-row">
                        <td className="pl-5">
                          <div className="flex items-center gap-2">
                            <Avatar userInfo={p.buyerId} size="w-7 h-7" textSize="text-[10px]" />
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{getUserName(p.buyerId)}</span>
                          </div>
                        </td>
                        <td className="text-center font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{fmtInr(p.amountPaid)}</td>
                        <td className="text-center text-xs text-slate-400 dark:text-slate-500">{fmtDate(p.purchaseDate || p.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="px-5 py-2.5 text-xs text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-[#2A3446]">
                Total purchases: {purchases.length}
              </p>
            </>
          )}
        </div>

        {/* Comments panel */}
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-[#2A3446] bg-slate-50/50 dark:bg-[#0F172A]/50 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Comments</h2>
            {comments.length > 0 && <span className="ml-auto text-xs text-slate-400">{comments.length} total</span>}
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-[#2A3446]" style={{ maxHeight: '380px', scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
            {comments.length === 0 ? (
              <div className="p-10 text-center text-slate-400 dark:text-slate-500 text-sm">
                <MessageSquare className="w-7 h-7 text-slate-300 dark:text-slate-700 mx-auto mb-2" /> No comments yet
              </div>
            ) : (
              comments.map((c) => (
                <div key={c._id} className="px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-[#0F172A] transition-colors">
                  <div className="flex items-start gap-2.5">
                    <Avatar userInfo={c.authorId} size="w-7 h-7" textSize="text-[10px]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{getUserName(c.authorId)}</p>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">{fmtDateShort(c.createdAt)}</span>
                      </div>
                      <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">{c.content}</p>
                      {/* Replies */}
                      {Array.isArray(c.replies) && c.replies.length > 0 && (
                        <div className="mt-1.5 pl-3 border-l-2 border-indigo-300 dark:border-indigo-500/30 space-y-1.5 ml-0.5">
                          {c.replies.map(r => (
                            <div key={r._id} className="flex items-start gap-2">
                              <Avatar userInfo={r.authorId} size="w-5 h-5" textSize="text-[9px]" />
                              <div>
                                <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{getUserName(r.authorId)}</p>
                                <p className="text-xs text-slate-600 dark:text-slate-300">{r.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── Reviews Section ───────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-[#2A3446] bg-slate-50/50 dark:bg-[#0F172A]/50 flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Reviews</h2>
          <div className="flex items-center gap-1.5 ml-2">
            <RatingStars rating={project.ratingAverage} />
            <span className="text-xs text-slate-500 dark:text-slate-400">{Number(project.ratingAverage || 0).toFixed(1)} · {reviews.length} reviews</span>
          </div>
        </div>
        {reviews.length === 0 ? (
          <div className="p-10 text-center text-slate-400 dark:text-slate-500 text-sm">
            <Star className="w-7 h-7 text-slate-300 dark:text-slate-700 mx-auto mb-2" /> No reviews yet
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#2A3446]">
            {reviews.map(r => (
              <div key={r._id} className="px-5 py-4 hover:bg-slate-50 dark:hover:bg-[#0F172A] transition-colors flex items-start gap-3">
                <Avatar userInfo={r.buyerId} size="w-8 h-8" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{getUserName(r.buyerId) || 'Verified Buyer'}</p>
                    <div className="flex items-center gap-2">
                      <RatingStars rating={r.rating} />
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">{fmtDateShort(r.createdAt)}</span>
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{r.reviewText}</p>
                  {r?.developerReply?.text && (
                    <div className="mt-2 pl-3 border-l-2 border-indigo-300 dark:border-indigo-500/30 text-xs">
                      <p className="font-bold text-indigo-600 dark:text-indigo-400">Owner Reply</p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">{r.developerReply.text}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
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
                <p className="text-xs text-slate-400 mb-1">Project</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{capitalize(project.title)}</p>
              </div>
              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-2">New Status</label>
                <select value={action} onChange={e => setAction(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40">
                  <option value="ACTIVE">✅ Approve — Set Active</option>
                  <option value="REJECTED">❌ Reject</option>
                  <option value="DISABLED">🚫 Disable</option>
                </select>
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
