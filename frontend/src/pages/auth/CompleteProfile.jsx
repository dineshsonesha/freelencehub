import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import swal from '../../utils/swal';
import {
  Phone, ShieldCheck, ArrowRight, RotateCcw, CheckCircle2, Loader2,
  Briefcase, Globe, Star,
} from 'lucide-react';

const resolveDashboardPath = (role) => {
  const r = (role || '').toString().toUpperCase();
  if (r === 'CLIENT') return '/dashboard/client';
  if (r === 'DEVELOPER' || r === 'FREELANCER') return '/dashboard/freelancer';
  if (r === 'ADMIN') return '/dashboard/admin';
  return '/auth';
};

/* ── Reusable left branding panel (same as AuthLayout) ─────────────────── */
function BrandPanel() {
  return (
    <div className="relative hidden h-full flex-col justify-between bg-slate-900 p-12 text-white lg:flex dark:border-r overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-slate-900">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#818cf81a_1px,transparent_1px),linear-gradient(to_bottom,#818cf81a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[100px]" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[100px]" />
      </div>

      {/* Logo */}
      <div className="relative z-10 flex items-center space-x-2">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <Briefcase className="h-6 w-6 text-white" />
        </div>
        <span className="text-2xl font-bold tracking-tight">FreelanceHub</span>
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-lg space-y-8">
        <h1 className="text-5xl font-extrabold tracking-tight leading-tight">
          Almost there.<br />
          <span className="text-indigo-400">One last step.</span>
        </h1>
        <p className="text-lg text-slate-300 leading-relaxed">
          Verify your phone number to secure your account and unlock all platform features.
        </p>

        <div className="space-y-4 pt-4">
          <div className="flex items-center space-x-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 border border-slate-700">
              <ShieldCheck className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <p className="font-medium text-white">2-Step Verification</p>
              <p className="text-sm text-slate-400">Protect your account with phone OTP</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 border border-slate-700">
              <Globe className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <p className="font-medium text-white">Global Access</p>
              <p className="text-sm text-slate-400">Work with clients & talent worldwide</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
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

const STEPS = [
  { id: 1, label: 'Phone', icon: Phone },
  { id: 2, label: 'Verify', icon: ShieldCheck },
];

const formatPhonePreview = (value) => {
  const text = String(value || '').trim();
  if (!text) return '';
  return text.startsWith('+') ? text : `+${text}`;
};

export default function CompleteProfile() {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState(user?.phone || '');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    try {
      const res = await authApi.addPhone(phone.trim());
      if (!res.success) throw new Error(res.error || 'Could not send OTP');
      setPhone(res?.data?.phone || phone.trim());
      setStep(2);
      setCountdown(60);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err) {
      swal.error('Failed to send OTP', err.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) return;
    setLoading(true);
    try {
      const res = await authApi.verifyPhone(phone.trim(), code);
      if (!res.success || !res.data?.user) throw new Error(res.error || 'Verification failed');

      const token = sessionStorage.getItem('token');
      login(res.data.user, token);

      swal.successToast('Phone verified!');
      navigate(resolveDashboardPath(res.data.user.role), { replace: true });
    } catch (err) {
      swal.error('Invalid OTP', err.message || 'Please try again');
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const updated = [...otp];
    updated[index] = digit;
    setOtp(updated);
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const updated = pasted.split('').concat(Array(6).fill('')).slice(0, 6);
    setOtp(updated);
    const nextEmpty = updated.findIndex((d) => !d);
    otpRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus();
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setLoading(true);
    try {
      const res = await authApi.addPhone(phone.trim());
      if (!res.success) throw new Error(res.error);
      setPhone(res?.data?.phone || phone.trim());
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
      swal.successToast('New OTP sent');
    } catch (err) {
      swal.error('Could not resend', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    /* Same shell as AuthLayout — left brand panel + right form */
    <div className="min-h-screen w-full lg:grid lg:grid-cols-2 overflow-hidden bg-slate-50">

      {/* LEFT — Persistent branding panel */}
      <BrandPanel />

      {/* RIGHT — Form area */}
      <div className="flex h-screen flex-col overflow-y-auto" style={{ backgroundColor: '#ffffff' }}>
        <div className="flex flex-1 flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full flex-col space-y-8 sm:w-[420px]">

            {/* Header */}
            <div className="flex flex-col space-y-2 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Verify your phone</h2>
              <p className="text-sm text-slate-500">
                {step === 1
                  ? 'Enter your mobile number to receive a one-time code'
                  : `We sent a 6-digit code to ${formatPhonePreview(phone)}`}
              </p>
            </div>

            {/* Step pills */}
            <div className="flex items-center justify-center gap-2">
              {STEPS.map((s, i) => {
                const done = step > s.id;
                const active = step === s.id;
                return (
                  <div key={s.id} className="flex items-center gap-2">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all
                      ${done ? 'bg-emerald-100 text-emerald-700' : active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'bg-slate-100 text-slate-400'}`}>
                      {done ? <CheckCircle2 size={13} /> : <s.icon size={13} />}
                      {s.label}
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className={`h-px w-8 rounded ${step > s.id ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                    )}
                  </div>
                );
              })}
            </div>

            {/* ── Step 1 ── */}
            {step === 1 && (
              <form onSubmit={handleSendOtp} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Mobile number</label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent bg-slate-50 transition-all">
                    <span className="pl-4 text-slate-500 text-sm font-medium select-none">+91</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      required
                      className="flex-1 bg-transparent py-3 pr-4 text-slate-900 placeholder-slate-400 text-sm outline-none"
                    />
                  </div>
                  <p className="text-xs text-slate-400 pl-1">Include country code (e.g. 91 for India)</p>
                </div>

                <button
                  type="submit"
                  disabled={loading || !phone.trim()}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold py-3 shadow-md shadow-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                  {loading ? 'Sending...' : 'Send verification code'}
                </button>
              </form>
            )}

            {/* ── Step 2 ── */}
            {step === 2 && (
              <form onSubmit={handleVerify} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">6-digit code</label>
                  <div className="flex gap-2.5 justify-center" onPaste={handleOtpPaste}>
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => (otpRefs.current[i] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 outline-none transition-all
                          ${digit ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-slate-50 text-slate-900'}
                          focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200`}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.join('').length < 6}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold py-3 shadow-md shadow-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                  {loading ? 'Verifying...' : 'Verify & continue'}
                </button>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <button type="button" onClick={() => { setStep(1); setOtp(['', '', '', '', '', '']); }}
                    className="hover:text-slate-700 transition-colors">
                    ← Change number
                  </button>
                  <button type="button" onClick={handleResend} disabled={countdown > 0 || loading}
                    className={`flex items-center gap-1 transition-colors ${countdown > 0 ? 'text-slate-400 cursor-not-allowed' : 'text-indigo-600 hover:text-indigo-800'}`}>
                    <RotateCcw size={11} />
                    {countdown > 0 ? `Resend in ${countdown}s` : 'Resend code'}
                  </button>
                </div>
              </form>
            )}

            <p className="text-center text-xs text-slate-400">
              Your number is used only for security. We never share it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
