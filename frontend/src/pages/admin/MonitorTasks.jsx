import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksApi, walletApi, disputesApi } from '../../lib/api';
import { Search, Briefcase, DollarSign, Loader2, AlertTriangle, Scale } from 'lucide-react';
import Swal from 'sweetalert2';

const STATUS_COLOR = {
  OPEN:         'bg-blue-100 text-blue-700',
  PAYMENT_HELD: 'bg-amber-100 text-amber-700',
  IN_PROGRESS:  'bg-indigo-100 text-indigo-700',
  SUBMITTED:    'bg-purple-100 text-purple-700',
  COMPLETED:    'bg-green-100 text-green-700',
  CANCELLED:    'bg-red-100 text-red-700',
  DISPUTED:     'bg-rose-100 text-rose-700',
  REFUNDED:     'bg-slate-100 text-slate-600',
};
const STATUS_LABEL = {
  OPEN:         'Open',
  PAYMENT_HELD: 'Paid • In Progress',
  IN_PROGRESS:  'In Progress',
  SUBMITTED:    'Awaiting Approval',
  COMPLETED:    'Completed',
  CANCELLED:    'Cancelled',
  DISPUTED:     'Disputed',
  REFUNDED:     'Refunded',
};

export default function MonitorTasks() {
  const navigate                  = useNavigate();
  const [tasks, setTasks]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('ALL');
  const [actionId, setActionId]   = useState(null);

  const load = () =>
    tasksApi.getAll().then(r => setTasks(r.data || [])).catch(console.error).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const adminRelease = async (task) => {
    const bid = task.acceptedBidAmount || task.budget;
    const fee = Math.round(bid * 0.1);
    const pay = bid - fee;
    const { value } = await Swal.fire({
      icon: 'question',
      title: 'Release Payment to Developer?',
      html: `
        <p class="text-sm text-slate-600 mb-3">
          <b>₹${bid?.toLocaleString()}</b> held in escrow.<br/>
          Platform fee (10%): <b>₹${fee?.toLocaleString()}</b><br/>
          Developer receives: <b>₹${pay?.toLocaleString()}</b>
        </p>
        <label class="block text-left text-xs font-semibold text-slate-500 mb-1">Reason for release <span class="text-red-500">*</span></label>
        <textarea id="swal-reason" class="swal2-textarea !mt-0 w-full text-sm" rows="2"
          placeholder="e.g. Work verified and approved by admin"></textarea>`,
      confirmButtonText: 'Release Payment',
      showCancelButton: true,
      confirmButtonColor: '#059669',
      preConfirm: () => {
        const reason = document.getElementById('swal-reason')?.value?.trim();
        if (!reason || reason.length < 5) {
          Swal.showValidationMessage('Please provide a reason (min 5 characters)');
          return false;
        }
        return reason;
      },
    });
    if (!value) return;
    setActionId(task._id);
    try {
      await walletApi.adminReleaseEscrow(task._id, value);
      await load();
      Swal.fire({ icon: 'success', title: 'Payment Released!', text: `₹${pay?.toLocaleString()} sent to developer.`, timer: 2500, showConfirmButton: false, toast: true, position: 'top-end' });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Release Failed', text: e.message });
    }
    setActionId(null);
  };

  const adminResolveDispute = async (task) => {
    const bid = task.acceptedBidAmount || task.budget;
    const { value } = await Swal.fire({
      title: 'Resolve Dispute',
      html: `
        <p class="text-sm text-slate-500 mb-3">Escrow: <b>₹${bid?.toLocaleString()}</b></p>
        <label class="block text-left text-xs font-semibold text-slate-500 mb-1">Resolution Type <span class="text-red-500">*</span></label>
        <select id="swal-res-type" class="swal2-select !mt-0 w-full text-sm">
          <option value="">— select —</option>
          <option value="REFUND_CLIENT">Refund Client (full refund, no platform cut)</option>
          <option value="RELEASE_DEVELOPER">Release to Developer (standard 10% fee)</option>
          <option value="SPLIT">Split (specify developer %, 10% platform fee applies)</option>
        </select>
        <div id="swal-split-wrap" class="hidden mt-2">
          <label class="block text-left text-xs font-semibold text-slate-500 mb-1">Developer Share % (of amount after 10% fee)</label>
          <input id="swal-split-pct" class="swal2-input !mt-0 w-full" type="number" min="0" max="100" value="50" placeholder="50"/>
        </div>
        <label class="block text-left text-xs font-semibold text-slate-500 mt-3 mb-1">Admin Reason <span class="text-red-500">*</span></label>
        <textarea id="swal-reason" class="swal2-textarea !mt-0 w-full text-sm" rows="2"
          placeholder="Explain how the dispute was resolved…"></textarea>`,
      confirmButtonText: 'Resolve Dispute',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      didOpen: () => {
        document.getElementById('swal-res-type').addEventListener('change', (e) => {
          document.getElementById('swal-split-wrap').classList.toggle('hidden', e.target.value !== 'SPLIT');
        });
      },
      preConfirm: () => {
        const resolutionType = document.getElementById('swal-res-type')?.value;
        const reason         = document.getElementById('swal-reason')?.value?.trim();
        const splitPercent   = Number(document.getElementById('swal-split-pct')?.value || 50);
        if (!resolutionType) { Swal.showValidationMessage('Select a resolution type'); return false; }
        if (!reason || reason.length < 5) { Swal.showValidationMessage('Reason must be at least 5 characters'); return false; }
        return { resolutionType, reason, splitPercent };
      },
    });
    if (!value) return;
    setActionId(task._id);
    try {
      await disputesApi.resolve(task._id, value);
      await load();
      Swal.fire({ icon: 'success', title: 'Dispute Resolved!', text: `Resolution: ${value.resolutionType}`, timer: 2500, showConfirmButton: false, toast: true, position: 'top-end' });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Resolution Failed', text: e.message });
    }
    setActionId(null);
  };

  const filtered = tasks.filter(t =>
    (filter==='ALL' || t.status===filter) &&
    (!search || t.title?.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"/></div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900">Monitor Tasks</h1>
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks..."
            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['ALL','OPEN','PAYMENT_HELD','IN_PROGRESS','SUBMITTED','DISPUTED','COMPLETED','CANCELLED','REFUNDED'].map(s=>(
            <button key={s} onClick={()=>setFilter(s)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${filter===s?'bg-blue-600 text-white':'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
              {s.replace(/_/g,' ')}
            </button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 text-center py-16">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4"/>
          <p className="text-slate-500">No tasks found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['Title','Client','Developer','Budget','Status','Skills','Actions'].map(h=>(
                    <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(t => {
                  const busy = actionId === t._id;
                  return (
                    <tr key={t._id} className="hover:bg-slate-50">
                      <td className="px-6 py-3 font-medium text-slate-800 max-w-xs truncate capitalize">{t.title}</td>
                      <td className="px-6 py-3 text-slate-500">{t.clientId?.name || '—'}</td>
                      <td className="px-6 py-3 text-slate-500">{t.developerId?.name || '—'}</td>
                      <td className="px-6 py-3 text-emerald-600 font-semibold">₹{(t.acceptedBidAmount || t.budget)?.toLocaleString()}</td>
                      <td className="px-6 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLOR[t.status]||'bg-slate-100 text-slate-600'}`}>
                          {STATUS_LABEL[t.status] || t.status?.replace(/_/g,' ')}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-slate-500 max-w-xs truncate">{t.techSkills?.join(', ') || '—'}</td>
                      <td className="px-6 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => navigate(`/admin/tasks/${t._id}/arbitration`)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-slate-600 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap">
                            View Detail
                          </button>
                          {t.status === 'SUBMITTED' && (
                            <button onClick={() => adminRelease(t)} disabled={busy}
                              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap">
                              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin"/> : <DollarSign className="w-3.5 h-3.5"/>}
                              Release Payment
                            </button>
                          )}
                          {t.status === 'DISPUTED' && (
                            <button onClick={() => adminResolveDispute(t)} disabled={busy}
                              className="flex items-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap">
                              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin"/> : <Scale className="w-3.5 h-3.5"/>}
                              Resolve Dispute
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 text-xs text-slate-500">
            Showing {filtered.length} of {tasks.length} tasks
          </div>
        </div>
      )}
    </div>
  );
}
