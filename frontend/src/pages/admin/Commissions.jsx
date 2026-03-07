import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { walletApi, usersApi, tasksApi } from '../../lib/api';
import { DollarSign, TrendingUp, Users, Briefcase, ExternalLink } from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';
import { EmptyState } from '../../components/ui/empty-state';

export default function Commissions() {
  const [data, setData] = useState({ txns: [], users: [], tasks: [], stats: null, loading: true });
  const navigate        = useNavigate();

  useEffect(() => {
    Promise.all([walletApi.getAllTransactions(), usersApi.getAll(), tasksApi.getAll(), walletApi.getAdminStats()])
      .then(([t, u, tk, s]) => setData({ txns: t.data || [], users: u.data || [], tasks: tk.data || [], stats: s.data || null, loading: false }))
      .catch(() => setData(d => ({ ...d, loading: false })));
  }, []);

  if (data.loading) return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Skeleton className="h-8 w-48"/>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i=><Skeleton key={i} className="h-28 rounded-xl"/>)}</div>
      <Skeleton className="h-80 rounded-xl"/>
    </div>
  );

  // Use aggregated stats from backend (accurate DB aggregation via PlatformCommission model)
  const totalCommission = data.stats?.revenue?.total  || 0;
  const mtdCommission   = data.stats?.revenue?.mtd    || 0;
  const totalEscrow     = data.stats?.escrow?.total   || 0;
  const activeEscrow    = data.stats?.escrow?.active  || 0;
  const completedTasks  = data.tasks.filter(t => t.status === 'COMPLETED').length;
  // Commission txns for the table (proper type)
  const commissionTxns  = data.txns.filter(t => t.type === 'CREDIT_PLATFORM');

  const stats = [
    { label: 'Platform Commission', value: `₹${totalCommission.toLocaleString('en-IN')}`, icon: DollarSign,  color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Commission MTD',      value: `₹${mtdCommission.toLocaleString('en-IN')}`,   icon: TrendingUp,  color: 'text-indigo-600',  bg: 'bg-indigo-50'  },
    { label: 'Total Escrow Held',   value: `₹${totalEscrow.toLocaleString('en-IN')}`,     icon: Briefcase,   color: 'text-amber-600',   bg: 'bg-amber-50'   },
    { label: 'Active Escrow',       value: `₹${activeEscrow.toLocaleString('en-IN')}`,    icon: Users,       color: 'text-purple-600',  bg: 'bg-purple-50'  },
  ];

  const txTypeMeta = {
    ESCROW_HOLD:      { label: 'Escrow Hold',      cls: 'bg-amber-100 text-amber-700'    },
    ESCROW_RELEASE:   { label: 'Escrow Release',   cls: 'bg-teal-100 text-teal-700'      },
    DEBIT_ESCROW:     { label: 'Escrow Settled',   cls: 'bg-orange-100 text-orange-700'  },
    CREDIT_PLATFORM:  { label: 'Commission',       cls: 'bg-emerald-100 text-emerald-700'},
    CREDIT_DEVELOPER: { label: 'Dev Payout',       cls: 'bg-indigo-100 text-indigo-700'  },
    REFUND:           { label: 'Refund',           cls: 'bg-red-100 text-red-700'        },
    CREDIT:           { label: 'Wallet Credit',    cls: 'bg-green-100 text-green-700'    },
    DEBIT:            { label: 'Withdrawal',       cls: 'bg-rose-100 text-rose-700'      },
    COMMISSION:       { label: 'Commission (old)', cls: 'bg-purple-100 text-purple-700'  },
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Commissions & Revenue</h1>
        <p className="text-slate-500 text-sm mt-1">Platform fee tracking and financial overview.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-soft">
            <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}><Icon className={`w-5 h-5 ${color}`}/></div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500 mt-1 font-medium">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">All Transactions ({data.txns.length})</h2>
        </div>
        {data.txns.length === 0 ? (
          <EmptyState icon={DollarSign} title="No transactions yet" description="Platform transactions will appear here once users start using escrow and marketplace."/>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>{['#','Type','Amount','From','To','Reference','Date'].map(h=>(
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.txns.map((t, i) => {
                  const meta = txTypeMeta[t.type] || { label: t.type, cls: 'bg-slate-100 text-slate-700' };
                  return (
                    <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 text-slate-400 text-xs">{i + 1}</td>
                      <td className="px-5 py-3"><span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${meta.cls}`}>{meta.label}</span></td>
                      <td className="px-5 py-3 font-semibold text-slate-900">₹{t.amount?.toLocaleString()}</td>
                      <td className="px-5 py-3 text-slate-600 truncate max-w-[120px]">{t.fromUserId?.name || '—'}</td>
                      <td className="px-5 py-3 text-slate-600 truncate max-w-[120px]">{t.toUserId?.name  || 'Platform'}</td>
                      <td className="px-5 py-3 text-slate-500 text-xs">
                        {t.referenceType === 'PURCHASE' ? (
                          <button
                            onClick={() => navigate('/admin/purchases')}
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold transition-colors">
                            PURCHASE <ExternalLink className="w-3 h-3"/>
                          </button>
                        ) : (t.referenceType || '—')}
                      </td>
                      <td className="px-5 py-3 text-slate-500 text-xs whitespace-nowrap">{t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
