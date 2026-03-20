import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Loader2, RotateCcw, Search, Star, ShoppingBag, Zap, TrendingUp,
  Award, Code2, Smartphone, Globe, Layers, ChevronRight
} from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { buildMediaCandidates } from '../../utils/mediaUrl';

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const CATEGORIES = [
  { label: 'All',          value: '',                icon: Layers },
  { label: 'SaaS',         value: 'SaaS',            icon: Zap },
  { label: 'Web App',      value: 'Web Application', icon: Globe },
  { label: 'Mobile App',   value: 'Mobile App',      icon: Smartphone },
  { label: 'E-Commerce',   value: 'E-Commerce',      icon: ShoppingBag },
];

const SORT_OPTIONS = [
  { value: 'newest',       label: 'Newest' },
  { value: 'top-selling',  label: 'Top Selling' },
  { value: 'highest-rated',label: 'Highest Rated' },
  { value: 'price-low',    label: 'Price ↑' },
  { value: 'price-high',   label: 'Price ↓' },
];

function RatingStars({ rating = 0, count = 0 }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((item) => (
          <Star
            key={item}
            className={`w-3 h-3 ${item <= Math.round(rating)
              ? 'text-amber-400 fill-amber-400'
              : 'text-slate-300 dark:text-slate-600'}`}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
        {Number(rating || 0).toFixed(1)}
      </span>
      {count > 0 && (
        <span className="text-xs text-slate-400 dark:text-slate-500">({count})</span>
      )}
    </div>
  );
}

function ProjectCard({ project }) {
  const rawThumbnail = project.thumbnailUrl || project.thumnailUrl || project.thumbnail
    || (project.galleryUrls && project.galleryUrls[0])
    || '';
  const imageCandidates = useMemo(() => buildMediaCandidates(rawThumbnail), [rawThumbnail]);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => { setImageIndex(0); }, [rawThumbnail]);

  const imageSource = imageCandidates[imageIndex] || '';
  const hasImage = imageCandidates.length > 0;
  const isBestseller = (project.totalSales || 0) >= 2;

  const handleImageError = () => {
    setImageIndex((current) => {
      if (current + 1 < imageCandidates.length) return current + 1;
      return current;
    });
  };

  const categoryColor = {
    'SaaS':            'bg-indigo-500',
    'Web Application': 'bg-sky-500',
    'Mobile App':      'bg-violet-500',
    'E-Commerce':      'bg-amber-500',
  }[project.category] || 'bg-slate-500';

  return (
    <div className="group relative rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] hover:border-indigo-400/60 dark:hover:border-indigo-500/40 hover:shadow-[0_20px_50px_-20px_rgba(99,102,241,0.5)] dark:hover:shadow-[0_20px_50px_-20px_rgba(99,102,241,0.35)] transition-all duration-300 overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 shrink-0">
        {hasImage && imageSource ? (
          <img
            src={imageSource}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={handleImageError}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-600/30 via-blue-600/20 to-slate-900 flex items-center justify-center">
            <Code2 className="w-12 h-12 text-indigo-400/50" />
          </div>
        )}

        {/* Overlay badges */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          {isBestseller && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[10px] font-bold shadow-lg">
              <Award className="w-3 h-3" /> Bestseller
            </span>
          )}
          {project.category && (
            <span className={`ml-auto inline-flex px-2.5 py-1 rounded-full text-white text-[10px] font-bold shadow-lg ${categoryColor}`}>
              {project.category}
            </span>
          )}
        </div>

        {/* Gradient fade at bottom */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent" />
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 gap-2.5">
        {/* Title + Price */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-slate-900 dark:text-slate-100 font-bold text-[0.9375rem] leading-snug line-clamp-1 flex-1">
            {project.title}
          </h3>
          <p className="text-emerald-600 dark:text-emerald-400 text-base font-extrabold shrink-0 tabular-nums">
            {formatPrice(project.price)}
          </p>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {project.shortDescription || project.description}
        </p>

        {/* Tech Stack */}
        <div className="flex flex-wrap gap-1.5 min-h-[1.75rem]">
          {(project.techStack || []).slice(0, 4).map((tag) => (
            <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/12 dark:bg-indigo-500/15 border border-indigo-400/25 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-300 font-semibold">
              {tag}
            </span>
          ))}
          {(project.techStack || []).length > 4 && (
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500 font-semibold">
              +{project.techStack.length - 4}
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1 mt-auto border-t border-slate-100 dark:border-[#1F2F4D]">
          <div className="min-w-0">
            <RatingStars rating={project.ratingAverage} count={project.reviewCount} />
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
              {project.totalSales || 0} sales
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noreferrer"
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                Demo
              </a>
            )}
            <Link
              to={`/marketplace/projects/${project._id || project.id}`}
              className="h-8 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors shadow-sm shadow-indigo-900/30"
            >
              View <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MarketplaceHome() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', sort: 'newest' });

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const response = await marketplaceApi.listProjects({
          category: filters.category || undefined,
          sort: filters.sort,
          limit: 60,
        });
        if (!active) return;
        setProjects(response?.data || []);
      } catch {
        if (!active) return;
        setProjects([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [filters.category, filters.sort]);

  const filtered = useMemo(() => {
    const keyword = filters.search.trim().toLowerCase();
    let list = [...projects];
    if (keyword) {
      list = list.filter((project) =>
        [project.title, project.description, ...(project.techStack || [])]
          .filter(Boolean).join(' ').toLowerCase().includes(keyword)
      );
    }
    if (filters.sort === 'top-selling')   list.sort((a, b) => (b.totalSales || 0) - (a.totalSales || 0));
    if (filters.sort === 'highest-rated') list.sort((a, b) => (b.ratingAverage || 0) - (a.ratingAverage || 0));
    if (filters.sort === 'price-low')     list.sort((a, b) => (a.price || 0) - (b.price || 0));
    if (filters.sort === 'price-high')    list.sort((a, b) => (b.price || 0) - (a.price || 0));
    return list;
  }, [projects, filters.search, filters.sort]);

  const stats = useMemo(() => ({
    total: projects.length,
    totalSales: projects.reduce((s, p) => s + (p.totalSales || 0), 0),
    avgRating: projects.length
      ? (projects.reduce((s, p) => s + (p.ratingAverage || 0), 0) / projects.length).toFixed(1)
      : '0.0',
  }), [projects]);

  return (
    <div className="space-y-5">
      {/* ── Hero Banner ───────────────────────────────────────────────────── */}
      <div className="relative rounded-2xl overflow-hidden border border-indigo-500/20 dark:border-indigo-500/15 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-6 sm:p-8">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 70% 50%, rgba(99,102,241,0.8) 0%, transparent 60%), radial-gradient(circle at 20% 80%, rgba(139,92,246,0.6) 0%, transparent 50%)'
        }} />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-1">Marketplace</p>
            <h1 className="text-white text-2xl sm:text-3xl font-extrabold leading-tight">
              Discover Ready-Made Projects
            </h1>
            <p className="text-indigo-200 text-sm mt-1.5 max-w-md">
              Browse premium, production-ready SaaS apps, mobile apps, and web projects built by top developers.
            </p>
            <div className="flex items-center gap-5 mt-4">
              <div className="text-center">
                <p className="text-white text-xl font-black">{stats.total}</p>
                <p className="text-indigo-200 text-[11px] font-medium">Projects</p>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <p className="text-white text-xl font-black">{stats.totalSales}</p>
                <p className="text-indigo-200 text-[11px] font-medium">Total Sales</p>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <p className="text-white text-xl font-black">⭐ {stats.avgRating}</p>
                <p className="text-indigo-200 text-[11px] font-medium">Avg Rating</p>
              </div>
            </div>
          </div>
          <Link
            to="/marketplace/sell"
            className="shrink-0 inline-flex items-center gap-2 px-5 py-3 bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-sm rounded-xl backdrop-blur-sm transition-all"
          >
            <TrendingUp className="w-4 h-4" /> Sell Your Project
          </Link>
        </div>
      </div>

      {/* ── Category Pills + Search + Sort ───────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4 space-y-3">
        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(({ label, value, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setFilters((prev) => ({ ...prev, category: value }))}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                filters.category === value
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-900/20'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:text-indigo-600 dark:hover:text-indigo-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {/* Search + Sort row */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              placeholder="Search by title, tech stack, or keywords…"
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#2A3446] text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 dark:focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Sort */}
          <div className="flex gap-2">
            <select
              value={filters.sort}
              onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
              className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>

            {(filters.search || filters.category || filters.sort !== 'newest') && (
              <button
                onClick={() => setFilters({ search: '', category: '', sort: 'newest' })}
                title="Reset filters"
                className="h-10 px-3 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-slate-500 dark:text-slate-400 text-sm hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-500/30 transition-colors inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Results ───────────────────────────────────────────────────────── */}
      {!loading && (
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium px-1">
          {filtered.length} project{filtered.length !== 1 ? 's' : ''} {filters.search || filters.category ? 'found' : 'available'}
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] overflow-hidden animate-pulse">
              <div className="h-48 bg-slate-200 dark:bg-slate-700/50" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-slate-200 dark:bg-slate-700/50 rounded-lg w-3/4" />
                <div className="h-3 bg-slate-100 dark:bg-slate-700/30 rounded-lg w-full" />
                <div className="h-3 bg-slate-100 dark:bg-slate-700/30 rounded-lg w-2/3" />
                <div className="flex gap-1.5 mt-2">
                  <div className="h-5 bg-slate-100 dark:bg-slate-700/30 rounded-md w-14" />
                  <div className="h-5 bg-slate-100 dark:bg-slate-700/30 rounded-md w-16" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-14 text-center">
          <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-7 h-7 text-indigo-400" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No projects found</h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-1.5 max-w-xs mx-auto">
            Try adjusting your filters, category, or search terms.
          </p>
          <button
            onClick={() => setFilters({ search: '', category: '', sort: 'newest' })}
            className="mt-5 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <ProjectCard key={project._id || project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
