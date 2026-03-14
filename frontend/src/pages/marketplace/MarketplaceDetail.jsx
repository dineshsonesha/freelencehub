import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Loader2, Star, ShoppingCart, Link as LinkIcon, Send,
  CheckCircle, Download, ExternalLink, Percent, MessageSquare,
} from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

const COMMISSION_RATE = 10;
const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const capitalizeFirst = (value) => {
  const text = String(value || '').trim();
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
};

function RatingStars({ rating = 0, size = 'w-4 h-4' }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((item) => (
        <Star
          key={item}
          className={`${size} ${item <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
        />
      ))}
      <span className="text-sm text-slate-400 ml-1">{Number(rating || 0).toFixed(1)}</span>
    </div>
  );
}

function openRazorpay({ orderId, amount, currency, keyId, projectTitle, userName, userEmail, onSuccess, onDismiss }) {
  const options = {
    key: keyId,
    amount,
    currency,
    name: 'FreelanceHub Marketplace',
    description: projectTitle,
    order_id: orderId,
    handler(response) { onSuccess(response); },
    prefill: { name: userName || '', email: userEmail || '' },
    theme: { color: '#6366F1' },
    modal: { ondismiss: onDismiss },
  };
  const rzp = new window.Razorpay(options);
  rzp.open();
}

export default function MarketplaceDetail() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id;

  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [buying, setBuying] = useState(false);
  const [purchased, setPurchased] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, reviewText: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyingReviewId, setReplyingReviewId] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [projectRes, reviewRes, commentRes] = await Promise.all([
        marketplaceApi.getProject(projectId),
        marketplaceApi.listReviews(projectId, { limit: 20 }),
        marketplaceApi.listComments(projectId, { limit: 20 }),
      ]);

      const projectData = projectRes?.data || null;
      setProject(projectData);
      setReviews(reviewRes?.data?.items || []);
      setComments(commentRes?.data?.items || []);
      setPurchased(Boolean(projectData?.repoUrl || projectData?.filesBundleUrl));
    } catch {
      setProject(null);
      setReviews([]);
      setComments([]);
      setPurchased(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [projectId]);

  const gallery = useMemo(() => {
    if (!project) return [];
    return [project.thumbnailUrl, ...(project.galleryUrls || [])].filter(Boolean).slice(0, 8);
  }, [project]);

  const commission = project ? Math.round((project.price || 0) * COMMISSION_RATE / 100) : 0;
  const developerEarning = project ? (project.price || 0) - commission : 0;
  const isOwner = String(project?.ownerId?._id || project?.ownerId || '') === String(currentUserId || '');

  const handleBuyNow = async () => {
    if (!user) return alert('Please login to purchase.');
    setBuying(true);

    try {
      const res = await marketplaceApi.createPurchaseOrder(projectId);
      const { orderId, amount, currency, keyId } = res.data;
      openRazorpay({
        orderId,
        amount,
        currency,
        keyId,
        projectTitle: project?.title,
        userName: user?.name,
        userEmail: user?.email,
        onSuccess: async (response) => {
          try {
            await marketplaceApi.confirmPurchase(projectId, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await loadData();
          } catch {
            alert(`Payment received but confirmation failed. Contact support with payment ID: ${response.razorpay_payment_id}`);
          } finally {
            setBuying(false);
          }
        },
        onDismiss: () => setBuying(false),
      });
    } catch (error) {
      alert(error.message || 'Failed to initiate payment');
      setBuying(false);
    }
  };

  const onAddComment = async () => {
    const text = commentText.trim();
    if (!text) return;

    try {
      await marketplaceApi.addComment(projectId, text);
      setCommentText('');
      const commentRes = await marketplaceApi.listComments(projectId, { limit: 20 });
      setComments(commentRes?.data?.items || []);
    } catch {
      alert('Failed to add comment');
    }
  };

  const submitReview = async () => {
    if (!reviewForm.reviewText.trim()) return;
    setSubmittingReview(true);
    try {
      await marketplaceApi.upsertReview(projectId, {
        rating: Number(reviewForm.rating),
        reviewText: reviewForm.reviewText.trim(),
      });
      setReviewForm({ rating: 5, reviewText: '' });
      const reviewRes = await marketplaceApi.listReviews(projectId, { limit: 20 });
      setReviews(reviewRes?.data?.items || []);
    } catch (error) {
      alert(error.message || 'Only buyers can submit reviews');
    } finally {
      setSubmittingReview(false);
    }
  };

  const submitReply = async (reviewId) => {
    const text = (replyDrafts[reviewId] || '').trim();
    if (!text) return;

    setReplyingReviewId(reviewId);
    try {
      await marketplaceApi.replyReview(projectId, reviewId, text);
      setReplyDrafts((prev) => ({ ...prev, [reviewId]: '' }));
      const reviewRes = await marketplaceApi.listReviews(projectId, { limit: 20 });
      setReviews(reviewRes?.data?.items || []);
    } catch (error) {
      alert(error.message || 'Failed to reply to review');
    } finally {
      setReplyingReviewId('');
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 flex items-center justify-center text-slate-600 dark:text-slate-300">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading project details...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 text-center">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">Project not found</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-widest font-bold text-indigo-500 mb-2">{capitalizeFirst(project.category || 'General')}</p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{capitalizeFirst(project.title || 'Project')}</h1>
            <p className="text-slate-600 dark:text-slate-300 mt-2 max-w-2xl text-sm leading-relaxed">{project.shortDescription || project.description}</p>
            <div className="flex items-center gap-4 mt-3">
              <RatingStars rating={project.ratingAverage} />
              <span className="text-sm text-slate-500 dark:text-slate-400">{project.totalSales || 0} sales</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <Percent className="w-3 h-3" /> {COMMISSION_RATE}% Platform Commission
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Developer earns {formatPrice(developerEarning)} · Platform fee {formatPrice(commission)}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] p-5 min-w-[260px] w-full lg:w-auto space-y-3">
            <div>
              <p className="text-3xl font-black text-emerald-400">{formatPrice(project.price)}</p>
            </div>

            {!isOwner && !purchased && (
              <button
                onClick={handleBuyNow}
                disabled={buying}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold transition-all"
              >
                {buying ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
                {buying ? 'Processing...' : 'Buy Project'}
              </button>
            )}

            {(purchased || isOwner) && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-500 font-semibold text-sm py-1">
                  <CheckCircle className="w-4 h-4" /> {isOwner ? 'Owner access' : 'Purchased access'}
                </div>
                {project.filesBundleUrl && (
                  <a href={project.filesBundleUrl} target="_blank" rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm">
                    <Download className="w-4 h-4" /> Download ZIP
                  </a>
                )}
                {project.repoUrl && (
                  <a href={project.repoUrl} target="_blank" rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E293B] text-sm">
                    <ExternalLink className="w-4 h-4" /> GitHub Repository
                  </a>
                )}
              </div>
            )}

            {!purchased && !isOwner && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">GitHub repo and ZIP are securely hidden until purchase.</p>
            )}

            {project.liveDemoUrl && (
              <a href={project.liveDemoUrl} target="_blank" rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E293B] text-sm">
                <LinkIcon className="w-4 h-4" /> Live Demo
              </a>
            )}
          </div>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-h-[260px] overflow-y-auto pr-1">
            {gallery.map((image, index) => (
              <img key={`${image}-${index}`} src={image} alt={`preview-${index + 1}`} className="rounded-xl border border-slate-200 dark:border-[#2A3446] object-cover w-full h-56" />
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-3">Project Info</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-7 whitespace-pre-wrap">{project.description}</p>

            {(project.features || []).length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2">Features</h3>
                <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                  {project.features.map((feature) => <li key={feature}>• {feature}</li>)}
                </ul>
              </div>
            )}

            {(project.techStack || []).length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span key={tech} className="text-[11px] px-2 py-1 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-600 dark:text-indigo-300 font-semibold">{tech}</span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Reviews</h2>

            {!isOwner && purchased && (
              <div className="rounded-xl border border-slate-200 dark:border-[#2A3446] p-3 bg-slate-50 dark:bg-[#0F172A]">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Leave a review</p>
                <div className="flex items-center gap-2 mb-2">
                  <select
                    value={reviewForm.rating}
                    onChange={(event) => setReviewForm((prev) => ({ ...prev, rating: Number(event.target.value) }))}
                    className="px-2 py-1 rounded-lg border border-slate-300 dark:border-[#2A3446] bg-white dark:bg-[#111827] text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} Star</option>)}
                  </select>
                  <button
                    onClick={submitReview}
                    disabled={submittingReview}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold"
                  >
                    {submittingReview ? 'Saving...' : 'Submit Review'}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={reviewForm.reviewText}
                  onChange={(event) => setReviewForm((prev) => ({ ...prev, reviewText: event.target.value }))}
                  placeholder="Share your experience"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#2A3446] bg-white dark:bg-[#111827] text-sm"
                />
              </div>
            )}

            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No reviews yet.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <div key={review._id} className="rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{review?.buyerId?.name || 'Verified Buyer'}</p>
                      <RatingStars rating={review.rating} size="w-3.5 h-3.5" />
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{review.reviewText || 'Great project.'}</p>
                    {review?.developerReply?.text && (
                      <div className="mt-2 rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 px-3 py-2">
                        <p className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">Developer reply</p>
                        <p className="text-xs text-indigo-700/90 dark:text-indigo-200 mt-0.5">{review.developerReply.text}</p>
                      </div>
                    )}

                    {isOwner && (
                      <div className="mt-2 flex items-start gap-2">
                        <textarea
                          rows={2}
                          value={replyDrafts[review._id] || ''}
                          onChange={(event) => setReplyDrafts((prev) => ({ ...prev, [review._id]: event.target.value }))}
                          placeholder="Reply to this review"
                          className="flex-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-[#2A3446] bg-white dark:bg-[#111827] text-xs"
                        />
                        <button
                          onClick={() => submitReply(review._id)}
                          disabled={replyingReviewId === review._id}
                          className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold"
                        >
                          {replyingReviewId === review._id ? 'Saving...' : 'Reply'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5 h-[460px] flex flex-col overflow-hidden">
            <div className="px-1 pb-3 border-b border-slate-100 dark:border-[#2A3446] shrink-0">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Comments</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Ask questions about this project</p>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-3 pr-1">
              {comments.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-6">
                  <MessageSquare className="w-6 h-6 text-slate-300 dark:text-slate-600 mb-2" />
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No comments yet</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment._id} className="rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#2A3446] px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{comment?.authorId?.name || 'User'}</p>
                      {comment.createdAt && (
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                          {new Date(comment.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </p>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{comment.content}</p>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[#2A3446] bg-white dark:bg-[#111827] shrink-0">
              <div className="flex items-center gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && onAddComment()}
                  placeholder="Ask about features, stack, support..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-300 dark:border-[#2A3446] text-sm"
                />
                <button
                  onClick={onAddComment}
                  disabled={!commentText.trim()}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-all flex items-center gap-1.5 font-semibold text-sm"
                >
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
