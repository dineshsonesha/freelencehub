import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersApi, reviewsApi } from '../../lib/api';
import { UserCircle, Loader2, Save, Mail, Phone, User, Star, MessageSquare } from 'lucide-react';
import { ReviewStars } from '../../components/ui/ReviewStars';
import Swal from 'sweetalert2';

export default function DeveloperProfile() {
  const { user } = useAuth();
  const [form, setForm]           = useState({ name: user?.name||'', phone: user?.phone||'', email: user?.email||'' });
  const [saving, setSaving]       = useState(false);
  const [ratingData, setRatingData] = useState(null);
  const [reviews, setReviews]     = useState([]);
  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));

  useEffect(() => {
    if (!user?.userId) return;
    Promise.all([
      reviewsApi.getDevRating(user.userId),
      reviewsApi.getByDev(user.userId),
    ]).then(([rRes, rvRes]) => {
      setRatingData(rRes?.data || null);
      setReviews(rvRes?.data || []);
    }).catch(() => {});
  }, [user?.userId]);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await usersApi.update({ name: form.name, phone: form.phone });
      Swal.fire({
        icon: 'success',
        title: 'Profile Updated',
        text: 'Your profile information has been saved successfully.',
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: 'top-end',
      });
    } catch (err) { 
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: err.message || 'Could not update profile. Please try again.',
        confirmButtonColor: '#9333ea',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
          <UserCircle className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Profile</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your personal information and contact details.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft">
        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-slate-100">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center shadow-inner-soft">
            <span className="text-3xl font-bold text-purple-700">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
            <p className="text-slate-500 mt-1">{user?.email}</p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-700 text-xs font-bold rounded-lg uppercase tracking-wider border border-purple-100">
              <User className="w-3.5 h-3.5" />
              {user?.role}
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <User className="w-5 h-5" />
                </span>
                <input value={form.name} onChange={set('name')} 
                  className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"/>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <Phone className="w-5 h-5" />
                </span>
                <input value={form.phone} onChange={set('phone')} placeholder="+91 9876543210" 
                  className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"/>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <Mail className="w-5 h-5" />
              </span>
              <input value={form.email} disabled 
                className="w-full pl-11 pr-4 py-3 border border-slate-200 bg-slate-50 rounded-xl text-sm text-slate-500 cursor-not-allowed"/>
            </div>
            <p className="text-xs text-slate-500 mt-2">Email address cannot be changed. Contact support if you need to update it.</p>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-end">
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 px-8 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed">
              {saving ? <Loader2 className="w-5 h-5 animate-spin"/> : <Save className="w-5 h-5"/>}
              Save Changes
            </button>
          </div>
        </form>
      </div>

      {/* ── Rating & Reviews section ──────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-soft mt-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">My Reviews</h2>
            <p className="text-sm text-slate-500">How clients rate your work</p>
          </div>
        </div>

        {/* Summary */}
        {ratingData ? (
          <div className="flex flex-wrap items-center gap-6 p-4 bg-amber-50 rounded-xl mb-6">
            <div className="text-center">
              <p className="text-4xl font-extrabold text-amber-500">{Number(ratingData.averageRating || 0).toFixed(1)}</p>
              <ReviewStars rating={ratingData.averageRating || 0} showLabel={false} size="sm" className="justify-center mt-1" />
              <p className="text-xs text-slate-500 mt-1">{ratingData.totalReviews} review{ratingData.totalReviews !== 1 ? 's' : ''}</p>
            </div>
            {ratingData.distribution && (
              <div className="flex-1 space-y-1 min-w-[180px]">
                {[5,4,3,2,1].map(n => {
                  const count = ratingData.distribution[n] || 0;
                  const pct = ratingData.totalReviews > 0 ? Math.round((count / ratingData.totalReviews) * 100) : 0;
                  return (
                    <div key={n} className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 w-3">{n}</span>
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full transition-all" style={{width: `${pct}%`}}/>
                      </div>
                      <span className="text-xs text-slate-500 w-5 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 bg-slate-50 rounded-xl mb-6 text-center text-sm text-slate-500">
            No reviews yet — complete a job to receive your first review.
          </div>
        )}

        {/* Individual reviews */}
        {reviews.length > 0 && (
          <div className="space-y-4">
            {reviews.map(rv => (
              <div key={rv._id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-sm">
                      {rv.clientId?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{rv.clientId?.name || 'Client'}</p>
                      <p className="text-xs text-slate-400">{new Date(rv.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</p>
                    </div>
                  </div>
                  <ReviewStars rating={rv.rating} showLabel={false} size="sm" />
                </div>
                {rv.comment && (
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">&#8220;{rv.comment}&#8221;</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
