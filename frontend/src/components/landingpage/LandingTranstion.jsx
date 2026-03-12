import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const LandingTranstion = () => {
  const rootRef = useRef(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.transition-reveal',
        { autoAlpha: 0, scaleX: 0.6 },
        {
          autoAlpha: 1,
          scaleX: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.transition-reveal',
            start: 'top 82%',
            once: true,
          },
        }
      )
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef} className="relative py-8 sm:py-12 overflow-hidden">
      <motion.div className="transition-reveal max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="relative w-full h-[1px] overflow-visible">
          {/* Base line */}
          <div className="absolute inset-0 h-px bg-gradient-to-r from-transparent via-blue-500/35 to-transparent" />
          {/* Glow behind */}
          <div className="absolute -inset-y-1 inset-x-0 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent blur-sm" />
          {/* Pulsing center */}
          <motion.div
            className="absolute inset-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent"
            animate={{ opacity: [0.4, 0.9, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Travelling streak 1 */}
          <motion.div
            className="absolute top-0 h-px w-28 bg-gradient-to-r from-transparent via-white/70 to-transparent blur-[1px]"
            animate={{ x: ['-10%', '110%'] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
          />
          {/* Travelling streak 2 */}
          <motion.div
            className="absolute top-0 h-px w-20 bg-gradient-to-r from-transparent via-blue-300/50 to-transparent blur-[2px]"
            animate={{ x: ['-10%', '110%'] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.5, delay: 2 }}
          />
          {/* Edge fade masks */}
          <div className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[#050d1f] to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-[#050d1f] to-transparent pointer-events-none" />

          {/* Ambient particles */}
          <motion.div
            className="absolute left-1/4 -translate-y-1/2 top-0 w-1.5 h-1.5 rounded-full bg-blue-400/70 blur-sm"
            animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.3, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
          <motion.div
            className="absolute right-1/3 -translate-y-1/2 top-0 w-1.5 h-1.5 rounded-full bg-purple-400/70 blur-sm"
            animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.3, 1] }}
            transition={{ duration: 3, repeat: Infinity, delay: 1 }}
          />
        </div>
      </motion.div>
    </div>
  )
}

export default LandingTranstion
