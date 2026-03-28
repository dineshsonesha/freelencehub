import { useState, useEffect } from 'react';
import { ShieldCheck, Star, ArrowRight, Lock } from 'lucide-react';
import AuthTabs from './AuthTabs';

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

export default function AuthLayout() {
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % FEATURES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="min-h-screen w-full lg:grid lg:grid-cols-2"
      style={{ background: '#040b1a' }}
    >
      {/* ── LEFT PANEL ── */}
      <div
        className="relative hidden h-screen flex-col justify-between p-10 xl:p-12 text-white lg:flex overflow-hidden"
        style={{
          background:
            'linear-gradient(135deg, rgba(15,23,42,0.98) 0%, rgba(10,15,35,0.98) 100%)',
        }}
      >
        {/* Background gradients */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 20% 20%, rgba(99,102,241,0.18) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(59,130,246,0.14) 0%, transparent 45%), radial-gradient(circle at 55% 90%, rgba(139,92,246,0.10) 0%, transparent 40%)',
            }}
          />
          {/* Grid */}
          <div
            className="absolute inset-0 opacity-[0.055]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(148,163,184,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.5) 1px, transparent 1px)',
              backgroundSize: '52px 52px',
            }}
          />
          {/* Glowing particles */}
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
          {/* Glowing orbs */}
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

        {/* Logo */}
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

        {/* Hero copy */}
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

          {/* Feature cards */}
          <div className="space-y-3">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              const isActive = i === activeFeature;
              return (
                <div
                  key={f.title}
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
                      background: isActive
                        ? 'rgba(99,102,241,0.25)'
                        : 'rgba(255,255,255,0.05)',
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
                      {f.title}
                    </p>
                    <p
                      style={{
                        fontSize: 11,
                        color: 'rgba(148,163,184,0.6)',
                        marginTop: 2,
                      }}
                    >
                      {f.desc}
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

        {/* Footer trust row */}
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

      {/* ── RIGHT PANEL (form) — original unchanged ── */}
      <div className="flex h-screen flex-col overflow-y-auto" style={{ backgroundColor: '#ffffff' }}>
        <div className="flex flex-1 flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full flex-col space-y-8 sm:w-[420px]">

            <div className="flex flex-col space-y-2 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Welcome to FreelanceHub
              </h2>
              <p className="text-sm text-slate-500">
                Enter your credentials to manage your projects
              </p>
            </div>

            <AuthTabs />

            <div className="text-center text-xs text-slate-500">
              Protected by reCAPTCHA and subject to the{' '}
              <a href="#" className="underline hover:text-indigo-600 mx-1">Privacy Policy</a>
              and
              <a href="#" className="underline hover:text-indigo-600 mx-1">Terms of Service</a>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}