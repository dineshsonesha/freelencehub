import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import swal from '../../utils/swal';
import {
  ShieldCheck, RotateCcw, Loader2,
  Lock, Star, ArrowRight,
} from 'lucide-react';

const resolveDashboardPath = (role) => {
  const r = (role || '').toString().toUpperCase();
  if (r === 'CLIENT') return '/dashboard/client';
  if (r === 'DEVELOPER' || r === 'FREELANCER') return '/dashboard/freelancer';
  if (r === 'ADMIN') return '/dashboard/admin';
  return '/auth';
};

function BrandPanel() {
  const FEATURES = [
    {
      icon: Lock,
      title: '2 Factor Authentication',
      desc: 'Secured with email & phone number verification',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Escrow Payments',
      desc: 'Milestone-based protection for every project',
    },
  ];

  const DOTS = [
    { top: '10%', left: '8%' },
    { top: '22%', left: '80%' },
    { top: '45%', left: '15%' },
    { top: '60%', left: '70%' },
    { top: '78%', left: '40%' },
    { top: '88%', left: '85%' },
  ];

  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % FEATURES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [FEATURES.length]);

  return (
    <div
      className="relative hidden h-screen flex-col justify-between p-10 xl:p-12 text-white lg:flex overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, rgba(15,23,42,0.98) 0%, rgba(10,15,35,0.98) 100%)',
      }}
    >
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(99,102,241,0.18) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(59,130,246,0.14) 0%, transparent 45%), radial-gradient(circle at 55% 90%, rgba(139,92,246,0.10) 0%, transparent 40%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.055]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.5) 1px, transparent 1px)',
            backgroundSize: '52px 52px',
          }}
        />
        {DOTS.map((dot, i) => (
          <span
            key={i}
            className="absolute h-1.5 w-1.5 rounded-full bg-indigo-300/50 animate-pulse"
            style={{
              top: dot.top,
              left: dot.left,
              animationDelay: `${i * 0.4}s`,
              animationDuration: '2.5s',
            }}
          />
        ))}
        <div
          className="absolute -top-20 -right-20 rounded-full"
          style={{
            width: 420,
            height: 420,
            background: 'rgba(99,102,241,0.09)',
            filter: 'blur(90px)',
          }}
        />
        <div
          className="absolute -bottom-20 -left-20 rounded-full"
          style={{
            width: 380,
            height: 380,
            background: 'rgba(59,130,246,0.08)',
            filter: 'blur(90px)',
          }}
        />
      </div>

      <div className="relative z-10 flex items-center gap-3">
        <div className="w-10 h-10 flex items-center justify-center">
          <img src="/freelance.png" alt="FreelanceHub Logo" className="w-full h-full object-contain" />
        </div>
        <span
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: '#f8fafc',
            letterSpacing: '-0.02em',
          }}
        >
          FreelanceHub
        </span>
      </div>

      <div className="relative z-10 space-y-7">
        <div>
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest mb-6"
            style={{
              borderColor: 'rgba(99,102,241,0.35)',
              background: 'rgba(99,102,241,0.1)',
              color: '#a5b4fc',
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ background: '#818cf8' }}
            />
            Now in beta — join today
          </div>

          <h1
            style={{
              fontSize: 'clamp(2rem, 3.5vw, 2.75rem)',
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              color: '#f8fafc',
            }}
          >
            Hire the best.{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #818cf8 0%, #60a5fa 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Work with the best.
            </span>
          </h1>

          <p
            className="mt-5 leading-relaxed"
            style={{ fontSize: 15, color: 'rgba(226,232,240,0.6)', maxWidth: 400 }}
          >
            The professional platform where top-tier freelancers and visionary companies
            connect to build the extraordinary.
          </p>
        </div>

        <div className="space-y-3">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            const isActive = i === activeFeature;
            return (
              <div
                key={feature.title}
                onClick={() => setActiveFeature(i)}
                className="flex items-center gap-4 rounded-2xl p-4 cursor-pointer transition-all duration-500"
                style={{
                  background: isActive
                    ? 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(59,130,246,0.12))'
                    : 'rgba(255,255,255,0.03)',
                  border: isActive
                    ? '1px solid rgba(99,102,241,0.4)'
                    : '1px solid rgba(255,255,255,0.06)',
                  transform: isActive ? 'translateX(6px)' : 'translateX(0)',
                  boxShadow: isActive ? '0 0 24px rgba(99,102,241,0.15)' : 'none',
                }}
              >
                <div
                  className="flex-shrink-0 rounded-xl p-2.5"
                  style={{
                    background: isActive ? 'rgba(99,102,241,0.25)' : 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(99,102,241,0.25)',
                  }}
                >
                  <Icon
                    size={16}
                    strokeWidth={1.5}
                    style={{ color: isActive ? '#a5b4fc' : 'rgba(148,163,184,0.7)' }}
                  />
                </div>
                <div>
                  <p
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: isActive ? '#f1f5f9' : 'rgba(226,232,240,0.7)',
                      lineHeight: 1.3,
                    }}
                  >
                    {feature.title}
                  </p>
                  <p
                    style={{
                      fontSize: 11,
                      color: 'rgba(148,163,184,0.6)',
                      marginTop: 2,
                    }}
                  >
                    {feature.desc}
                  </p>
                </div>
                {isActive && (
                  <ArrowRight
                    size={14}
                    className="ml-auto flex-shrink-0"
                    style={{ color: '#818cf8' }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="relative z-10 flex items-center justify-between pt-6"
        style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="flex -space-x-2">
          {[1, 2, 3, 4].map((i) => (
            <img
              key={i}
              src={`/profile_img_${i}.avif`}
              alt={`Professional ${i}`}
              className="h-8 w-8 rounded-full object-cover"
              style={{ border: '2px solid rgba(10,15,35,0.9)' }}
            />
          ))}
          <div
            className="h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold"
            style={{
              border: '2px solid rgba(10,15,35,0.9)',
              background: 'rgba(99,102,241,0.3)',
              color: '#c7d2fe',
            }}
          >
            +9k
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                size={13}
                className="fill-yellow-400 text-yellow-400"
              />
            ))}
          </div>
          <span style={{ fontSize: 12, color: 'rgba(203,213,225,0.7)', fontWeight: 500 }}>
            Trusted by 10k+ pros
          </span>
        </div>
      </div>
    </div>
  );
}

const formatEmailPreview = (value) => {
  const text = String(value || '').trim();
  if (!text) return '';
  return text;
};

export default function CompleteProfile() {
  const { login, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(user?.email || '');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => {
    let active = true;

    const bootstrapOtp = async () => {
      const otpAlreadySent = !!location.state?.otpAlreadySent;

      if (otpAlreadySent) {
        setTimeout(() => otpRefs.current[0]?.focus(), 100);
        return;
      }

      setLoading(true);
      try {
        const res = await authApi.sendEmailOtp();
        if (!res.success) throw new Error(res.error || 'Could not send OTP');
        if (!active) return;
        setEmail(res?.data?.email || (user?.email || '').trim());
      } catch (err) {
        if (!active) return;
        swal.error('Failed to send OTP', err.message || 'Please try again');
      } finally {
        if (!active) return;
        setCountdown(60);
        setLoading(false);
        setTimeout(() => otpRefs.current[0]?.focus(), 100);
      }
    };

    bootstrapOtp();
    return () => {
      active = false;
    };
  }, [location.state, user?.email]);

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) return;
    setLoading(true);
    try {
      const res = await authApi.verifyEmailOtp(code);
      if (!res.success || !res.data?.user) throw new Error(res.error || 'Verification failed');

      const token = sessionStorage.getItem('token');
      login(res.data.user, token);

      swal.successToast('Email verified!');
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
      const res = await authApi.sendEmailOtp();
      if (!res.success) throw new Error(res.error);
      setEmail(res?.data?.email || email.trim());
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
    <div className="min-h-screen w-full lg:grid lg:grid-cols-2 overflow-hidden bg-slate-50">

      <BrandPanel />

      <div className="flex h-screen flex-col overflow-y-auto" style={{ backgroundColor: '#ffffff' }}>
        <div className="flex flex-1 flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full flex-col space-y-8 sm:w-[420px]">

            <div className="flex flex-col space-y-2 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Verify your email</h2>
              <p className="text-sm text-slate-500">
                {`Enter the 6-digit code sent to ${formatEmailPreview(email)}.`}
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-5">
              <div className="space-y-2">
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
                <p className="text-xs text-slate-500 text-center pt-1">
                  Check inbox or spam. Code expires in 10 minutes.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || otp.join('').length < 6}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold py-3 shadow-md shadow-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                {loading ? 'Verifying...' : 'Verify & continue'}
              </button>

              <div className="flex items-center justify-end text-xs text-slate-500">
                <button type="button" onClick={handleResend} disabled={countdown > 0 || loading}
                  className={`flex items-center gap-1 transition-colors ${countdown > 0 ? 'text-slate-400 cursor-not-allowed' : 'text-indigo-600 hover:text-indigo-800'}`}>
                  <RotateCcw size={11} />
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend code'}
                </button>
              </div>
            </form>

            <p className="text-center text-xs text-slate-400">
              Your email is used only for security. We never share it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
