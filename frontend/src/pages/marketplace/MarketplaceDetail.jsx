import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  CheckCircle,
  Download,
  ExternalLink,
  Link as LinkIcon,
  Loader2,
  MessageSquare,
  Percent,
  Send,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { buildMediaCandidates, normalizeMediaUrl } from '../../utils/mediaUrl';

const COMMISSION_RATE = 10;

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const capitalizeFirst = (value) => {
  const text = String(value || '').trim();
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const getInitials = (name) => {
  const value = String(name || '').trim();
  if (!value) return 'U';
  return value
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('');
};

const getUserName = (userInfo) => {
  if (!userInfo) return 'User';
  if (typeof userInfo === 'string') return userInfo;
  return userInfo?.name || userInfo?.fullName || userInfo?.username || 'User';
};

const getAvatarValue = (userInfo) => {
  if (!userInfo || typeof userInfo === 'string') return '';
  return userInfo?.profilePicture
    || userInfo?.avatar
    || userInfo?.profileImage
    || userInfo?.photoUrl
    || userInfo?.image
    || userInfo?.picture
    || '';
};

const widthClassByPercent = (percent) => {
  if (percent <= 0) return 'w-0';
  if (percent <= 10) return 'w-1/12';
  if (percent <= 20) return 'w-2/12';
  if (percent <= 30) return 'w-3/12';
  if (percent <= 40) return 'w-4/12';
  if (percent <= 50) return 'w-1/2';
  if (percent <= 60) return 'w-7/12';
  if (percent <= 70) return 'w-8/12';
  if (percent <= 80) return 'w-9/12';
  if (percent <= 90) return 'w-10/12';
  return 'w-11/12';
};

const isVideoMedia = (value) => {
  const url = String(value || '').toLowerCase();
  if (!url) return false;
  if (url.startsWith('data:video/')) return true;
  return /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(url);
};

function RatingStars({ rating = 0, size = 'w-3.5 h-3.5' }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((item) => (
        <Star
          key={item}
          className={`${size} ${item <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-500'}`}
        />
      ))}
    </div>
  );
}

function ProfileAvatar({ userInfo, size = 'w-9 h-9', textSize = 'text-xs' }) {
  const avatarSources = useMemo(() => buildMediaCandidates(getAvatarValue(userInfo)), [userInfo]);
  const [avatarIndex, setAvatarIndex] = useState(0);
  const name = getUserName(userInfo);
  const avatar = avatarSources[avatarIndex] || '';

  useEffect(() => {
    setAvatarIndex(0);
  }, [avatarSources]);

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className={`${size} rounded-full object-cover border border-white/10 shrink-0`}
        onError={() => {
          setAvatarIndex((prev) => (prev + 1 < avatarSources.length ? prev + 1 : avatarSources.length));
        }}
      />
    );
  }

  return (
    <div className={`${size} rounded-full bg-[#1d2d4f] border border-white/10 shrink-0 flex items-center justify-center ${textSize} font-bold text-slate-200`}>
      {getInitials(name)}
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
    handler(response) {
      onSuccess(response);
    },
    prefill: { name: userName || '', email: userEmail || '' },
    theme: { color: '#6366f1' },
    modal: { ondismiss: onDismiss },
  };
  const rzp = new window.Razorpay(options);
  rzp.open();
}

function ActionPanel({ project, purchased, isOwner, buying, onBuyNow }) {
  const zipUrl = normalizeMediaUrl(project?.filesBundleUrl);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0f1a35] p-6 w-full lg:w-[430px] shrink-0 h-full flex flex-col">
      <p className="text-2xl leading-none font-extrabold text-emerald-400">{formatPrice(project?.price)}</p>

      {(purchased || isOwner) ? (
        <div className="mt-4 inline-flex items-center gap-2 text-emerald-400 font-semibold text-sm">
          <CheckCircle className="w-5 h-5" /> Owner access
        </div>
      ) : null}

      {!isOwner && !purchased ? (
        <button
          onClick={onBuyNow}
          disabled={buying}
          className="mt-5 w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all duration-200 inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {buying ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
          {buying ? 'Processing...' : 'Buy Project'}
        </button>
      ) : null}

      {(purchased || isOwner) && zipUrl ? (
        <a
          href={zipUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 w-full h-11 rounded-xl bg-emerald-600 hover:brightness-110 text-white font-semibold text-sm transition-all duration-200 inline-flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" /> Download ZIP
        </a>
      ) : null}

      {(project?.repoUrl || project?.liveDemoUrl) ? (
        <div className="mt-auto pt-3 space-y-3">
          {project?.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full h-11 rounded-xl border border-white/10 hover:bg-white/5 text-slate-200 font-semibold text-sm transition-all duration-200 inline-flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-4 h-4" /> GitHub Repository
            </a>
          ) : null}

          {project?.liveDemoUrl ? (
            <a
              href={normalizeMediaUrl(project.liveDemoUrl)}
              target="_blank"
              rel="noreferrer"
              className="w-full h-11 rounded-xl border border-white/10 hover:bg-white/5 text-slate-200 font-semibold text-sm transition-all duration-200 inline-flex items-center justify-center gap-2"
            >
              <LinkIcon className="w-4 h-4" /> Live Demo
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function ProjectCard({ project, purchased, isOwner, buying, onBuyNow, commissionRate }) {
  return (
    <section className="rounded-[20px] border border-white/10 bg-[#101d38] p-7 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] transition-all duration-200">
      <div className="flex flex-col lg:flex-row items-start lg:items-stretch justify-between gap-8">
        <div className="min-w-0 flex-1 flex flex-col">
          <h1 className="text-3xl font-extrabold text-white leading-tight">{capitalizeFirst(project?.title || 'Project')}</h1>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-[900px] whitespace-pre-line">
            {project?.description || project?.shortDescription}
          </p>

          <div className="mt-4 lg:mt-auto">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full border border-white/10 bg-[#0e1a35] text-slate-200 text-xs font-semibold">{capitalizeFirst(project?.category || 'General')}</span>
              <span className="px-3 py-1 rounded-md border border-white/10 bg-[#0e1a35] inline-flex items-center gap-2">
                <RatingStars rating={project?.ratingAverage} size="w-4 h-4" />
                <span className="text-xs font-semibold text-slate-300">{Number(project?.ratingAverage || 0).toFixed(1)}</span>
                <span className="text-xs font-semibold text-slate-300">{project?.totalSales || 0} sales</span>
              </span>
            </div>

            <div className="mt-2.5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-semibold">
              <Percent className="w-4 h-4" /> {commissionRate}% Platform Commission
            </div>
          </div>
        </div>

        <ActionPanel
          project={project}
          purchased={purchased}
          isOwner={isOwner}
          buying={buying}
          onBuyNow={onBuyNow}
        />
      </div>
    </section>
  );
}

function CommentList({
  comments,
  commentText,
  setCommentText,
  onAddComment,
  onReplyToComment,
  commentReplyDrafts,
  setCommentReplyDrafts,
  replyingCommentId,
  activeReplyCommentId,
  setActiveReplyCommentId,
  canReply,
}) {
  return (
    <aside className="rounded-[20px] border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#101d38] p-5 h-[560px] flex flex-col">
      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-none">Comments</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Ask questions about this project</p>

      <div className="mt-3 flex-1 min-h-0 overflow-y-auto pr-3 pb-2">
        {comments.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400">
            <MessageSquare className="w-6 h-6 mb-2" />
            No comments yet
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="py-3 border-b border-slate-200 dark:border-white/10 last:border-b-0">
              <div className="flex items-start gap-2.5">
                <ProfileAvatar userInfo={comment?.authorId} size="w-8 h-8" />
                <div className="min-w-0 flex-1 pr-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm leading-tight font-semibold text-slate-900 dark:text-slate-100 truncate">{getUserName(comment?.authorId)}</p>
                    <div className="flex items-center gap-2.5 shrink-0">
                      {canReply ? (
                        <button
                          onClick={() => setActiveReplyCommentId((prev) => (prev === comment._id ? '' : comment._id))}
                          className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:brightness-110"
                        >
                          Reply
                        </button>
                      ) : null}
                      <span className="text-xs text-slate-500 dark:text-slate-500">
                        {comment?.createdAt ? new Date(comment.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : ''}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200 break-words">{comment.content}</div>
                </div>
              </div>

              {Array.isArray(comment?.replies) && comment.replies.length > 0 ? (
                <div className="mt-1 ml-10 border-l border-emerald-400/55">
                  {comment.replies.map((reply) => (
                    <div key={reply._id} className="pl-3">
                      <div className="flex items-start gap-2">
                        <ProfileAvatar userInfo={reply?.authorId} size="w-6 h-6" textSize="text-[10px]" />
                        <div className="min-w-0 flex-1 pr-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm leading-tight font-semibold text-emerald-700 dark:text-emerald-200 truncate">{getUserName(reply?.authorId)}</p>
                            <span className="text-xs text-slate-500 dark:text-slate-500 shrink-0">
                              {reply?.createdAt ? new Date(reply.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : ''}
                            </span>
                          </div>
                          <div className="mt-0 text-sm leading-relaxed text-slate-700 dark:text-slate-200 break-words">{reply?.content}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {canReply && activeReplyCommentId === comment._id ? (
                <div className="mt-2.5 ml-10 flex items-center gap-2">
                  <input
                    value={commentReplyDrafts?.[comment._id] || ''}
                    onChange={(event) => setCommentReplyDrafts((prev) => ({ ...prev, [comment._id]: event.target.value }))}
                    placeholder="Reply as owner..."
                    className="flex-1 h-8 px-2 rounded-xl border border-emerald-500/45 bg-white dark:bg-[#0b152d] text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-500"
                  />
                  <button
                    onClick={() => onReplyToComment(comment._id)}
                    disabled={replyingCommentId === comment._id || !(commentReplyDrafts?.[comment._id] || '').trim()}
                    className="h-8 px-2 rounded-xl bg-emerald-600 hover:brightness-110 disabled:opacity-60 text-white text-sm font-semibold shadow-[0_0_0_1px_rgba(16,185,129,0.35)]"
                  >
                    {replyingCommentId === comment._id ? 'Saving...' : 'Send'}
                  </button>
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 px-1 pb-1">
        <div className="flex items-center gap-2">
          <input
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && !event.shiftKey && onAddComment()}
            placeholder="Ask about features, stack, support"
            className="flex-1 h-9 px-4 rounded-2xl bg-white dark:bg-[#0d1a34] border border-slate-300 dark:border-white/10 text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-500"
          />
          <button
            onClick={onAddComment}
            disabled={!commentText.trim()}
            className="h-9 px-5 rounded-2xl bg-emerald-600 hover:brightness-110 disabled:opacity-40 text-white font-semibold text-sm inline-flex items-center gap-1.5 transition-all duration-200 shadow-[0_0_0_1px_rgba(16,185,129,0.35)]"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </div>
      </div>
    </aside>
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

  useEffect(() => {
    loadData();
  }, [projectId]);

  useEffect(() => {
    if (!project) return;
    console.log('Marketplace media from backend:', {
      demoVideoUrl: project?.demoVideoUrl,
      thumbnailUrl: project?.thumbnailUrl,
      galleryUrls: project?.galleryUrls,
      liveDemoUrl: project?.liveDemoUrl,
      filesBundleUrl: project?.filesBundleUrl,
    });
  }, [project]);

  const gallery = useMemo(() => {
    if (!project) return [];
    return [project.demoVideoUrl, project.thumbnailUrl, ...(project.galleryUrls || [])]
      .map((value) => normalizeMediaUrl(value))
      .filter(Boolean)
      .filter((value, index, list) => list.indexOf(value) === index)
      .slice(0, 8);
  }, [project]);

  useEffect(() => {
    setActiveMediaIndex(0);
  }, [gallery]);

  const isOwner = String(project?.ownerId?._id || project?.ownerId || '') === String(currentUserId || '');

  const reviewStats = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    (reviews || []).forEach((review) => {
      const score = Math.min(5, Math.max(1, Math.round(Number(review?.rating || 0))));
      counts[score] += 1;
    });
    const total = reviews.length;
    return { counts, total };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (reviewFilter === 'ALL') return reviews;
    const score = Number(reviewFilter);
    return reviews.filter((review) => Math.round(Number(review?.rating || 0)) === score);
  }, [reviews, reviewFilter]);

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


  const onReplyToComment = async (commentId) => {
    const text = (commentReplyDrafts[commentId] || '').trim();
    if (!text) return;

    setReplyingCommentId(commentId);
    try {
      await marketplaceApi.replyComment(projectId, commentId, text);
      setCommentReplyDrafts((prev) => ({ ...prev, [commentId]: '' }));
      setActiveReplyCommentId('');
      const commentRes = await marketplaceApi.listComments(projectId, { limit: 20 });
      setComments(commentRes?.data?.items || []);
    } catch {
      alert('Failed to reply to comment');
    } finally {
      setReplyingCommentId('');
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
      <div className="rounded-2xl border border-white/10 bg-[#101d38] p-10 flex items-center justify-center text-slate-300">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading project details...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#101d38] p-10 text-center">
        <h3 className="text-base font-bold text-white">Project not found</h3>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <ProjectCard
        project={project}
        purchased={purchased}
        isOwner={isOwner}
        buying={buying}
        onBuyNow={handleBuyNow}
        commissionRate={COMMISSION_RATE}
      />

      <section className="grid grid-cols-1 xl:grid-cols-[2fr_0.95fr] gap-5 items-stretch min-h-[560px]">
        <div className="rounded-[20px] border border-white/10 bg-[#101d38] p-4 h-full hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] transition-all duration-200">
          <div className="rounded-2xl border border-white/10 bg-black overflow-hidden h-full">
            {gallery[activeMediaIndex] ? (
              isVideoMedia(gallery[activeMediaIndex]) ? (
                <video
                  src={gallery[activeMediaIndex]}
                  controls
                  className="w-full h-full min-h-[520px] object-cover"
                  onError={() => setActiveMediaIndex((prev) => (prev + 1 < gallery.length ? prev + 1 : prev))}
                />
              ) : (
                <img
                  src={gallery[activeMediaIndex]}
                  alt="Project preview"
                  className="w-full h-full min-h-[520px] object-cover"
                  onError={() => setActiveMediaIndex((prev) => (prev + 1 < gallery.length ? prev + 1 : prev))}
                />
              )
            ) : (
              <div className="w-full h-full min-h-[520px] flex items-center justify-center text-slate-500">Project preview not available</div>
            )}
          </div>
        </div>

        <CommentList
          comments={comments}
          commentText={commentText}
          setCommentText={setCommentText}
          onAddComment={onAddComment}
          onReplyToComment={onReplyToComment}
          commentReplyDrafts={commentReplyDrafts}
          setCommentReplyDrafts={setCommentReplyDrafts}
          replyingCommentId={replyingCommentId}
          activeReplyCommentId={activeReplyCommentId}
          setActiveReplyCommentId={setActiveReplyCommentId}
          canReply={Boolean(user)}
        />
      </section>

      <section className="rounded-[20px] border border-white/10 bg-[#101d38] p-4 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] transition-all duration-200">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-white">Reviews</h2>
            <p className="text-xs text-slate-400 mt-1">{reviewStats.total} reviews · {Number(project.ratingAverage || 0).toFixed(1)} average</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {['ALL', '5', '4', '3', '2', '1'].map((key) => (
              <button
                key={key}
                onClick={() => setReviewFilter(key)}
                className={`h-8 px-4 rounded-xl text-xs font-bold transition-all duration-200 ${reviewFilter === key ? 'bg-emerald-500 text-white' : 'bg-[#1e2b47] text-slate-300 hover:brightness-110'}`}
              >
                {key === 'ALL' ? 'All' : `${key}★`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 xl:grid-cols-[2fr_0.9fr] gap-5 items-stretch">
          <div className="space-y-3">
            {!isOwner && purchased ? (
              <div className="rounded-xl border border-white/10 bg-[#0d1a34] p-3">
                <p className="text-xs font-semibold text-slate-300 mb-2">Update your review</p>
                <div className="flex items-center gap-2 mb-2">
                  <select
                    value={reviewForm.rating}
                    onChange={(event) => setReviewForm((prev) => ({ ...prev, rating: Number(event.target.value) }))}
                    className="h-9 px-3 rounded-lg border border-white/10 bg-[#0b152d] text-xs text-slate-200"
                  >
                    {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} Star</option>)}
                  </select>
                  <button
                    onClick={submitReview}
                    disabled={submittingReview}
                    className="h-9 px-4 rounded-lg bg-indigo-600 hover:brightness-110 disabled:opacity-60 text-white text-sm font-semibold"
                  >
                    {submittingReview ? 'Saving...' : 'Update Review'}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={reviewForm.reviewText}
                  onChange={(event) => setReviewForm((prev) => ({ ...prev, reviewText: event.target.value }))}
                  placeholder="Share your experience"
                  className="w-full px-3 py-2 rounded-lg border border-white/10 bg-[#0b152d] text-sm text-slate-200 placeholder:text-slate-500"
                />
              </div>
            ) : null}

            {filteredReviews.length === 0 ? (
              <p className="text-xs text-slate-400">No reviews in this filter.</p>
            ) : (
              filteredReviews.map((review) => (
                <div key={review._id} className="rounded-xl border border-white/10 bg-[#0d1a34] p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2 min-w-0">
                      <ProfileAvatar userInfo={review?.buyerId} size="w-9 h-9" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-100 truncate">{getUserName(review?.buyerId) || 'Verified Buyer'}</p>
                        <p className="mt-1 text-sm text-slate-300 leading-relaxed">{review.reviewText || 'Great project.'}</p>
                      </div>
                    </div>
                    <RatingStars rating={review.rating} size="w-4 h-4" />
                  </div>

                  {review?.developerReply?.text ? (
                    <div className="mt-2.5 ml-11 pl-3 border-l-2 border-emerald-500/50">
                      <p className="text-sm font-semibold text-emerald-200">Owner Reply</p>
                      <p className="mt-0.5 text-sm text-emerald-100">{review.developerReply.text}</p>
                    </div>
                  ) : null}

                  {isOwner ? (
                    <div className="mt-2.5 flex items-center gap-2">
                      <input
                        value={replyDrafts[review._id] || ''}
                        onChange={(event) => setReplyDrafts((prev) => ({ ...prev, [review._id]: event.target.value }))}
                        placeholder="Reply as owner..."
                        className="flex-1 h-9 px-3 rounded-lg border border-white/10 bg-[#0b152d] text-sm text-slate-200 placeholder:text-slate-500"
                      />
                      <button
                        onClick={() => submitReply(review._id)}
                        disabled={replyingReviewId === review._id}
                        className="h-9 px-4 rounded-lg bg-emerald-600 hover:brightness-110 disabled:opacity-60 text-white text-sm font-semibold"
                      >
                        {replyingReviewId === review._id ? 'Saving...' : 'Reply'}
                      </button>
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0d1a34] p-4 h-full flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white">Rating Summary</h3>
              <span className="text-xs text-slate-400">{reviewStats.total} reviews</span>
            </div>

            <div className="mt-3 rounded-xl border border-white/10 bg-[#0b152d] p-4">
              <div className="flex items-center gap-3">
                <p className="text-xl leading-none font-black text-white">{Number(project.ratingAverage || 0).toFixed(1)}</p>
                <div>
                  <RatingStars rating={project.ratingAverage} />
                  <p className="text-xs text-slate-400">out of 5</p>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {[5, 4, 3, 2, 1].map((score) => {
                const count = reviewStats.counts[score] || 0;
                const percentage = reviewStats.total ? Math.round((count / reviewStats.total) * 100) : 0;
                return (
                  <div key={score} className="flex items-center gap-3">
                    <span className="w-8 text-xs text-slate-400">{score}★</span>
                    <div className="flex-1 h-2 rounded-full bg-[#1f2f4d] overflow-hidden">
                      <div className={`h-full bg-emerald-500 ${widthClassByPercent(percentage)}`} />
                    </div>
                    <span className="w-5 text-xs text-slate-400 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
