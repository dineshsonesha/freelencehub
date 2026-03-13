import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Shield, MessageSquare, GitBranch, Sparkles, Code2, Zap, Lock } from 'lucide-react'

const FEATURES = [
  {
    icon: Shield,
    title: 'Escrow-Protected Payments',
    description: 'Milestone-based escrow ensures funds are safe for both parties. Pay for results, not promises.',
  },
  {
    icon: MessageSquare,
    title: 'Built-in Collaboration',
    description: 'Real-time messaging, file sharing, and code discussions — everything in one unified workspace.',
  },
  {
    icon: GitBranch,
    title: 'Smart Project Tracking',
    description: 'Track milestones, tasks, and developer progress with visual dashboards and automated reports.',
  },
  {
    icon: Zap,
    title: 'Instant Matching',
    description: 'Our algorithm surfaces the best-fit developers for your stack and timeline within minutes.',
  },
  {
    icon: Lock,
    title: 'Dispute Resolution',
    description: 'Dedicated admin arbitration with full audit trails. Fair outcomes, every time.',
  },
]

const FeatureItem = ({ icon: Icon, title, description, idx }) => (
  <motion.div
    initial={{ opacity: 0, x: -16 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: idx * 0.1 }}
    className="feature-item group flex items-start gap-4"
  >
    <div className="shrink-0 p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-white/[0.06] group-hover:bg-blue-500/20 group-hover:border-white/10 transition-all duration-300">
      <Icon size={20} strokeWidth={1.5} />
    </div>
    <div>
      <h3 className="font-grotesk text-[15px] font-semibold text-white mb-1.5 tracking-tight">{title}</h3>
      <p className="font-inter text-sm text-white/50 leading-relaxed">{description}</p>
    </div>
  </motion.div>
)

const ProjectRow = ({ dot, title, status, statusColor, delay }) => {
  const colorMap = {
    blue:   { bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20',   dot: 'bg-blue-500'   },
    yellow: { bg: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', dot: 'bg-yellow-500' },
    green:  { bg: 'bg-green-500/10 text-green-400 border-green-500/20', dot: 'bg-green-500' },
  }
  const c = colorMap[statusColor] || colorMap.blue
  return (
    <motion.div
      className="project-card flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] hover:border-white/10 transition-all duration-300"
      data-delay={delay}
    >
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${c.dot}`} />
        <span className="text-sm font-medium text-white/70 font-inter">{title}</span>
      </div>
      <span className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold border ${c.bg}`}>{status}</span>
    </motion.div>
  )
}

const StatTile = ({ value, label, delay }) => (
  <motion.div
    whileHover={{ y: -4 }}
    transition={{ duration: 0.2 }}
    className="stat-card p-5 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.14] transition-all duration-300"
    data-delay={delay}
  >
    <div className="text-3xl font-black font-grotesk text-white mb-1.5 tracking-tight">{value}</div>
    <div className="text-[10px] text-white/35 font-bold uppercase tracking-widest">{label}</div>
  </motion.div>
)

const Landfeatures = () => {
  const sectionRef = useRef(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      gsap.fromTo('.features-heading', { autoAlpha: 0, y: 20 }, {
        autoAlpha: 1, y: 0, duration: 0.75, ease: 'power2.out',
        scrollTrigger: { trigger: '.features-heading', start: 'top 75%', once: true },
      })
      gsap.fromTo('.features-dashboard', { autoAlpha: 0, x: 36 }, {
        autoAlpha: 1, x: 0, duration: 0.85, ease: 'power2.out',
        scrollTrigger: { trigger: '.features-dashboard', start: 'top 75%', once: true },
      })
      gsap.fromTo('.project-card', { autoAlpha: 0, y: 10 }, {
        autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: '.project-cards', start: 'top 80%', once: true },
      })
      gsap.fromTo('.stat-card', { autoAlpha: 0, scale: 0.88 }, {
        autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.08, ease: 'power2.out',
        scrollTrigger: { trigger: '.stats-grid', start: 'top 82%', once: true },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="features" ref={sectionRef} className="relative overflow-hidden py-24 sm:py-32 scroll-mt-24 lg:scroll-mt-28">
      {/* BG */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-[600px] h-[600px] bg-blue-500/5 blur-[130px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/5 blur-[130px] rounded-full" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_38%,rgba(79,70,229,0.09),transparent_40%),radial-gradient(circle_at_72%_62%,rgba(59,130,246,0.07),transparent_40%)]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.6)_1px,transparent_0)] [background-size:3px_3px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left — feature list */}
          <div>
            <motion.div className="features-heading">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-6">
                <Sparkles size={11} />
                Platform Features
              </div>
              <h2 className="font-grotesk text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-5 leading-tight">
                Built for Fast{' '}
                <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                  Product Development
                </span>
              </h2>
              <p className="font-inter text-base text-white/50 leading-relaxed mb-12">
                Everything you need to hire developers, collaborate efficiently, and ship your next product with confidence.
              </p>
            </motion.div>

            <div className="features-items space-y-7">
              {FEATURES.map((f, i) => <FeatureItem key={f.title} {...f} idx={i} />)}
            </div>
          </div>

          {/* Right — dashboard card */}
          <motion.div className="features-dashboard relative">
            <div className="absolute -inset-8 bg-gradient-to-br from-blue-500/12 via-purple-500/6 to-blue-500/10 blur-3xl opacity-60" />

            <div className="relative rounded-3xl border border-white/[0.09] bg-gradient-to-br from-white/[0.09] via-white/[0.04] to-transparent backdrop-blur-2xl p-8 shadow-[0_0_70px_rgba(59,130,246,0.12)]">
              {/* Header */}
              <div className="flex items-center gap-3.5 mb-8">
                <div className="p-3 rounded-xl bg-blue-500/15 border border-blue-500/20">
                  <Code2 size={22} className="text-blue-400" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-grotesk text-base font-semibold text-white tracking-tight">Project Workspace</h3>
                  <p className="text-xs text-white/35 font-light">Real-time updates</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5 text-[10px] font-bold text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </div>
              </div>

              {/* Project cards */}
              <div className="project-cards space-y-3 mb-7">
                <ProjectRow title="Frontend Development" status="In Progress" statusColor="blue"  />
                <ProjectRow title="API Integration"      status="Review"      statusColor="yellow" />
                <ProjectRow title="Database Setup"       status="Completed"   statusColor="green"  />
              </div>

              {/* Stats */}
              <div className="stats-grid grid grid-cols-2 gap-4 pt-6 border-t border-white/[0.07]">
                <StatTile value="32" label="Active Tasks" />
                <StatTile value="92%" label="Progress" />
              </div>

              {/* Decorative top sheen */}
              <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-white/[0.07] to-transparent rounded-t-3xl pointer-events-none" />
              {/* Bottom line */}
              <div className="absolute -bottom-px inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/35 to-transparent pointer-events-none" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Landfeatures
