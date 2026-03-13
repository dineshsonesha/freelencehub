import React, { useState, useRef, useEffect } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Quote, Github, Twitter, Star } from 'lucide-react'

const REVIEWS = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Senior Frontend Engineer',
    company: 'Vercel',
    avatar: 'https://picsum.photos/seed/sarah/100/100',
    rating: 5,
    content:
      'The developer experience here is unmatched. Attention to detail in the collaboration tools and the speed of project delivery has completely transformed our workflow.',
    social: { platform: 'github', url: '#' },
  },
  {
    id: 2,
    name: 'Marcus Rodriguez',
    role: 'CTO',
    company: 'Linear',
    avatar: 'https://picsum.photos/seed/marcus/100/100',
    rating: 5,
    content:
      "We've tried every freelance platform on the market, but nothing comes close to the elegance and reliability of Freelance Hub. It's built by developers, for developers.",
    social: { platform: 'twitter', url: '#' },
  },
  {
    id: 3,
    name: 'Elena Petrova',
    role: 'Product Designer',
    company: 'Stripe',
    avatar: 'https://picsum.photos/seed/elena/100/100',
    rating: 5,
    content:
      "The escrow system and milestone tracking gives me peace of mind I've never had on other platforms. The quality of developers is exceptional.",
    social: { platform: 'github', url: '#' },
  },
  {
    id: 4,
    name: 'James Wilson',
    role: 'Fullstack Developer',
    company: 'Railway',
    avatar: 'https://picsum.photos/seed/james/100/100',
    rating: 5,
    content:
      'Found amazing clients within days of joining. The project management tools cut my admin time in half — I can focus entirely on building.',
    social: { platform: 'twitter', url: '#' },
  },
  {
    id: 5,
    name: 'Aiko Tanaka',
    role: 'DevOps Lead',
    company: 'Supabase',
    avatar: 'https://picsum.photos/seed/aiko/100/100',
    rating: 5,
    content:
      "The performance and stability are top-notch. Our entire freelance hiring process is now centralized here — it's the only platform we'll ever need.",
    social: { platform: 'github', url: '#' },
  },
]

const StarRating = ({ count }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: count }).map((_, i) => (
      <Star key={i} size={12} className="fill-amber-400 text-amber-400" />
    ))}
  </div>
)

const ReviewCard = ({ review, isActive, onClick }) => (
  <motion.article
    layout
    onClick={onClick}
    initial={false}
    animate={{ scale: isActive ? 1.04 : 0.93, opacity: isActive ? 1 : 0.55, y: isActive ? -8 : 0 }}
    whileHover={{ scale: isActive ? 1.045 : 0.97, opacity: 1, y: -4 }}
    transition={{ type: 'spring', stiffness: 260, damping: 28, mass: 0.9 }}
    className="relative flex-shrink-0 w-[300px] sm:w-[350px] md:w-[420px] p-7 rounded-3xl cursor-pointer overflow-hidden"
  >
    {/* Glass bg */}
    <div className="absolute inset-0 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-white/[0.08] via-white/[0.04] to-transparent backdrop-blur-xl" />
    <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-white/10 to-transparent opacity-50 rounded-t-3xl" />

    {/* Active glow */}
    {isActive && (
      <>
        <motion.div layoutId="card-glow" className="absolute -inset-8 rounded-[36px] pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-indigo-500/12 to-purple-500/20 blur-3xl opacity-70" />
        </motion.div>
        <motion.div layoutId="active-shimmer" className="absolute -inset-24 bg-white/[0.04] blur-[100px] rounded-full pointer-events-none" />
      </>
    )}

    <div className="relative z-10 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <img
              src={review.avatar}
              alt={review.name}
              className="w-11 h-11 rounded-full border border-white/10 object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/20" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white/90 tracking-tight">{review.name}</h3>
            <p className="text-xs text-white/40 font-light mt-0.5">{review.role} @ {review.company}</p>
          </div>
        </div>
        {review.social && (
          <a href={review.social.url} className="text-white/20 hover:text-white/60 transition-colors"
            onClick={e => e.stopPropagation()}>
            {review.social.platform === 'github'
              ? <Github size={17} strokeWidth={1.5} />
              : <Twitter size={17} strokeWidth={1.5} />
            }
          </a>
        )}
      </div>

      {/* Stars */}
      <StarRating count={review.rating} />

      {/* Content */}
      <div className="relative mt-4">
        <Quote className="absolute -top-2 -left-1.5 w-7 h-7 text-white/[0.04]" />
        <p className="font-inter text-[15px] text-white/75 leading-relaxed tracking-tight">
          "{review.content}"
        </p>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-6 flex items-center gap-2">
        <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
        <span className="text-[9px] uppercase tracking-[0.22em] text-white/20 font-bold">Verified Review</span>
      </div>
    </div>
  </motion.article>
)

const LandReivew = () => {
  const [activeIndex, setActiveIndex] = useState(2)
  const sectionRef = useRef(null)
  const containerRef = useRef(null)
  const trackRef = useRef(null)
  const [constraints, setConstraints] = useState({ left: 0, right: 0 })

  const x = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 150, damping: 30, mass: 0.8 })

  const updateConstraints = () => {
    if (!containerRef.current || !trackRef.current) return
    const cw = containerRef.current.offsetWidth
    const tw = trackRef.current.scrollWidth
    setConstraints({ left: Math.min(0, -(tw - cw)), right: 0 })
  }

  const centerCard = (index) => {
    if (!trackRef.current || !containerRef.current) return
    const children = Array.from(trackRef.current.children)
    const el = children[index]
    if (!el) return
    const cw = containerRef.current.offsetWidth
    const targetX = -(el.offsetLeft - cw / 2 + el.offsetWidth / 2)
    x.set(Math.max(constraints.left, Math.min(constraints.right, targetX)))
  }

  useEffect(() => {
    updateConstraints()
    window.addEventListener('resize', updateConstraints)
    return () => window.removeEventListener('resize', updateConstraints)
  }, [])

  useEffect(() => { centerCard(activeIndex) }, [activeIndex, constraints.left, constraints.right])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      gsap.fromTo('.reviews-header', { autoAlpha: 0, y: 20 }, {
        autoAlpha: 1, y: 0, duration: 0.75, ease: 'power2.out',
        scrollTrigger: { trigger: '.reviews-header', start: 'top 75%', once: true },
      })
      gsap.fromTo('.reviews-carousel', { autoAlpha: 0, y: 18 }, {
        autoAlpha: 1, y: 0, duration: 0.7, delay: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: '.reviews-carousel', start: 'top 78%', once: true },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  const handleDrag = () => {
    if (!trackRef.current || !containerRef.current) return
    const children = Array.from(trackRef.current.children)
    const cc = containerRef.current.getBoundingClientRect()
    const center = cc.left + cc.width / 2
    let closest = 0, minD = Infinity
    children.forEach((child, i) => {
      const r = child.getBoundingClientRect()
      const d = Math.abs(center - (r.left + r.width / 2))
      if (d < minD) { minD = d; closest = i }
    })
    if (closest !== activeIndex) setActiveIndex(closest)
  }

  return (
    <section id="developers" ref={sectionRef} className="relative overflow-hidden py-24 sm:py-28 scroll-mt-24 lg:scroll-mt-28">
      {/* BG */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-[10%] -left-[8%] w-[38%] h-[38%] bg-indigo-500/6 blur-[130px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[8%] w-[38%] h-[38%] bg-blue-500/6 blur-[130px] rounded-full" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_26%,rgba(79,70,229,0.12),transparent_35%),radial-gradient(circle_at_80%_18%,rgba(59,130,246,0.10),transparent_34%)]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.5)_1px,transparent_0)] [background-size:3px_3px]" />
      </div>

      <div className="relative w-full px-6 sm:px-8">
        {/* Header */}
        <motion.div className="reviews-header text-center mb-16">
          <span className="inline-block text-[10px] uppercase tracking-[0.3em] text-white/35 font-bold mb-5">
            Wall of Love
          </span>
          <h2 className="font-grotesk text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-5 leading-tight">
            Trusted by{' '}
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              innovative teams.
            </span>
          </h2>
          <p className="font-inter text-base text-white/45 leading-relaxed max-w-xl mx-auto">
            Developers and founders building modern software share their experience on our platform.
          </p>
        </motion.div>

        {/* Carousel */}
        <motion.div className="reviews-carousel relative w-full cursor-grab active:cursor-grabbing">
          <div ref={containerRef} className="w-full overflow-hidden">
            <motion.div
              ref={trackRef}
              style={{ x: springX }}
              drag="x"
              dragConstraints={constraints}
              dragElastic={0.07}
              onDrag={handleDrag}
              className="flex gap-5 px-[8vw] md:px-[18vw] py-8"
            >
              {REVIEWS.map((review, index) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  isActive={index === activeIndex}
                  onClick={() => setActiveIndex(index)}
                />
              ))}
            </motion.div>
          </div>

          {/* Dot indicators */}
          <div className="flex justify-center gap-2 mt-5">
            {REVIEWS.map((_, index) => (
              <motion.button
                key={index}
                onClick={() => setActiveIndex(index)}
                animate={{
                  width: index === activeIndex ? 24 : 6,
                  backgroundColor: index === activeIndex ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.12)',
                }}
                className="h-1.5 rounded-full"
                aria-label={`Review ${index + 1}`}
              />
            ))}
          </div>
        </motion.div>

        <p className="mt-10 text-center text-sm text-white/18 font-light">
          Drag, swipe, or click cards to explore reviews.
        </p>
      </div>
    </section>
  )
}

export default LandReivew
