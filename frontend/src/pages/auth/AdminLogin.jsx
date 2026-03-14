import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../lib/api';
import { Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import swal from '../../utils/swal';

const getPreferredThemeMode = () => localStorage.getItem('theme') || 'dark';

export default function AdminLogin() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login }             = useAuth();
  const navigate              = useNavigate();
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const res = await authApi.login({ email: form.email, password: form.password });
      if (!res.success || !res.data) throw new Error(res.error || 'Login failed');
      if (res.data.user.role !== 'ADMIN') throw new Error('Access denied. Admin only.');
      login(res.data.user, res.data.token);
      
      swal.successToast('Admin Access Granted', '', { themeMode: getPreferredThemeMode() });

      navigate('/dashboard/admin', { replace: true });
    } catch (err) { 
      swal.error('Access Denied', err.message || 'Invalid admin credentials.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-2xl mb-4 border border-blue-500/30">
            <ShieldCheck className="w-8 h-8 text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Portal</h1>
          <p className="text-slate-400 text-sm mt-1">Restricted access — authorized personnel only</p>
        </div>
        <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
            <input type="text" name="prevent_autofill_username" autoComplete="off" className="hidden" tabIndex={-1} />
            <input type="password" name="prevent_autofill_password" autoComplete="new-password" className="hidden" tabIndex={-1} />
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Admin Email</label>
              <input type="email" name="admin_email" autoComplete="off" value={form.email} onChange={set('email')} placeholder="admin@freelancehub.com" required
                className="w-full px-3 py-2.5 bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} name="admin_password" autoComplete="new-password" value={form.password} onChange={set('password')} placeholder="Admin password" required
                  className="w-full px-3 py-2.5 pr-10 bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPass ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin"/>}
              Sign In as Admin
            </button>
          </form>
          <p className="text-center text-xs text-slate-500 mt-6">
            Not an admin? <a href="/auth" className="text-blue-400 hover:underline">Back to main login</a>
          </p>
        </div>
      </div>
    </div>
  );
}
