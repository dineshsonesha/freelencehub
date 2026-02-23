import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectsApi } from '../../lib/api';
import { Search, Store, DollarSign, Tag, Code2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');

  useEffect(() => {
    projectsApi.getAll().then(r => setProjects(r.data||[])).catch(console.error).finally(()=>setLoading(false));
  }, []);

  const filtered = projects.filter(p =>
    !search || p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-soft flex flex-col h-[280px]">
              <div className="p-5 flex-1 space-y-4">
                <div className="flex justify-between">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-16" />
                </div>
              </div>
              <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-9 w-28" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Project Marketplace</h1>
          <p className="text-slate-500 text-sm mt-1">Buy ready-made projects from talented developers</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-lg shadow-inner-soft">
          <Store className="w-4 h-4 text-indigo-600"/>
          <span className="text-sm font-semibold text-indigo-700">{filtered.length} Projects Available</span>
        </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors"/>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects by name, tech stack, or description..."
          className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all"/>
      </div>

      {filtered.length === 0 ? (
        <EmptyState 
          icon={Code2}
          title="No projects found"
          description={search ? `We couldn't find any projects matching "${search}". Try a different search term.` : "Check back later for new listings from our developer community."}
          actionLabel={search ? "Clear Search" : null}
          onAction={search ? () => setSearch('') : null}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(p => (
            <div key={p._id} className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-soft hover:shadow-soft-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
              {/* Project Header */}
              <div className="p-5 flex-1">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">{p.title}</h3>
                  {p.category && (
                    <span className="ml-2 flex-shrink-0 px-2 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded">
                      {p.category}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600 line-clamp-3 mb-4">{p.description}</p>

                {/* Tech Stack */}
                {p.techStack?.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap">
                    {p.techStack.slice(0,4).map((tech,i)=>(
                      <span key={i} className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-medium">
                        <Tag className="w-3 h-3"/>{tech}
                      </span>
                    ))}
                    {p.techStack.length > 4 && (
                      <span className="inline-flex items-center bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs">
                        +{p.techStack.length-4}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                  <DollarSign className="w-5 h-5"/>
                  <span className="text-lg">₹{p.price?.toLocaleString() ?? p.amount?.toLocaleString()}</span>
                </div>
                <Link to={`/marketplace/project/${p._id}`}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
