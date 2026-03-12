import React, { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Code2, Menu, X, Sparkles, ArrowRight } from 'lucide-react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

const NAV_LINKS = [
  { href: '#features',     label: 'Features'     },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#developers',   label: 'Testimonials' },
]

const Landnavbar = () => {
  const navbarRef = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 1024) setMobileOpen(false) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useGSAP(() => {
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo('.js-nav-wrap', { y: -64, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.75, clearProps: 'all' })
      .fromTo('.js-nav-logo', { x: -16, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, clearProps: 'all' }, '-=0.4')
      .fromTo('.js-nav-links a', { y: -10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.07, clearProps: 'all' }, '-=0.3')
      .fromTo('.js-nav-ctas',  { x: 16,  autoAlpha: 0 }, { x: 0,  autoAlpha: 1, duration: 0.4, clearProps: 'all' }, '-=0.35')
  }, { scope: navbarRef })

  return (
    <div ref={navbarRef}>
      {/* ─────────────── HEADER ─────────────── */}
      <header
        className={`
          js-nav-wrap
          fixed top-0 left-0 w-full z-[100]
          transition-all duration-300 ease-in-out
          ${scrolled ? 'bg-slate-950/95 shadow-[0_2px_32px_-4px_rgba(0,0,0,0.8)]' : 'bg-slate-950/85'}
          backdrop-blur-xl
          border-b border-white/[0.09]
        `}
      >
        {/* Premium gradient overlay — gives indigo/purple edge glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.06) 0%, transparent 50%, rgba(139,92,246,0.04) 100%)' }}
        />
        {/* Indigo accent line — always present, brightens on scroll */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-px pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.7) 30%, rgba(59,130,246,0.8) 70%, transparent)',
            opacity: scrolled ? 1 : 0.55,
            transition: 'opacity 0.3s',
          }}
        />

        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex items-center justify-between h-16">

            {/* ── Logo ── */}
            <Link to="/" className="js-nav-logo flex items-center gap-3 shrink-0 group">
              <div
                className="relative w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #6366f1 0%, #3b82f6 100%)',
                  boxShadow: '0 0 0 1px rgba(255,255,255,0.15), 0 4px 14px rgba(99,102,241,0.5)',
                }}
              >
                <Code2 className="w-4 h-4 text-white" strokeWidth={2.5} />
                <span className="absolute inset-0 rounded-lg bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
              </div>
              <span className="text-[15px] font-semibold tracking-tight text-white whitespace-nowrap">
                Freelance<span className="text-indigo-400"> Hub</span>
              </span>
            </Link>

            {/* ── Desktop nav links ── */}
            <nav
              className="js-nav-links hidden lg:flex items-center gap-1"
              aria-label="Main navigation"
            >
              {NAV_LINKS.map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-all duration-150"
                >
                  {label}
                </a>
              ))}
            </nav>

            {/* ── Auth buttons ── */}
            <div className="js-nav-ctas flex items-center gap-2">
              {/* Sign in — ghost */}
              <Link
                to="/auth"
                className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-gray-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-all duration-150"
              >
                Sign in
              </Link>

              {/* Get Started — primary */}
              <Link
                to="/auth"
                className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
                style={{
                  background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                  boxShadow: '0 0 0 1px rgba(255,255,255,0.12), 0 4px 18px rgba(99,102,241,0.45)',
                }}
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(v => !v)}
                className="lg:hidden ml-1 p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.08] transition-all duration-150"
                aria-label="Toggle navigation"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* ── Mobile dropdown ── */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            mobileOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <nav
            className="px-4 pb-5 pt-1 space-y-1"
            style={{
              background: 'rgba(15, 23, 42, 0.97)',
              borderTop: '1px solid rgba(255,255,255,0.07)',
              backdropFilter: 'blur(20px)',
            }}
          >
            {NAV_LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center px-4 py-3 text-sm font-medium text-gray-400 hover:text-white hover:bg-white/[0.06] rounded-xl transition-all duration-150"
              >
                {label}
              </a>
            ))}

            {/* Divider */}
            <div className="my-2 border-t border-white/[0.06]" />

            <Link
              to="/auth"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-semibold text-white rounded-xl transition-all duration-200 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                boxShadow: '0 4px 18px rgba(99,102,241,0.4)',
              }}
            >
              <Sparkles className="w-4 h-4 text-indigo-200" />
              Get Started Free
            </Link>
          </nav>
        </div>
      </header>
    </div>
  )
}

export default Landnavbar
