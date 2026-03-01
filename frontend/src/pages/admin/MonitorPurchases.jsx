import { useEffect, useState } from 'react';
import { purchasesApi } from '../../lib/api';
import {
  Search, Download, Github, DollarSign, Loader2,
  PackageCheck, Wrench, CheckCircle,
} from 'lucide-react';
import Swal from 'sweetalert2';

const STATUS_COLOR = {
  PENDING_FULFILLMENT: 'bg-slate-100 text-slate-600',
  PENDING_DELIVERY:    'bg-amber-100 text-amber-700',
  DELIVERED:           'bg-blue-100 text-blue-700',
  TASK_CREATED:        'bg-indigo-100 text-indigo-700',
  IN_PROGRESS:         'bg-indigo-100 text-indigo-700',
  SUBMITTED:           'bg-purple-100 text-purple-700',
  CLIENT_APPROVED:     'bg-emerald-100 text-emerald-700',
  COMPLETED:           'bg-green-100 text-green-700',
  DISPUTED:            'bg-red-100 text-red-700',
  REFUNDED:            'bg-rose-100 text-rose-700',
};
const STATUS_LABEL = {
  PENDING_FULFILLMENT: 'Awaiting Action',
  PENDING_DELIVERY:    'Pending Delivery',
  DELIVERED:           'Delivered',
  TASK_CREATED:        'Task Created',
  IN_PROGRESS:         'In Progress',
  SUBMITTED:           'Awaiting Approval',
  CLIENT_APPROVED:     'Client Approved',
  COMPLETED:           'Completed',
  DISPUTED:            'Disputed',
  REFUNDED:            'Refunded',
};

export default function MonitorPurchases() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('ALL');
  const [actionId, setActionId]   = useState(null);

  const load = () =>
    purchasesApi.adminGetAll()
      .then(r => setPurchases(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  // ── Deliver ready-made assets ────────────────────────────────────────────
  const handleDeliver = async (p) => {
    // Pre-fill from developer's stored delivery URLs on the Project model
    const prefillDl   = p.projectId?.downloadUrl   || '';
    const prefillRepo = p.projectId?.repoInviteUrl || '';
    const hasStored   = prefillDl || prefillRepo;

    const { value } = await Swal.fire({
      title: 'Deliver Project Assets',
      html: `
        <div class="text-left space-y-3 mt-2">
          ${hasStored ? '<p class="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">✅ Pre-filled from developer\'s stored URLs. Edit if needed.</p>' : '<p class="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">⚠️ Developer hasn\'t stored delivery URLs yet. Enter manually.</p>'}
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">Download URL (ZIP / Drive link)</label>
            <input id="swal-dlUrl" class="swal2-input !mt-0 w-full" placeholder="https://..." value="${prefillDl}" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">GitHub Repo Invite URL (optional)</label>
            <input id="swal-repoUrl" class="swal2-input !mt-0 w-full" placeholder="https://github.com/..." value="${prefillRepo}" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">File Checksum (SHA-256, optional — for integrity proof)</label>
            <input id="swal-checksum" class="swal2-input !mt-0 w-full" placeholder="e.g. sha256:abc123..." />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">Delivery Reason / Note <span class="text-red-500">*</span></label>
            <textarea id="swal-reason" class="swal2-textarea !mt-0 w-full" rows="2"
              placeholder="e.g. All deliverables verified; sending repo access and ZIP"></textarea>
          </div>
        </div>`,
      confirmButtonText:  'Mark as Delivered',
      showCancelButton:    true,
      confirmButtonColor:  '#059669',
      didOpen: () => {
        // Swal clears value attr on render — set programmatically
        if (prefillDl)   document.getElementById('swal-dlUrl').value   = prefillDl;
        if (prefillRepo) document.getElementById('swal-repoUrl').value = prefillRepo;
      },
      preConfirm: () => {
        const dlUrl      = document.getElementById('swal-dlUrl')?.value?.trim();
        const repoUrl    = document.getElementById('swal-repoUrl')?.value?.trim();
        const checksum   = document.getElementById('swal-checksum')?.value?.trim();
        const reason     = document.getElementById('swal-reason')?.value?.trim();
        if (!dlUrl && !repoUrl) {
          Swal.showValidationMessage('At least one URL is required');
          return false;
        }
        if (!reason || reason.length < 5) {
          Swal.showValidationMessage('A delivery reason (min 5 chars) is required');
          return false;
        }
        return { downloadUrl: dlUrl, repoInviteUrl: repoUrl, fileChecksum: checksum, reason };
      },
    });
    if (!value) return;

    setActionId(p._id);
    try {
      await purchasesApi.adminDeliver(p._id, value);
      await load();
      Swal.fire({ icon:'success', title:'Delivered!',
        text:'Client has been notified and can now access the project.', timer:2500,
        showConfirmButton:false, toast:true, position:'top-end' });
    } catch (e) {
      Swal.fire({ icon:'error', title:'Delivery Failed', text: e.message });
    }
    setActionId(null);
  };

  // ── Release payment ──────────────────────────────────────────────────────
  const handleRelease = async (p) => {
    const amount = p.amount;
    const fee    = Math.round(amount * 0.1);
    const pay    = amount - fee;

    const { value } = await Swal.fire({
      icon: 'question', title: 'Release Payment to Developer?',
      html: `
        <p class="text-sm text-slate-600 mb-3">
          Amount: <b>₹${amount?.toLocaleString()}</b><br/>
          Platform fee (10%): <b>₹${fee?.toLocaleString()}</b><br/>
          Developer receives: <b>₹${pay?.toLocaleString()}</b>
        </p>
        <label class="block text-left text-xs font-semibold text-slate-500 mb-1">Reason for release <span class="text-red-500">*</span></label>
        <textarea id="swal-reason" class="swal2-textarea !mt-0 w-full text-sm" rows="2"
          placeholder="e.g. Delivery confirmed and client has received access"></textarea>`,
      confirmButtonText: 'Release Payment',
      showCancelButton:  true,
      confirmButtonColor: '#059669',
      preConfirm: () => {
        const reason = document.getElementById('swal-reason')?.value?.trim();
        if (!reason || reason.length < 5) {
          Swal.showValidationMessage('A reason (min 5 chars) is required');
          return false;
        }
        return reason;
      },
    });
    if (!value) return;

    setActionId(p._id);
    try {
      await purchasesApi.adminRelease(p._id, value);
      await load();
      Swal.fire({ icon:'success', title:'Payment Released!',
        text:`₹${pay?.toLocaleString()} sent to developer.`, timer:2500,
        showConfirmButton:false, toast:true, position:'top-end' });
    } catch (e) {
      Swal.fire({ icon:'error', title:'Release Failed', text: e.message });
    }
    setActionId(null);
  };

  const filtered = purchases.filter(p => {
    const title = p.projectId?.title || '';
    const buyer = p.buyerId?.name   || '';
    const matchSearch = !search || title.toLowerCase().includes(search.toLowerCase())
                                || buyer.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || p.status === filter;
    return matchSearch && matchFilter;
  });

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"/>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900">Monitor Purchases</h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by project or buyer…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
          />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-200 outline-none">
          <option value="ALL">All Statuses</option>
          {Object.entries(STATUS_LABEL).map(([k,v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label:'Total',       count: purchases.length,                                             color:'text-slate-700' },
          { label:'Need Action', count: purchases.filter(p=>['PENDING_DELIVERY','SUBMITTED'].includes(p.status)).length, color:'text-amber-600' },
          { label:'Delivered',   count: purchases.filter(p=>p.status==='DELIVERED').length,           color:'text-blue-600'  },
          { label:'Completed',   count: purchases.filter(p=>p.status==='COMPLETED').length,           color:'text-emerald-600'},
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{s.label}</p>
            <p className={`text-2xl font-extrabold mt-1 ${s.color}`}>{s.count}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Project</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Buyer</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Type</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Amount</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center text-slate-400 py-12">No purchases found</td></tr>
            ) : filtered.map(p => {
              const isCustom = p.projectType === 'CUSTOMIZABLE';
              const canDeliver = !isCustom && ['PENDING_FULFILLMENT','PENDING_DELIVERY'].includes(p.status);
              const canRelease = (!isCustom && ['DELIVERED','CLIENT_APPROVED'].includes(p.status))
                              || (isCustom && ['SUBMITTED'].includes(p.taskId?.status || ''));
              const busy = actionId === p._id;

              return (
                <tr key={p._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800 truncate max-w-[160px]">{p.projectId?.title || '—'}</p>
                    <p className="text-xs text-slate-400">{new Date(p.purchaseDate || p.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-700">{p.buyerId?.name  || '—'}</p>
                    <p className="text-xs text-slate-400">{p.buyerId?.email || ''}</p>                    {p.buyerId?.role && (
                      <span className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        p.buyerId.role === 'DEVELOPER' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                      }`}>{p.buyerId.role}</span>
                    )}                  </td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold w-fit ${
                      isCustom ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {isCustom ? <Wrench className="w-3 h-3"/> : <PackageCheck className="w-3 h-3"/>}
                      {isCustom ? 'Custom' : 'Ready'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    ₹{p.amount?.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLOR[p.status]||'bg-slate-100 text-slate-600'}`}>
                      {STATUS_LABEL[p.status] || p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {canDeliver && (
                        <button onClick={() => handleDeliver(p)} disabled={busy}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-all disabled:opacity-60">
                          {busy ? <Loader2 className="w-3 h-3 animate-spin"/> : <Download className="w-3 h-3"/>}
                          Deliver
                        </button>
                      )}
                      {canRelease && (
                        <button onClick={() => handleRelease(p)} disabled={busy}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-all disabled:opacity-60">
                          {busy ? <Loader2 className="w-3 h-3 animate-spin"/> : <DollarSign className="w-3 h-3"/>}
                          Release Pay
                        </button>
                      )}
                      {p.status === 'COMPLETED' && (
                        <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                          <CheckCircle className="w-3.5 h-3.5"/> Done
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
