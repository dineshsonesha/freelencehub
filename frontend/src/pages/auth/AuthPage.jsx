import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../lib/api';
import { Eye, EyeOff, Loader2, Code2 } from 'lucide-react';
import Swal from 'sweetalert2';

export default function AuthPage() {
  const [tab, setTab]           = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [form, setForm]         = useState({
    firstName:'', lastName:'', email:'', phone:'', password:'', role:'CLIENT',
  });
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleGoogleSignIn = () => {
    if (!window.google?.accounts?.id) {
      return Swal.fire({
        icon: 'error',
        title: 'Google Sign-In unavailable',
        text: 'Google Identity script is not loaded. Please refresh and try again.',
      });
    }

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      return Swal.fire({
        icon: 'error',
        title: 'OAuth not configured',
        text: 'VITE_GOOGLE_CLIENT_ID is missing in frontend environment.',
      });
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          const res = await authApi.googleLogin({
            idToken: response.credential,
            role: form.role || 'CLIENT',
            phone: form.phone || '',
          });

          if (!res.success || !res.data) throw new Error(res.error || 'Google authentication failed');

          const { user, token } = res.data;
          login(user, token);

          Swal.fire({
            icon: 'success',
            title: 'Signed in with Google',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 2500,
          });

          if (user.role === 'CLIENT') navigate('/client', { replace: true });
          else if (user.role === 'DEVELOPER') navigate('/developer', { replace: true });
          else if (user.role === 'ADMIN') navigate('/admin', { replace: true });
          else navigate('/auth', { replace: true });
        } catch (err) {
          Swal.fire({
            icon: 'error',
            title: 'Google sign-in failed',
            text: err.message || 'Could not sign in with Google',
          });
        }
      },
    });

    window.google.accounts.id.prompt();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let res;
      if (tab === 'signup') {
        res = await authApi.register({
          name: (form.firstName + ' ' + form.lastName).trim(),
          email: form.email, phone: form.phone,
          password: form.password, role: form.role,
        });
      } else {
        res = await authApi.login({ email: form.email, password: form.password });
      }
      if (!res.success || !res.data) throw new Error(res.error || 'Authentication failed');
      const { user, token } = res.data;
      login(user, token);
      
      Swal.fire({
        icon: 'success',
        title: tab === 'signup' ? 'Account created successfully!' : 'Welcome back!',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });

      if (user.role === 'CLIENT')    navigate('/client',    { replace: true });
      else if (user.role === 'DEVELOPER') navigate('/developer', { replace: true });
      else if (user.role === 'ADMIN')     navigate('/admin',     { replace: true });
      else navigate('/auth');
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Authentication Failed',
        text: err.message || 'Please check your credentials and try again.',
        confirmButtonColor: '#4f46e5',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 flex-col justify-center px-16 text-white">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Code2 className="w-6 h-6"/>
          </div>
          <span className="text-2xl font-bold">FreelanceHub</span>
        </div>
        <h2 className="text-4xl font-extrabold leading-tight mb-6">
          Connect. Build.<br/>Grow together.
        </h2>
        <p className="text-indigo-200 text-lg mb-10 leading-relaxed">
          The platform where businesses find expert developers and developers find meaningful work.
        </p>
        <div className="space-y-3">
          {['Secure escrow payments', 'Real-time messaging', 'Verified profiles', 'Marketplace for projects'].map(f => (
            <div key={f} className="flex items-center gap-3 text-indigo-100">
              <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 fill-white" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
              </div>
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right — form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Code2 className="w-4 h-4 text-white"/>
            </div>
            <span className="font-bold text-slate-800 text-lg">FreelanceHub</span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
            {/* Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl mb-7">
              {['login', 'signup'].map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                    tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}>
                  {t === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'signup' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">First name</label>
                      <input type="text" value={form.firstName} onChange={set('firstName')} required placeholder="John"
                        className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">Last name</label>
                      <input type="text" value={form.lastName} onChange={set('lastName')} required placeholder="Doe"
                        className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone</label>
                    <input type="tel" value={form.phone} onChange={set('phone')} required placeholder="+91 9876543210"
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                  </div>
                  {/* Role selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">I want to</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: 'CLIENT',    label: 'Hire Talent',  desc: 'Post jobs & projects'  },
                        { value: 'DEVELOPER', label: 'Find Work',    desc: 'Apply & earn money'   },
                      ].map(({ value, label, desc }) => (
                        <label key={value}
                          className={`flex flex-col p-3 rounded-xl border-2 cursor-pointer transition-all ${
                            form.role === value ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'
                          }`}>
                          <input type="radio" name="role" value={value} checked={form.role===value} onChange={set('role')} className="sr-only"/>
                          <span className="text-sm font-semibold text-slate-800">{label}</span>
                          <span className="text-xs text-slate-400 mt-0.5">{desc}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email address</label>
                <input type="email" value={form.email} onChange={set('email')} required placeholder="you@example.com"
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')} required
                    placeholder={tab === 'login' ? 'Enter your password' : 'Min 6 characters'}
                    className="w-full px-3 py-2.5 pr-10 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                  <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    {showPass ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin"/>}
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg transition-colors"
              >
                Continue with Google
              </button>
            </form>

            <p className="text-center text-xs text-slate-400 mt-6">
              Admin? <Link to="/admin/login" className="text-indigo-500 hover:underline font-medium">Admin login →</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
