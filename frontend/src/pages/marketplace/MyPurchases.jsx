import { useEffect, useState } from 'react';
import { Loader2, Download, ExternalLink } from 'lucide-react';
import { marketplaceApi } from '../../lib/api';

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

export default function MyPurchases() {
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const response = await marketplaceApi.myPurchases();
        if (!active) return;
        setPurchases(response?.data || []);
      } catch {
        if (!active) return;
        setPurchases([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-indigo-700/35 via-blue-700/20 to-purple-700/35 p-6 sm:p-8">
        <h1 className="text-3xl font-black text-white">My Purchases</h1>
        <p className="text-indigo-100/90 mt-2">Access purchased projects, files, and repository links.</p>
      </section>

      {loading ? (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-10 flex items-center justify-center text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading purchases...
        </div>
      ) : purchases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-600 bg-slate-800/40 p-10 text-center">
          <h3 className="text-xl font-bold text-slate-200">No purchases yet</h3>
          <p className="text-sm text-slate-400 mt-2">Buy a project from marketplace to access downloads.</p>
        </div>
      ) : (
        <section className="space-y-3">
          {purchases.map((purchase) => {
            const project = purchase.projectId || {};
            return (
              <div key={purchase._id} className="rounded-2xl border border-slate-700 bg-slate-800/60 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-base font-bold text-slate-100">{project.title || 'Project'}</p>
                  <p className="text-sm text-slate-400 mt-1">Purchased on {new Date(purchase.purchaseDate || purchase.createdAt).toLocaleDateString('en-IN')}</p>
                  <p className="text-sm text-emerald-400 font-semibold mt-1">{formatPrice(purchase.amountPaid)}</p>
                </div>

                <div className="flex items-center gap-2">
                  {project.repoUrl && (
                    <a href={project.repoUrl} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-xl border border-slate-600 text-slate-200 hover:bg-slate-700/40 text-sm font-semibold inline-flex items-center gap-2">
                      <ExternalLink className="w-4 h-4" /> Repo
                    </a>
                  )}
                  {project.filesBundleUrl && (
                    <a href={project.filesBundleUrl} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold inline-flex items-center gap-2">
                      <Download className="w-4 h-4" /> Download
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
