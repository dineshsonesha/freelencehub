import React, { useEffect, useState } from 'react';
import { marketplaceApi } from '../../lib/api';
import { PackageCheck, ExternalLink } from 'lucide-react';
import swal from '../../utils/swal';

const fmtInr = (n) => `₹${(n || 0).toLocaleString('en-IN')}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export default function MyPurchases() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await marketplaceApi.myPurchases();
      setRows(res.data || []);
    } catch (err) {
      swal.errorToast('Failed', err.message || 'Unable to load purchases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <div className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />;

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-[#2A3446] flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">My Purchased Projects</p>
          <p className="text-xs text-slate-400 mt-1">{rows.length} purchases</p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="p-12 text-center">
          <PackageCheck className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No purchases yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-[#2A3446]">
                {['Project', 'Seller', 'Paid', 'Purchased On', 'Access'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[10px] uppercase tracking-[0.14em] text-slate-400 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const p = row.projectId || {};
                const seller = p.ownerId?.name || 'Developer';
                return (
                  <tr key={row._id} className="border-b border-slate-100 dark:border-[#2A3446]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{p.title || 'Project'}</p>
                      <p className="text-xs text-slate-400">{p.category || 'Uncategorized'}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{seller}</td>
                    <td className="px-4 py-3 font-bold text-emerald-600 dark:text-emerald-400">{fmtInr(row.amountPaid)}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{fmtDate(row.purchaseDate)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400"><ExternalLink className="w-3 h-3" /> Repo</a>}
                        {p.filesUrl && <a href={p.filesUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400"><ExternalLink className="w-3 h-3" /> Files</a>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
