import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { purchasesApi } from '../../lib/api';
import {
  ShoppingBag, Download, Wrench, Clock, CheckCircle, AlertCircle,
  ChevronRight, PackageCheck,
} from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';
import { EmptyState } from '../../components/ui/empty-state';

const STATUS_COLOR = {
  PENDING_FULFILLMENT: 'bg-slate-100 text-slate-600',
  PENDING_DELIVERY:    'bg-amber-100 text-amber-700',
  DELIVERED:           'bg-blue-100 text-blue-700',
  TASK_CREATED:        'bg-indigo-100 text-indigo-700',
  IN_PROGRESS:         'bg-indigo-100 text-indigo-700',
  SUBMITTED:           'bg-purple-100 text-purple-700',
  CLIENT_APPROVED:     'bg-emerald-100 text-emerald-700',
  COMPLETED:           'bg-emerald-100 text-emerald-700',
  DISPUTED:            'bg-red-100 text-red-700',
  REFUNDED:            'bg-rose-100 text-rose-700',
};
const STATUS_LABEL = {
  PENDING_FULFILLMENT: 'Payment Received',
  PENDING_DELIVERY:    'Waiting for Delivery',
  DELIVERED:           'Ready to Download',
  TASK_CREATED:        'Developer Assigned',
  IN_PROGRESS:         'In Progress',
  SUBMITTED:           'Work Submitted',
  CLIENT_APPROVED:     'You Approved',
  COMPLETED:           'Completed',
  DISPUTED:            'Disputed',
  REFUNDED:            'Refunded',
};

export default function DevMyPurchases() {
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    purchasesApi.mine()
      .then(r => setPurchases(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="max-w-3xl mx-auto space-y-4">
      <Skeleton className="h-8 w-48" />
      {[1, 2, 3].map(i => (
        <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <div className="flex justify-between">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-24" />
          </div>
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-purple-100 text-purple-600 rounded-xl">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Purchases</h1>
          <p className="text-slate-500 text-sm mt-0.5">Projects you've bought from the marketplace</p>
        </div>
      </div>

      {purchases.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No purchases yet"
          description="Browse the marketplace to find and buy projects from other developers."
          actionLabel="Browse Marketplace"
          onAction={() => navigate('/marketplace')}
        />
      ) : (
        <div className="space-y-3">
          {purchases.map(p => {
            const proj    = p.projectId || {};
            const isCustom = p.projectType === 'CUSTOMIZABLE';
            return (
              <button
                key={p._id}
                onClick={() => navigate(`/developer/purchases/${p._id}`)}
                className="w-full bg-white rounded-xl border border-slate-200 p-5 shadow-soft hover:shadow-soft-xl hover:-translate-y-0.5 transition-all text-left group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`p-2 rounded-lg flex-shrink-0 ${isCustom ? 'bg-amber-100' : 'bg-emerald-100'}`}>
                      {isCustom
                        ? <Wrench className="w-4 h-4 text-amber-600"/>
                        : <PackageCheck className="w-4 h-4 text-emerald-600"/>}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 group-hover:text-purple-700 transition-colors truncate">
                        {proj.title || 'Marketplace Project'}
                      </h3>
                      <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                        <span className="font-semibold text-emerald-600">₹{p.amount?.toLocaleString()}</span>
                        <span>·</span>
                        <span>{isCustom ? 'Customizable' : 'Ready-Made'}</span>
                        <span>·</span>
                        <span>{new Date(p.purchaseDate || p.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Developer: {p.developerId?.name || '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${STATUS_COLOR[p.status] || 'bg-slate-100 text-slate-600'}`}>
                      {STATUS_LABEL[p.status] || p.status}
                    </span>
                    {/* Action cues */}
                    {p.status === 'DELIVERED' && (
                      <span className="flex items-center gap-1 text-xs text-blue-700 font-semibold bg-blue-50 px-2 py-1 rounded-lg border border-blue-200">
                        <Download className="w-3 h-3"/> Download
                      </span>
                    )}
                    {p.status === 'COMPLETED' && (
                      <CheckCircle className="w-4 h-4 text-emerald-500"/>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-colors"/>
                  </div>
                </div>

                {/* Alert: needs action */}
                {p.status === 'DELIVERED' && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0"/>
                    Project is ready! Open to download and confirm receipt.
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
