import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, Menu, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionTemplate } from 'framer-motion';

export const NAV_HEIGHT = 72;

const NAV_LINKS = [
  { href: 'features', label: 'Features' },
  { href: 'how-it-works', label: 'How it works' },
  { href: 'testimonials', label: 'Testimonials' },
];

const scrollToSection = (id, closeMobile) => {
  const el = document.getElementById(id);
  if (el) {
    const top = el.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT - 8;
    window.scrollTo({ top, behavior: 'smooth' });
  }
  if (closeMobile) closeMobile(false);
};

const mobileMenuVariants = {
  hidden: {
    opacity: 0,
    y: -18,
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
  },
};

const Landnavbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState(null);

  const { scrollY } = useScroll();
  const bgAlpha = useTransform(scrollY, [0, 120], [0.62, 0.9]);
  const blurPx = useTransform(scrollY, [0, 120], [12, 22]);
  const borderAlpha = useTransform(scrollY, [0, 120], [0.18, 0.32]);
  const shadowAlpha = useTransform(scrollY, [0, 120], [0.25, 0.5]);

  const navBackground = useMotionTemplate`
    linear-gradient(135deg, rgba(99,102,241,0.16) 0%, rgba(59,130,246,0.12) 55%, rgba(139,92,246,0.12) 100%),
    rgba(10,15,35,${bgAlpha})
  `;
  const navBlur = useMotionTemplate`blur(${blurPx}px) saturate(160%) brightness(0.95)`;
  const navBorder = useMotionTemplate`1px solid rgba(148,163,184,${borderAlpha})`;
  const navShadow = useMotionTemplate`0 10px 34px rgba(2,6,23,${shadowAlpha}), 0 0 0 1px rgba(255,255,255,0.04) inset`;

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <motion.header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: NAV_HEIGHT,
          zIndex: 10000,
          background: navBackground,
          backdropFilter: navBlur,
          WebkitBackdropFilter: navBlur,
          borderBottom: navBorder,
          boxShadow: navShadow,
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            height: '100%',
            paddingLeft: 'clamp(1rem, 2vw, 1.5rem)',
            paddingRight: 'clamp(1rem, 2vw, 1.5rem)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              textDecoration: 'none',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <img src="/freelance.png" alt="Logo" style={{ width: 36, height: 36, objectFit: 'contain' }} />
            </div>
            <span
              style={{
                display: 'block',
                fontSize: 18,
                fontWeight: 800,
                color: '#f8fafc',
                letterSpacing: '-0.01em',
                lineHeight: 1,
              }}
            >
              FreelanceHub
            </span>
          </Link>

          <nav
            className="hidden md:flex"
            style={{
              alignItems: 'center',
              gap: 4,
              padding: '5px 6px',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.04) 100%)',
              backdropFilter: 'blur(8px)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
            }}
          >
            {NAV_LINKS.map(({ href, label }) => (
              <button
                key={href}
                type="button"
                onClick={() => scrollToSection(href)}
                onMouseEnter={() => setHoveredLink(href)}
                onMouseLeave={() => setHoveredLink(null)}
                style={{
                  position: 'relative',
                  borderRadius: 9,
                  padding: '8px 16px',
                  fontSize: 14,
                  fontWeight: 600,
                  letterSpacing: '-0.01em',
                  color: hoveredLink === href ? '#f8fafc' : 'rgba(226,232,240,0.82)',
                  textDecoration: 'none',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                {hoveredLink === href && (
                  <motion.span
                    layoutId="nav-link-hover"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 9,
                      background: 'linear-gradient(135deg, rgba(99,102,241,0.24), rgba(59,130,246,0.16))',
                      border: '1px solid rgba(99,102,241,0.35)',
                      boxShadow: '0 0 16px rgba(99,102,241,0.2)',
                      zIndex: -1,
                    }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  />
                )}
                {label}
              </button>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <Link
              to="/auth"
              className="hidden sm:inline-flex"
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 10,
                padding: '8px 14px',
                fontSize: 14,
                fontWeight: 600,
                color: 'rgba(226,232,240,0.9)',
                textDecoration: 'none',
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.04)',
              }}
            >
              Sign in
            </Link>

            <Link
              to="/auth"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                borderRadius: 10,
                padding: '9px 18px',
                fontSize: 14,
                fontWeight: 700,
                color: '#fff',
                textDecoration: 'none',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 55%, #3b82f6 100%)',
                boxShadow: '0 0 0 1px rgba(255,255,255,0.12), 0 10px 24px rgba(99,102,241,0.45)',
              }}
            >
              Get Started
              <ArrowRight size={15} />
            </Link>

            <button
              type="button"
              className="inline-flex items-center justify-center md:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.06)',
                color: '#e2e8f0',
                cursor: 'pointer',
              }}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            variants={mobileMenuVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            style={{
              position: 'fixed',
              top: NAV_HEIGHT,
              left: 0,
              right: 0,
              zIndex: 9999,
              borderBottom: '1px solid rgba(148,163,184,0.2)',
              background:
                'linear-gradient(135deg, rgba(99,102,241,0.16) 0%, rgba(59,130,246,0.12) 60%, rgba(139,92,246,0.12) 100%), rgba(10,15,35,0.95)',
              backdropFilter: 'blur(24px) saturate(160%)',
              WebkitBackdropFilter: 'blur(24px) saturate(160%)',
              boxShadow: '0 24px 48px rgba(2,6,23,0.65)',
            }}
          >
            <nav
              style={{
                maxWidth: '1280px',
                margin: '0 auto',
                padding: '14px clamp(1rem, 2vw, 1.5rem) 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {NAV_LINKS.map(({ href, label }) => (
                <button
                  key={href}
                  type="button"
                  onClick={() => scrollToSection(href, setMobileOpen)}
                  style={{
                    borderRadius: 10,
                    padding: '12px 14px',
                    fontSize: 15,
                    fontWeight: 600,
                    color: 'rgba(226,232,240,0.9)',
                    textDecoration: 'none',
                    border: '1px solid transparent',
                    background: 'rgba(255,255,255,0.03)',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                  }}
                >
                  {label}
                </button>
              ))}

              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                style={{
                  borderRadius: 10,
                  padding: '12px 14px',
                  fontSize: 15,
                  fontWeight: 600,
                  color: 'rgba(226,232,240,0.9)',
                  textDecoration: 'none',
                  border: '1px solid rgba(255,255,255,0.12)',
                  background: 'rgba(255,255,255,0.04)',
                  marginTop: 6,
                }}
              >
                Sign in
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Landnavbar;
