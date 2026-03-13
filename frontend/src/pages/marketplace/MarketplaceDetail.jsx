import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, Star, ShoppingCart, Link as LinkIcon, Send } from 'lucide-react';
import { marketplaceApi } from '../../lib/api';

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

function RatingStars({ rating = 0, size = 'w-4 h-4' }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((item) => (
        <Star key={item} className={`${size} ${item <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`} />
      ))}
      <span className="text-sm text-slate-400 ml-1">{Number(rating || 0).toFixed(1)}</span>
    </div>
  );
}

export default function MarketplaceDetail() {
  const { projectId } = useParams();
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [projectRes, reviewRes, commentRes] = await Promise.all([
        marketplaceApi.getProject(projectId),
        marketplaceApi.listReviews(projectId, { limit: 10 }),
        marketplaceApi.listComments(projectId, { limit: 10 }),
      ]);
      setProject(projectRes?.data || null);
      setReviews(reviewRes?.data?.items || []);
      setComments(commentRes?.data?.items || []);
    } catch {
      setProject(null);
      setReviews([]);
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [projectId]);

  const gallery = useMemo(() => {
    if (!project) return [];
    return [project.thumbnailUrl, ...(project.galleryUrls || [])].filter(Boolean).slice(0, 5);
  }, [project]);

  const onAddComment = async () => {
    const text = commentText.trim();
    if (!text) return;
    try {
      await marketplaceApi.addComment(projectId, text);
      setCommentText('');
      const commentRes = await marketplaceApi.listComments(projectId, { limit: 10 });
      setComments(commentRes?.data?.items || []);
    } catch {
      // intentionally no-op to keep UI lightweight
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-10 flex items-center justify-center text-slate-300">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading project details...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-600 bg-slate-800/40 p-10 text-center">
        <h3 className="text-xl font-bold text-slate-200">Project not found</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-slate-900 via-indigo-900/40 to-slate-900 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-widest font-bold text-indigo-300/90 mb-2">{project.category || 'General'}</p>
            <h1 className="text-3xl sm:text-4xl font-black text-white">{project.title}</h1>
            <p className="text-slate-300 mt-3 max-w-3xl">{project.shortDescription || project.description}</p>
            <div className="flex items-center gap-4 mt-4">
              <RatingStars rating={project.ratingAverage} />
              <span className="text-sm text-slate-400">{project.totalSales || 0} sales</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4 min-w-[260px]">
            <p className="text-3xl font-black text-emerald-400">{formatPrice(project.price)}</p>
            <button className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold">
              <ShoppingCart className="w-4 h-4" /> Buy Now
            </button>
            {project.liveDemoUrl && (
              <a href={project.liveDemoUrl} target="_blank" rel="noreferrer" className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 text-slate-200 hover:bg-slate-800/70 text-sm">
                <LinkIcon className="w-4 h-4" /> Live Demo
              </a>
            )}
          </div>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="rounded-2xl border border-slate-700 bg-slate-800/60 p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {gallery.map((image, index) => (
              <img key={`${image}-${index}`} src={image} alt={`preview-${index + 1}`} className="rounded-xl border border-slate-700 object-cover w-full h-52" />
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-5">
            <h2 className="text-lg font-extrabold text-white mb-3">Project Info</h2>
            <p className="text-sm text-slate-300 leading-7 whitespace-pre-wrap">{project.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(project.techStack || []).map((tech) => (
                <span key={tech} className="text-[11px] px-2 py-1 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-semibold">{tech}</span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-5">
            <h2 className="text-lg font-extrabold text-white mb-3">Reviews</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-400">No reviews yet.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <div key={review._id} className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-100">{review?.buyerId?.name || 'Verified Buyer'}</p>
                      <RatingStars rating={review.rating} size="w-3.5 h-3.5" />
                    </div>
                    <p className="text-sm text-slate-300 mt-2">{review.reviewText || 'Great project.'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-5">
            <h3 className="text-base font-extrabold text-white mb-3">Files Included</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              {(project.filesIncluded || ['Source code', 'Documentation']).map((item) => (
                <li key={item} className="flex items-center gap-2">• {item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-5">
            <h3 className="text-base font-extrabold text-white mb-3">Comments</h3>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {comments.map((comment) => (
                <div key={comment._id} className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
                  <p className="text-xs text-slate-400">{comment?.authorId?.name || 'User'}</p>
                  <p className="text-sm text-slate-200 mt-1">{comment.content}</p>
                </div>
              ))}
              {comments.length === 0 && <p className="text-sm text-slate-400">No comments yet.</p>}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Ask about features, stack, support..."
                className="flex-1 px-3 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm"
              />
              <button onClick={onAddComment} className="px-3 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
