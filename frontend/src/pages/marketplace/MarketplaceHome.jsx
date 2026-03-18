import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, RotateCcw, Search, Star } from 'lucide-react';
import { marketplaceApi } from '../../lib/api';
import { buildMediaCandidates } from '../../utils/mediaUrl';

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

function RatingStars({ rating = 0 }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((item) => (
        <Star
          key={item}
          className={`w-3 h-3 ${item <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-500 dark:text-slate-600'}`}
        />
      ))}
      <span className="text-xs text-slate-400 ml-1">{Number(rating || 0).toFixed(1)}</span>
    </div>
  );
}

function ProjectCard({ project }) {
  const rawThumbnail = project.thumbnailUrl || project.thumnailUrl || project.thumbnail || '';
  const imageCandidates = useMemo(() => buildMediaCandidates(rawThumbnail), [rawThumbnail]);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [rawThumbnail]);

  const imageSource = imageCandidates[imageIndex] || '';
  const hasImage = imageCandidates.length > 0;

  const handleImageError = () => {
    setImageIndex((current) => {
      if (current + 1 < imageCandidates.length) return current + 1;
      return current;
    });
  };

  return (
    <div className="group rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] hover:border-indigo-500/40 hover:shadow-[0_16px_45px_-28px_rgba(99,102,241,0.55)] transition-all duration-300 overflow-hidden h-[410px] flex flex-col">
      <div className="relative h-[204px] overflow-hidden bg-slate-900">
        {hasImage && imageSource ? (
          <img
            src={imageSource}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={handleImageError}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-600/30 via-blue-600/20 to-slate-900 flex items-center justify-center text-slate-200 text-sm font-semibold">
            Project Preview
          </div>
        )}
      </div>

      <div className="p-4 space-y-2.5 flex-1 flex flex-col min-h-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-slate-900 dark:text-slate-100 font-semibold text-base leading-snug line-clamp-1">{project.title}</h3>
          <p className="text-emerald-500 dark:text-emerald-400 text-base font-semibold shrink-0">{formatPrice(project.price)}</p>
        </div>

        <div className="h-10 overflow-hidden">
          <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-5">{project.shortDescription || project.description}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 h-11 overflow-hidden content-start">
          {(project.techStack || []).slice(0, 4).map((tag) => (
            <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-semibold">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1 mt-auto">
          <div className="min-w-0">
            <RatingStars rating={project.ratingAverage} />
            <p className="text-xs text-slate-400 mt-1">{project.totalSales || 0} sales</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {project.liveDemoUrl ? (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noreferrer"
                className="h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center hover:border-indigo-500 transition-colors"
              >
                Live Demo
              </a>
            ) : null}
            <Link
              to={`/marketplace/projects/${project._id || project.id}`}
              className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center transition-colors"
            >
              View Details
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
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    sort: 'newest',
  });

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

  const categories = useMemo(() => {
    const values = new Set((projects || []).map((project) => project.category).filter(Boolean));
    return Array.from(values);
  }, [projects]);

  const filtered = useMemo(() => {
    const keyword = filters.search.trim().toLowerCase();
    let list = [...projects];

    if (keyword) {
      list = list.filter((project) =>
        [project.title, project.description, ...(project.techStack || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(keyword)
      );
    }

    if (filters.sort === 'top-selling') list.sort((a, b) => (b.totalSales || 0) - (a.totalSales || 0));
    if (filters.sort === 'highest-rated') list.sort((a, b) => (b.ratingAverage || 0) - (a.ratingAverage || 0));
    if (filters.sort === 'price-low') list.sort((a, b) => (a.price || 0) - (b.price || 0));
    if (filters.sort === 'price-high') list.sort((a, b) => (b.price || 0) - (a.price || 0));

    return list;
  }, [projects, filters.search, filters.sort]);

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
              placeholder="Search projects, stack, features"
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-300 dark:border-[#2A3446] text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm"
            />
          </div>

          <select
            value={filters.category}
            onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}
            className="lg:col-span-2 h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-300 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 text-sm font-medium"
          >
            <option value="">All Categories</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>

          <select
            value={filters.sort}
            onChange={(event) => setFilters((prev) => ({ ...prev, sort: event.target.value }))}
            className="lg:col-span-3 h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-300 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 text-sm font-medium"
          >
            <option value="newest">Newest</option>
            <option value="top-selling">Top Selling</option>
            <option value="highest-rated">Highest Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>

          <button
            onClick={() => setFilters({ search: '', category: '', sort: 'newest' })}
            className="lg:col-span-2 h-10 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
      </section>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 flex items-center justify-center text-slate-600 dark:text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading marketplace...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 text-center">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No projects found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Try changing filters or search terms.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <ProjectCard key={project._id || project.id} project={project} />
          ))}
        </section>
      )}
    </div>
  );
}
