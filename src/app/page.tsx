'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Footer from '@/components/ui/Footer';
import { useTheme } from '@/contexts/ThemeContext';
import {
  GlobalPresence,
  FAQ,
  ExperienceOurPlatform,
  JoinOurDiscord
} from '@/components/sections';

// ─── Framer Motion ───────────────────────────────────────────────────────────
import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useAnimationControls,
} from 'framer-motion';

// ─── Massive Animations ─────────────────────────────────────────────────────
import {
  Massive3DCard,
  MassiveParticleSystem,
  MassiveMorphingBackground,
  MassiveTextReveal,
  MassiveScrollProgress,
  MassiveLoader
} from '@/components/ui/MassiveAnimations';

import {
  MassiveMagnetic,
  MassiveRipple,
  MassiveGlitch,
  MassiveCursorFollower,
  MassiveFloatingElements,
  MassiveParallax
} from '@/components/ui/MassiveInteractions';

// ─── ICONS ───────────────────────────────────────────────────────────────────
const icons = {
  server: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <rect x="2" y="3" width="20" height="7" rx="2" /><rect x="2" y="14" width="20" height="7" rx="2" />
      <circle cx="6" cy="6.5" r="1" fill="currentColor" /><circle cx="6" cy="17.5" r="1" fill="currentColor" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <path d="M12 2L3 6v6c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V6l-9-4z" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  headset: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <path d="M3 12C3 7.03 7.03 3 12 3s9 4.03 9 9v3a2 2 0 01-2 2h-1a2 2 0 01-2-2v-2a2 2 0 012-2h1v-1a7 7 0 00-14 0v1h1a2 2 0 012 2v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-3z" />
    </svg>
  ),
  cpu: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <rect x="9" y="9" width="6" height="6" rx="1" /><rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="9" y1="3" x2="9" y2="1" /><line x1="15" y1="3" x2="15" y2="1" />
      <line x1="9" y1="23" x2="9" y2="21" /><line x1="15" y1="23" x2="15" y2="21" />
      <line x1="3" y1="9" x2="1" y2="9" /><line x1="3" y1="15" x2="1" y2="15" />
      <line x1="23" y1="9" x2="21" y2="9" /><line x1="23" y1="15" x2="21" y2="15" />
    </svg>
  ),
  zap: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  lock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  ),
  heart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  ),
  bar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  cloud: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
      <path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  arrow: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  ),
};

const featureCards = [
  { icon: icons.cpu,      title: "High Performance", desc: "Powered by latest generation processors for performance",                                                                                                                                        span: 1 },
  { icon: icons.zap,      title: "Low Latency",       desc: "Optimized network infrastructure for minimal lag and delay",                                                                                                                                    span: 1 },
  { icon: icons.lock,     title: "Advanced Security", desc: "Our system is protected by advanced, multi-layered security protocols designed to detect, isolate, and neutralize threats in real time — ensuring your data remains safe around the clock",       span: 2, glow: true },
  { icon: icons.heart,    title: "Auto Recovery",     desc: "Automatic server recovery and backup systems",                                                                                                                                                   span: 1 },
  { icon: icons.settings, title: "Full Control",      desc: "Complete server control panel with advanced configuration options",                                                                                                                              span: 1 },
  { icon: icons.bar,      title: "Resource Scaling",  desc: "Dynamic resource allocation based on server demands",                                                                                                                                            span: 1 },
  { icon: icons.cloud,    title: "Global Network",    desc: "Worldwide server locations for optimal connectivity",                                                                                                                                            span: 1 },
];

// ─── Reusable animation variants ─────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: i * 0.12 },
  }),
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (i = 0) => ({
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut', delay: i * 0.08 },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.88 },
  visible: (i = 0) => ({
    opacity: 1, scale: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.1 },
  }),
};

// ─── ScrollReveal wrapper ─────────────────────────────────────────────────────
function ScrollReveal({
  children,
  variants = fadeUp,
  custom = 0,
  className = '',
  style = {},
  once = true,
}: {
  children: React.ReactNode;
  variants?: typeof fadeUp;
  custom?: number;
  className?: string;
  style?: React.CSSProperties;
  once?: boolean;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once, margin: '-60px 0px' });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={variants}
      custom={custom}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

// ─── Animated feature card with massive enhancements ────────────────────────────────────────────────────────────
function FeatureCard({ card, index }: { card: typeof featureCards[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px 0px' });
  const [isHovered, setIsHovered] = useState(false);

  return (
    <MassiveMagnetic strength={0.08}>
      <MassiveRipple rippleColor="var(--theme-primary, #22c55e)">
        <Massive3DCard intensity={12} glowColor="var(--theme-primary, #22c55e)" className="group">
          <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 40, scale: 0.9, rotateX: 25 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1, rotateX: 0 } : {}}
            transition={{ 
              duration: 0.8, 
              ease: [0.22, 1, 0.36, 1], 
              delay: index * 0.1,
              type: "spring",
              damping: 20,
              stiffness: 100
            }}
            whileHover={{
              y: -8,
              scale: 1.03,
              transition: { duration: 0.3, ease: 'easeOut' },
            }}
            whileTap={{ scale: 0.97 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className={`feature-card ${card.glow ? 'glow-card' : ''} cursor-pointer overflow-hidden relative`}
            style={{ 
              gridColumn: card.span === 2 ? 'span 2' : 'span 1',
              perspective: '1000px'
            }}
          >
            {/* Massive particle system for hovered card */}
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0"
                >
                  <MassiveParticleSystem 
                    particleCount={10} 
                    className="opacity-50"
                    colors={["var(--theme-primary, #22c55e)", "#3b82f6"]}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Enhanced animated background gradient */}
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              animate={{
                background: [
                  `radial-gradient(circle at 0% 0%, var(--theme-primary, #22c55e)20 0%, transparent 70%)`,
                  `radial-gradient(circle at 100% 100%, #3b82f620 0%, transparent 70%)`,
                  `radial-gradient(circle at 0% 100%, #8b5cf620 0%, transparent 70%)`,
                  `radial-gradient(circle at 100% 0%, var(--theme-primary, #22c55e)20 0%, transparent 70%)`
                ]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, position: 'relative', zIndex: 10 }}>
              <motion.h3 
                style={{ fontWeight: 700, fontSize: 15 }}
                animate={{
                  textShadow: isHovered 
                    ? "0 0 15px var(--theme-primary, #22c55e)" 
                    : "none"
                }}
                transition={{ duration: 0.3 }}
              >
                <MassiveTextReveal animationType="slideUp" staggerDelay={0.05}>
                  {card.title}
                </MassiveTextReveal>
              </motion.h3>
              <motion.span
                style={{ 
                  color: 'var(--theme-primary, #22c55e)', 
                  filter: 'drop-shadow(0 0 6px var(--theme-glow, rgba(34,197,94,0.7)))' 
                }}
                whileHover={{ scale: 1.3, rotate: 15 }}
                animate={{
                  scale: isHovered ? [1, 1.2, 1.1] : [1, 1.05, 1],
                  rotate: isHovered ? [0, 10, -10, 0] : [0, 3, -3, 0]
                }}
                transition={{ 
                  type: 'spring', 
                  stiffness: 400, 
                  damping: 15,
                  duration: isHovered ? 0.8 : 3,
                  repeat: Infinity
                }}
              >
                {card.icon}
              </motion.span>
            </div>
            <motion.div
              style={{ position: 'relative', zIndex: 10 }}
              animate={{
                y: isHovered ? -2 : 0
              }}
              transition={{ duration: 0.3 }}
            >
              <MassiveTextReveal 
                animationType="slideLeft" 
                staggerDelay={0.03}
                className="text-gray-600"
              >
                {card.desc}
              </MassiveTextReveal>
            </motion.div>
          </motion.div>
        </Massive3DCard>
      </MassiveRipple>
    </MassiveMagnetic>
  );
}

// ─── Animated price card with massive enhancements ──────────────────────────────────────────────────────────
function PriceCard({
  plan,
  index,
}: {
  plan: {
    title: string; desc: string; price: string; img: string;
    features: string[]; btn: string; featured: boolean;
  };
  index: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px 0px' });
  const [isHovered, setIsHovered] = useState(false);

  return (
    <MassiveMagnetic strength={0.1}>
      <MassiveRipple rippleColor="var(--theme-primary, #22c55e)">
        <Massive3DCard intensity={15} glowColor="var(--theme-primary, #22c55e)" className="group">
          <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 50, scale: 0.8, rotateX: 25 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1, rotateX: 0 } : {}}
            transition={{ 
              duration: 0.9, 
              ease: [0.22, 1, 0.36, 1], 
              delay: index * 0.15,
              type: "spring",
              damping: 20,
              stiffness: 100
            }}
            whileHover={{
              scale: 1.03,
              y: -5,
              transition: { duration: 0.3, ease: 'easeOut' },
            }}
            whileTap={{ scale: 0.97 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className={`price-card ${plan.featured ? 'featured' : ''} cursor-pointer overflow-hidden relative`}
            style={{ perspective: '1000px' }}
          >
            {/* Massive particle system for hovered card */}
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0"
                >
                  <MassiveParticleSystem 
                    particleCount={12} 
                    className="opacity-40"
                    colors={["var(--theme-primary, #22c55e)", "#3b82f6"]}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Enhanced animated background gradient */}
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              animate={{
                background: [
                  `conic-gradient(from 0deg, var(--theme-primary, #22c55e)10, transparent, #3b82f610)`,
                  `conic-gradient(from 120deg, #3b82f610, transparent, #8b5cf610)`,
                  `conic-gradient(from 240deg, #8b5cf610, transparent, var(--theme-primary, #22c55e)10)`
                ]
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "linear"
              }}
            />

            {/* Image */}
            <div style={{ height: 140, overflow: 'hidden', position: 'relative' }}>
              <motion.img
                src={plan.img}
                alt={plan.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.6)' }}
                whileHover={{ scale: 1.1, filter: 'brightness(0.8)' }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg,#0b1118 0%, transparent 100%)' }} />
              <div style={{ position: 'absolute', bottom: 12, left: 16, zIndex: 10 }}>
                <motion.div 
                  className="orbitron" 
                  style={{ fontWeight: 700, fontSize: 18 }}
                  animate={{
                    textShadow: isHovered 
                      ? "0 0 20px var(--theme-primary, #22c55e)" 
                      : "none"
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <MassiveGlitch intensity={1} triggerOnHover={true}>
                    {plan.title}
                  </MassiveGlitch>
                </motion.div>
                <motion.div 
                  style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}
                  animate={{
                    y: isHovered ? -2 : 0,
                    opacity: isHovered ? 1 : 0.8
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <MassiveTextReveal animationType="slideLeft" staggerDelay={0.03}>
                    {plan.desc}
                  </MassiveTextReveal>
                </motion.div>
              </div>
            </div>

            {/* Body */}
            <div style={{ padding: '24px 20px', flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 10 }}>
              <motion.div 
                style={{ textAlign: 'center', marginBottom: 24 }}
                animate={{
                  y: isHovered ? -3 : 0,
                  scale: isHovered ? 1.02 : 1
                }}
                transition={{ duration: 0.3 }}
              >
                <div style={{ color: '#6b7280', fontSize: 12, marginBottom: 4 }}>Starting at</div>
                <motion.div
                  style={{ fontSize: 36, fontWeight: 800, fontFamily: 'Orbitron,monospace' }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={inView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ duration: 0.55, delay: index * 0.12 + 0.3, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{
                    textShadow: "0 0 15px var(--theme-primary, #22c55e)"
                  }}
                >
                  {plan.price}<span style={{ fontSize: 14, fontWeight: 400, color: '#6b7280' }}>/month</span>
                </motion.div>
              </motion.div>

              <ul style={{ listStyle: 'none', marginBottom: 24, flex: 1 }}>
                {plan.features.map((f, fi) => (
                  <motion.li
                    key={f}
                    initial={{ opacity: 0, x: -12 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.4, delay: index * 0.12 + 0.35 + fi * 0.06, ease: 'easeOut' }}
                    whileHover={{
                      x: 5,
                      transition: { duration: 0.2 }
                    }}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', fontSize: 14, color: '#d1d5db' }}
                  >
                    <motion.span 
                      style={{ color: 'var(--theme-primary, #22c55e)' }}
                      animate={{
                        rotate: isHovered ? 360 : 0,
                        scale: isHovered ? 1.1 : 1
                      }}
                      transition={{ duration: 0.5 }}
                    >
                      {icons.check}
                    </motion.span>
                    {f}
                  </motion.li>
                ))}
              </ul>

              {/* Enhanced CTA button */}
              <MassiveMagnetic strength={0.15}>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  style={{
                    width: '100%',
                    padding: '13px',
                    borderRadius: 8,
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    background: plan.featured ? 'var(--theme-primary, #22c55e)' : 'transparent',
                    color: plan.featured ? '#000' : 'white',
                    border: plan.featured ? 'none' : '1px solid rgba(255,255,255,0.15)',
                    fontFamily: 'Inter,sans-serif',
                    transition: 'box-shadow 0.2s, border-color 0.2s, color 0.2s',
                  }}
                  animate={{
                    boxShadow: isHovered && plan.featured 
                      ? '0 0 30px var(--theme-glow, rgba(34,197,94,0.5))'
                      : 'none'
                  }}
                  onMouseEnter={e => {
                    if (!plan.featured) {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--theme-primary, #22c55e)';
                      (e.currentTarget as HTMLButtonElement).style.color = 'var(--theme-primary, #22c55e)';
                    }
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.15)';
                    (e.currentTarget as HTMLButtonElement).style.color = plan.featured ? '#000' : 'white';
                  }}
                >
                  {plan.btn}
                  <motion.span
                    animate={{ 
                      x: isHovered ? [0, 3, 0] : [0, 2, 0],
                      rotate: isHovered ? 15 : 0
                    }}
                    transition={{ 
                      repeat: Infinity, 
                      duration: isHovered ? 1.2 : 1.8, 
                      ease: 'easeInOut', 
                      delay: index * 0.3 
                    }}
                  >
                    {icons.arrow}
                  </motion.span>
                </motion.button>
              </MassiveMagnetic>
            </div>
          </motion.div>
        </Massive3DCard>
      </MassiveRipple>
    </MassiveMagnetic>
  );
}

// ─── Shimmer skeleton ─────────────────────────────────────────────────────────
function Shimmer({ width = '100%', height = 20, radius = 6 }: { width?: string | number; height?: number; radius?: number }) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: radius,
        background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.04) 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.6s infinite',
      }}
    />
  );
}

// ─── Hero skeleton loader ─────────────────────────────────────────────────────
function HeroSkeleton() {
  return (
    <div style={{ display: 'flex', gap: 60, alignItems: 'center', padding: '80px 32px' }}>
      <div style={{ flex: '0 0 auto', maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Shimmer width="80%" height={56} radius={8} />
        <Shimmer width="60%" height={56} radius={8} />
        <Shimmer width="40%" height={56} radius={8} />
        <Shimmer width="100%" height={20} radius={4} />
        <Shimmer width="85%" height={20} radius={4} />
        <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
          <Shimmer width={140} height={48} radius={10} />
          <Shimmer width={120} height={48} radius={10} />
        </div>
      </div>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} style={{ borderRadius: 12, padding: 20, background: 'rgba(11,17,24,0.85)', border: '1px solid rgba(255,255,255,0.06)', minHeight: 110, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Shimmer width="55%" height={16} radius={4} />
              <Shimmer width={24} height={24} radius={6} />
            </div>
            <Shimmer width="100%" height={13} radius={4} />
            <Shimmer width="75%" height={13} radius={4} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { currentTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [currentGameIndex, setCurrentGameIndex] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isChangingBg, setIsChangingBg] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHoveringPage, setIsHoveringPage] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  // Parallax scroll
  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 600], [0, 120]);
  const heroOpacity  = useTransform(scrollY, [0, 400], [1, 0]);

  // Mouse tracking for global effects
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const mouseXSpring = useSpring(mouseX, { stiffness: 100, damping: 30 });
  const mouseYSpring = useSpring(mouseY, { stiffness: 100, damping: 30 });

  // Parallax background based on mouse position
  const backgroundX = useTransform(mouseXSpring, [-0.5, 0.5], [-20, 20]);
  const backgroundY = useTransform(mouseYSpring, [-0.5, 0.5], [-20, 20]);

  const games = [
    { name: 'Minecraft',   image: '/images/mc-header.jpg?w=1600&q=80' },
    { name: 'Rust',        image: '/images/rust-header.jpg?w=1600&q=80' },
    { name: 'NodeJS',      image: '/images/node-header.jpg?w=1600&q=80' },
    { name: 'Python',      image: '/images/py-header.jpg?w=1600&q=80' },
    { name: 'Web Hosting', image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&q=80' },
    { name: 'Domain',      image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1600&q=80' },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
      setTimeout(() => setIsInitialLoading(false), 800);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Global mouse move handler for massive effects
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pageRef.current) return;
    
    const rect = pageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    
    setMousePosition({ x: e.clientX, y: e.clientY });
    mouseX.set(x - 0.5);
    mouseY.set(y - 0.5);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setIsFlipping(true);
      setTimeout(() => setIsChangingBg(true), 200);
      setTimeout(() => {
        setCurrentGameIndex(prev => (prev + 1) % games.length);
        setIsChangingBg(false);
      }, 600);
      setTimeout(() => setIsFlipping(false), 800);
    }, 4000);
    return () => clearInterval(interval);
  }, [games.length]);

  return (
    <>
      {/* Massive loading screen */}
      <MassiveLoader 
        isLoading={isInitialLoading} 
        onComplete={() => setIsInitialLoading(false)}
      />
      
      {/* Massive cursor follower */}
      <MassiveCursorFollower />
      
      {/* Enhanced scroll progress with massive effects */}
      <MassiveScrollProgress />
      
      {/* Massive floating elements */}
      <MassiveFloatingElements count={15} className="opacity-20" />

      <motion.div 
        ref={pageRef}
        style={{ background: '#05070b', color: 'white', fontFamily: "'Inter', sans-serif", minHeight: '100vh', overflowX: 'hidden' }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHoveringPage(true)}
        onMouseLeave={() => setIsHoveringPage(false)}
      >
        {/* Enhanced floating background elements with mouse interaction */}
        <motion.div
          className="absolute top-20 left-20 w-40 h-40 bg-green-500/20 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{
            x: backgroundX,
            y: backgroundY
          }}
          animate={{
            scale: isHoveringPage ? [1.2, 1.5, 1.2] : [1, 1.2, 1],
            opacity: isHoveringPage ? [0.3, 0.5, 0.3] : [0.2, 0.3, 0.2],
            rotate: [0, 180, 360]
          }}
          transition={{ 
            scale: { duration: 2, repeat: Infinity },
            opacity: { duration: 2, repeat: Infinity },
            rotate: { duration: 20, repeat: Infinity, ease: "linear" }
          }}
        />
        <motion.div
          className="absolute bottom-40 right-32 w-48 h-48 bg-blue-500/15 rounded-full blur-3xl opacity-15 pointer-events-none"
          style={{
            x: useTransform(backgroundX, (value) => -value * 0.8),
            y: useTransform(backgroundY, (value) => -value * 0.8)
          }}
          animate={{
            scale: isHoveringPage ? [1.3, 1.6, 1.3] : [1, 1.3, 1],
            opacity: isHoveringPage ? [0.25, 0.4, 0.25] : [0.15, 0.25, 0.15],
            rotate: [360, 180, 0]
          }}
          transition={{ 
            scale: { duration: 3, repeat: Infinity },
            opacity: { duration: 3, repeat: Infinity },
            rotate: { duration: 25, repeat: Infinity, ease: "linear" }
          }}
        />

        {/* Enhanced ambient background effects */}
        <motion.div
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(34, 197, 94, 0.05) 0%, transparent 50%)`
          }}
          animate={{
            opacity: isHoveringPage ? 1 : 0
          }}
          transition={{ duration: 0.8 }}
        />

        <style jsx global>{`
          @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Inter:wght@400;500;600&display=swap');

          * { box-sizing: border-box; margin: 0; padding: 0; }
          .orbitron { font-family: 'Orbitron', monospace; }
          .green { color: var(--theme-primary, #22c55e); }

          /* ─── Shimmer keyframe ─── */
          @keyframes shimmer {
            0%   { background-position: -200% 0; }
            100% { background-position:  200% 0; }
          }

          /* ─── Continuous pulse glow ─── */
          @keyframes pulse-glow {
            0%, 100% { box-shadow: 0 0 20px var(--theme-glow, rgba(34,197,94,0.3)); }
            50%       { box-shadow: 0 0 42px var(--theme-glow, rgba(34,197,94,0.65)); }
          }

          /* ─── Floating particles ─── */
          @keyframes float-particle {
            0%, 100% { transform: translateY(0px)   opacity: 0.6; }
            50%       { transform: translateY(-22px); opacity: 1;   }
          }

          /* ─── Hero text flip ─── */
          .flip-text {
            display: inline-block;
            position: relative;
            perspective: 1000px;
            min-width: 320px;
            height: 1.2em;
            text-align: left;
            vertical-align: top;
            white-space: nowrap;
          }
          .flip-text-inner {
            position: relative;
            transform-style: preserve-3d;
            transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
            height: 100%;
            display: flex;
            align-items: center;
          }
          .flip-text.flipping .flip-text-inner { transform: rotateX(90deg); }
          .flip-text-front,
          .flip-text-back {
            position: absolute;
            top: 0; left: 0;
            width: 100%; height: 100%;
            backface-visibility: hidden;
            display: flex;
            align-items: center;
          }
          .flip-text-back { transform: rotateX(-90deg); }

          /* ─── Hero bg ─── */
          .hero-bg-img {
            position: absolute;
            inset: 0;
            background-size: cover;
            background-position: center top;
            filter: blur(1px) brightness(0.4);
            transition: all 1.2s ease-in-out;
            transform: scale(1);
          }
          .hero-bg-img.changing {
            filter: blur(3px) brightness(0.2);
            transform: scale(1.05);
          }

          /* ─── Buttons ─── */
          .glow-btn {
            background: var(--theme-primary, #22c55e);
            color: #000;
            border: none;
            padding: 14px 28px;
            border-radius: 10px;
            font-weight: 700;
            font-size: 15px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: transform 0.18s, box-shadow 0.18s;
            font-family: 'Inter', sans-serif;
            animation: pulse-glow 2.5s infinite;
            will-change: transform;
          }
          .glow-btn:hover  { transform: scale(1.05); box-shadow: 0 0 36px var(--theme-glow, rgba(34,197,94,0.6)); }
          .glow-btn:active { transform: scale(0.97); }

          .outline-btn {
            background: transparent;
            color: white;
            border: 1px solid rgba(255,255,255,0.15);
            padding: 14px 28px;
            border-radius: 10px;
            font-weight: 600;
            font-size: 15px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: border-color 0.2s, color 0.2s, transform 0.18s;
            font-family: 'Inter', sans-serif;
          }
          .outline-btn:hover  { border-color: var(--theme-primary, #22c55e); color: var(--theme-primary, #22c55e); transform: scale(1.03); }
          .outline-btn:active { transform: scale(0.97); }

          /* ─── Cards ─── */
          .glass-card {
            background: rgba(11,17,24,0.85);
            border: 1px solid rgba(255,255,255,0.06);
            border-radius: 12px;
            padding: 20px;
            backdrop-filter: blur(10px);
            transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
            will-change: transform;
          }
          .glass-card:hover {
            border-color: var(--theme-glow, rgba(34,197,94,0.4));
            transform: translateY(-3px);
            box-shadow: 0 8px 32px rgba(0,0,0,0.35), 0 0 0 1px var(--theme-glow, rgba(34,197,94,0.15));
          }

          .feature-card {
            background: #0b1118;
            border: 1px solid rgba(255,255,255,0.06);
            border-radius: 12px;
            padding: 24px;
            transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
            will-change: transform;
          }
          .feature-card:hover {
            border-color: var(--theme-glow, rgba(34,197,94,0.35));
            box-shadow: 0 6px 28px rgba(0,0,0,0.3), 0 0 0 1px var(--theme-glow, rgba(34,197,94,0.12));
          }
          .feature-card.glow-card {
            border-color: var(--theme-glow, rgba(34,197,94,0.25));
            background: linear-gradient(135deg, #0b1118, #0a1a10);
          }

          /* ─── Price card ─── */
          .price-card {
            background: #0b1118;
            border: 1px solid rgba(255,255,255,0.07);
            border-radius: 16px;
            overflow: hidden;
            transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
            display: flex;
            flex-direction: column;
            will-change: transform;
          }
          .price-card:hover { border-color: var(--theme-glow, rgba(34,197,94,0.5)); }
          .price-card.featured {
            border-color: var(--theme-glow, rgba(34,197,94,0.4));
            box-shadow: 0 0 40px var(--theme-glow, rgba(34,197,94,0.15));
          }

          /* ─── Misc ─── */
          .badge {
            display: inline-flex;
            align-items: center;
            background: color-mix(in srgb, var(--theme-primary, #22c55e) 10%, transparent);
            color: var(--theme-primary, #22c55e);
            border: 1px solid color-mix(in srgb, var(--theme-primary, #22c55e) 25%, transparent);
            padding: 6px 14px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
            margin-bottom: 20px;
          }

          .section    { padding: 100px 0; }
          .container  { max-width: 1280px; margin: auto; padding: 0 32px; }

          .hero-bg {
            position: relative;
            min-height: 720px;
            display: flex;
            align-items: center;
            overflow: hidden;
          }
          .hero-bg-overlay {
            position: absolute;
            inset: 0;
            background: linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(5,7,11,0.97) 100%);
          }

          .partner-strip {
            border-top: 1px solid rgba(255,255,255,0.05);
            border-bottom: 1px solid rgba(255,255,255,0.05);
            padding: 28px 0;
            background: rgba(255,255,255,0.02);
          }

          .green-underline { position: relative; display: inline-block; }
          .green-underline::after {
            content: '';
            position: absolute;
            bottom: -4px; left: 0; right: 0;
            height: 2px;
            background: var(--theme-primary, #22c55e);
            border-radius: 2px;
          }

          .hero-right-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

          @media (max-width: 900px) {
            .hero-cols         { flex-direction: column !important; }
            .hero-right-cards  { grid-template-columns: 1fr 1fr; }
            .features-grid     { grid-template-columns: 1fr 1fr !important; }
            .pricing-grid      { grid-template-columns: 1fr !important; }
          }
          @media (max-width: 600px) {
            .hero-right-cards  { grid-template-columns: 1fr; }
            .features-grid     { grid-template-columns: 1fr !important; }
          }
        `}</style>

        {/* ═══════════════════════════════════════════════════════════════════
            HERO SECTION
        ═══════════════════════════════════════════════════════════════════ */}
        <AnimatePresence mode="wait">
          {!isLoaded ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
              style={{ minHeight: 720, display: 'flex', alignItems: 'center', background: '#05070b', position: 'relative' }}
            >
              <div className="container" style={{ position: 'relative', zIndex: 2 }}>
                <HeroSkeleton />
              </div>
            </motion.div>
          ) : (
            <motion.section
              key="hero"
              className="hero-bg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              {/* Parallax background */}
              <motion.div
                className={`hero-bg-img ${isChangingBg ? 'changing' : ''}`}
                style={{
                  backgroundImage: `url(${games[currentGameIndex].image})`,
                  y: heroParallax,
                }}
              />
              <div className="hero-bg-overlay" />

              {/* Floating ambient particles */}
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  style={{
                    position: 'absolute',
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    background: 'var(--theme-primary, #22c55e)',
                    left: `${15 + i * 14}%`,
                    top: `${30 + (i % 3) * 20}%`,
                    opacity: 0.25,
                    filter: 'blur(1px)',
                  }}
                  animate={{ y: [-10, 10, -10], opacity: [0.2, 0.5, 0.2] }}
                  transition={{ repeat: Infinity, duration: 3 + i * 0.7, ease: 'easeInOut', delay: i * 0.4 }}
                />
              ))}

              <div className="container" style={{ position: 'relative', zIndex: 2, padding: '80px 32px' }}>
                <div className="hero-cols" style={{ display: 'flex', gap: '60px', alignItems: 'center' }}>

                  {/* ── Left copy ── */}
                  <div style={{ flex: '0 0 auto', maxWidth: 520 }}>
                    <motion.h1
                      className="orbitron"
                      style={{ fontSize: 'clamp(42px,6vw,72px)', fontWeight: 700, lineHeight: 1.05, marginBottom: 20 }}
                      initial={{ opacity: 0, y: 36 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                    >
                      Host your own<br />
                      <div className={`flip-text ${isFlipping ? 'flipping' : ''}`}>
                        <div className="flip-text-inner">
                          <span className="flip-text-front green">{games[currentGameIndex].name}</span>
                        </div>
                      </div><br />
                      Servers
                    </motion.h1>

                    <motion.p
                      style={{ color: '#9ca3af', fontSize: 17, maxWidth: 480, marginBottom: 32, lineHeight: 1.6 }}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
                    >
                      Experience lightning-fast performance, unbeatable reliability, and 24/7 support for all your favorite games.
                    </motion.p>

                    <motion.div
                      style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
                    >
                      <div>
                        <button className="glow-btn">
                          Get started {icons.arrow}
                        </button>
                        <div style={{ color: '#6b7280', fontSize: 12, marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ color: 'var(--theme-primary, #22c55e)' }}>→</span> Get started for free!
                        </div>
                      </div>
                      <button className="outline-btn">
                        Learn More
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 14, height: 14 }}>
                          <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                          <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </button>
                    </motion.div>
                  </div>

                  {/* ── Right cards ── */}
                  <div className="hero-right-cards" style={{ flex: 1 }}>
                    {[
                      { icon: icons.server,  title: 'Instant Setup',    desc: 'Get your server running in under 60 seconds' },
                      { icon: icons.shield,  title: 'DDoS Protection',  desc: 'Enterprise-grade security for your servers' },
                      { icon: icons.clock,   title: '99.9% Uptime',     desc: 'Reliable hosting with guaranteed availability' },
                      { icon: icons.headset, title: '24/7 Support',     desc: 'Expert help whenever you need it' },
                    ].map((c, i) => (
                      <motion.div
                        key={i}
                        className="glass-card"
                        style={{ minHeight: 110 }}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.5 + i * 0.1 }}
                        whileHover={{ y: -4, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                          <span style={{ fontWeight: 700, fontSize: 14, color: 'white' }}>{c.title}</span>
                          <motion.span
                            style={{ color: 'var(--theme-primary, #22c55e)', filter: 'drop-shadow(0 0 6px var(--theme-primary, #22c55e))' }}
                            whileHover={{ scale: 1.3, rotate: 10 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 14 }}
                          >
                            {c.icon}
                          </motion.span>
                        </div>
                        <p style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.5 }}>{c.desc}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ═══════════════════════════════════════════════════════════════════
            PARTNER STRIP
        ═══════════════════════════════════════════════════════════════════ */}
        <ScrollReveal variants={fadeUp} custom={0}>
          <div className="partner-strip">
            <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '80px', flexWrap: 'wrap' }}>
              {['Pterodactyl', 'NeoProtect', 'Samsung', 'DX'].map((name, i) => (
                <motion.span
                  key={name}
                  className="orbitron"
                  style={{ opacity: 0.35, fontSize: 16, fontWeight: 700, letterSpacing: 2, cursor: 'default' }}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 0.35, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  whileHover={{ opacity: 1, scale: 1.08, transition: { duration: 0.2 } }}
                >
                  {name}
                </motion.span>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* ═══════════════════════════════════════════════════════════════════
            ADVANCED FEATURES
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="section">
          <div className="container">
            <ScrollReveal variants={fadeUp} custom={0}>
              <motion.div
                className="badge"
                whileHover={{ scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                We Won't Disappoint
              </motion.div>
            </ScrollReveal>

            <ScrollReveal variants={fadeUp} custom={1}>
              <h2 className="orbitron" style={{ fontSize: 'clamp(32px,5vw,48px)', fontWeight: 700, marginBottom: 12 }}>
                Advanced <span className="green">Features</span>
              </h2>
            </ScrollReveal>

            <ScrollReveal variants={fadeUp} custom={2}>
              <p style={{ color: '#6b7280', fontSize: 15, marginBottom: 48 }}>Everything you need for professional game server hosting</p>
            </ScrollReveal>

            <div className="features-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: 20 }}>
              {featureCards.map((card, i) => (
                <FeatureCard key={i} card={card} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            PRICING
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="section">
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 48 }}>
              <ScrollReveal variants={fadeUp} custom={0}>
                <div>
                  <h2 className="orbitron" style={{ fontSize: 'clamp(28px,4vw,44px)', fontWeight: 700, marginBottom: 10 }}>
                    Simple Pricing <span className="green green-underline">Plans</span>
                  </h2>
                  <p style={{ color: '#6b7280', fontSize: 14, maxWidth: 420 }}>Choose the perfect plan for your needs. All plans include our core features with no hidden fees.</p>
                </div>
              </ScrollReveal>

              <ScrollReveal variants={fadeUp} custom={1}>
                <motion.select
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  style={{ background: '#0b1118', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '10px 16px', borderRadius: 8, fontSize: 14, cursor: 'pointer' }}
                >
                  <option>₹ INR</option>
                  <option>€ EUR</option>
                  <option>£ GBP</option>
                </motion.select>
              </ScrollReveal>
            </div>

            <div className="pricing-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
              {[
                {
                  title: 'Game Servers', desc: 'High-performance game hosting for all popular games',
                  price: '$4.99',
                  img: 'https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?w=600&q=80',
                  features: ['Instant deployment', 'DDoS protection', '24/7 support', 'Custom configurations', 'Mod support'],
                  btn: 'View More', featured: false,
                },
                {
                  title: 'VPS Hosting', desc: 'Scalable virtual private servers for your applications',
                  price: '$9.99',
                  img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80',
                  features: ['Full root access', 'SSD storage', '99.9% uptime', 'Multiple OS options', 'Backup included'],
                  btn: 'Order Now', featured: true,
                },
                {
                  title: 'Dedicated Servers', desc: 'Enterprise-grade dedicated hardware for maximum performance',
                  price: '$99.99',
                  img: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80',
                  features: ['Bare metal performance', 'Custom hardware', 'Enterprise support', 'Advanced security', 'Managed services'],
                  btn: 'Get a Quote', featured: false,
                },
              ].map((plan, i) => (
                <PriceCard key={plan.title} plan={plan} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            EXPERIENCE OUR PLATFORM WITH MASSIVE ANIMATIONS
        ═══════════════════════════════════════════════════════════════════ */}
        <MassiveMagnetic strength={0.05}>
          <Massive3DCard intensity={8} glowColor="var(--theme-primary, #22c55e)">
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-60px 0px' }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{
                scale: 1.01,
                y: -5,
                transition: { duration: 0.3 }
              }}
            >
              <ExperienceOurPlatform />
            </motion.div>
          </Massive3DCard>
        </MassiveMagnetic>

        {/* ═══════════════════════════════════════════════════════════════════
            JOIN OUR DISCORD WITH MASSIVE ANIMATIONS
        ═══════════════════════════════════════════════════════════════════ */}
        <MassiveRipple rippleColor="var(--theme-primary, #22c55e)">
          <MassiveMagnetic strength={0.08}>
            <motion.div
              initial={{ opacity: 0, y: 50, rotateY: -10 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              viewport={{ once: true, margin: '-60px 0px' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              whileHover={{
                scale: 1.02,
                rotateY: 2,
                transition: { duration: 0.4 }
              }}
              style={{ perspective: '1000px' }}
            >
              <JoinOurDiscord />
            </motion.div>
          </MassiveMagnetic>
        </MassiveRipple>

        {/* ═══════════════════════════════════════════════════════════════════
            GLOBAL PRESENCE WITH MASSIVE ANIMATIONS
        ═══════════════════════════════════════════════════════════════════ */}
        <MassiveParallax speed={0.3}>
          <Massive3DCard intensity={12} glowColor="var(--theme-primary, #22c55e)">
            <motion.div
              initial={{ opacity: 0, y: 60, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-60px 0px' }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{
                scale: 1.005,
                y: -3,
                transition: { duration: 0.5 }
              }}
            >
              <GlobalPresence />
            </motion.div>
          </Massive3DCard>
        </MassiveParallax>

        {/* ═══════════════════════════════════════════════════════════════════
            FAQ WITH MASSIVE ANIMATIONS
        ═══════════════════════════════════════════════════════════════════ */}
        <MassiveMagnetic strength={0.06}>
          <MassiveRipple rippleColor="var(--theme-primary, #22c55e)">
            <motion.div
              initial={{ opacity: 0, y: 40, rotateX: 15 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, margin: '-60px 0px' }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{
                scale: 1.01,
                rotateX: 1,
                transition: { duration: 0.3 }
              }}
              style={{ perspective: '1000px' }}
            >
              <FAQ />
            </motion.div>
          </MassiveRipple>
        </MassiveMagnetic>

        {/* Enhanced Footer with massive animations */}
        <MassiveMagnetic strength={0.04}>
          <MassiveParallax speed={0.2}>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px 0px' }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{
                scale: 1.005,
                transition: { duration: 0.5 }
              }}
            >
              <Footer />
            </motion.div>
          </MassiveParallax>
        </MassiveMagnetic>

        {/* Enhanced interactive corner elements with massive animations */}
        <motion.div
          className="fixed top-6 left-6 w-4 h-4 bg-green-500 rounded-full opacity-30 pointer-events-none z-10"
          animate={{
            scale: isHoveringPage ? [1, 2.5, 1.5, 1] : [1, 1.8, 1],
            opacity: isHoveringPage ? [0.3, 1, 0.6, 0.3] : [0.3, 0.7, 0.3],
            rotate: [0, 180, 360],
            boxShadow: [
              '0 0 0 rgba(34, 197, 94, 0)',
              '0 0 20px rgba(34, 197, 94, 0.5)',
              '0 0 0 rgba(34, 197, 94, 0)'
            ]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="fixed top-6 right-6 w-4 h-4 bg-blue-500 rounded-full opacity-30 pointer-events-none z-10"
          animate={{
            scale: isHoveringPage ? [1, 2.5, 1.5, 1] : [1, 1.8, 1],
            opacity: isHoveringPage ? [0.3, 1, 0.6, 0.3] : [0.3, 0.7, 0.3],
            rotate: [360, 180, 0],
            boxShadow: [
              '0 0 0 rgba(59, 130, 246, 0)',
              '0 0 20px rgba(59, 130, 246, 0.5)',
              '0 0 0 rgba(59, 130, 246, 0)'
            ]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.75
          }}
        />
        <motion.div
          className="fixed bottom-6 left-6 w-4 h-4 bg-purple-500 rounded-full opacity-30 pointer-events-none z-10"
          animate={{
            scale: isHoveringPage ? [1, 2.5, 1.5, 1] : [1, 1.8, 1],
            opacity: isHoveringPage ? [0.3, 1, 0.6, 0.3] : [0.3, 0.7, 0.3],
            rotate: [0, -180, -360],
            boxShadow: [
              '0 0 0 rgba(139, 92, 246, 0)',
              '0 0 20px rgba(139, 92, 246, 0.5)',
              '0 0 0 rgba(139, 92, 246, 0)'
            ]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5
          }}
        />
        <motion.div
          className="fixed bottom-6 right-6 w-4 h-4 bg-green-500 rounded-full opacity-30 pointer-events-none z-10"
          animate={{
            scale: isHoveringPage ? [1, 2.5, 1.5, 1] : [1, 1.8, 1],
            opacity: isHoveringPage ? [0.3, 1, 0.6, 0.3] : [0.3, 0.7, 0.3],
            rotate: [360, -180, 0],
            boxShadow: [
              '0 0 0 rgba(34, 197, 94, 0)',
              '0 0 20px rgba(34, 197, 94, 0.5)',
              '0 0 0 rgba(34, 197, 94, 0)'
            ]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2.25
          }}
        />
      </motion.div>
    </>
  );
}