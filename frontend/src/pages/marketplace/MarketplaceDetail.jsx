import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle, Download, ExternalLink, Link as LinkIcon,
  Loader2, MessageSquare, Percent, Send, ShoppingCart, Star,
  Play, Code2, Award
} from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { buildMediaCandidates, normalizeMediaUrl } from '../../utils/mediaUrl';

const COMMISSION_RATE = 10;
const formatPrice = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';

const capitalizeFirst = (v) => { const t = String(v || '').trim(); return t ? t[0].toUpperCase() + t.slice(1) : ''; };
const getInitials = (n) => String(n || '').trim().split(' ').filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('') || 'U';
const getUserName = (u) => { if (!u) return 'User'; if (typeof u === 'string') return u; return u?.name || u?.fullName || u?.username || 'User'; };
const getAvatarValue = (u) => (u && typeof u !== 'string') ? (u?.profilePicture || u?.avatar || u?.profileImage || u?.photoUrl || u?.image || u?.picture || '') : '';
const isVideoMedia = (v) => { const u = String(v || '').toLowerCase(); if (!u) return false; if (u.startsWith('data:video/')) return true; return /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(u); };

/* ── Utility Components ───────────────────────────────────────────── */

function RatingStars({ rating = 0, size = 'w-3.5 h-3.5', onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((item) => (
        <Star
          key={item}
          onClick={() => onRate?.(item)}
          onMouseEnter={() => onRate && setHover(item)}
          onMouseLeave={() => onRate && setHover(0)}
          className={`${size} transition-colors ${onRate ? 'cursor-pointer' : ''} ${
            item <= (hover || Math.round(rating)) ? 'text-amber-400 fill-amber-400' : 'text-slate-500 dark:text-slate-600'
          }`}
        />
      ))}
    </div>
  );
}

function ProfileAvatar({ userInfo, size = 'w-9 h-9', textSize = 'text-xs' }) {
  const sources = useMemo(() => buildMediaCandidates(getAvatarValue(userInfo)), [userInfo]);
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); }, [sources]);
  const name = getUserName(userInfo);
  const src = sources[idx] || '';
  if (src) return (
    <img src={src} alt={name} className={`${size} rounded-full object-cover border border-white/10 shrink-0 bg-slate-700`}
      onError={() => setIdx(p => (p + 1 < sources.length ? p + 1 : p))} />
  );
  return (
    <div className={`${size} rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 shrink-0 flex items-center justify-center ${textSize} font-bold text-white shadow-sm`}>
      {getInitials(name)}
    </div>
  );
}

function openRazorpay({ orderId, amount, currency, keyId, projectTitle, userName, userEmail, onSuccess, onDismiss }) {
  const rzp = new window.Razorpay({
    key: keyId, amount, currency, name: 'FreelanceHub Marketplace', description: projectTitle, order_id: orderId,
    handler: onSuccess, prefill: { name: userName || '', email: userEmail || '' },
    theme: { color: '#6366f1' }, modal: { ondismiss: onDismiss },
  });
  rzp.open();
}

/* ── Media Preview ─────────────────────────────────────────────────── */
function MediaPreview({ gallery, activeMediaIndex, setActiveMediaIndex }) {
  const activeMedia = gallery[activeMediaIndex] || '';
  const isVideo = isVideoMedia(activeMedia);
  const liveDemoUrl = ''; // passed from parent if needed

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden">
      {/* Main viewer */}
      <div className="relative bg-gradient-to-br from-slate-900 to-[#0a1628] min-h-[360px] sm:min-h-[440px]">
        {activeMedia ? (
          isVideo ? (
            <video key={activeMedia} src={activeMedia} controls
              className="w-full h-full min-h-[360px] object-contain"
              onError={() => setActiveMediaIndex(p => (p + 1 < gallery.length ? p + 1 : p))} />
          ) : (
            <img src={activeMedia} alt="Project preview"
              className="w-full h-full min-h-[360px] object-contain"
              onError={() => setActiveMediaIndex(p => (p + 1 < gallery.length ? p + 1 : p))} />
          )
        ) : (
          <div className="flex flex-col items-center justify-center h-full min-h-[360px] gap-3 text-slate-500 dark:text-slate-600">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/50 flex items-center justify-center">
              <Code2 className="w-8 h-8 text-slate-500" />
            </div>
            <p className="text-sm">No preview available</p>
          </div>
        )}
        {isVideo && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-sm border border-white/20">
            <Play className="w-3 h-3 text-white fill-white" />
            <span className="text-white text-[11px] font-bold">Demo Video</span>
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {gallery.length > 1 && (
        <div className="flex gap-2 p-3 overflow-x-auto border-t border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A]">
          {gallery.map((url, idx) => {
            const isVid = isVideoMedia(url);
            return (
              <button key={idx} onClick={() => setActiveMediaIndex(idx)}
                className={`relative shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === activeMediaIndex ? 'border-indigo-500 shadow-md shadow-indigo-500/30' : 'border-transparent hover:border-indigo-400/50'
                }`}>
                {isVid ? (
                  <div className="w-full h-full bg-slate-700 flex items-center justify-center">
                    <Play className="w-4 h-4 text-white/80 fill-white/80" />
                  </div>
                ) : (
                  <img src={url} alt={`Media ${idx + 1}`} className="w-full h-full object-cover" onError={() => {}} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Action Panel ──────────────────────────────────────────────────── */
function ActionPanel({ project, purchased, isOwner, buying, onBuyNow }) {
  const zipUrl = normalizeMediaUrl(project?.filesBundleUrl);
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-6 flex flex-col gap-4">
      {/* Price */}
      <div>
        <p className="card-label text-slate-400">Price</p>
        <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">{formatPrice(project?.price)}</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 inline-flex items-center gap-1">
          <Percent className="w-3 h-3" /> {COMMISSION_RATE}% platform commission included
        </p>
      </div>

      {/* Actions */}
      {isOwner && (
        <div className="flex items-center gap-2 text-emerald-500 font-semibold text-sm">
          <CheckCircle className="w-5 h-5" /> Your project
        </div>
      )}
      {purchased && !isOwner && (
        <div className="flex items-center gap-2 text-emerald-500 font-semibold text-sm">
          <CheckCircle className="w-5 h-5" /> Already purchased
        </div>
      )}
      {!isOwner && !purchased && (
        <button onClick={onBuyNow} disabled={buying}
          className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-md shadow-indigo-900/30">
          {buying ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
          {buying ? 'Processing…' : 'Buy Project'}
        </button>
      )}
      {(purchased || isOwner) && zipUrl && (
        <a href={zipUrl} target="_blank" rel="noreferrer"
          className="w-full h-11 rounded-xl bg-emerald-600 hover:brightness-110 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all">
          <Download className="w-4 h-4" /> Download ZIP
        </a>
      )}

      {/* Links divider */}
      {(project?.repoUrl || project?.liveDemoUrl) && (
        <div className="border-t border-slate-100 dark:border-[#2A3446] pt-3 space-y-2">
          {project?.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer"
              className="w-full h-10 rounded-xl border border-slate-200 dark:border-[#2A3446] hover:bg-slate-50 dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-300 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors">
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
      )}
    </div>
  );
}

/* ── Comment List ──────────────────────────────────────────────────── */
function CommentList({ comments, commentText, setCommentText, onAddComment, onReplyToComment, commentReplyDrafts, setCommentReplyDrafts, replyingCommentId, activeReplyCommentId, setActiveReplyCommentId, canReply }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5 flex flex-col h-[520px]">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare className="w-5 h-5 text-indigo-400" />
        <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">Comments</h3>
        <span className="ml-auto text-xs text-slate-400 dark:text-slate-500">{comments.length} total</span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3" style={{ scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
        {comments.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 gap-2 text-sm">
            <MessageSquare className="w-7 h-7 text-slate-300 dark:text-slate-600" />
            <p>No comments yet. Be the first!</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="rounded-xl border border-slate-100 dark:border-[#1F2F4D] bg-slate-50 dark:bg-[#0F172A] p-3">
              <div className="flex items-start gap-2.5">
                <ProfileAvatar userInfo={comment?.authorId} size="w-8 h-8" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{getUserName(comment?.authorId)}</p>
                    <div className="flex items-center gap-2 shrink-0">
                      {canReply && (
                        <button onClick={() => setActiveReplyCommentId(p => (p === comment._id ? '' : comment._id))}
                          className="text-[11px] font-bold text-indigo-500 dark:text-indigo-400 hover:text-indigo-400">Reply</button>
                      )}
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">{fmtDate(comment?.createdAt)}</span>
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">{comment.content}</p>
                </div>
              </div>

              {/* Replies */}
              {Array.isArray(comment?.replies) && comment.replies.length > 0 && (
                <div className="mt-2 ml-10 border-l-2 border-indigo-200 dark:border-indigo-500/30 pl-3 space-y-2">
                  {comment.replies.map((reply) => (
                    <div key={reply._id} className="flex items-start gap-2">
                      <ProfileAvatar userInfo={reply?.authorId} size="w-6 h-6" textSize="text-[10px]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-indigo-600 dark:text-indigo-300">{getUserName(reply?.authorId)}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 break-words">{reply?.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {canReply && activeReplyCommentId === comment._id && (
                <div className="mt-2 ml-10 flex gap-2">
                  <input value={commentReplyDrafts?.[comment._id] || ''} placeholder="Reply…"
                    onChange={(e) => setCommentReplyDrafts(p => ({ ...p, [comment._id]: e.target.value }))}
                    className="flex-1 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#0F172A] text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400" />
                  <button onClick={() => onReplyToComment(comment._id)} disabled={replyingCommentId === comment._id || !(commentReplyDrafts?.[comment._id] || '').trim()}
                    className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold transition-colors">
                    {replyingCommentId === comment._id ? '…' : 'Send'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-[#2A3446] flex gap-2">
        <input value={commentText} onChange={(e) => setCommentText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && onAddComment()}
          placeholder="Ask about features, stack, or support…"
          className="flex-1 h-9 px-3 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
        <button onClick={onAddComment} disabled={!commentText.trim()}
          className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-sm inline-flex items-center gap-1.5 transition-colors">
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ── Review Section ────────────────────────────────────────────────── */
function ReviewSection({ project, reviews, filteredReviews, reviewStats, reviewFilter, setReviewFilter, reviewForm, setReviewForm, submittingReview, submitReview, isOwner, purchased, replyDrafts, setReplyDrafts, replyingReviewId, submitReply }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5">
      {/* Header */}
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
              className={`h-8 px-3.5 rounded-xl text-xs font-bold transition-all ${
                reviewFilter === key
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-900/20'
                  : 'bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#243552]'
              }`}>
              {key === 'ALL' ? 'All' : `${key}★`}
            </button>
          ))}
          {!isOwner && purchased && (
            <button onClick={submitReview} disabled={submittingReview}
              className="h-8 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors ml-1">
              {submittingReview ? <Loader2 className="w-3 h-3 animate-spin" /> : null} Update Review
            </button>
          )}
        </div>
      </div>

      {/* Grid layout: review list left, rating summary right */}
      <div className="grid grid-cols-1 xl:grid-cols-[2fr_0.85fr] gap-5 items-start">
        {/* ── Reviews List (scrollable) ── */}
        <div className="overflow-y-auto pr-1" style={{ maxHeight: '480px', scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
          {/* Write review form (buyer only) */}
          {!isOwner && purchased && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-500/5 p-4 mb-4">
              <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide mb-3">Your Review</p>
              <div className="flex items-center gap-3 mb-3">
                <RatingStars rating={reviewForm.rating} size="w-6 h-6" onRate={(r) => setReviewForm(p => ({ ...p, rating: r }))} />
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{reviewForm.rating}/5 stars</span>
              </div>
              <textarea rows={3} value={reviewForm.reviewText}
                onChange={(e) => setReviewForm(p => ({ ...p, reviewText: e.target.value }))}
                placeholder="Share your experience with this project…"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#0F172A] text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
            </div>
          )}

          {filteredReviews.length === 0 ? (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-sm">No reviews match this filter.</div>
          ) : (
            <div className="space-y-3">
              {filteredReviews.map((review) => (
                <div key={review._id} className="rounded-xl border border-slate-100 dark:border-[#1F2F4D] bg-slate-50 dark:bg-[#0F172A] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <ProfileAvatar userInfo={review?.buyerId} size="w-9 h-9" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{getUserName(review?.buyerId) || 'Verified Buyer'}</p>
                          <RatingStars rating={review.rating} size="w-3.5 h-3.5" />
                        </div>
                        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{review.reviewText || 'Great project.'}</p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{fmtDate(review?.createdAt)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Developer reply */}
                  {review?.developerReply?.text && (
                    <div className="mt-3 ml-11 flex items-start gap-2 pl-3 border-l-2 border-indigo-300 dark:border-indigo-500/40">
                      <ProfileAvatar userInfo={review?.developerReply?.authorId || project?.ownerId} size="w-6 h-6" textSize="text-[10px]" />
                      <div>
                        <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{getUserName(review?.developerReply?.authorId) || 'Owner'}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{review.developerReply.text}</p>
                      </div>
                    </div>
                  )}

                  {/* Reply input for owner */}
                  {isOwner && !review?.developerReply?.text && (
                    <div className="mt-3 flex items-center gap-2">
                      <input value={replyDrafts[review._id] || ''} placeholder="Reply as owner…"
                        onChange={(e) => setReplyDrafts(p => ({ ...p, [review._id]: e.target.value }))}
                        className="flex-1 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#0F172A] text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none" />
                      <button onClick={() => submitReply(review._id)} disabled={replyingReviewId === review._id || !(replyDrafts[review._id] || '').trim()}
                        className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold transition-colors">
                        {replyingReviewId === review._id ? '…' : 'Reply'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Rating Summary (sticky right panel) ── */}
        <div className="rounded-xl border border-slate-100 dark:border-[#1F2F4D] bg-slate-50 dark:bg-[#0F172A] p-5 sticky top-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Rating Summary</h3>
            <span className="text-xs text-slate-400 dark:text-slate-500">{reviewStats.total} reviews</span>
          </div>

          {/* Average big score */}
          <div className="flex items-center gap-3 mb-5">
            <p className="text-[2.5rem] leading-none font-black text-slate-900 dark:text-white tabular-nums">
              {Number(project.ratingAverage || 0).toFixed(1)}
            </p>
            <div>
              <RatingStars rating={project.ratingAverage} size="w-4 h-4" />
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">out of 5</p>
            </div>
          </div>

          {/* Bar chart */}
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
  );
}

/* ── Main Component ────────────────────────────────────────────────── */
export default function MarketplaceDetail() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id;

  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [commentReplyDrafts, setCommentReplyDrafts] = useState({});
  const [replyingCommentId, setReplyingCommentId] = useState('');
  const [activeReplyCommentId, setActiveReplyCommentId] = useState('');
  const [buying, setBuying] = useState(false);
  const [purchased, setPurchased] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, reviewText: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyingReviewId, setReplyingReviewId] = useState('');
  const [reviewFilter, setReviewFilter] = useState('ALL');
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  const loadData = async () => {
    setLoading(true);
    try {
      const [projectRes, reviewRes, commentRes] = await Promise.all([
        marketplaceApi.getProject(projectId),
        marketplaceApi.listReviews(projectId, { limit: 50 }),
        marketplaceApi.listComments(projectId, { limit: 50 }),
      ]);
      const projectData = projectRes?.data || null;
      setProject(projectData);
      setReviews(reviewRes?.data?.items || []);
      setComments(commentRes?.data?.items || []);
      setPurchased(Boolean(projectData?.repoUrl || projectData?.filesBundleUrl));
    } catch {
      setProject(null); setReviews([]); setComments([]); setPurchased(false);
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [projectId]);
  useEffect(() => { setActiveMediaIndex(0); }, [projectId]);

  const gallery = useMemo(() => {
    if (!project) return [];
    return [project.demoVideoUrl, project.thumbnailUrl, ...(project.galleryUrls || [])]
      .map(v => normalizeMediaUrl(v)).filter(Boolean)
      .filter((v, i, a) => a.indexOf(v) === i).slice(0, 8);
  }, [project]);

  const isOwner = String(project?.ownerId?._id || project?.ownerId || '') === String(currentUserId || '');
  const reviewStats = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(r => { const s = Math.min(5, Math.max(1, Math.round(Number(r?.rating || 0)))); counts[s]++; });
    return { counts, total: reviews.length };
  }, [reviews]);
  const filteredReviews = useMemo(() => reviewFilter === 'ALL' ? reviews : reviews.filter(r => Math.round(Number(r?.rating || 0)) === Number(reviewFilter)), [reviews, reviewFilter]);

  const handleBuyNow = async () => {
    if (!user) return alert('Please login to purchase.');
    setBuying(true);
    try {
      const res = await marketplaceApi.createPurchaseOrder(projectId);
      const { orderId, amount, currency, keyId } = res.data;
      openRazorpay({
        orderId, amount, currency, keyId, projectTitle: project?.title, userName: user?.name, userEmail: user?.email,
        onSuccess: async (response) => {
          try { await marketplaceApi.confirmPurchase(projectId, { razorpay_order_id: response.razorpay_order_id, razorpay_payment_id: response.razorpay_payment_id, razorpay_signature: response.razorpay_signature }); await loadData(); }
          catch { alert(`Payment received but confirmation failed. Contact support with payment ID: ${response.razorpay_payment_id}`); }
          finally { setBuying(false); }
        },
        onDismiss: () => setBuying(false),
      });
    } catch (err) { alert(err.message || 'Failed to initiate payment'); setBuying(false); }
  };

  const onAddComment = async () => {
    const text = commentText.trim(); if (!text) return;
    try { await marketplaceApi.addComment(projectId, text); setCommentText(''); const r = await marketplaceApi.listComments(projectId, { limit: 50 }); setComments(r?.data?.items || []); }
    catch { alert('Failed to add comment'); }
  };
  const onReplyToComment = async (commentId) => {
    const text = (commentReplyDrafts[commentId] || '').trim(); if (!text) return;
    setReplyingCommentId(commentId);
    try { await marketplaceApi.replyComment(projectId, commentId, text); setCommentReplyDrafts(p => ({ ...p, [commentId]: '' })); setActiveReplyCommentId(''); const r = await marketplaceApi.listComments(projectId, { limit: 50 }); setComments(r?.data?.items || []); }
    catch { alert('Failed to reply'); } finally { setReplyingCommentId(''); }
  };
  const submitReview = async () => {
    if (!reviewForm.reviewText.trim()) return;
    setSubmittingReview(true);
    try { await marketplaceApi.upsertReview(projectId, { rating: Number(reviewForm.rating), reviewText: reviewForm.reviewText.trim() }); setReviewForm({ rating: 5, reviewText: '' }); const r = await marketplaceApi.listReviews(projectId, { limit: 50 }); setReviews(r?.data?.items || []); }
    catch (err) { alert(err.message || 'Only buyers can submit reviews'); } finally { setSubmittingReview(false); }
  };
  const submitReply = async (reviewId) => {
    const text = (replyDrafts[reviewId] || '').trim(); if (!text) return;
    setReplyingReviewId(reviewId);
    try { await marketplaceApi.replyReview(projectId, reviewId, text); setReplyDrafts(p => ({ ...p, [reviewId]: '' })); const r = await marketplaceApi.listReviews(projectId, { limit: 50 }); setReviews(r?.data?.items || []); }
    catch (err) { alert(err.message || 'Failed to reply'); } finally { setReplyingReviewId(''); }
  };

  if (loading) return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 flex items-center justify-center text-slate-400 gap-2">
      <Loader2 className="w-5 h-5 animate-spin" /> Loading project details…
    </div>
  );
  if (!project) return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 text-center">
      <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Project not found</h3>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* ── Header Info Card ──────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-stretch justify-between gap-6">
          <div className="min-w-0 flex-1 flex flex-col">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 mb-3">
              <Link to="/marketplace/projects" className="hover:text-indigo-500 transition-colors">Marketplace</Link>
              <span>/</span>
              <span className="text-slate-600 dark:text-slate-300 font-medium truncate">{capitalizeFirst(project.title)}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">{capitalizeFirst(project.title || 'Project')}</h1>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-3xl">{project.description || project.shortDescription}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2 mt-auto pt-4">
              {project.status === 'ACTIVE' && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold">Active</span>
              )}
              {project.category && (
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-[#2A3446] text-slate-600 dark:text-slate-300 text-xs font-semibold">{project.category}</span>
              )}
              {project.ownerId && (
                <span className="text-xs text-slate-400 dark:text-slate-500">Owner: <span className="text-slate-600 dark:text-slate-300 font-semibold">{getUserName(project.ownerId)}</span></span>
              )}
              {(project.totalSales || 0) >= 2 && (
                <span className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold inline-flex items-center gap-1">
                  <Award className="w-3 h-3" /> Bestseller
                </span>
              )}
              <div className="flex items-center gap-1">
                <RatingStars rating={project.ratingAverage} size="w-4 h-4" />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{Number(project.ratingAverage || 0).toFixed(1)} ({project.totalSales || 0} sales)</span>
              </div>
            </div>
          </div>
          <ActionPanel project={project} purchased={purchased} isOwner={isOwner} buying={buying} onBuyNow={handleBuyNow} />
        </div>
      </div>

      {/* ── Media + Comments ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_0.85fr] gap-5 items-start">
        <MediaPreview gallery={gallery} activeMediaIndex={activeMediaIndex} setActiveMediaIndex={setActiveMediaIndex} />
        <CommentList
          comments={comments} commentText={commentText} setCommentText={setCommentText}
          onAddComment={onAddComment} onReplyToComment={onReplyToComment}
          commentReplyDrafts={commentReplyDrafts} setCommentReplyDrafts={setCommentReplyDrafts}
          replyingCommentId={replyingCommentId} activeReplyCommentId={activeReplyCommentId}
          setActiveReplyCommentId={setActiveReplyCommentId} canReply={Boolean(user)}
        />
      </div>

      {/* ── Reviews ───────────────────────────────────────────────────── */}
      <ReviewSection
        project={project} reviews={reviews} filteredReviews={filteredReviews}
        reviewStats={reviewStats} reviewFilter={reviewFilter} setReviewFilter={setReviewFilter}
        reviewForm={reviewForm} setReviewForm={setReviewForm}
        submittingReview={submittingReview} submitReview={submitReview}
        isOwner={isOwner} purchased={purchased}
        replyDrafts={replyDrafts} setReplyDrafts={setReplyDrafts}
        replyingReviewId={replyingReviewId} submitReply={submitReply}
      />
    </div>
  );
}
