'use client';

import PricingCards from '../../../athemee/pricing-sec';
import VPSHeroSection from '../../../athemee/vps-header';
import ThemeSelector from '@/components/ui/ThemeSelector';
import { motion } from 'framer-motion';
import {
  MassiveMagnetic,
  MassiveRipple,
  MassiveCursorFollower,
  MassiveFloatingElements,
  MassiveParallax
} from '@/components/ui/MassiveInteractions';
import {
  MassiveScrollProgress,
  MassiveMorphingBackground
} from '@/components/ui/MassiveAnimations';

export default function VPSPage() {
  return (
    <>
      {/* Massive cursor follower */}
      <MassiveCursorFollower />
      
      {/* Enhanced scroll progress */}
      <MassiveScrollProgress />
      
      {/* Massive floating elements */}
      <MassiveFloatingElements count={10} className="opacity-15" />

      {/* Enhanced morphing background */}
      <MassiveMorphingBackground className="fixed inset-0 pointer-events-none z-0 opacity-20" />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.div 
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 0 12px', maxWidth: 1100, margin: '0 auto' }}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.span 
            style={{ color: '#94a3b8', fontSize: 14, letterSpacing: '0.08em' }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Theme
          </motion.span>
          <MassiveMagnetic strength={0.1}>
            <MassiveRipple rippleColor="var(--theme-primary, #3da9fc)">
              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <ThemeSelector />
              </motion.div>
            </MassiveRipple>
          </MassiveMagnetic>
        </motion.div>

        {/* Enhanced VPS Hero Section */}
        <MassiveParallax speed={0.3}>
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
            whileInView={{ 
              scale: 1.01,
              transition: { duration: 0.5 }
            }}
            viewport={{ once: true, margin: '-100px 0px' }}
          >
            <VPSHeroSection />
          </motion.div>
        </MassiveParallax>

        {/* Enhanced Pricing Cards */}
        <MassiveMagnetic strength={0.05}>
          <motion.div
            initial={{ opacity: 0, y: 50, rotateX: 10 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: '-100px 0px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            whileHover={{
              scale: 1.005,
              y: -5,
              transition: { duration: 0.3 }
            }}
            style={{ perspective: '1000px' }}
          >
            <PricingCards />
          </motion.div>
        </MassiveMagnetic>
      </motion.div>
    </>
  );
}
