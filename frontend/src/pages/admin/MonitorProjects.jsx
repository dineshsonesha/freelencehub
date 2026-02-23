import { useEffect, useState } from 'react';
import { projectsApi } from '../../lib/api';
import { CheckCircle, XCircle, Loader2, FolderKanban, Search } from 'lucide-react';
import Swal from 'sweetalert2';

const STATUS_COLOR = {
  PENDING_APPROVAL: 'bg-amber-100 text-amber-700',
  ACTIVE: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
  DISABLED: 'bg-slate-100 text-slate-700',
};

export default function MonitorProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionId, setActionId] = useState(null);

  const load = () =>
    projectsApi.adminGetAll()
      .then((r) => setProjects(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const setApproval = async (project, status) => {
    setActionId(project._id);
    try {
      await projectsApi.adminSetApproval(project._id, status);
      await load();
      Swal.fire({
        icon: 'success',
        title: status === 'ACTIVE' ? 'Project Approved' : 'Project Updated',
        text: `${project.title} → ${status}`,
        timer: 1800,
        showConfirmButton: false,
        toast: true,
        position: 'top-end',
      });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Update failed', text: e.message });
    }
    setActionId(null);
  };

  const filtered = projects.filter((p) => {
    const text = `${p.title || ''} ${p.ownerId?.name || ''}`.toLowerCase();
    return !search || text.includes(search.toLowerCase());
  });

  if (loading) {
    return <div className="text-center py-16 text-slate-500">Loading projects…</div>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Project Moderation</h1>
          <p className="text-slate-500 text-sm mt-1">Admin approval required before marketplace visibility</p>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or developer"
          className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Project</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Developer</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Type</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Price</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-800 flex items-center gap-1.5"><FolderKanban className="w-4 h-4 text-slate-400" />{p.title}</p>
                  <p className="text-xs text-slate-400 line-clamp-1">{p.description}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-slate-700">{p.ownerId?.name || '—'}</p>
                  <p className="text-xs text-slate-400">{p.ownerId?.email || ''}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{p.type || 'READY_MADE'}</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">₹{p.price?.toLocaleString() || 0}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_COLOR[p.status] || 'bg-slate-100 text-slate-700'}`}>
                    {p.status || '—'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    {p.status !== 'ACTIVE' && (
                      <button
                        onClick={() => setApproval(p, 'ACTIVE')}
                        disabled={actionId === p._id}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold disabled:opacity-60"
                      >
                        {actionId === p._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5 inline mr-1" />}
                        Approve
                      </button>
                    )}
                    {p.status !== 'REJECTED' && (
                      <button
                        onClick={() => setApproval(p, 'REJECTED')}
                        disabled={actionId === p._id}
                        className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold disabled:opacity-60"
                      >
                        <XCircle className="w-3.5 h-3.5 inline mr-1" />Reject
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
