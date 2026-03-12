import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, XCircle, Loader2, Briefcase } from 'lucide-react';
import { Button } from '../../components/ui/button';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setErrorMsg('No verification token found in the URL.');
      return;
    }

    authApi.verifyEmail(token)
      .then((res) => {
        if (!res.success || !res.data) throw new Error(res.error || 'Verification failed');
        const { user, token: jwt, missingFields = [] } = res.data;
        login(user, jwt);
        setStatus('success');

        // Redirect after short delay
        setTimeout(() => {
          if (missingFields.includes('phone') || missingFields.includes('phoneVerification')) {
            navigate('/complete-profile', { replace: true });
          } else {
            const role = (user?.role || '').toUpperCase();
            if (role === 'DEVELOPER') navigate('/dashboard/freelancer', { replace: true });
            else if (role === 'CLIENT') navigate('/dashboard/client', { replace: true });
            else navigate('/auth', { replace: true });
          }
        }, 2500);
      })
      .catch((err) => {
        setStatus('error');
        setErrorMsg(err.message || 'Verification failed. The link may have expired.');
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="flex justify-center">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">WorkSphere</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-5">
          {status === 'verifying' && (
            <>
              <div className="flex justify-center">
                <Loader2 className="h-14 w-14 text-indigo-600 animate-spin" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Verifying your email…</h2>
                <p className="text-sm text-slate-500 mt-1">Please wait a moment.</p>
              </div>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
                  <CheckCircle2 className="h-10 w-10 text-green-500" />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Email verified!</h2>
                <p className="text-sm text-slate-500 mt-1">Redirecting you now…</p>
              </div>
              <div className="flex justify-center">
                <Loader2 className="h-4 w-4 text-slate-400 animate-spin" />
              </div>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                  <XCircle className="h-10 w-10 text-red-400" />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Verification failed</h2>
                <p className="text-sm text-slate-500 mt-1">{errorMsg}</p>
              </div>
              <Button
                onClick={() => navigate('/verify-email-pending', { replace: true })}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Resend verification email
              </Button>
                <button
                onClick={() => navigate('/auth', { replace: true })}
                className="w-full text-sm text-slate-500 hover:underline"
              >
                Back to sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
