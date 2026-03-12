import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { marketplaceApi } from '../../lib/api';
import { TECH_TAGS } from '../../constants/techTags';
import swal from '../../utils/swal';
import { Search, SlidersHorizontal, Heart, Star, Eye, ShoppingBag, RefreshCw } from 'lucide-react';

const CATEGORIES = ['Web App', 'Mobile App', 'Dashboard', 'SaaS', 'E-commerce', 'AI/ML', 'DevOps', 'Other'];
const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'top_selling', label: 'Top Selling' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'price_low_high', label: 'Price: Low to High' },
  { value: 'price_high_low', label: 'Price: High to Low' },
];

const fmtInr = (n) => `₹${(n || 0).toLocaleString('en-IN')}`;

export default function MarketplaceHome() {
  const { user } = useAuth();
  const role = (user?.role || '').toUpperCase();
  const base = role === 'DEVELOPER' ? '/developer' : '/client';

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 12 });
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [tech, setTech] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  const params = useMemo(() => ({
    page: pagination.page,
    limit: pagination.limit,
    search: search || undefined,
    category: category || undefined,
    techStack: tech || undefined,
    sortBy,
    minPrice: priceMin || undefined,
    maxPrice: priceMax || undefined,
  }), [pagination.page, pagination.limit, search, category, tech, sortBy, priceMin, priceMax]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await marketplaceApi.list(params);
      setItems(res.data?.items || []);
      setPagination((prev) => ({ ...prev, ...(res.data?.pagination || {}) }));
    } catch (err) {
      swal.errorToast('Failed', err.message || 'Unable to load marketplace projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [params.page, params.limit, params.search, params.category, params.techStack, params.sortBy, params.minPrice, params.maxPrice]);

  const onSearch = (e) => {
    e.preventDefault();
    setPagination((p) => ({ ...p, page: 1 }));
    setSearch(query.trim());
  };

  const toggleWishlist = async (projectId) => {
    try {
      const res = await marketplaceApi.toggleWishlist(projectId);
      const wished = Boolean(res.data?.wished);
      setItems((prev) => prev.map((it) => (
        it._id === projectId
          ? {
              ...it,
              isWishlisted: wished,
              wishlistCount: Math.max(0, (it.wishlistCount || 0) + (wished ? 1 : -1)),
            }
          : it
      )));
    } catch (err) {
      swal.errorToast('Wishlist failed', err.message || 'Could not update wishlist');
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-5">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-indigo-500 dark:text-indigo-400 font-semibold">Project Marketplace</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Buy production-ready source code projects from verified developers.</p>
          </div>
          <button onClick={load} className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-[#2A3446] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1A2332] transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        <form onSubmit={onSearch} className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title or keyword"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <select value={category} onChange={(e) => { setCategory(e.target.value); setPagination((p) => ({ ...p, page: 1 })); }} className="lg:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-700 dark:text-slate-200">
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <select value={tech} onChange={(e) => { setTech(e.target.value); setPagination((p) => ({ ...p, page: 1 })); }} className="lg:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-700 dark:text-slate-200">
            <option value="">All tech</option>
            {TECH_TAGS.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="lg:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-700 dark:text-slate-200">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>

          <button type="submit" className="lg:col-span-2 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors">
            <SlidersHorizontal className="w-4 h-4" /> Apply
          </button>

          <input value={priceMin} onChange={(e) => setPriceMin(e.target.value)} type="number" min="0" placeholder="Min ₹" className="lg:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-700 dark:text-slate-200" />
          <input value={priceMax} onChange={(e) => setPriceMax(e.target.value)} type="number" min="0" placeholder="Max ₹" className="lg:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A3446] bg-slate-50 dark:bg-[#0F172A] text-sm text-slate-700 dark:text-slate-200" />
          <div className="lg:col-span-8 text-xs text-slate-500 dark:text-slate-400 self-center">{pagination.total || 0} projects found</div>
        </form>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] p-12 text-center">
          <ShoppingBag className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No projects match your filters</p>
          <p className="text-xs text-slate-400 mt-1">Try clearing filters or searching with a different keyword.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map((project) => (
              <div key={project._id} className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] shadow-sm overflow-hidden">
                <div className="aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  {project.thumbnail ? (
                    <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">No preview</div>
                  )}
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{project.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{project.category || 'Uncategorized'}</p>
                    </div>
                    <button onClick={() => toggleWishlist(project._id)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1A2332] transition-colors">
                      <Heart className={`w-4 h-4 ${project.isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{project.shortDescription || project.description}</p>

                  <div className="flex flex-wrap gap-1.5 min-h-[22px]">
                    {(project.techStack || []).slice(0, 3).map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold">{tag}</span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#2A3446]">
                    <div>
                      <p className="text-base font-black text-emerald-600 dark:text-emerald-400">{fmtInr(project.price)}</p>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-0.5">
                        <span className="inline-flex items-center gap-1"><Star className="w-3 h-3" /> {Number(project.ratingAverage || 0).toFixed(1)}</span>
                        <span className="inline-flex items-center gap-1"><Eye className="w-3 h-3" /> {project.views || 0}</span>
                      </div>
                    </div>
                    <Link to={`${base}/marketplace/${project._id}`} className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold hover:opacity-90">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setPagination((p) => ({ ...p, page: Math.max(1, p.page - 1) }))}
              disabled={pagination.page <= 1}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-[#2A3446] text-slate-600 dark:text-slate-300 disabled:opacity-40"
            >
              Prev
            </button>
            <span className="text-xs text-slate-500 dark:text-slate-400">Page {pagination.page} / {Math.max(1, pagination.pages || 1)}</span>
            <button
              onClick={() => setPagination((p) => ({ ...p, page: Math.min(Math.max(1, p.pages || 1), p.page + 1) }))}
              disabled={pagination.page >= Math.max(1, pagination.pages || 1)}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-[#2A3446] text-slate-600 dark:text-slate-300 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
