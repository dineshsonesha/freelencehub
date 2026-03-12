import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { marketplaceApi } from '../../lib/api';
import { Eye, Power, Trash2, PlusCircle } from 'lucide-react';
import swal from '../../utils/swal';

const fmtInr = (n) => `₹${(n || 0).toLocaleString('en-IN')}`;

const STATUS_CLS = {
  PENDING_APPROVAL: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  ACTIVE: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  REJECTED: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  DISABLED: 'bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-300',
};

export default function MarketplaceManage() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await marketplaceApi.myProjects();
      setRows(res.data || []);
    } catch (err) {
      swal.errorToast('Failed', err.message || 'Could not load your listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (id) => {
    try {
      await marketplaceApi.toggleStatus(id);
      swal.successToast('Updated', 'Listing status updated');
      await load();
    } catch (err) {
      swal.errorToast('Failed', err.message || 'Could not update status');
    }
  };

  const deleteProject = async (id) => {
    const ok = await swal.confirm({ icon: 'warning', title: 'Delete listing?', text: 'This action cannot be undone.', confirmButtonText: 'Delete' });
    if (!ok.isConfirmed) return;

    try {
      await marketplaceApi.delete(id);
      swal.successToast('Deleted', 'Listing removed');
      await load();
    } catch (err) {
      swal.errorToast('Delete failed', err.message || 'Could not delete listing');
    }
  };

  if (loading) return <div className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link to="/developer/sell-project" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">
          <PlusCircle className="w-4 h-4" /> New Listing
        </Link>
      </div>

      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-[#2A3446] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-[#2A3446]">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">My Marketplace Listings</p>
          <p className="text-xs text-slate-400 mt-1">{rows.length} listings</p>
        </div>

        {rows.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">No listings yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-[#2A3446]">
                  {['Title', 'Price', 'Sales', 'Rating', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[10px] uppercase tracking-[0.14em] text-slate-400 font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row._id} className="border-b border-slate-100 dark:border-[#2A3446]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{row.title}</p>
                      <p className="text-xs text-slate-400">{row.category || 'Uncategorized'}</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600 dark:text-emerald-400">{fmtInr(row.price)}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.totalSales || 0}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{Number(row.ratingAverage || 0).toFixed(1)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${STATUS_CLS[row.status] || 'bg-slate-100 text-slate-600'}`}>{row.status?.replace('_', ' ')}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/developer/marketplace/${row._id}`} className="p-2 rounded-lg border border-slate-200 dark:border-[#2A3446] text-slate-600 dark:text-slate-300"><Eye className="w-3.5 h-3.5" /></Link>
                        {(row.status === 'ACTIVE' || row.status === 'DISABLED') && (
                          <button onClick={() => toggleStatus(row._id)} className="p-2 rounded-lg border border-slate-200 dark:border-[#2A3446] text-slate-600 dark:text-slate-300"><Power className="w-3.5 h-3.5" /></button>
                        )}
                        <button onClick={() => deleteProject(row._id)} className="p-2 rounded-lg border border-rose-200 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
