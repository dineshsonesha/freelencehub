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
import swal from '../../utils/swal';

const COMMISSION_RATE = 10;
const formatPrice = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
const fmtDateShort = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '';

const capitalizeFirst = (v) => { const t = String(v || '').trim(); return t ? t[0].toUpperCase() + t.slice(1) : ''; };
const getInitials = (n) => String(n || '').trim().split(' ').filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('') || 'U';
const getUserName = (u) => { if (!u) return 'User'; if (typeof u === 'string') return u; return u?.name || u?.fullName || u?.username || 'User'; };
const getAvatarValue = (u) => (u && typeof u !== 'string') ? (u?.profilePicture || u?.avatar || u?.profileImage || u?.photoUrl || u?.image || u?.picture || '') : '';
const isVideoMedia = (v) => { const u = String(v || '').toLowerCase(); if (!u) return false; if (u.startsWith('data:video/')) return true; return /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(u); };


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
          className={`${size} transition-colors ${onRate ? 'cursor-pointer' : ''} ${item <= (hover || Math.round(rating)) ? 'text-amber-400 fill-amber-400' : 'text-slate-500 dark:text-slate-600'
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

function MediaPreview({ gallery, activeMediaIndex, setActiveMediaIndex }) {
  const activeMedia = gallery[activeMediaIndex] || '';
  const isVideo = isVideoMedia(activeMedia);
  const liveDemoUrl = ''; // passed from parent if needed

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4 lg:p-6 flex flex-col h-full w-full min-h-0 overflow-hidden">
      <div className="flex flex-col gap-1 mb-6 shrink-0">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Media Preview</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">View project screenshots and video demonstrations</p>
      </div>
      <div className="relative bg-[#000000] rounded-xl overflow-hidden w-full flex-1 flex items-center justify-center shadow-inner min-h-0">
        {activeMedia ? (
          isVideo ? (
            <video key={activeMedia} src={activeMedia} controls autoPlay muted defaultMuted loop
              className="w-full h-full object-contain"
              onError={() => setActiveMediaIndex(p => (p + 1 < gallery.length ? p + 1 : p))} />
          ) : (
            <img src={activeMedia} alt="Project preview"
              className="w-full h-full object-contain"
              onError={() => setActiveMediaIndex(p => (p + 1 < gallery.length ? p + 1 : p))} />
          )
        ) : (
          <div className="flex flex-col items-center justify-center h-full w-full gap-3 text-slate-500 dark:text-slate-600">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/50 flex items-center justify-center">
              <Code2 className="w-8 h-8 text-slate-500" />
            </div>
            <p className="text-sm">No preview available</p>
          </div>
        )}
      </div>
    </div>
  );
}


function ActionPanel({ project, purchased, isOwner, buying, onBuyNow }) {
  const zipUrl = normalizeMediaUrl(project?.filesBundleUrl);
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#1F2F4D] bg-transparent p-6 flex flex-col gap-3 w-full lg:w-[300px] shrink-0">
      <div className="mb-1">
        <p className="text-[2.25rem] leading-none font-black text-[#10B981] tabular-nums tracking-tight">{formatPrice(project?.price)}</p>
      </div>

      {isOwner && (
        <div className="flex items-center gap-2 text-emerald-500 font-medium text-[13px] mb-2">
          <CheckCircle className="w-4 h-4 text-emerald-500" /> Owner access
        </div>
      )}
      {purchased && !isOwner && (
        <div className="flex items-center gap-2 text-emerald-500 font-medium text-[13px] mb-2">
          <CheckCircle className="w-4 h-4 text-emerald-500" /> Already purchased
        </div>
      )}
      {!isOwner && !purchased && (
        <button onClick={onBuyNow} disabled={buying}
          className="w-full h-11 rounded-lg bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors">
          {buying ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
          {buying ? 'Processing…' : 'Buy Project'}
        </button>
      )}
      {(purchased || isOwner) && zipUrl && (
        <a href={zipUrl} target="_blank" rel="noreferrer"
          className="w-full h-11 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors">
          <Download className="w-4 h-4" /> Download ZIP
        </a>
      )}

      {(project?.repoUrl || project?.liveDemoUrl) && (
        <div className="flex flex-col gap-3 mt-1">
          {project?.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer"
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-[#2A3446] hover:bg-slate-50 dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-300 font-semibold text-[13px] inline-flex items-center justify-center gap-2 transition-colors">
              <ExternalLink className="w-4 h-4" /> GitHub Repository
            </a>
          )}
          {project?.liveDemoUrl && (
            <a href={normalizeMediaUrl(project.liveDemoUrl)} target="_blank" rel="noreferrer"
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-[#2A3446] hover:bg-slate-50 dark:hover:bg-[#1E293B] text-slate-700 dark:text-slate-300 font-semibold text-[13px] inline-flex items-center justify-center gap-2 transition-colors">
              <LinkIcon className="w-4 h-4" /> Live Demo
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function CommentList({ comments, commentText, setCommentText, onAddComment, onReplyToComment, commentReplyDrafts, setCommentReplyDrafts, replyingCommentId, activeReplyCommentId, setActiveReplyCommentId, canReply }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-5 lg:p-6 flex flex-col h-full w-full min-h-0 overflow-hidden">
      <div className="flex flex-col gap-1 mb-6 shrink-0">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Comments</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Ask questions about this project</p>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-2 space-y-5" style={{ scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
        {comments.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 gap-2 text-sm">
            <MessageSquare className="w-7 h-7 text-slate-300 dark:text-slate-600" />
            <p>No comments yet. Be the first!</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="bg-transparent">
              <div className="flex items-start gap-3">
                <ProfileAvatar userInfo={comment?.authorId} size="w-8 h-8" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-bold text-slate-900 dark:text-slate-100 truncate">{getUserName(comment?.authorId)}</p>
                    <div className="flex items-center gap-2 shrink-0">
                      {canReply && (
                        <button onClick={() => setActiveReplyCommentId(p => (p === comment._id ? '' : comment._id))}
                          className="text-xs font-semibold text-[#10B981] hover:text-emerald-400 transition-colors">Reply</button>
                      )}
                      <span className="text-xs text-slate-400 dark:text-slate-500">{fmtDate(comment?.createdAt)}</span>
                    </div>
                  </div>
                  <p className="mt-0.5 text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed break-words">{comment.content}</p>
                </div>
              </div>

              {Array.isArray(comment?.replies) && comment.replies.length > 0 && (
                <div className="mt-3 ml-11 pl-3 border-l-2 border-slate-200 dark:border-[#2A3446] space-y-4">
                  {comment.replies.map((reply) => (
                    <div key={reply._id} className="flex items-start gap-2.5">
                      <ProfileAvatar userInfo={reply?.authorId} size="w-6 h-6" textSize="text-[10px]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-bold text-slate-900 dark:text-slate-100">{getUserName(reply?.authorId)}</p>
                        <p className="text-[12px] text-slate-600 dark:text-slate-300 break-words leading-relaxed mt-0.5">{reply?.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {canReply && activeReplyCommentId === comment._id && (
                <div className="mt-3 ml-11 flex gap-2">
                  <input value={commentReplyDrafts?.[comment._id] || ''} placeholder="Reply…"
                    onChange={(e) => setCommentReplyDrafts(p => ({ ...p, [comment._id]: e.target.value }))}
                    className="flex-1 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#2A3446] bg-transparent text-[13px] text-slate-800 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#10B981]" />
                  <button onClick={() => onReplyToComment(comment._id)} disabled={replyingCommentId === comment._id || !(commentReplyDrafts?.[comment._id] || '').trim()}
                    className="h-8 px-3.5 rounded-lg bg-[#10B981] hover:bg-[#059669] disabled:opacity-40 text-white text-[12px] font-bold transition-colors shadow-sm shrink-0">
                    {replyingCommentId === comment._id ? '…' : 'Send'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="mt-4 flex gap-2 w-full pt-2 shrink-0 border-t border-slate-100 dark:border-[#1F2F4D]">
        <input value={commentText} onChange={(e) => setCommentText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && onAddComment()}
          placeholder="Ask about features, stack, suppor"
          className="flex-1 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#2A3446] bg-transparent text-[13px] text-slate-800 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#10B981]" />
        <button onClick={onAddComment} disabled={!commentText.trim()}
          className="h-8 px-4 rounded-lg bg-[#10B981] hover:bg-[#059669] disabled:opacity-40 text-white font-bold text-[12px] inline-flex items-center gap-1.5 transition-colors shrink-0">
          <Send className="w-3.5 h-3.5" /> Send
        </button>
      </div>
    </div>
  );
}

function ReviewSection({ project, reviews, filteredReviews, reviewStats, reviewFilter, setReviewFilter, reviewForm, setReviewForm, submittingReview, submitReview, isOwner, purchased, replyDrafts, setReplyDrafts, replyingReviewId, submitReply }) {
  const [showReviewForm, setShowReviewForm] = useState(false);

  const handleReviewSubmit = async () => {
    await submitReview();
    setShowReviewForm(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#1F2F4D] bg-white dark:bg-[#0B1120] p-6 lg:p-7">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-1">Reviews</h2>
          <p className="text-[13px] text-slate-500 dark:text-slate-400">{reviewStats.total} reviews · {Number(project.ratingAverage || 0).toFixed(1)} average</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['ALL', '5', '4', '3', '2', '1'].map((key) => (
            <button key={key} onClick={() => setReviewFilter(key)}
              className={`h-8 px-4 rounded-xl text-xs font-bold transition-all ${reviewFilter === key
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-900/20'
                : 'bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#2A3446]'
                }`}>
              {key === 'ALL' ? 'All' : `${key}★`}
            </button>
          ))}
          {!isOwner && purchased && (
            <button onClick={() => setShowReviewForm(!showReviewForm)} disabled={submittingReview}
              className={`h-8 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ml-2 ${showReviewForm ? 'bg-[#475569] hover:bg-slate-500 text-white' : 'bg-[#5B45F2] hover:bg-indigo-500 text-white disabled:opacity-60'}`}>
              {showReviewForm ? 'Cancel' : (reviewForm?.rating > 0 ? 'Update Review' : 'Write Review')}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[2fr_0.85fr] gap-6 items-start">
        <div className="overflow-y-auto pr-2" style={{ maxHeight: '600px', scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>

          {!isOwner && purchased && showReviewForm && (
            <div className="rounded-xl border border-slate-200 dark:border-[#1F2F4D] bg-transparent p-4 mb-4 shrink-0">
              {reviewForm?.rating > 0 && reviewForm?.reviewText ? (
                <>
                  <p className="text-[14px] font-bold text-slate-900 dark:text-slate-100 mb-3">Update your review</p>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                      <select value={reviewForm.rating} onChange={(e) => setReviewForm(p => ({ ...p, rating: Number(e.target.value) }))}
                        className="h-8 pl-3 pr-8 rounded-lg border border-slate-200 dark:border-[#2A3446] bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none appearance-none cursor-pointer">
                        {[5, 4, 3, 2, 1].map(n => <option key={n} value={n} className="bg-[#0B1120]">{n} Star</option>)}
                      </select>
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 pointer-events-none">▼</span>
                    </div>
                    <button onClick={handleReviewSubmit} disabled={submittingReview}
                      className="h-8 px-4 rounded-lg bg-[#5B45F2] hover:bg-indigo-500 disabled:opacity-60 text-white text-[12px] font-bold inline-flex items-center gap-2 transition-colors">
                      {submittingReview ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                      Update Review
                    </button>
                  </div>
                  <textarea rows={2} value={reviewForm.reviewText}
                    onChange={(e) => setReviewForm(p => ({ ...p, reviewText: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg border border-indigo-500 bg-transparent text-[13.5px] text-slate-800 dark:text-slate-200 placeholder-slate-500 resize-none focus:outline-none" />
                </>
              ) : (
                <>
                  <p className="text-[11px] font-bold text-indigo-500 uppercase tracking-wider mb-4">Your Review</p>
                  <div className="flex items-center gap-3 mb-4">
                    <RatingStars rating={reviewForm.rating} size="w-5 h-5" onRate={(r) => setReviewForm(p => ({ ...p, rating: r }))} />
                    <span className="text-[13px] font-bold text-slate-700 dark:text-slate-200">{reviewForm.rating}/5 stars</span>
                  </div>
                  <textarea rows={2} value={reviewForm.reviewText}
                    onChange={(e) => setReviewForm(p => ({ ...p, reviewText: e.target.value }))}
                    placeholder="Share your experience with this project…"
                    className="w-full px-4 py-2.5 rounded-lg border border-indigo-500/20 focus:border-[#5B45F2] bg-transparent text-[13.5px] text-slate-800 dark:text-slate-200 placeholder-slate-500 resize-none outline-none transition-colors mb-3" />
                  <div className="flex justify-end">
                    <button onClick={handleReviewSubmit} disabled={submittingReview || !reviewForm.rating}
                      className="h-8 px-4 rounded-lg bg-[#5B45F2] hover:bg-indigo-500 disabled:opacity-60 text-white text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors">
                      {submittingReview ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      Submit Review
                    </button>
                  </div>
                </>
              )}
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
                      <ProfileAvatar userInfo={review.buyerId} size="w-9 h-9" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{getUserName(review.buyerId) || 'Verified Buyer'}</p>
                            <span className="text-[11px] text-slate-500">{fmtDate(review.createdAt)}</span>
                          </div>
                          <RatingStars rating={review.rating} size="w-3.5 h-3.5" />
                        </div>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{review.reviewText || 'Great project.'}</p>
                      </div>
                    </div>
                  </div>

                  {review?.developerReply?.text && (
                    <div className="mt-2 ml-11 flex items-start gap-2 pl-3 border-l-[2.5px] border-indigo-200 dark:border-indigo-500/40">
                      <ProfileAvatar userInfo={review?.developerReply?.repliedBy || project?.ownerId} size="w-6 h-6" textSize="text-[10px]" />
                      <div>
                        <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {review?.developerReply?.repliedBy ? getUserName(review.developerReply.repliedBy) : (getUserName(project?.ownerId) || 'Owner')}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{review.developerReply.text}</p>
                      </div>
                    </div>
                  )}

                  {isOwner && (
                    <div className="mt-3 ml-11">
                      <div className="flex items-center gap-2">
                        <input
                          value={replyDrafts[review._id] !== undefined ? replyDrafts[review._id] : (review?.developerReply?.text || '')}
                          placeholder={review?.developerReply?.text ? "Update your reply…" : "Reply to this review as owner…"}
                          onChange={(e) => setReplyDrafts(p => ({ ...p, [review._id]: e.target.value }))}
                          className="flex-1 h-8 px-3 rounded-md border border-emerald-500/40 bg-transparent text-[12px] text-slate-800 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#10B981]" />
                        <button onClick={() => submitReply(review._id)} disabled={replyingReviewId === review._id || !(replyDrafts[review._id] !== undefined ? replyDrafts[review._id] : (review?.developerReply?.text || '')).trim()}
                          className="h-8 px-4 rounded-md bg-[#10B981] hover:bg-emerald-500 disabled:opacity-60 text-white text-[12px] font-bold transition-colors shrink-0">
                          {replyingReviewId === review._id ? '…' : (review?.developerReply?.text ? 'Update' : 'Reply')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-[#1F2F4D] bg-white dark:bg-[#111827] p-6 lg:p-7 sticky top-4">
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
  );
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

      const allReviews = reviewRes?.data?.items || [];
      setReviews(allReviews);

      const myReview = allReviews.find(r => String(r?.buyerId?._id || r?.buyerId) === String(currentUserId || ''));
      if (myReview) {
        setReviewForm({ rating: myReview.rating || 5, reviewText: myReview.reviewText || '' });
      }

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
    if (!user) return swal.error('Login required', 'Please login to purchase.');
    setBuying(true);
    try {
      const res = await marketplaceApi.createPurchaseOrder(projectId);
      const { orderId, amount, currency, keyId } = res.data;
      openRazorpay({
        orderId, amount, currency, keyId, projectTitle: project?.title, userName: user?.name, userEmail: user?.email,
        onSuccess: async (response) => {
          try { await marketplaceApi.confirmPurchase(projectId, { razorpay_order_id: response.razorpay_order_id, razorpay_payment_id: response.razorpay_payment_id, razorpay_signature: response.razorpay_signature }); await loadData(); }
          catch { swal.error('Confirmation failed', `Payment received but confirmation failed. Contact support with payment ID: ${response.razorpay_payment_id}`); }
          finally { setBuying(false); }
        },
        onDismiss: () => setBuying(false),
      });
    } catch (err) { swal.error('Payment failed', err.message || 'Failed to initiate payment'); setBuying(false); }
  };

  const onAddComment = async () => {
    const text = commentText.trim(); if (!text) return;
    try { await marketplaceApi.addComment(projectId, text); setCommentText(''); const r = await marketplaceApi.listComments(projectId, { limit: 50 }); setComments(r?.data?.items || []); }
    catch { swal.error('Action failed', 'Failed to add comment'); }
  };
  const onReplyToComment = async (commentId) => {
    const text = (commentReplyDrafts[commentId] || '').trim(); if (!text) return;
    setReplyingCommentId(commentId);
    try { await marketplaceApi.replyComment(projectId, commentId, text); setCommentReplyDrafts(p => ({ ...p, [commentId]: '' })); setActiveReplyCommentId(''); const r = await marketplaceApi.listComments(projectId, { limit: 50 }); setComments(r?.data?.items || []); }
    catch { swal.error('Action failed', 'Failed to reply'); } finally { setReplyingCommentId(''); }
  };
  const submitReview = async () => {
    if (!reviewForm.reviewText.trim()) return;
    setSubmittingReview(true);
    try { await marketplaceApi.upsertReview(projectId, { rating: Number(reviewForm.rating), reviewText: reviewForm.reviewText.trim() }); setReviewForm({ rating: 5, reviewText: '' }); const r = await marketplaceApi.listReviews(projectId, { limit: 50 }); setReviews(r?.data?.items || []); }
    catch (err) { swal.error('Action failed', err.message || 'Only buyers can submit reviews'); } finally { setSubmittingReview(false); }
  };
  const submitReply = async (reviewId) => {
    const text = (replyDrafts[reviewId] || '').trim(); if (!text) return;
    setReplyingReviewId(reviewId);
    try { await marketplaceApi.replyReview(projectId, reviewId, text); setReplyDrafts(p => ({ ...p, [reviewId]: '' })); const r = await marketplaceApi.listReviews(projectId, { limit: 50 }); setReviews(r?.data?.items || []); }
    catch (err) { swal.error('Action failed', err.message || 'Failed to reply'); } finally { setReplyingReviewId(''); }
  };

  if (loading) return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-6 lg:p-7 animate-pulse">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12">
          <div className="min-w-0 flex-1 flex flex-col pt-2 w-full">
            <div className="h-8 bg-slate-200 dark:bg-[#1E293B] rounded-lg w-3/4 mb-4" />
            <div className="flex items-center gap-2 mb-4 mt-1">
              <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-[#1E293B]" />
              <div className="h-4 bg-slate-200 dark:bg-[#1E293B] rounded w-24" />
            </div>
            <div className="space-y-2 mb-6">
              <div className="h-3.5 bg-slate-200 dark:bg-[#1E293B] rounded w-full" />
              <div className="h-3.5 bg-slate-200 dark:bg-[#1E293B] rounded w-5/6" />
              <div className="h-3.5 bg-slate-200 dark:bg-[#1E293B] rounded w-4/6" />
            </div>
            <div className="flex flex-wrap gap-2 mb-8">
              {[1, 2, 3].map(i => <div key={i} className="h-6 w-16 bg-slate-200 dark:bg-[#1E293B] rounded-md" />)}
            </div>
            <div className="flex gap-4 mt-auto pt-6">
              <div className="h-8 w-24 bg-slate-200 dark:bg-[#1E293B] rounded-full" />
              <div className="h-8 w-32 bg-slate-200 dark:bg-[#1E293B] rounded-full" />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-[#1F2F4D] p-6 flex flex-col gap-4 w-full lg:w-[300px] shrink-0">
            <div className="h-10 bg-slate-200 dark:bg-[#1E293B] rounded w-1/3 mb-2" />
            <div className="h-11 bg-slate-200 dark:bg-[#1E293B] rounded-lg w-full" />
            <div className="h-10 bg-slate-200 dark:bg-[#1E293B] rounded-lg w-full" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-[1.9fr_1fr] gap-5 items-stretch min-h-[500px] xl:h-[580px] animate-pulse">
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4 lg:p-6 flex flex-col h-full">
          <div className="h-6 bg-slate-200 dark:bg-[#1E293B] rounded w-1/4 mb-2" />
          <div className="h-4 bg-slate-200 dark:bg-[#1E293B] rounded w-1/3 mb-6" />
          <div className="flex-1 rounded-xl bg-slate-100 dark:bg-[#0F172A] w-full" />
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4 lg:p-6 flex flex-col h-full">
          <div className="h-6 bg-slate-200 dark:bg-[#1E293B] rounded w-1/4 mb-2" />
          <div className="h-4 bg-slate-200 dark:bg-[#1E293B] rounded w-1/3 mb-6" />
          <div className="space-y-6 flex-1 mt-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-[#1E293B] shrink-0" />
                <div className="space-y-2 flex-1 pt-1.5">
                  <div className="h-3 bg-slate-200 dark:bg-[#1E293B] rounded w-1/3" />
                  <div className="h-3 bg-slate-200 dark:bg-[#1E293B] rounded w-[90%]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
  if (!project) return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 text-center">
      <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Project not found</h3>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-6 lg:p-7">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12">
          <div className="min-w-0 flex-1 flex flex-col pt-2">
            <h1 className="text-sm lg:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight mb-2 tracking-tight">
              <span>{capitalizeFirst(project.title || 'Project')}</span>
            </h1>
            {!isOwner && project.ownerId && (
              <div className="flex items-center gap-2 mb-2">
                <span className="text-slate-400 dark:text-slate-500">Owner:</span>{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-300">{getUserName(project.ownerId)}</span>
              </div>
            )}
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mb-3">
              {project.description || project.shortDescription}
            </p>
            {project.techStack?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tag) => (
                  <span key={tag} className="text-[11px] px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-700/60 text-indigo-700 dark:text-indigo-200 font-medium shadow-sm">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-col items-start gap-3 mt-auto pt-6">
              <div className="flex flex-wrap items-center gap-3">
                {project.category && (
                  <span className="px-3.5 py-[5px] rounded-full border border-slate-200 dark:border-[#1F2F4D] text-slate-700 dark:text-slate-400 text-sm font-semibold bg-transparent">
                    {project.category}
                  </span>
                )}

                <div className="flex items-center gap-1.5 px-3 py-[5px] rounded-full border border-slate-200 dark:border-[#1F2F4D] bg-transparent">
                  <RatingStars rating={project.ratingAverage} size="w-[12px] h-[12px]" />
                  <span className="text-sm text-slate-500 dark:text-slate-400 font-medium ml-1.5">{Number(project.ratingAverage || 0).toFixed(1)}</span>
                  <span className="text-sm text-slate-500 dark:text-slate-500 font-medium mx-0.5">{project.totalSales || 0} sales</span>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-emerald-400/80 dark:border-[#064E3B] bg-emerald-200/70 dark:bg-[#064E3B]/40 text-emerald-800 dark:text-[#10b981] text-[13px] font-extrabold">
                <span>{COMMISSION_RATE}% Platform Commission</span>
              </div>
            </div>
          </div>

          <ActionPanel project={project} purchased={purchased} isOwner={isOwner} buying={buying} onBuyNow={handleBuyNow} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.9fr_1fr] gap-5 items-stretch min-h-[500px] xl:h-[580px]">
        <MediaPreview gallery={gallery} activeMediaIndex={activeMediaIndex} setActiveMediaIndex={setActiveMediaIndex} />
        <CommentList
          comments={comments} commentText={commentText} setCommentText={setCommentText}
          onAddComment={onAddComment} onReplyToComment={onReplyToComment}
          commentReplyDrafts={commentReplyDrafts} setCommentReplyDrafts={setCommentReplyDrafts}
          replyingCommentId={replyingCommentId} activeReplyCommentId={activeReplyCommentId}
          setActiveReplyCommentId={setActiveReplyCommentId} canReply={Boolean(user)}
        />
      </div>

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
