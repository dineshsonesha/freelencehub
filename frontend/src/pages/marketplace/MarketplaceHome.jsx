import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Search, Star, TrendingUp, Filter } from 'lucide-react';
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
    <div className="group rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] hover:border-indigo-500/60 hover:shadow-[0_20px_60px_-30px_rgba(99,102,241,0.45)] transition-all duration-300 overflow-hidden h-[420px] flex flex-col">
      <div className="relative aspect-video overflow-hidden bg-slate-900">
        {project.thumbnailUrl ? (
          <img
            src={project.thumbnailUrl}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-600/30 via-blue-600/20 to-slate-900 flex items-center justify-center text-slate-200 text-sm font-semibold">
            Project Preview
          </div>
        )}
        <span className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-950/70 border border-slate-700 text-slate-200">
          {project.category || 'General'}
        </span>
      </div>

      <div className="p-4 space-y-3 flex-1 flex flex-col min-h-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-slate-900 dark:text-slate-100 font-bold text-base leading-tight line-clamp-2">{project.title}</h3>
          <p className="text-emerald-400 text-sm font-extrabold shrink-0">{formatPrice(project.price)}</p>
        </div>

        <div className="h-12 overflow-y-auto pr-1">
          <p className="text-sm text-slate-600 dark:text-slate-400">{project.shortDescription || project.description}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 h-14 overflow-y-auto pr-1 content-start">
          {(project.techStack || []).slice(0, 4).map((tag) => (
            <span key={tag} className="text-[10px] px-2 py-1 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-semibold">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1 mt-auto">
          <div>
            <RatingStars rating={project.ratingAverage} />
            <p className="text-[11px] text-slate-500 dark:text-slate-500 mt-1">{project.totalSales || 0} sales</p>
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
      <section className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">Marketplace</h1>
          <Link to="/marketplace/sell" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm">
            <TrendingUp className="w-4 h-4" /> Sell Project
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <input
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
              placeholder="Search projects, stack, features"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-300 dark:border-[#2A3446] text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm"
            />
          </div>

          <select
            value={filters.category}
            onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}
            className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-300 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 text-sm"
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
            className="lg:col-span-1 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-300 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 text-sm"
          />
          <input
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={(event) => setFilters((prev) => ({ ...prev, maxPrice: event.target.value }))}
            placeholder="Max ₹"
            className="lg:col-span-1 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-300 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 text-sm"
          />

          <select
            value={filters.sort}
            onChange={(event) => setFilters((prev) => ({ ...prev, sort: event.target.value }))}
            className="lg:col-span-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-300 dark:border-[#2A3446] text-slate-700 dark:text-slate-200 text-sm"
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
        <div className="rounded-2xl border border-slate-200 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 flex items-center justify-center text-slate-600 dark:text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading marketplace...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#2A3446] bg-white dark:bg-[#111827] p-10 text-center">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">No projects found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Try changing filters or publish the first project in this category.</p>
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
