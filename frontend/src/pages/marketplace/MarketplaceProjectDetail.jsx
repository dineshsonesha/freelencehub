import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { marketplaceApi, walletApi } from '../../lib/api';
import swal from '../../utils/swal';
import { Heart, Star, ShoppingCart, ShieldCheck, MessageSquare, Flag, ThumbsUp } from 'lucide-react';

const fmtInr = (n) => `₹${(n || 0).toLocaleString('en-IN')}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export default function MarketplaceProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const role = (user?.role || '').toUpperCase();
  const base = role === 'DEVELOPER' ? '/developer' : '/client';

  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState(null);
  const [review, setReview] = useState({ rating: 5, reviewText: '' });
  const [comment, setComment] = useState('');

  const ownerId = useMemo(() => String(project?.ownerId?._id || project?.ownerId || ''), [project]);
  const actorId = String(user?._id || user?.id || '');
  const isOwner = ownerId && actorId && ownerId === actorId;

  const load = async () => {
    setLoading(true);
    try {
      const res = await marketplaceApi.detail(id);
      setProject(res.data || null);
    } catch (err) {
      swal.error('Unable to load project', err.message || 'Project detail fetch failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const toggleWishlist = async () => {
    try {
      const res = await marketplaceApi.toggleWishlist(id);
      const wished = Boolean(res.data?.wished);
      setProject((prev) => prev ? ({ ...prev, isWishlisted: wished, wishlistCount: Math.max(0, (prev.wishlistCount || 0) + (wished ? 1 : -1)) }) : prev);
    } catch (err) {
      swal.errorToast('Wishlist failed', err.message || 'Could not update wishlist');
    }
  };

  const purchase = async () => {
    const ok = await swal.confirm({
      icon: 'question',
      title: 'Confirm purchase',
      text: `This will deduct ${fmtInr(project.price)} from your wallet balance.`,
      confirmButtonText: 'Purchase now',
    });
    if (!ok.isConfirmed) return;

    try {
      await walletApi.purchaseProject(id);
      swal.successToast('Purchased', 'Project purchased successfully');
      await load();
    } catch (err) {
      swal.error('Purchase failed', err.message || 'Could not complete purchase');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await marketplaceApi.createReview(id, { rating: Number(review.rating), reviewText: review.reviewText });
      setReview({ rating: 5, reviewText: '' });
      swal.successToast('Review added', 'Your review has been submitted');
      await load();
    } catch (err) {
      swal.errorToast('Review failed', err.message || 'Unable to submit review');
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      await marketplaceApi.addComment(id, { text: comment.trim() });
      setComment('');
      await load();
    } catch (err) {
      swal.errorToast('Comment failed', err.message || 'Unable to post comment');
    }
  };

  const likeComment = async (commentId) => {
    try {
      await marketplaceApi.likeComment(id, commentId);
      await load();
    } catch (err) {
      swal.errorToast('Like failed', err.message || 'Unable to like comment');
    }
  };

  const reportComment = async (commentId) => {
    try {
      await marketplaceApi.reportComment(id, commentId);
      swal.infoToast('Reported', 'Comment reported to admin');
    } catch (err) {
      swal.errorToast('Report failed', err.message || 'Unable to report comment');
    }
  };

  if (loading) {
    return <div className="h-72 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />;
  }

  if (!project) {
    return (
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-10 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-300">Project not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] overflow-hidden">
          <div className="aspect-[16/8] bg-slate-100 dark:bg-slate-800">
            {project.thumbnail ? (
              <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">No preview image</div>
            )}
          </div>
          <div className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xl font-black text-slate-800 dark:text-slate-100">{project.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">By {project.ownerId?.name || 'Developer'} · {project.category || 'Uncategorized'}</p>
              </div>
              <button onClick={toggleWishlist} className="p-2 rounded-xl border border-slate-200 dark:border-[#2A3446] hover:bg-slate-50 dark:hover:bg-[#1A2332]">
                <Heart className={`w-4 h-4 ${project.isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-500 dark:text-slate-300'}`} />
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{project.description}</p>

            {(project.features || []).length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">Features</p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                  {project.features.map((f) => <li key={f} className="rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#2A3446] px-3 py-2">{f}</li>)}
                </ul>
              </div>
            )}

            {(project.filesIncluded || []).length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">Files Included</p>
                <div className="flex flex-wrap gap-2">
                  {project.filesIncluded.map((f) => <span key={f} className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300">{f}</span>)}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {(project.techStack || []).map((tag) => <span key={tag} className="text-[11px] px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300">{tag}</span>)}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-5">
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{fmtInr(project.price)}</p>
            <div className="grid grid-cols-3 gap-2 mt-3 text-center text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-[#0F172A] p-2 border border-slate-200 dark:border-[#2A3446]"><p className="font-bold text-slate-800 dark:text-slate-100">{project.totalSales || 0}</p><p className="text-slate-400">Sales</p></div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0F172A] p-2 border border-slate-200 dark:border-[#2A3446]"><p className="font-bold text-slate-800 dark:text-slate-100">{Number(project.ratingAverage || 0).toFixed(1)}</p><p className="text-slate-400">Rating</p></div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0F172A] p-2 border border-slate-200 dark:border-[#2A3446]"><p className="font-bold text-slate-800 dark:text-slate-100">{project.totalReviews || 0}</p><p className="text-slate-400">Reviews</p></div>
            </div>

            <div className="mt-4 space-y-2">
              {!project.hasPurchased && !isOwner && (
                <button onClick={purchase} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">
                  <ShoppingCart className="w-4 h-4" /> Buy Project
                </button>
              )}
              {project.hasPurchased && (
                <div className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-sm font-semibold border border-emerald-200 dark:border-emerald-700/50">
                  <ShieldCheck className="w-4 h-4" /> Purchased
                </div>
              )}
              {project.liveDemoUrl && <a href={project.liveDemoUrl} target="_blank" rel="noreferrer" className="block text-center px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] text-sm font-semibold text-slate-700 dark:text-slate-200">Live Demo</a>}
              {project.repoUrl && project.hasPurchased && <a href={project.repoUrl} target="_blank" rel="noreferrer" className="block text-center px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] text-sm font-semibold text-slate-700 dark:text-slate-200">Repository</a>}
              {project.filesUrl && project.hasPurchased && <a href={project.filesUrl} target="_blank" rel="noreferrer" className="block text-center px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] text-sm font-semibold text-slate-700 dark:text-slate-200">Download Files</a>}
            </div>

            <Link to={`${base}/marketplace`} className="block text-center mt-3 text-xs text-indigo-600 dark:text-indigo-400 font-semibold">Back to marketplace</Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-5">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">Reviews</p>

          {project.hasPurchased && !isOwner && (
            <form onSubmit={submitReview} className="space-y-2 mb-4">
              <div className="grid grid-cols-4 gap-2">
                <select value={review.rating} onChange={(e) => setReview((r) => ({ ...r, rating: e.target.value }))} className="col-span-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-700 dark:text-slate-200">
                  {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} ★</option>)}
                </select>
                <input value={review.reviewText} onChange={(e) => setReview((r) => ({ ...r, reviewText: e.target.value }))} placeholder="Write your review" className="col-span-3 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-700 dark:text-slate-200" />
              </div>
              <button type="submit" className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">Submit Review</button>
            </form>
          )}

          <div className="space-y-3 max-h-[360px] overflow-auto pr-1">
            {(project.reviews || []).length === 0 ? (
              <p className="text-xs text-slate-400">No reviews yet.</p>
            ) : project.reviews.map((r) => (
              <div key={r._id} className="rounded-xl border border-slate-200 dark:border-[#2A3446] p-3 bg-slate-50 dark:bg-[#0F172A]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">{r.buyerId?.name || 'Buyer'}</p>
                  <p className="text-amber-500 font-bold inline-flex items-center gap-1"><Star className="w-3 h-3" /> {Number(r.rating || 0).toFixed(1)}</p>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{r.reviewText || 'No text review provided.'}</p>
                {r.sellerReply?.text && <p className="text-xs text-indigo-600 dark:text-indigo-300 mt-2">Seller reply: {r.sellerReply.text}</p>}
                <p className="text-[10px] text-slate-400 mt-1">{fmtDate(r.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-5">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">Discussion</p>
          <form onSubmit={submitComment} className="flex gap-2 mb-4">
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Ask a question or leave feedback" className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-700 dark:text-slate-200" />
            <button type="submit" className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold">Post</button>
          </form>

          <div className="space-y-3 max-h-[360px] overflow-auto pr-1">
            {(project.comments || []).length === 0 ? (
              <p className="text-xs text-slate-400">No comments yet.</p>
            ) : project.comments.map((c) => (
              <div key={c._id} className="rounded-xl border border-slate-200 dark:border-[#2A3446] p-3 bg-slate-50 dark:bg-[#0F172A]">
                <div className="flex items-center justify-between text-xs">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">{c.userId?.name || 'User'}</p>
                  <p className="text-slate-400">{fmtDate(c.createdAt)}</p>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{c.text}</p>
                <div className="mt-2 flex items-center gap-3 text-[11px]">
                  <button onClick={() => likeComment(c._id)} className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold"><ThumbsUp className="w-3.5 h-3.5" /> {c.likeCount || 0}</button>
                  <button onClick={() => reportComment(c._id)} className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold"><Flag className="w-3.5 h-3.5" /> Report</button>
                </div>
                {(c.replies || []).length > 0 && (
                  <div className="mt-2 pl-3 border-l-2 border-slate-200 dark:border-[#2A3446] space-y-1.5">
                    {c.replies.map((r) => (
                      <p key={r._id} className="text-[11px] text-slate-600 dark:text-slate-300"><MessageSquare className="w-3 h-3 inline mr-1" /> <span className="font-semibold">{r.userId?.name || 'User'}:</span> {r.text}</p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
