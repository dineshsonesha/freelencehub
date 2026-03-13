import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Play } from 'lucide-react'

const DOTS = [
  { top: '12%', left: '7%'  },
  { top: '18%', left: '76%' },
  { top: '32%', left: '55%' },
  { top: '48%', left: '10%' },
  { top: '62%', left: '90%' },
  { top: '75%', left: '38%' },
  { top: '85%', left: '65%' },
]

const ParticleField = () => (
  <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
    {DOTS.map((dot, idx) => (
      <span
        key={idx}
        className="absolute h-1.5 w-1.5 rounded-full bg-indigo-300/50 animate-landing-glow"
        style={{ top: dot.top, left: dot.left, animationDelay: `${idx * 0.35}s` }}
      />
    ))}
  </div>
)

const Landherosection = ({ scrollY }) => {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 })

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    setTilt({
      rotateY: ((x / rect.width) - 0.5) * 10,
      rotateX: (0.5 - y / rect.height) * 8,
    })
  }

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 })

  return (
    <section className="relative overflow-hidden px-6 pb-28 pt-12 sm:pt-14 lg:pt-16 sm:px-8 lg:px-12">
      {/* Parallax BG */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ transform: `translateY(${scrollY * 0.3}px)` }}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(79,70,229,0.18),transparent_38%),radial-gradient(circle_at_82%_14%,rgba(59,130,246,0.15),transparent_36%),radial-gradient(circle_at_54%_78%,rgba(99,102,241,0.11),transparent_42%)]" />
        <div className="absolute inset-0 opacity-[0.06] [background-size:52px_52px] [background-image:linear-gradient(to_right,rgba(148,163,184,0.5)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.5)_1px,transparent_1px)]" />
      </div>

      <ParticleField />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-16 lg:grid-cols-2">
        {/* Left — copy */}
        <div className="max-w-2xl">
          {/* Badge */}
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-indigo-300">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Now in beta — join today
          </div>

          <h1 className="font-grotesk text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-white">
            Hire Top{' '}
            <span className="relative">
              <span className="relative z-10 bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                Freelance
              </span>
              <span className="absolute bottom-1 left-0 right-0 h-3 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 blur-sm" />
            </span>
            {' '}Developers
          </h1>

          <p className="mt-7 font-inter text-lg text-slate-300/80 leading-relaxed max-w-lg">
            Connect with elite freelance developers and ship your next product faster with powerful collaboration tools and milestone-based payments.
          </p>

          {/* Stats row */}
          <div className="mt-9 flex items-center gap-6 text-sm">
            {[['500+', 'Developers'], ['98%', 'Satisfaction'], ['$0', 'Setup fee']].map(([val, label]) => (
              <div key={label} className="text-center">
                <div className="text-lg font-black text-white">{val}</div>
                <div className="text-[11px] text-white/40 font-medium mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link to="/auth"
              className="group relative inline-flex items-center justify-center gap-2 rounded-xl px-8 py-4 text-[15px] font-bold text-white transition-all duration-300 hover:scale-105 active:scale-95">
              <span className="absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 blur-lg opacity-60 group-hover:opacity-90 transition-opacity duration-300" />
              <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600" />
              <span className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/20 to-transparent" />
              <span className="absolute inset-0 rounded-xl border border-white/20" />
              <span className="relative z-10 flex items-center gap-2">
                Get Started Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <a href="#how-it-works"
              className="group inline-flex items-center gap-2.5 rounded-xl px-6 py-4 text-[15px] font-semibold text-white/80 border border-white/[0.12] hover:border-white/25 hover:text-white hover:bg-white/[0.06] backdrop-blur-sm transition-all duration-300">
              <Play className="w-4 h-4 fill-current opacity-70" />
              See how it works
            </a>
          </div>
        </div>

        {/* Right — terminal card */}
        <div className="relative">
          <div className="absolute -inset-10 rounded-[2.5rem] bg-gradient-to-br from-indigo-500/20 via-blue-500/15 to-purple-500/20 blur-3xl opacity-80" />
          <div
            className="relative animate-landing-float rounded-3xl border border-indigo-300/15 bg-slate-900/50 p-3 shadow-[0_28px_80px_-30px_rgba(79,70,229,0.9)] backdrop-blur-2xl transition-transform duration-300 will-change-transform"
            onMouseMove={handleMove}
            onMouseLeave={resetTilt}
            style={{
              transform: `perspective(1200px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Gloss shine */}
            <div className="pointer-events-none absolute inset-0 rounded-3xl bg-[linear-gradient(125deg,rgba(255,255,255,0.13),transparent_35%,transparent_65%,rgba(99,102,241,0.10))]" />

            {/* Terminal window */}
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#050c1a]">
              {/* Title bar */}
              <div className="flex items-center gap-2 border-b border-white/[0.07] bg-[#0a1628]/90 px-5 py-3.5">
                <span className="h-3 w-3 rounded-full bg-red-500/80" />
                <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                <span className="ml-4 text-xs text-slate-400 font-mono">~ terminal</span>
              </div>

              {/* Video or fallback terminal */}
              <video
                className="aspect-[16/10] w-full object-cover"
                autoPlay loop muted playsInline preload="auto"
              >
                <source src="/Dark_modern_developer_terminal_interface_cursor_bl_bea7a44c93.mp4" type="video/mp4" />
              </video>

              {/* Overlay text */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050c1a] via-[#050c1a]/60 to-transparent px-5 py-5 font-mono text-sm">
                <p className="text-slate-400">$ npm run freelancer-portal:start</p>
                <p className="text-slate-400 mt-1">→ Auth · Projects · Proposals · Milestones</p>
                <p className="text-emerald-400 mt-1">✔ FreelancerHub live with 500+ developers</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Landherosection
