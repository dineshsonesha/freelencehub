import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Play, Settings, FileText, LifeBuoy, X } from 'lucide-react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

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

const TypingTerminal = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Delays for each step in milliseconds
    const sequence = [
      800,  // 0: "$ y" to "$ your-"
      800,  // 1: "$ your-" to "$ your-product"
      1000, // 2: "$ your-product" to "$ upp-move"
      800,  // 3: "$ upp-move" to "npm install"
      800,  // 4: "npm install" to "loading packages"
      2500, // 5: "loading packages" wait...
      500,  // 6: reset to 0
    ];
    
    let timeout;
    const nextStep = (currentStep) => {
      timeout = setTimeout(() => {
        setStep((s) => (s >= 5 ? 0 : s + 1));
      }, sequence[currentStep] || 1000);
    };
    
    nextStep(step);
    return () => clearTimeout(timeout);
  }, [step]);

  return (
    <div className="p-5 font-mono text-[12px] flex-1 min-h-[160px] text-slate-300">
      {step === 0 && <p>$ y<span className="w-1.5 h-3 bg-slate-400 animate-pulse inline-block align-middle ml-1" /></p>}
      {step === 1 && <p>$ your-<span className="w-1.5 h-3 bg-slate-400 animate-pulse inline-block align-middle ml-1" /></p>}
      {step === 2 && <p>$ your-product<span className="w-1.5 h-3 bg-slate-400 animate-pulse inline-block align-middle ml-1" /></p>}
      {step >= 3 && (
        <div className="space-y-1.5 flex flex-col">
          <p className="text-slate-300">$ upp-move...</p>
          {step >= 4 && (
            <motion.div initial={{opacity:0, y:-5}} animate={{opacity:1, y:0}} className="space-y-1.5">
              <div className="text-slate-300">npm install_your-product</div>
              <div className="text-emerald-400 flex items-center gap-1.5 opacity-90">
                <span>✔</span> installed successfully
              </div>
            </motion.div>
          )}
          {step >= 5 && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.3}} className="mt-2 text-emerald-400/90 flex items-center">
              loading packages... <span className="w-1.5 h-3.5 bg-emerald-400 animate-pulse inline-block align-middle ml-1.5" />
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

const Landherosection = ({ scrollY }) => {
  // Motion values for smooth 3D tilt
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 })
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 })

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], [12, -12])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], [-12, 12])

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5
    x.set(xPct)
    y.set(yPct)
  }

  const resetTilt = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <section className="relative overflow-hidden px-6 pb-28 pt-12 sm:pt-14 lg:pt-16 sm:px-8 lg:px-12">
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
        <div className="max-w-2xl">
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

          <div className="mt-9 flex items-center gap-6 text-sm">
            {[['500+', 'Developers'], ['98%', 'Satisfaction'], ['$0', 'Setup fee']].map(([val, label]) => (
              <div key={label} className="text-center">
                <div className="text-lg font-black text-white">{val}</div>
                <div className="text-[11px] text-white/40 font-medium mt-0.5">{label}</div>
              </div>
            ))}
          </div>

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

        <motion.div 
          className="relative lg:ml-auto w-full perspective-[2000px] z-10"
          initial={{ opacity: 0, y: 150, scale: 0.9, rotateX: 30, rotateY: -10 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0, rotateY: 0 }}
          transition={{ duration: 1.5, type: "spring", bounce: 0.3 }}
        >
          <motion.div
            animate={{ y: [-10, 10, -10] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="relative"
          >
            <div className="absolute -inset-10 rounded-[2.5rem] bg-gradient-to-br from-indigo-500/20 via-blue-500/15 to-purple-500/20 blur-3xl opacity-80" />
            <motion.div
              className="relative rounded-3xl border border-indigo-300/20 bg-slate-900/50 p-3 shadow-[0_30px_100px_-20px_rgba(79,70,229,0.6)] backdrop-blur-2xl will-change-transform"
              onMouseMove={handleMove}
              onMouseLeave={resetTilt}
              style={{
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="pointer-events-none absolute inset-0 rounded-3xl bg-[linear-gradient(125deg,rgba(255,255,255,0.13),transparent_35%,transparent_65%,rgba(99,102,241,0.10))]" />

              <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#050c1a] min-h-[380px] flex flex-col">
                <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0a1628]/90 px-5 py-3.5 relative z-20">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-red-500/80" />
                    <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
                    <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="absolute left-1/2 -translate-x-1/2 text-xs text-slate-400 font-mono">~ terminal</span>
                  <div className="w-8"></div> {/* Spacer for center alignment */}
                </div>

                <div className="relative w-full flex-1 flex flex-col justify-center p-6 pb-12" style={{ backgroundImage: 'radial-gradient(ellipse at 50% 30%, rgba(20, 30, 60, 0.4), transparent)'}}>
                  
                  {/* 3D Grid Bottom Floor */}
                  <div className="absolute bottom-0 left-0 right-0 h-40 bg-[linear-gradient(to_right,#4f46e51a_1px,transparent_1px),linear-gradient(to_bottom,#4f46e51a_1px,transparent_1px)] bg-[size:2rem_2rem] [mask-image:linear-gradient(to_top,white,transparent)]" style={{ transform: 'perspective(500px) rotateX(60deg)', transformOrigin: 'bottom' }} />

                  {/* Floating Panels Container */}
                  <div className="grid grid-cols-2 gap-4 relative z-10 w-full mb-6">
                    
                    {/* Left Panel */}
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8, duration: 0.8 }}
                      className="rounded-xl border border-sky-500/40 bg-[#0a1628]/40 p-5 backdrop-blur-md shadow-[0_0_30px_rgba(14,165,233,0.15)] relative flex flex-col justify-between"
                    >
                      <X className="absolute top-3 right-3 w-3 h-3 text-slate-500 cursor-pointer hover:text-white transition-colors" />
                      <div>
                        <h3 className="text-white font-semibold text-[15px] mb-2 tracking-wide font-grotesk">BUILD YOUR FUTURE</h3>
                        <p className="text-slate-400 text-xs mb-5 leading-relaxed pr-2">Seamless Integration. Powerful APIs.<br/>Instant Deployment.</p>
                        <button className="text-[11px] px-3.5 py-1.5 border border-slate-600 rounded-md text-slate-300 hover:bg-slate-800 transition-colors">Start Free Trial</button>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 mt-6">
                        {[
                          { icon: <Settings className="w-4 h-4"/>, label: 'API Access' },
                          { icon: <FileText className="w-4 h-4"/>, label: 'Documentation' },
                          { icon: <LifeBuoy className="w-4 h-4"/>, label: 'Support' }
                        ].map(item => (
                          <div key={item.label} className="border border-slate-700/50 rounded-xl p-2.5 flex flex-col items-center justify-center gap-2 bg-slate-900/40 hover:bg-slate-800/60 hover:border-slate-600 transition-all cursor-pointer group">
                            <div className="text-slate-400 group-hover:text-slate-200 group-hover:scale-110 transition-transform">{item.icon}</div>
                            <span className="text-[9px] text-slate-400 text-center font-medium leading-none">{item.label}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Right Panel */}
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.0, duration: 0.8 }}
                      className="rounded-xl border border-purple-500/40 bg-[#0a1628]/80 flex flex-col overflow-hidden shadow-[0_0_30px_rgba(168,85,247,0.15)] relative backdrop-blur-md"
                    >
                      <div className="flex items-center justify-between border-b border-white/5 bg-white/[0.02] px-3 py-2.5">
                        <div className="flex gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                          <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                        </div>
                        <X className="w-3 h-3 text-slate-500 cursor-pointer hover:text-white transition-colors" />
                      </div>
                      <TypingTerminal />
                    </motion.div>

                  </div>

                  {/* Bottom Main Terminal Text */}
                  <div className="font-mono text-[14px] z-10 relative mt-auto px-1">
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1 }}
                      className="text-slate-300"
                    >
                      $ npm install your-product
                    </motion.p>
                    <motion.p 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 2.5, type: "spring", stiffness: 200 }}
                      className="text-emerald-400 mt-2 flex items-center gap-2 font-medium"
                    >
                      <span className="text-emerald-500">✔</span> installed successfully
                    </motion.p>
                  </div>
                  
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default Landherosection
