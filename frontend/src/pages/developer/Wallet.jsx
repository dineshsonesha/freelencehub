import { useEffect, useState } from 'react';
import { walletApi } from '../../lib/api';
import { DollarSign, ArrowUpCircle, ArrowDownCircle, Wallet as WalletIcon, Loader2, PlusCircle, History, CreditCard } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import Swal from 'sweetalert2';

const TX_ICON = {
  CREDIT: ArrowUpCircle, DEBIT: ArrowDownCircle, ESCROW_HOLD: WalletIcon,
  ESCROW_RELEASE: ArrowUpCircle, ESCROW_REFUND: ArrowUpCircle,
};
const TX_COLOR = {
  CREDIT:'text-emerald-600', DEBIT:'text-rose-500', ESCROW_HOLD:'text-amber-500',
  ESCROW_RELEASE:'text-emerald-600', ESCROW_REFUND:'text-blue-500',
};
const TX_BG = {
  CREDIT:'bg-emerald-50', DEBIT:'bg-rose-50', ESCROW_HOLD:'bg-amber-50',
  ESCROW_RELEASE:'bg-emerald-50', ESCROW_REFUND:'bg-blue-50',
};

export default function DeveloperWallet() {
  const [wallet, setWallet]   = useState(null);
  const [txns, setTxns]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [addAmt, setAddAmt]   = useState('');
  const [adding, setAdding]   = useState(false);
  const [withdrawAmt, setWithdrawAmt] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchWallet = async () => {
    try {
      const response = await walletApi.get();
      setWallet(response.data);
    } catch (error) {
      console.error("Failed to fetch wallet", error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await walletApi.getTransactions();
      setTxns(response.data || []);
    } catch (error) {
      console.error("Failed to fetch transactions", error);
    }
  };

  const loadData = async () => {
    setLoading(true);
    await fetchWallet();
    await fetchTransactions();
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSuccess = (message) => {
    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: message,
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: 'top-end',
    });
  };

  const handleError = (error) => {
    Swal.fire({
      icon: 'error',
      title: 'Transaction Failed',
      text: error.message || 'Something went wrong. Please try again.',
      confirmButtonColor: '#4f46e5',
    });
  };

  const addFunds = async () => {
    if (!addAmt || isNaN(addAmt) || Number(addAmt) <= 0) return;
    setAdding(true);
    try { 
      await walletApi.addFunds(parseFloat(addAmt)); 
      setAddAmt(''); 
      await loadData(); 
      handleSuccess(`Successfully added ₹${addAmt} to your wallet.`);
    } catch (e) { 
      handleError(e); 
    }
    setAdding(false);
  };

  const withdraw = async () => {
    if (!withdrawAmt || isNaN(withdrawAmt) || Number(withdrawAmt) <= 0) return;
    if (Number(withdrawAmt) > (wallet?.balance || 0)) {
      handleError({ message: 'Insufficient available balance for withdrawal.' });
      return;
    }
    setWithdrawing(true);
    try { 
      await walletApi.withdraw(parseFloat(withdrawAmt)); 
      setWithdrawAmt(''); 
      await loadData(); 
      handleSuccess(`Successfully withdrew ₹${withdrawAmt} from your wallet.`);
    } catch (e) { 
      handleError(e); 
    }
    setWithdrawing(false);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <Skeleton className="h-8 w-32 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Developer Wallet</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your earnings, add balance, and view transaction history.</p>
      </div>

      {/* Balance Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 rounded-2xl p-8 text-white shadow-soft-xl">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 bg-indigo-500/20 rounded-full blur-xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-indigo-200 text-sm font-medium flex items-center gap-2 mb-2 uppercase tracking-wider">
              <WalletIcon className="w-4 h-4" /> Available Balance
            </p>
            <p className="text-5xl font-bold tracking-tight">₹{wallet?.balance?.toLocaleString() ?? '0'}</p>
          </div>
          
          {wallet?.escrowBalance > 0 && (
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-4 md:min-w-[200px]">
              <p className="text-indigo-200 text-xs font-medium uppercase tracking-wider mb-1">Held in Escrow</p>
              <p className="text-2xl font-semibold flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-amber-400 rounded-full animate-pulse"></span>
                ₹{wallet.escrowBalance.toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Add Funds */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft hover:shadow-soft-lg transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Add Funds</h3>
              <p className="text-xs text-slate-500">Deposit money into your wallet</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₹</span>
              <input type="number" value={addAmt} onChange={e=>setAddAmt(e.target.value)} placeholder="0.00" min="1"
                className="w-full pl-8 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"/>
            </div>
            <button onClick={addFunds} disabled={adding || !addAmt || Number(addAmt) <= 0}
              className="flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow">
              {adding ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Deposit'}
            </button>
          </div>
        </div>

        {/* Withdraw Funds */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft hover:shadow-soft-lg transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Withdraw Funds</h3>
              <p className="text-xs text-slate-500">Transfer money to your bank</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₹</span>
              <input type="number" value={withdrawAmt} onChange={e=>setWithdrawAmt(e.target.value)} placeholder="0.00" min="1"
                className="w-full pl-8 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all"/>
            </div>
            <button onClick={withdraw} disabled={withdrawing || !withdrawAmt || Number(withdrawAmt) <= 0}
              className="flex items-center justify-center gap-2 px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow">
              {withdrawing ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Withdraw'}
            </button>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
          <History className="w-5 h-5 text-slate-500" />
          <h2 className="font-semibold text-slate-800">Transaction History</h2>
        </div>
        
        {txns.length === 0 ? (
          <EmptyState 
            icon={History}
            title="No transactions yet"
            description="Your transaction history will appear here once you add funds, withdraw, or participate in projects."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {txns.map(tx => {
              const Icon = TX_ICON[tx.type] || DollarSign;
              const colorClass = TX_COLOR[tx.type] || 'text-slate-600';
              const bgClass = TX_BG[tx.type] || 'bg-slate-50';
              const isPositive = ['CREDIT','ESCROW_RELEASE','ESCROW_REFUND'].includes(tx.type);
              
              return (
                <div key={tx._id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50/80 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl ${bgClass}`}>
                      <Icon className={`w-5 h-5 ${colorClass}`}/>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {tx.description || tx.type?.replace(/_/g,' ')}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                          day:'numeric', month:'short', year:'numeric', 
                          hour:'2-digit', minute:'2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-base font-bold ${isPositive ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {isPositive ? '+' : '-'}₹{tx.amount?.toLocaleString()}
                    </span>
                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
                      {tx.type?.replace(/_/g,' ')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
