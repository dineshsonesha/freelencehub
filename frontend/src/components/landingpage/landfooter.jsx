import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, Github, Twitter, Linkedin, Code2, Zap, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'

const FOOTER_LINKS = {
  Product:    ['Hire Developers', 'Browse Developers', 'Post a Project', 'Pricing'],
  Developers: ['Join as Developer', 'Developer Dashboard', 'Guidelines', 'Community'],
  Resources:  ['Documentation', 'Blog', 'Help Center', 'API Reference'],
  Company:    ['About Us', 'Contact', 'Careers', 'Privacy Policy', 'Terms of Service'],
}

const SOCIAL = [
  { icon: Github,   label: 'GitHub'   },
  { icon: Twitter,  label: 'Twitter'  },
  { icon: Linkedin, label: 'LinkedIn' },
]

const STATS = [
  { icon: Zap,    value: '500+', label: 'Verified Developers' },
  { icon: Shield, value: '$2M+', label: 'Escrow Processed'    },
  { icon: Code2,  value: '1K+',  label: 'Projects Shipped'    },
]

const Landfooter = () => {
  const rootRef = useRef(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      gsap.fromTo('.footer-cta-copy', { autoAlpha: 0, y: 20 }, {
        autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: '.footer-cta-copy', start: 'top 75%', once: true },
      })
      gsap.fromTo('.footer-cta-buttons', { autoAlpha: 0, y: 12 }, {
        autoAlpha: 1, y: 0, duration: 0.8, delay: 0.2, ease: 'power2.out',
        scrollTrigger: { trigger: '.footer-cta-buttons', start: 'top 78%', once: true },
      })
      gsap.fromTo('.footer-col', { autoAlpha: 0, y: 12 }, {
        autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out',
        scrollTrigger: { trigger: '.footer-grid', start: 'top 80%', once: true },
      })
      gsap.fromTo('.footer-bottom', { autoAlpha: 0 }, {
        autoAlpha: 1, duration: 0.6, delay: 0.2, ease: 'power2.out',
        scrollTrigger: { trigger: '.footer-bottom', start: 'top bottom', once: true },
      })
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef}>
      {/* ── CTA Section ─────────────────────────────── */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-blue-500/6 blur-[160px] rounded-full" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.08),transparent_50%)]" />
        </div>

        <div className="relative max-w-4xl mx-auto px-6 sm:px-8 lg:px-12 text-center">
          {/* Stats strip */}
          <div className="footer-cta-copy mb-12 flex flex-wrap justify-center gap-8 sm:gap-14">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <Icon size={18} className="text-blue-400" strokeWidth={1.5} />
                </div>
                <div className="text-2xl font-black font-grotesk text-white">{value}</div>
                <div className="text-xs text-white/40 font-medium">{label}</div>
              </div>
            ))}
          </div>

          <motion.div className="footer-cta-copy">
            <h2 className="font-grotesk text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-6 leading-tight">
              Ready to Build Your{' '}
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                Next Product?
              </span>
            </h2>
            <p className="font-inter text-base text-white/45 leading-relaxed max-w-2xl mx-auto mb-12">
              Hire top freelance developers and turn your ideas into shipped products, faster than you thought possible.
            </p>
          </motion.div>

          <motion.div className="footer-cta-buttons flex flex-col sm:flex-row items-center justify-center gap-4">
            {/* Primary */}
            <Link to="/auth"
              className="group relative inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-[15px] font-bold text-white overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95">
              <span className="absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 blur-lg opacity-50 group-hover:opacity-80 transition-opacity" />
              <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600" />
              <span className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/20 to-transparent" />
              <span className="relative z-10 flex items-center gap-2">
                Hire Developers
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            {/* Secondary */}
            <Link to="/auth"
              className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-[15px] font-bold text-white/80 border border-white/[0.1] hover:border-white/[0.22] hover:text-white hover:bg-white/[0.06] backdrop-blur-sm transition-all duration-300 active:scale-95">
              Join as Developer
              <ArrowRight size={18} className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────── */}
      <footer className="relative border-t border-white/[0.07] bg-gradient-to-b from-white/[0.025] to-transparent backdrop-blur-xl">
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(79,70,229,0.05),transparent_50%)]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20">
          {/* Brand + tagline row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-14">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <span className="font-grotesk text-xl font-bold text-white">
                Freelance <span className="text-blue-400">Hub</span>
              </span>
            </Link>
            <p className="text-sm text-white/35 max-w-xs font-inter leading-relaxed">
              The modern platform for elite freelance developers and fast-moving product teams.
            </p>
          </div>

          {/* Links grid */}
          <div className="footer-grid grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 mb-14">
            {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
              <motion.div key={heading} className="footer-col">
                <h3 className="font-grotesk text-xs font-bold text-white/80 mb-5 uppercase tracking-widest">{heading}</h3>
                <ul className="space-y-3">
                  {links.map(link => (
                    <li key={link}>
                      <a href="#" className="text-sm text-white/35 hover:text-white/70 font-inter transition-colors duration-200">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent mb-10" />

          {/* Bottom bar */}
          <motion.div className="footer-bottom flex flex-col sm:flex-row items-center justify-between gap-6">
            <p className="text-xs text-white/25 font-inter font-light">
              © 2026 Freelance Hub. All rights reserved.
            </p>
            <div className="flex items-center gap-5">
              {SOCIAL.map(({ icon: Icon, label }) => (
                <motion.a
                  key={label}
                  href="#"
                  whileHover={{ scale: 1.12, y: -2 }}
                  aria-label={label}
                  className="text-white/30 hover:text-blue-400 transition-colors duration-300"
                >
                  <Icon size={17} strokeWidth={1.5} />
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>
      </footer>
    </div>
  )
}

export default Landfooter
