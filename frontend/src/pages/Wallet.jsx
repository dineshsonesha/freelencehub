import { useEffect, useState } from 'react';
import { walletApi } from '../lib/api';
import {
  DollarSign, ArrowUpCircle, ArrowDownCircle, Wallet as WalletIcon,
  Loader2, PlusCircle, History, CreditCard, Zap, ShieldCheck, TrendingUp,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import swal from '../utils/swal';

const loadRazorpayScript = () =>
  new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload  = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

const QUICK_AMOUNTS = [100, 500, 1000, 2000, 5000];

const TX_ICON = {
  CREDIT: ArrowUpCircle, DEBIT: ArrowDownCircle, ESCROW_HOLD: WalletIcon,
  ESCROW_RELEASE: ArrowUpCircle, ESCROW_REFUND: ArrowUpCircle, REFUND: ArrowUpCircle,
  COMMISSION: DollarSign,
};
const TX_COLOR = {
  CREDIT:'text-emerald-600 dark:text-emerald-400', DEBIT:'text-rose-500 dark:text-rose-400', ESCROW_HOLD:'text-amber-500 dark:text-amber-400',
  ESCROW_RELEASE:'text-emerald-600 dark:text-emerald-400', ESCROW_REFUND:'text-blue-500 dark:text-blue-400', REFUND:'text-blue-500 dark:text-blue-400',
  COMMISSION:'text-purple-500 dark:text-purple-400',
};
const TX_BG = {
  CREDIT:'bg-emerald-50 dark:bg-emerald-500/20', DEBIT:'bg-rose-50 dark:bg-rose-500/20', ESCROW_HOLD:'bg-amber-50 dark:bg-amber-500/20',
  ESCROW_RELEASE:'bg-emerald-50 dark:bg-emerald-500/20', ESCROW_REFUND:'bg-blue-50 dark:bg-blue-500/20', REFUND:'bg-blue-50 dark:bg-blue-500/20',
  COMMISSION:'bg-purple-50 dark:bg-purple-500/20',
};

/* ── Small Razorpay "R" logo ─────────────────────────────────────── */
const RazorpayLogo = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="6" fill="#072654"/>
    <path d="M8 24L13.5 8H20.5C23.5 8 25 9.8 24.2 12.5L22.5 18C21.9 20 20.2 21.5 18 21.5H14L12 24H8ZM14.5 18.5H17.5C18.5 18.5 19.3 17.9 19.6 17L21.2 12C21.5 11 21 10.5 20 10.5H17L14.5 18.5Z" fill="white"/>
  </svg>
);

/* ── Payment-method pill ─────────────────────────────────────────── */
const MethodPill = ({ label, color }) => (
  <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md border ${color}`}>
    {label}
  </span>
);

export default function Wallet() {
  const [wallet, setWallet]   = useState(null);
  const [txns, setTxns]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [addAmt, setAddAmt]   = useState('');
  const [adding, setAdding]   = useState(false);
  const [withdrawAmt, setWithdrawAmt] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  const load = async () => {
    try {
      const [w, t] = await Promise.all([walletApi.get(), walletApi.getTransactions()]);
      setWallet(w.data); setTxns(t.data || []);
    } catch (error) {
      console.error('Failed to load wallet:', error);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSuccess = (message) => swal.successToast('Success!', message);
  const handleError = (error) => swal.error('Transaction Failed', error.message || 'Something went wrong. Please try again.');

  const payViaRazorpay = async () => {
    const amt = parseFloat(addAmt);
    if (!amt || amt < 1) return;
    setAdding(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error('Failed to load Razorpay SDK. Check your internet connection.');

      const { data: order } = await walletApi.createOrder(amt);

      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key:         order.keyId,
          amount:      order.amount,
          currency:    order.currency,
          order_id:    order.orderId,
          name:        'FreelancePortal',
          description: 'Wallet Top-up',
          image:       'https://i.imgur.com/n5tjHFD.png',
          theme:       { color: '#4f46e5' },
          prefill:     {},
          handler: async (response) => {
            try {
              await walletApi.verifyPayment({
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature:  response.razorpay_signature,
                amount:              order.amount,
              });
              setAddAmt('');
              await load();
              handleSuccess(`₹${amt.toLocaleString()} added to your wallet via Razorpay!`);
              resolve();
            } catch (err) { reject(err); }
          },
          modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
        });
        rzp.open();
      });
    } catch (e) {
      if (e.message !== 'Payment cancelled') handleError(e);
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
      await load();
      handleSuccess(`Successfully withdrew ₹${withdrawAmt} from your wallet.`);
    } catch (e) { handleError(e); }
    setWithdrawing(false);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div><Skeleton className="h-8 w-32 mb-2" /><Skeleton className="h-4 w-64" /></div>
        <Skeleton className="h-44 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-52 w-full rounded-xl" />
          <Skeleton className="h-52 w-full rounded-xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Wallet & Billing</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your funds, add balance, and view transaction history.</p>
      </div>

      {/* ── Balance Card ─────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-40 h-40 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-indigo-300 text-xs font-semibold flex items-center gap-2 mb-3 uppercase tracking-widest">
              <WalletIcon className="w-4 h-4" /> Available Balance
            </p>
            <p className="text-5xl font-extrabold tracking-tight">
              ₹{wallet?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) ?? '0.00'}
            </p>
            <p className="text-indigo-300/70 text-xs mt-2">Ready to use for projects &amp; escrow</p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            {wallet?.escrowBalance > 0 && (
              <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-4 min-w-[180px]">
                <p className="text-amber-300 text-[10px] font-semibold uppercase tracking-widest mb-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse inline-block" />
                  Held in Escrow
                </p>
                <p className="text-2xl font-bold">₹{wallet.escrowBalance.toLocaleString()}</p>
              </div>
            )}
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] text-emerald-300 font-medium">Secured by Razorpay</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Actions Grid ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Add Funds via Razorpay */}
        <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-indigo-500/20 p-6 shadow-sm hover:shadow-md dark:hover:shadow-indigo-500/10 transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">Add Funds</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Instant deposit via Razorpay</p>
              </div>
            </div>
            <RazorpayLogo size={28} />
          </div>

          {/* Quick amount presets */}
          <div className="flex flex-wrap gap-2 mb-3">
            {QUICK_AMOUNTS.map(q => (
              <button key={q} onClick={() => setAddAmt(String(q))}
                className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all ${
                  addAmt === String(q)
                    ? 'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500'
                    : 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:hover:border-indigo-400 dark:hover:text-indigo-300 dark:hover:bg-indigo-500/10'
                }`}>
                ₹{q.toLocaleString()}
              </button>
            ))}
          </div>

          {/* Custom amount + Pay */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm font-semibold">₹</span>
              <input type="number" value={addAmt} onChange={e => setAddAmt(e.target.value)}
                placeholder="Enter amount" min="1"
                className="w-full pl-8 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all"/>
            </div>
            <button onClick={payViaRazorpay} disabled={adding || !addAmt || Number(addAmt) < 1}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow">
              {adding ? <Loader2 className="w-4 h-4 animate-spin"/> : <><Zap className="w-4 h-4"/>Pay</>}
            </button>
          </div>

          {/* Payment methods row */}
          <div className="flex items-center gap-2 flex-wrap mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50">
            <MethodPill label="UPI" color="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-400"/>
            <MethodPill label="Cards" color="border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/40 dark:bg-blue-500/10 dark:text-blue-400"/>
            <MethodPill label="Net Banking" color="border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-400"/>
            <MethodPill label="Wallets" color="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-400"/>
            <span className="ml-auto text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-500"/> 100% Secure
            </span>
          </div>
        </div>

        {/* Withdraw Funds */}
        <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-violet-500/20 p-6 shadow-sm hover:shadow-md dark:hover:shadow-violet-500/10 transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-slate-100 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 rounded-lg">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Withdraw Funds</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Transfer to your bank account</p>
            </div>
          </div>

          <div className="mb-3 p-3 bg-slate-50 dark:bg-slate-700/40 rounded-lg border border-slate-100 dark:border-slate-600/50 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">Available to withdraw</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500"/>
              ₹{wallet?.balance?.toLocaleString() ?? '0'}
            </span>
          </div>

          <div className="flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm font-semibold">₹</span>
              <input type="number" value={withdrawAmt} onChange={e => setWithdrawAmt(e.target.value)}
                placeholder="Enter amount" min="1" max={wallet?.balance || 0}
                className="w-full pl-8 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 dark:focus:ring-violet-400 focus:border-violet-500 dark:focus:border-violet-400 transition-all"/>
            </div>
            <button onClick={withdraw} disabled={withdrawing || !withdrawAmt || Number(withdrawAmt) <= 0}
              className="flex items-center justify-center gap-2 px-6 py-2.5 bg-slate-800 dark:bg-violet-700 hover:bg-slate-900 dark:hover:bg-violet-600 text-white text-sm font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow">
              {withdrawing ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Withdraw'}
            </button>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-3">Processing time: 1-3 business days</p>
        </div>
      </div>

      {/* ── Transaction History ──────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/50 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/50 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/40">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-slate-500 dark:text-indigo-400" />
            <h2 className="font-semibold text-slate-800 dark:text-white">Transaction History</h2>
          </div>
          {txns.length > 0 && (
            <span className="text-xs text-slate-400 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/60 px-2.5 py-1 rounded-full font-medium">
              {txns.length} records
            </span>
          )}
        </div>

        {txns.length === 0 ? (
          <EmptyState
            icon={History}
            title="No transactions yet"
            description="Your transaction history will appear here once you add funds, withdraw, or participate in projects."
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {txns.map(tx => {
              const Icon = TX_ICON[tx.type] || DollarSign;
              const colorClass = TX_COLOR[tx.type] || 'text-slate-600 dark:text-slate-400';
              const bgClass    = TX_BG[tx.type]    || 'bg-slate-50 dark:bg-slate-700/50';
              const isPositive = ['CREDIT','ESCROW_RELEASE','ESCROW_REFUND','REFUND'].includes(tx.type);
              return (
                <div key={tx._id} className="flex items-center justify-between px-6 py-4 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl ${bgClass}`}>
                      <Icon className={`w-5 h-5 ${colorClass}`}/>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {tx.description || tx.type?.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                          day:'numeric', month:'short', year:'numeric',
                          hour:'2-digit', minute:'2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-base font-bold ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-100'}`}>
                      {isPositive ? '+' : '-'}₹{tx.amount?.toLocaleString()}
                    </span>
                    <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">
                      {tx.type?.replace(/_/g, ' ')}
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
