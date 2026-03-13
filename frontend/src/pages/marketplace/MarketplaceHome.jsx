import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Search, Star, TrendingUp, Sparkles, Filter } from 'lucide-react';
import { marketplaceApi } from '../../lib/api';

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

function RatingStars({ rating = 0 }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((item) => (
        <Star
          key={item}
          className={`w-3.5 h-3.5 ${item <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`}
        />
      ))}
      <span className="text-xs text-slate-400 ml-1">{Number(rating || 0).toFixed(1)}</span>
    </div>
  );
}

function ProjectCard({ project }) {
  return (
    <div className="group rounded-2xl border border-slate-700/80 bg-slate-800/60 backdrop-blur-sm hover:border-indigo-500/60 hover:shadow-[0_20px_60px_-30px_rgba(99,102,241,0.8)] transition-all duration-300 overflow-hidden">
      <div className="relative aspect-video overflow-hidden bg-slate-900">
        {project.thumbnailUrl ? (
          <img
            src={project.thumbnailUrl}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-600/30 via-blue-600/20 to-slate-900 flex items-center justify-center text-slate-300 text-sm font-semibold">
            Project Preview
          </div>
        )}
        <span className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-950/70 border border-slate-700 text-slate-300">
          {project.category || 'General'}
        </span>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-slate-100 font-bold text-base leading-tight line-clamp-2">{project.title}</h3>
          <p className="text-emerald-400 text-sm font-extrabold shrink-0">{formatPrice(project.price)}</p>
        </div>

        <p className="text-sm text-slate-400 line-clamp-2">{project.shortDescription || project.description}</p>

        <div className="flex flex-wrap gap-1.5">
          {(project.techStack || []).slice(0, 4).map((tag) => (
            <span key={tag} className="text-[10px] px-2 py-1 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-semibold">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <RatingStars rating={project.ratingAverage} />
            <p className="text-[11px] text-slate-500 mt-1">{project.totalSales || 0} sales</p>
          </div>
          <Link
            to={`/marketplace/projects/${project._id || project.id}`}
            className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
          >
            View Details
          </Link>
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
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const response = await marketplaceApi.listProjects({
          category: filters.category || undefined,
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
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
  }, [filters.category, filters.minPrice, filters.maxPrice, filters.sort]);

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
    <div className="space-y-6">
      <section className="rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-indigo-700/40 via-blue-700/30 to-purple-700/30 p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-indigo-200 text-sm font-semibold mb-2 flex items-center gap-2"><Sparkles className="w-4 h-4" /> Premium Marketplace</p>
            <h1 className="text-3xl sm:text-4xl font-black text-white">Discover Ready-to-Deploy Projects</h1>
            <p className="text-indigo-100/90 mt-2 text-sm sm:text-base">Browse premium source code packs, SaaS templates, and production-ready apps.</p>
          </div>
          <Link to="/marketplace/sell" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-950/70 border border-slate-700 text-white font-bold hover:bg-slate-900">
            <TrendingUp className="w-4 h-4" /> Sell Your Project
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700 bg-slate-800/60 p-4 sm:p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
              placeholder="Search projects, stack, features"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm"
            />
          </div>

          <select
            value={filters.category}
            onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}
            className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-200 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>

          <input
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={(event) => setFilters((prev) => ({ ...prev, minPrice: event.target.value }))}
            placeholder="Min ₹"
            className="lg:col-span-1 px-3 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-200 text-sm"
          />
          <input
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={(event) => setFilters((prev) => ({ ...prev, maxPrice: event.target.value }))}
            placeholder="Max ₹"
            className="lg:col-span-1 px-3 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-200 text-sm"
          />

          <select
            value={filters.sort}
            onChange={(event) => setFilters((prev) => ({ ...prev, sort: event.target.value }))}
            className="lg:col-span-3 px-3 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-200 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="top-selling">Top Selling</option>
            <option value="highest-rated">Highest Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>

          <button
            onClick={() => setFilters({ search: '', category: '', minPrice: '', maxPrice: '', sort: 'newest' })}
            className="lg:col-span-1 px-3 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Filter className="w-4 h-4" /> Reset
          </button>
        </div>
      </section>

      {loading ? (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-10 flex items-center justify-center text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading marketplace...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-600 bg-slate-800/40 p-10 text-center">
          <h3 className="text-xl font-bold text-slate-200">No projects found</h3>
          <p className="text-sm text-slate-400 mt-2">Try changing filters or publish the first project in this category.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((project) => (
            <ProjectCard key={project._id || project.id} project={project} />
          ))}
        </section>
      )}
    </div>
  );
}
