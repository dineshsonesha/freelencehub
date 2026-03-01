import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Swal from 'sweetalert2';
import { Mail, Briefcase, ShieldCheck, RefreshCw, Loader2, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

function BrandPanel() {
  return (
    <div className="relative hidden h-full flex-col justify-between bg-slate-900 p-12 text-white lg:flex dark:border-r overflow-hidden">
      <div className="absolute inset-0 bg-slate-900">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#818cf81a_1px,transparent_1px),linear-gradient(to_bottom,#818cf81a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[100px]" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[100px]" />
      </div>
      <div className="relative z-10 flex items-center space-x-2">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <Briefcase className="h-6 w-6 text-white" />
        </div>
        <span className="text-2xl font-bold tracking-tight">WorkSphere</span>
      </div>
      <div className="relative z-10 max-w-lg space-y-8">
        <h1 className="text-5xl font-extrabold tracking-tight leading-tight">
          Check your<br />
          <span className="text-indigo-400">inbox.</span>
        </h1>
        <p className="text-lg text-slate-300 leading-relaxed">
          A verification link has been sent to your email address. Click it to activate your account.
        </p>
        <div className="space-y-4 pt-4">
          <div className="flex items-center space-x-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 border border-slate-700">
              <ShieldCheck className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <p className="font-medium text-white">Secure Account</p>
              <p className="text-sm text-slate-400">Verified email protects your account</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 border border-slate-700">
              <Mail className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <p className="font-medium text-white">Check Spam</p>
              <p className="text-sm text-slate-400">The email may be in your spam folder</p>
            </div>
          </div>
        </div>
      </div>
      <div className="relative z-10 flex items-center justify-between border-t border-slate-800 pt-8">
        <div className="flex -space-x-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-8 rounded-full border-2 border-slate-900 bg-slate-700" />
          ))}
        </div>
        <div className="flex items-center space-x-1">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
            ))}
          </div>
          <span className="text-sm font-medium text-slate-300 ml-2">Trusted by 10k+ pros</span>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPending() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleResend = async () => {
    if (countdown > 0 || loading) return;
    setLoading(true);
    try {
      const res = await authApi.sendVerificationEmail();
      if (!res.success) throw new Error(res.error || 'Could not resend email');
      setCountdown(60);
      Swal.fire({
        icon: 'success',
        title: 'Email resent!',
        text: 'Check your inbox for the new verification link.',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
      });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed to resend', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/auth', { replace: true });
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <BrandPanel />

      <div className="flex min-h-screen flex-col items-center justify-center bg-white p-8">
        <div className="w-full max-w-sm space-y-8">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50 border-2 border-indigo-100">
                <Mail className="h-10 w-10 text-indigo-600" />
              </div>
              <div className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-yellow-400 border-2 border-white">
                <span className="text-xs font-bold text-yellow-900">1</span>
              </div>
            </div>
          </div>

          {/* Heading */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-slate-900">Verify your email</h1>
            <p className="text-slate-500 text-sm leading-relaxed">
              We sent a verification link to
            </p>
            <p className="font-semibold text-indigo-600 text-sm">{user?.email}</p>
            <p className="text-slate-500 text-sm">
              Click the link in the email to activate your account.
            </p>
          </div>

          {/* Steps */}
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-3">
            {[
              { step: '1', text: 'Open the email from WorkSphere' },
              { step: '2', text: 'Click "Verify Email Address"' },
              { step: '3', text: 'You\'ll be redirected back automatically' },
            ].map(({ step, text }) => (
              <div key={step} className="flex items-center gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white text-xs font-bold">
                  {step}
                </div>
                <span className="text-sm text-slate-600">{text}</span>
              </div>
            ))}
          </div>

          {/* Resend */}
          <div className="space-y-3">
            <Button
              onClick={handleResend}
              disabled={countdown > 0 || loading}
              className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50"
            >
              {loading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending…</>
              ) : countdown > 0 ? (
                <><RefreshCw className="mr-2 h-4 w-4" /> Resend in {countdown}s</>
              ) : (
                <><RefreshCw className="mr-2 h-4 w-4" /> Resend verification email</>
              )}
            </Button>

            <button
              onClick={handleSignOut}
              className="w-full text-sm text-slate-500 hover:text-slate-700 hover:underline"
            >
              Sign out and use a different account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
