'use client';

import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { motion } from 'framer-motion';
import {
  MassiveMagnetic,
  MassiveRipple,
  MassiveGlitch
} from '@/components/ui/MassiveInteractions';

const FOOTER_FEATURED_LOGOS = [
  { name: 'Minecraft', src: '/images/mc-logo.jpg' },
  { name: 'Rust', src: '/images/rust-logo.png' },
  { name: 'Hytale', src: '/images/hytale-logo.jpg' },
  { name: 'Node.js', src: '/images/node-logo.jpg' },
  { name: 'Python', src: '/images/py-logo.jpg' },
];

function Footer() {
  const { currentTheme } = useTheme();
  return (
    <motion.footer 
      className="bg-[#0a0a0e] border-t border-white/5 pt-16 pb-6 relative z-10 w-full mt-auto"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px 0px' }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Subtle ambient glow effect */}
      <motion.div 
        className="absolute top-0 left-1/4 w-96 h-px blur-sm"
        style={{ 
          background: `linear-gradient(to right, transparent, ${currentTheme.primary}80, transparent)` 
        }}
        animate={{
          opacity: [0.3, 0.8, 0.3],
          scaleX: [0.8, 1.2, 0.8]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        >
          
          {/* Column 1: Brand & Description */}
          <div className="lg:col-span-4 flex flex-col">
            <MassiveMagnetic strength={0.08}>
              <MassiveRipple rippleColor={currentTheme.primary}>
                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  <Link href="/" className="inline-block mb-6 select-none">
                    <div className="flex items-center gap-3">
                      {/* NovaNodes Logo */}
                      <motion.img 
                        src="/images/novanodelogo.webp" 
                        alt="NovaNodes Logo" 
                        className="w-10 h-10 object-contain"
                        animate={{ rotate: [0, 5, -5, 0] }}
                        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                      />
                      <div className="text-2xl font-black tracking-tight font-display leading-none">
                        <MassiveGlitch intensity={1} triggerOnHover={true}>
                          <span className="text-white">Nova</span>
                          <span style={{ color: currentTheme.primary }}>Nodes</span>
                        </MassiveGlitch>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              </MassiveRipple>
            </MassiveMagnetic>
            
            <motion.p 
              className="text-[#8b8b93] leading-relaxed text-sm max-w-sm mb-8"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              Premium hosting solutions for gamers and developers. Experience unmatched performance with our cutting-edge infrastructure.
            </motion.p>
            
            <motion.div 
              className="mt-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <span className="text-[#8b8b93] text-sm">
                Made by <span style={{ color: currentTheme.primary }} className="font-medium">King Brothers</span>
              </span>
            </motion.div>
          </div>

          {/* Column 2: Quick Links */}
          <motion.div 
            className="lg:col-span-3 lg:pl-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <h3 className="text-white font-bold text-lg mb-6 font-display">Quick Links</h3>
            <ul className="space-y-4">
              {[
                { label: "Client Area", href: "/client" },
                { label: "Discord", href: "https://discord.gg/novanodes" },
                { label: "VPS Hosting", href: "/vps" },
                { label: "Dedicated Server Hosting", href: "/dedicated" },
                { label: "Game Server Hosting", href: "/games" },
              ].map((link, i) => (
                <motion.li 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                >
                  <MassiveMagnetic strength={0.05}>
                    <motion.div
                      whileHover={{ x: 5, scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <Link 
                        href={link.href}
                        className="text-[#8b8b93] hover:text-white hover:translate-x-1 inline-block transition-all duration-200 text-sm font-medium"
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  </MassiveMagnetic>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Column 3: Legal */}
          <motion.div 
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <h3 className="text-white font-bold text-lg mb-6 font-display">Legal</h3>
            <ul className="space-y-4">
              {[
                { label: "Terms of Service", href: "/legal" },
                { label: "Privacy Policy", href: "/legal" },
              ].map((link, i) => (
                <motion.li 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
                >
                  <MassiveMagnetic strength={0.05}>
                    <motion.div
                      whileHover={{ x: 5, scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <Link 
                        href={link.href}
                        className="text-[#8b8b93] hover:text-white hover:translate-x-1 inline-block transition-all duration-200 text-sm font-medium"
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  </MassiveMagnetic>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Column 4: Contact Us */}
          <motion.div 
            className="lg:col-span-3"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <h3 className="text-white font-bold text-lg mb-6 font-display">Contact Us</h3>
            <div className="space-y-6">
              
              {/* Email */}
              <MassiveMagnetic strength={0.08}>
                <MassiveRipple rippleColor={currentTheme.primary}>
                  <motion.div 
                    className="flex items-start gap-4 group cursor-pointer"
                    whileHover={{ scale: 1.02, x: 5 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  >
                    <motion.div 
                      className="p-2.5 rounded-lg border transition-colors"
                      style={{ 
                        backgroundColor: `${currentTheme.primary}20`,
                        borderColor: `${currentTheme.primary}40`,
                      }}
                      whileHover={{ 
                        backgroundColor: `${currentTheme.primary}30`,
                        scale: 1.1,
                        rotate: 5
                      }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <i className="fas fa-envelope w-5 h-5" style={{ color: currentTheme.primary }}></i>
                    </motion.div>
                    <div>
                      <p className="text-[11px] font-bold text-[#5e5e66] uppercase tracking-wider mb-0.5">Email</p>
                      <p className="text-sm text-white font-medium">support@novanodes.com</p>
                    </div>
                  </motion.div>
                </MassiveRipple>
              </MassiveMagnetic>

              {/* Phone */}
              <MassiveMagnetic strength={0.08}>
                <MassiveRipple rippleColor={currentTheme.primary}>
                  <motion.div 
                    className="flex items-start gap-4 group cursor-pointer"
                    whileHover={{ scale: 1.02, x: 5 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  >
                    <motion.div 
                      className="p-2.5 rounded-lg border transition-colors"
                      style={{ 
                        backgroundColor: `${currentTheme.primary}20`,
                        borderColor: `${currentTheme.primary}40`,
                      }}
                      whileHover={{ 
                        backgroundColor: `${currentTheme.primary}30`,
                        scale: 1.1,
                        rotate: 5
                      }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <i className="fas fa-phone w-5 h-5" style={{ color: currentTheme.primary }}></i>
                    </motion.div>
                    <div>
                      <p className="text-[11px] font-bold text-[#5e5e66] uppercase tracking-wider mb-0.5">Phone</p>
                      <p className="text-sm text-white font-medium">N/A</p>
                    </div>
                  </motion.div>
                </MassiveRipple>
              </MassiveMagnetic>

              {/* Game Panel */}
              <MassiveMagnetic strength={0.08}>
                <MassiveRipple rippleColor={currentTheme.primary}>
                  <motion.div 
                    className="flex items-start gap-4 group cursor-pointer"
                    whileHover={{ scale: 1.02, x: 5 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  >
                    <motion.div 
                      className="p-2.5 rounded-lg border transition-colors"
                      style={{ 
                        backgroundColor: `${currentTheme.primary}20`,
                        borderColor: `${currentTheme.primary}40`,
                      }}
                      whileHover={{ 
                        backgroundColor: `${currentTheme.primary}30`,
                        scale: 1.1,
                        rotate: 5
                      }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <i className="fas fa-gamepad w-5 h-5" style={{ color: currentTheme.primary }}></i>
                    </motion.div>
                    <div>
                      <p className="text-[11px] font-bold text-[#5e5e66] uppercase tracking-wider mb-0.5">Game Panel</p>
                      <p className="text-sm text-white font-medium">panel.novanodes.com</p>
                    </div>
                  </motion.div>
                </MassiveRipple>
              </MassiveMagnetic>

            </div>
          </motion.div>

        </motion.div>

        <motion.div 
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          {FOOTER_FEATURED_LOGOS.map((logo, i) => (
            <motion.div 
              key={logo.name} 
              className="flex flex-col items-center gap-2" 
              style={{ padding: '10px 6px' }}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.7 + i * 0.1 }}
            >
              <MassiveMagnetic strength={0.1}>
                <MassiveRipple rippleColor={currentTheme.primary}>
                  <motion.div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 14,
                      border: '1px solid rgba(255,255,255,0.08)',
                      background: 'rgba(255,255,255,0.03)',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    whileHover={{ 
                      scale: 1.1, 
                      rotate: 5,
                      borderColor: `${currentTheme.primary}40`,
                      backgroundColor: `${currentTheme.primary}10`
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  >
                    <motion.img
                      src={logo.src}
                      alt={logo.name}
                      style={{ width: '90%', height: '90%', objectFit: 'contain' }}
                      whileHover={{ scale: 1.1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    />
                  </motion.div>
                </MassiveRipple>
              </MassiveMagnetic>
              <motion.p 
                className="text-sm font-semibold text-[#c9d6ff]"
                whileHover={{ scale: 1.05, color: currentTheme.primary }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                {logo.name}
              </motion.p>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom Bar */}
        <motion.div 
          className="pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <motion.p 
            className="text-[#5e5e66] text-sm font-medium"
            whileHover={{ color: currentTheme.primary }}
            transition={{ duration: 0.3 }}
          >
            © 2026 NovaNodes. All rights reserved.
          </motion.p>
        </motion.div>
      </div>
    </motion.footer>
  );
}

export default Footer;
