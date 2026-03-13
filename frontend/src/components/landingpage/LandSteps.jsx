import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FileText, Users, Rocket, Sparkles } from 'lucide-react'

const STEPS = [
  {
    icon: FileText,
    number: '01',
    title: 'Post Your Project',
    description: 'Define your requirements, budget, and timeline. Our smart form guides you through everything needed to attract the right talent.',
  },
  {
    icon: Users,
    number: '02',
    title: 'Get Matched',
    description: 'Receive proposals from vetted developers. Review profiles, portfolios, and ratings to find your perfect collaborator.',
  },
  {
    icon: Rocket,
    number: '03',
    title: 'Build & Launch',
    description: 'Collaborate with milestone payments and real-time progress tracking. Ship your product with confidence.',
  },
]

const StepCard = ({ icon: Icon, number, title, description, isActive, isCompleted }) => (
  <motion.div
    animate={{ y: (isActive || isCompleted) ? -6 : 0 }}
    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
    className={`relative w-full max-w-[280px] rounded-2xl p-7 border backdrop-blur-2xl overflow-hidden transition-all duration-500 ${
      isActive
        ? 'border-blue-500/40 bg-blue-500/[0.07] shadow-[0_0_40px_rgba(59,130,246,0.15)]'
        : isCompleted
        ? 'border-indigo-500/30 bg-indigo-500/[0.05]'
        : 'border-white/[0.08] bg-white/[0.03]'
    }`}
  >
    {/* Step number */}
    <div className="absolute top-5 right-6 text-4xl font-black text-white/[0.04] font-grotesk select-none">{number}</div>

    {/* Top glow for active */}
    {isActive && (
      <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-blue-500/10 to-transparent rounded-t-2xl pointer-events-none" />
    )}

    <div className="relative z-10 flex flex-col items-start text-left">
      <div className={`p-3.5 rounded-xl mb-5 transition-colors duration-300 ${
        isActive ? 'bg-blue-500/20 text-blue-400' : isCompleted ? 'bg-indigo-500/15 text-indigo-400' : 'bg-white/[0.07] text-white/50'
      }`}>
        <Icon size={24} strokeWidth={1.5} />
      </div>

      <div className={`text-[10px] font-bold uppercase tracking-widest mb-2.5 ${
        isActive ? 'text-blue-400' : isCompleted ? 'text-indigo-400' : 'text-white/25'
      }`}>
        Step {number}
      </div>

      <h3 className="font-grotesk text-lg font-bold tracking-tight text-white mb-2.5">{title}</h3>
      <p className="font-inter text-sm text-white/50 leading-relaxed">{description}</p>

      {/* Completion indicator */}
      {isCompleted && !isActive && (
        <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-indigo-400">
          <div className="w-4 h-4 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
          </div>
          Complete
        </div>
      )}
    </div>
  </motion.div>
)

const Connector = ({ isActive, isCompleted }) => (
  <div className="hidden lg:flex items-center justify-center flex-1 min-w-[50px] max-w-[80px]">
    <div className="relative w-full h-px">
      <div className="absolute inset-0 bg-white/[0.06]" />
      <motion.div
        className="absolute left-0 top-0 h-px bg-gradient-to-r from-indigo-500 to-blue-500"
        initial={{ width: '0%' }}
        animate={{ width: isCompleted || isActive ? '100%' : '0%' }}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
      />
      {isActive && (
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_8px_#fff]"
          animate={{ left: ['0%', 'calc(100% - 8px)'] }}
          transition={{ duration: 1.2, repeat: 2, ease: 'linear' }}
        />
      )}
    </div>
  </div>
)

const LandSteps = () => {
  const [step, setStep] = useState(1)
  const sectionRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => setStep(p => p < 3 ? p + 1 : 1), 3500)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      gsap.fromTo('.steps-header', { autoAlpha: 0, y: -20 }, {
        autoAlpha: 1, y: 0, duration: 0.75, ease: 'power2.out',
        scrollTrigger: { trigger: '.steps-header', start: 'top 75%', once: true },
      })
      gsap.fromTo('.steps-reveal', { autoAlpha: 0, y: 20 }, {
        autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: '.steps-row', start: 'top 78%', once: true },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="how-it-works" ref={sectionRef} className="relative overflow-hidden py-24 sm:py-32 scroll-mt-24 lg:scroll-mt-28">
      {/* BG */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-blue-900/8 blur-[150px] rounded-full" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(79,70,229,0.12),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.10),transparent_34%)]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.6)_1px,transparent_0)] [background-size:3px_3px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="steps-header text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-6">
            <Sparkles size={11} />
            Workflow
          </div>
          <h2 className="font-grotesk text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-5 leading-tight">
            How It <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">Works</span>
          </h2>
          <p className="font-inter text-base text-white/50 max-w-xl mx-auto leading-relaxed">
            From idea to shipped product — our streamlined workflow gets you from concept to launch faster than ever.
          </p>
        </div>

        {/* Steps row */}
        <div className="steps-row flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-0">
          {STEPS.map((s, idx) => (
            <React.Fragment key={s.number}>
              <div className="steps-reveal w-full lg:w-auto flex justify-center">
                <StepCard
                  {...s}
                  isActive={step === idx + 1}
                  isCompleted={step > idx + 1}
                />
              </div>
              {idx < STEPS.length - 1 && (
                <div className="steps-reveal w-full lg:w-auto flex justify-center">
                  <Connector isActive={step === idx + 1} isCompleted={step > idx + 1} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Dots */}
        <div className="flex gap-2 mt-14 justify-center">
          {[1, 2, 3].map(i => (
            <motion.div
              key={i}
              animate={{ width: step === i ? 24 : 6, backgroundColor: step === i ? 'rgba(99,130,246,0.8)' : 'rgba(255,255,255,0.12)' }}
              className="h-1.5 rounded-full"
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default LandSteps
