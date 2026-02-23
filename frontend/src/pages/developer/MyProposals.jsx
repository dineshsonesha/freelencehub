import { useEffect, useState } from 'react';
import { proposalsApi } from '../../lib/api';
import { DollarSign, Clock, FileText, Send } from 'lucide-react';
import { Skeleton } from '../../components/ui/skeleton';
import { EmptyState } from '../../components/ui/empty-state';
import { useNavigate } from 'react-router-dom';

const STATUS = {
  PENDING:'bg-amber-100 text-amber-700 border-amber-200', 
  ACCEPTED:'bg-emerald-100 text-emerald-700 border-emerald-200',
  REJECTED:'bg-red-100 text-red-700 border-red-200', 
  WITHDRAWN:'bg-slate-100 text-slate-600 border-slate-200',
};

export default function MyProposals() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading]     = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    proposalsApi.getMine().then(r => setProposals(r.data||[])).catch(console.error).finally(()=>setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Proposals</h1>
          <p className="text-slate-500 text-sm mt-1">Track the status of your submitted job proposals.</p>
        </div>
        <button onClick={() => navigate('/developer/find-jobs')} className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors shadow-sm">
          <Send className="w-4 h-4" />
          Find More Jobs
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-2 w-2/3">
                  <Skeleton className="h-6 w-3/4 rounded-lg" />
                  <Skeleton className="h-4 w-full rounded-lg" />
                  <Skeleton className="h-4 w-5/6 rounded-lg" />
                </div>
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <div className="flex gap-4 pt-4 border-t border-slate-100">
                <Skeleton className="h-5 w-24 rounded-md" />
                <Skeleton className="h-5 w-32 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : proposals.length === 0 ? (
        <EmptyState 
          icon={FileText}
          title="No proposals yet"
          description="You haven't submitted any proposals. Browse available jobs and start bidding to land your first client."
          actionLabel="Browse Jobs"
          onAction={() => navigate('/developer/find-jobs')}
        />
      ) : (
        <div className="space-y-4">
          {proposals.map(p => (
            <div key={p._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft hover:shadow-soft-lg transition-all duration-300 group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                    {p.taskId?.title || 'Job Title Unavailable'}
                  </h3>
                  <p className="text-slate-600 mt-2 line-clamp-2 leading-relaxed">{p.message || p.coverLetter}</p>
                  
                  <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-emerald-600 font-semibold bg-emerald-50 px-3 py-1.5 rounded-lg">
                      <DollarSign className="w-4 h-4"/>
                      ₹{p.bidAmount?.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 font-medium bg-slate-50 px-3 py-1.5 rounded-lg">
                      <Clock className="w-4 h-4 text-slate-400"/>
                      {p.deliveryTime || p.estimatedDuration}
                    </div>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${STATUS[p.status]||'bg-slate-100 text-slate-600 border-slate-200'}`}>
                  {p.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
