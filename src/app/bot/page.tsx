 'use client';

import { useState, useEffect } from "react";
import { useTheme } from '@/contexts/ThemeContext';
import Footer from '@/components/ui/Footer';
import { apiClient } from '@/utils/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToastContext } from '@/contexts/ToastContext';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MassiveMagnetic,
  MassiveRipple,
  MassiveGlitch,
  MassiveCursorFollower,
  MassiveFloatingElements,
  MassiveParallax
} from '@/components/ui/MassiveInteractions';
import {
  Massive3DCard,
  MassiveParticleSystem,
  MassiveMorphingBackground,
  MassiveTextReveal,
  MassiveScrollProgress,
  MassiveLoader
} from '@/components/ui/MassiveAnimations';

/* ─── TOKENS ─────────────────────────────── */
const BD   = "#1F2937";        // normal border
const BD2  = "#161e2e";        // card border (darker)
const MT   = "#9CA3AF";        // muted text
const BG   = "#020617";

/* ─── ICONS ──────────────────────────────── */
const IcoRam = () => {
  const { currentTheme } = useTheme();
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={currentTheme.primary} strokeWidth="2">
      <rect x="1" y="6" width="22" height="13" rx="2"/>
      <path d="M5 6V4m4 2V4m4 2V4m4 2V4M5 19v1m4-1v1m4-1v1m4-1v1"/>
    </svg>
  );
};
const IcoCpu = () => {
  const { currentTheme } = useTheme();
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={currentTheme.primary} strokeWidth="2">
      <rect x="7" y="7" width="10" height="10" rx="1"/>
      <path d="M4 9H2m0 6h2M22 9h-2m0 6h2M9 2v2m6-2v2M9 22v-2m6 2v-2"/>
    </svg>
  );
};
const IcoSsd = () => {
  const { currentTheme } = useTheme();
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={currentTheme.primary} strokeWidth="2">
      <rect x="2" y="5" width="20" height="14" rx="2"/>
      <path d="M6 9h4m-4 4h2"/><circle cx="17" cy="12" r="2"/>
    </svg>
  );
};
const IcoShield = () => {
  const { currentTheme } = useTheme();
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={currentTheme.primary} strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  );
};

/* ─── BADGE ──────────────────────────────── */
function Badge({ label, orange }: { label: string; orange?: boolean }) {
  const { currentTheme } = useTheme();
  return (
    <span style={{
      display:"inline-flex", alignItems:"center",
      padding:"2px 9px", borderRadius:999,
      fontSize:11, fontWeight:700, lineHeight:1.6,
      background: orange ? "rgba(249,115,22,0.18)" : `color-mix(in srgb, ${currentTheme.primary} 15%, transparent)`,
      color: orange ? "#f97316" : currentTheme.primary,
      border:`1px solid ${orange ? "rgba(249,115,22,0.35)" : `color-mix(in srgb, ${currentTheme.primary} 30%, transparent)`}`,
    }}>{label}</span>
  );
}
/* ─── SOFTWARE ICON WRAPPER ──────────────── */
function SoftwareIcon({ bg, bc, children }: { bg:string; bc:string; children:React.ReactNode }) {
  return (
    <div style={{ width:42, height:42, borderRadius:8, flexShrink:0, background:bg,
      border:`1.5px solid ${bc}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
      {children}
    </div>
  );
}

const FEATURED_SOFTWARE_SHOWCASE: Array<{
  id: SoftwareType;
  title: string;
  desc: string;
  badge: string;
  header: string;
  logo: string;
}> = [
  {
    id: "nodejs",
    title: "Node.js Apps",
    desc: "Deploy fast async bots, automation scripts, and Discord applications.",
    badge: "Featured",
    header: "/images/node-header.jpg",
    logo: "/images/node-logo.jpg",
  },
  {
    id: "python",
    title: "Python Bots",
    desc: "Run AI assistants, ML agents, and intelligent helpers.",
    badge: "Popular",
    header: "/images/py-header.jpg",
    logo: "/images/py-logo.jpg",
  },
];

/* ─── RYZEN CHIP ─────────────────────────── */
function Ryzen({ dim }: { dim?:boolean }) {
  return (
    <div style={{
      width:34, height:34, borderRadius:6, flexShrink:0,
      background: dim ? "rgba(180,60,20,0.2)" : "linear-gradient(135deg,#e05c1e,#c0440a)",
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:1,
      opacity: dim ? 0.5 : 1,
    }}>
      <span style={{ fontSize:6, fontWeight:900, color:"white", letterSpacing:"0.8px", fontFamily:"sans-serif" }}>AMD</span>
      <span style={{ fontSize:8, fontWeight:900, color:"white", letterSpacing:"-0.5px", fontFamily:"sans-serif" }}>RYZEN</span>
    </div>
  );
}

/* ─── TOGGLE BUTTON ──────────────────────── */
function ToggleBtn({ active, onClick, children }: { active:boolean; onClick:()=>void; children:React.ReactNode }) {
  const [hov, setHov] = useState(false);
  const { currentTheme } = useTheme();
  return (
    <button onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
      height:56, borderRadius:12, padding:"0 18px",
      display:"flex", alignItems:"center", gap:11, cursor:"pointer",
      border:`1px solid ${active ? currentTheme.primary : hov ? "#374151" : BD}`,
      background: active ? `color-mix(in srgb, ${currentTheme.primary} 8%, transparent)` : hov ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.018)",
      color: active ? "white" : MT, fontSize:14, fontWeight:500,
      fontFamily:"'DM Sans',sans-serif",
      boxShadow: active ? `0 0 20px ${currentTheme.glow}` : "none",
      transition:"all 0.18s ease", minWidth:148,
    }}>{children}</button>
  );
}

type SoftwareType = "nodejs"|"python";

interface BotPlan {
  id: string;
  name: string;
  priceMonthly: number;
  features: string[];
  planTypeId: string;
  locationId: string;
  softwareType: string;
  nodeId?: number;
  eggId?: number;
}

interface SoftwareConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
}
/* ─── MAIN COMPONENT ─────────────────────── */
function BotServerPage() {
  const { currentTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const { success: showSuccess, error: showError } = useToastContext();
  const [plan, setPlan] = useState<string>("budget-ryzen");
  const [loc, setLoc] = useState<string>("germany");
  const [software, setSoftware] = useState<SoftwareType>("nodejs");
  const [hovSoftware, setHovSoftware] = useState<SoftwareType|null>(null);
  const [hovPlan, setHovPlan] = useState<string|null>(null);
  const [plans, setPlans] = useState<BotPlan[]>([]);
  const [softwareConfigs, setSoftwareConfigs] = useState<SoftwareConfig[]>([]);
  const [planTypes, setPlanTypes] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Ensure component is mounted before rendering to prevent hydration issues
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load data on mount
  useEffect(() => {
    loadSoftwareConfigs();
    loadPlanTypes();
    loadLocations();
  }, [isAuthenticated, user]);

  // Load plans when filters change
  useEffect(() => {
    loadPlans();
  }, [plan, loc, software]);

  const loadPlanTypes = async () => {
    try {
      const response = await fetch('/api/admin/plan-types');
      const data = await response.json();
      if (data.success) {
        setPlanTypes(data.planTypes);
        if (data.planTypes.length > 0 && !plan) {
          setPlan(data.planTypes[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to load plan types:', error);
      setPlanTypes([]);
    }
  };

  const loadLocations = async () => {
    try {
      const response = await fetch('/api/admin/locations');
      const data = await response.json();
      if (data.success) {
        setLocations(data.locations);
        if (data.locations.length > 0 && !loc) {
          setLoc(data.locations[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to load locations:', error);
      setLocations([]);
    }
  };
  const loadSoftwareConfigs = async () => {
    try {
      const response = await fetch('/api/software-configs');
      const data = await response.json();
      if (data.success) {
        setSoftwareConfigs(data.software);
        if (data.software.length > 0) {
          setSoftware(data.software[0].id as SoftwareType);
        }
      } else {
        setSoftwareConfigs([]);
      }
    } catch (error) {
      console.error('Failed to load software configs:', error);
      setSoftwareConfigs([]);
      setSoftware('nodejs');
    }
  };

  const loadPlans = async () => {
    try {
      setLoading(true);
      const url = `/api/bot-plans?planTypeId=${plan}&locationId=${loc}&software=${software}`;
      console.log('🔍 Bot Frontend - Loading plans with URL:', url);
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        console.log('🔍 Bot Frontend - Received plans:', data.plans.length);
        setPlans(data.plans);
      } else {
        console.error('Failed to load bot plans:', data.error);
        setPlans([]);
      }
    } catch (error) {
      console.error('Failed to load bot plans:', error);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = async (planData: BotPlan) => {
    if (!isAuthenticated) {
      showError('Please login to purchase a bot server');
      window.location.href = '/login';
      return;
    }

    try {
      setProcessingPayment(true);
      showSuccess('Creating order... Please wait.');

      const response = await apiClient.createOrder(
        planData.id,
        planData.priceMonthly,
        'bot-server',
        undefined, // targetServerId
        planData.softwareType, // botType
        undefined, // serverType
        planData.nodeId?.toString(), // nodeId
        planData // customPlan
      );

      if (response.success && response.orderId) {
        showSuccess('Order created! Redirecting to payment...');
        window.location.href = `/payment?orderId=${response.orderId}`;
      } else {
        showError('Failed to create order: ' + (response.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Order creation error:', error);
      showError('Failed to create order. Please try again.');
    } finally {
      setProcessingPayment(false);
    }
  };
  // Generate software icon based on software data
  const getSoftwareIcon = (softwareConfig: SoftwareConfig) => {
    const softwareLogos: Record<string, string> = {
      'nodejs': '/images/node-logo.jpg',
      'python': '/images/py-logo.jpg',
      'node.js': '/images/node-logo.jpg',
    };

    const softwareKey = softwareConfig.id.toLowerCase();
    const softwareName = softwareConfig.name.toLowerCase();
    
    let logoPath = softwareLogos[softwareKey] || softwareLogos[softwareName];

    if (logoPath) {
      return (
        <div style={{
          width: 42, height: 42, borderRadius: 8, overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <img 
            src={logoPath} 
            alt={softwareConfig.name}
            style={{
              width: '100%', 
              height: '100%', 
              objectFit: 'cover',
              transition: 'transform 0.2s ease'
            }}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement!;
              parent.innerHTML = `<span style="font-size: 24px; color: ${currentTheme.primary}">${softwareConfig.icon || '🤖'}</span>`;
              parent.style.background = `color-mix(in srgb, ${currentTheme.primary} 10%, transparent)`;
            }}
          />
        </div>
      );
    }
    
    // Fallback to emoji icon
    if (softwareConfig.icon) {
      return <span style={{ fontSize: 42 }}>{softwareConfig.icon}</span>;
    }
    
    // Final fallback - generic software icon
    return <SoftwareIcon bg="linear-gradient(135deg,#0c1e44,#162e60)" bc="#2a5aac">
      <span style={{fontFamily:"'Rajdhani',sans-serif",fontSize:22,fontWeight:900,color:"#4a8fd6"}}>
        {softwareConfig.name.charAt(0)}
      </span>
    </SoftwareIcon>;
  };

  /* pixel-grid bg SVG inline */
  const bgSvg = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="800" fill="${currentTheme.primary}">
    ${Array.from({length:6},(_,c)=>Array.from({length:4},(_,r)=>`<rect x="${60+c*52}" y="${260+r*52-(c%2)*26}" width="46" height="46"/>`).join("")).join("")}
    ${Array.from({length:4},(_,c)=>Array.from({length:3},(_,r)=>`<rect x="${980+c*52}" y="${140+r*52-(c%2)*26}" width="46" height="46"/>`).join("")).join("")}
    <rect x="430" y="490" width="42" height="42"/><rect x="472" y="448" width="42" height="42"/>
    <rect x="514" y="490" width="42" height="42"/><rect x="710" y="550" width="36" height="36"/>
    <rect x="746" y="514" width="36" height="36"/>
  </svg>`);

  // Don't render until mounted to prevent hydration issues
  if (!mounted) {
    return null;
  }
  return (
    <>
      {/* Massive cursor follower */}
      <MassiveCursorFollower />
      
      {/* Enhanced scroll progress */}
      <MassiveScrollProgress />
      
      {/* Massive floating elements */}
      <MassiveFloatingElements count={12} className="opacity-20" />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .sw-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
        .plan-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
        .steps-row{display:flex;gap:52px;flex-wrap:wrap}
        @keyframes spin{to{transform:rotate(360deg)}}
        @media(max-width:1100px){.plan-grid{grid-template-columns:repeat(2,1fr)!important}}
        @media(max-width:760px){.sw-grid{grid-template-columns:1fr!important}.plan-grid{grid-template-columns:1fr!important}.steps-row{flex-direction:column!important;gap:24px!important}}
      `}</style>

      <motion.div 
        style={{ fontFamily:"'DM Sans',sans-serif", background:`linear-gradient(180deg,${BG} 0%,#030712 100%)`, minHeight:"100vh", color:"white", position:"relative", overflowX:"hidden" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >

        {/* Enhanced bg silhouettes with morphing background */}
        <MassiveMorphingBackground className="fixed inset-0 pointer-events-none z-0 opacity-30" />
        <div aria-hidden style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0, opacity:0.045, filter:"blur(1.8px)",
          backgroundImage:`url("data:image/svg+xml,${bgSvg}")`, backgroundSize:"cover" }}/>

        <motion.div 
          style={{ maxWidth:1250, margin:"0 auto", padding:"72px 28px 96px", position:"relative", zIndex:1 }}
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* ══ HEADER ══════════════════════════════ */}
          <motion.div 
            style={{ position:"relative", marginBottom:48 }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          >

            {/* Top pill */}
            <MassiveMagnetic strength={0.08}>
              <MassiveRipple rippleColor={currentTheme.primary}>
                <motion.div 
                  style={{
                    display:"inline-flex", alignItems:"center", gap:7, marginBottom:18,
                    background:`color-mix(in srgb, ${currentTheme.primary} 15%, transparent)`, 
                    color:currentTheme.primary, padding:"6px 14px", borderRadius:999,
                    fontSize:13, fontWeight:600, 
                    border:`1px solid color-mix(in srgb, ${currentTheme.primary} 28%, transparent)`,
                  }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  <motion.svg 
                    width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </motion.svg>
                  Bot Hosting
                </motion.div>
              </MassiveRipple>
            </MassiveMagnetic>

            <motion.h1 
              style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:50, fontWeight:700, lineHeight:1.08, marginBottom:16, letterSpacing:"-0.5px" }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <MassiveTextReveal animationType="slideUp" staggerDelay={0.1}>
                Host your 
              </MassiveTextReveal>
              <MassiveGlitch intensity={2} triggerOnHover={true}>
                <span style={{ color:currentTheme.primary }}> Bot Applications</span>
              </MassiveGlitch>
            </motion.h1>
            <motion.p 
              style={{ color:MT, fontSize:15.5, maxWidth:680, lineHeight:1.65 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <MassiveTextReveal animationType="slideLeft" staggerDelay={0.03}>
                Deploy Discord bots, web scrapers, automation scripts, and more. Choose from NodeJS or Python runtime environments with full control and 24/7 uptime.
              </MassiveTextReveal>
            </motion.p>
          </motion.div>
          <motion.div 
            style={{ marginBottom: 32 }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 12 }}>
              <motion.p 
                style={{ fontSize: 15, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#e2e8f0', margin: 0 }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <MassiveTextReveal animationType="slideRight" staggerDelay={0.05}>
                  Runtime spotlight
                </MassiveTextReveal>
              </motion.p>
              <motion.span 
                style={{ fontSize: 12, color: '#9ca5c3' }}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
              >
                Tap a runtime to pre-filter plans
              </motion.span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: 14,
            }}>
              {FEATURED_SOFTWARE_SHOWCASE.map((runtime, i) => {
                const isActive = software === runtime.id;
                return (
                  <motion.div
                    key={runtime.id}
                    initial={{ opacity: 0, y: 30, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.8 + i * 0.1 }}
                  >
                    <MassiveMagnetic strength={0.1}>
                      <MassiveRipple rippleColor={currentTheme.primary}>
                        <Massive3DCard intensity={8} glowColor={currentTheme.primary}>
                          <motion.button
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setSoftware(runtime.id)}
                            style={{
                              position: 'relative',
                              overflow: 'hidden',
                              borderRadius: 14,
                              border: `1px solid ${isActive ? currentTheme.primary : 'rgba(255,255,255,.12)'}`,
                              minHeight: 130,
                              padding: 0,
                              background: 'transparent',
                              cursor: 'pointer',
                              transition: 'border .2s ease, box-shadow .2s ease',
                              boxShadow: isActive ? `0 0 30px ${currentTheme.glow}` : 'none',
                              width: '100%'
                            }}
                            whileHover={{ scale: 1.02, y: -5 }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                          >
                            {/* Particle system for active runtime */}
                            <AnimatePresence>
                              {isActive && (
                                <motion.div
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="absolute inset-0"
                                >
                                  <MassiveParticleSystem 
                                    particleCount={8} 
                                    className="opacity-40"
                                    colors={[currentTheme.primary, "#3b82f6"]}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <motion.div 
                              style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundImage: `linear-gradient(180deg, rgba(4,6,12,.3), rgba(3,4,9,.95)), url(${runtime.header})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                filter: 'saturate(1.1)',
                              }}
                              animate={{
                                scale: isActive ? 1.02 : 1
                              }}
                              transition={{ duration: 0.3 }}
                            />
                            <div style={{ position: 'relative', zIndex: 2, padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <motion.div 
                                  style={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: 12,
                                    overflow: 'hidden',
                                    border: '1px solid rgba(255,255,255,.35)',
                                    background: 'rgba(0,0,0,.35)',
                                  }}
                                  whileHover={{ scale: 1.1, rotate: 5 }}
                                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                                >
                                  <img
                                    src={runtime.logo}
                                    alt={`${runtime.title} logo`}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  />
                                </motion.div>
                                <div>
                                  <motion.p 
                                    style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#fff' }}
                                    animate={{
                                      textShadow: isActive 
                                        ? `0 0 15px ${currentTheme.primary}` 
                                        : "none"
                                    }}
                                    transition={{ duration: 0.3 }}
                                  >
                                    <MassiveGlitch intensity={1} triggerOnHover={true}>
                                      {runtime.title}
                                    </MassiveGlitch>
                                  </motion.p>
                                  <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#c8cee9', lineHeight: 1.4 }}>
                                    <MassiveTextReveal animationType="slideLeft" staggerDelay={0.02}>
                                      {runtime.desc}
                                    </MassiveTextReveal>
                                  </p>
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                                <motion.span 
                                  style={{
                                    fontSize: 9.5,
                                    letterSpacing: '.14em',
                                    textTransform: 'uppercase',
                                    fontWeight: 700,
                                    color: '#cddfff',
                                    padding: '3px 9px',
                                    borderRadius: 999,
                                    background: 'rgba(255,255,255,.08)',
                                  }}
                                  animate={{
                                    scale: isActive ? [1, 1.1, 1] : 1,
                                    backgroundColor: isActive 
                                      ? `color-mix(in srgb, ${currentTheme.primary} 20%, rgba(255,255,255,.08))`
                                      : 'rgba(255,255,255,.08)'
                                  }}
                                  transition={{ duration: 0.3 }}
                                >
                                  {runtime.badge}
                                </motion.span>
                                <motion.span 
                                  style={{ fontSize: 12, fontWeight: 600, color: currentTheme.primary }}
                                  animate={{
                                    x: isActive ? [0, 3, 0] : 0
                                  }}
                                  transition={{ duration: 1, repeat: Infinity }}
                                >
                                  Select
                                </motion.span>
                              </div>
                            </div>
                          </motion.button>
                        </Massive3DCard>
                      </MassiveRipple>
                    </MassiveMagnetic>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
          {/* ══ PLAN TYPE + LOCATION ════════════════ */}
          <motion.div 
            className="steps-row" 
            style={{ marginBottom:38 }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >

            <div>
              <motion.p 
                style={{ fontSize:13.5, color:MT, marginBottom:12, fontWeight:500 }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1 }}
              >
                <MassiveTextReveal animationType="slideRight" staggerDelay={0.1}>
                  1. Plan Type
                </MassiveTextReveal>
              </motion.p>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                {planTypes.map((planType, i) => (
                  <motion.div
                    key={planType.id}
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5, delay: 1.1 + i * 0.1 }}
                  >
                    <MassiveMagnetic strength={0.08}>
                      <MassiveRipple rippleColor={currentTheme.primary}>
                        <motion.div
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                        >
                          <ToggleBtn active={plan === planType.id} onClick={() => setPlan(planType.id)}>
                            {planType.icon && <span style={{ fontSize:16 }}>{planType.icon}</span>}
                            <Ryzen dim={plan !== planType.id} />
                            <span>{planType.name}</span>
                          </ToggleBtn>
                        </motion.div>
                      </MassiveRipple>
                    </MassiveMagnetic>
                  </motion.div>
                ))}
              </div>
            </div>

            <div>
              <motion.p 
                style={{ fontSize:13.5, color:MT, marginBottom:12, fontWeight:500 }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.2 }}
              >
                <MassiveTextReveal animationType="slideRight" staggerDelay={0.1}>
                  2. Location
                </MassiveTextReveal>
              </motion.p>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                {locations.map((location, i) => (
                  <motion.div
                    key={location.id}
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5, delay: 1.3 + i * 0.1 }}
                  >
                    <MassiveMagnetic strength={0.08}>
                      <MassiveRipple rippleColor={currentTheme.primary}>
                        <motion.div
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                        >
                          <ToggleBtn active={loc === location.id} onClick={() => setLoc(location.id)}>
                            <motion.span 
                              style={{ fontSize:22 }}
                              animate={{ rotate: loc === location.id ? [0, 10, -10, 0] : 0 }}
                              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            >
                              {location.flag}
                            </motion.span>
                            <span>{location.name}</span>
                          </ToggleBtn>
                        </motion.div>
                      </MassiveRipple>
                    </MassiveMagnetic>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* divider */}
          <motion.div 
            style={{ height:1, background:`linear-gradient(90deg,transparent,${BD} 25%,${BD} 75%,transparent)`, margin:"0 0 38px" }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1, delay: 1.5 }}
          />

          {/* ══ SOFTWARE GRID ═══════════════════════ */}
          <motion.div 
            style={{ marginBottom:46 }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.6 }}
          >
            <motion.p 
              style={{ fontSize:15, fontWeight:600, color:"white", marginBottom:16 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 1.7 }}
            >
              <MassiveTextReveal animationType="slideRight" staggerDelay={0.1}>
                3. Select Runtime
              </MassiveTextReveal>
            </motion.p>

            {softwareConfigs.length === 0 ? (
              <motion.div 
                style={{ 
                  textAlign:"center", padding:"60px 20px",
                  background:"rgba(255,255,255,0.02)", border:`1px solid ${BD}`,
                  borderRadius:16
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1.8 }}
              >
                <motion.svg 
                  width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MT} strokeWidth="2" 
                  style={{ margin:"0 auto 16px" }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </motion.svg>
                <p style={{ color:"white", fontSize:16, fontWeight:600, marginBottom:8 }}>Loading runtimes...</p>
                <p style={{ color:MT, fontSize:14 }}>Please wait while we load available software</p>
              </motion.div>
            ) : (
              <div className="sw-grid">
                {softwareConfigs.map((softwareConfig, i) => {
                const isActive = software === softwareConfig.id;
                const isHov    = hovSoftware === softwareConfig.id;
                return (
                  <motion.div
                    key={softwareConfig.id}
                    initial={{ opacity: 0, y: 30, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.6, delay: 1.8 + i * 0.1 }}
                  >
                    <MassiveMagnetic strength={0.08}>
                      <MassiveRipple rippleColor={currentTheme.primary}>
                        <Massive3DCard intensity={6} glowColor={currentTheme.primary}>
                          <motion.div
                            onClick={()=>setSoftware(softwareConfig.id as SoftwareType)}
                            onMouseEnter={()=>setHovSoftware(softwareConfig.id as SoftwareType)}
                            onMouseLeave={()=>setHovSoftware(null)}
                            style={{
                              background: isActive ? `color-mix(in srgb, ${currentTheme.primary} 8%, transparent)` : BG,
                              border:`1px solid ${isActive ? currentTheme.primary : isHov ? currentTheme.primary : BD}`,
                              borderRadius:12, padding:"15px 15px",
                              display:"flex", alignItems:"flex-start", gap:13,
                              cursor:"pointer", transition:"all 0.18s ease",
                              boxShadow:(isActive||isHov) ? `0 0 20px ${currentTheme.glow}` : "none",
                            }}
                            whileHover={{ y: -3, scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                          >
                            {/* Particle system for active software */}
                            <AnimatePresence>
                              {isActive && (
                                <motion.div
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="absolute inset-0"
                                >
                                  <MassiveParticleSystem 
                                    particleCount={6} 
                                    className="opacity-30"
                                    colors={[currentTheme.primary, "#3b82f6"]}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <motion.div 
                              style={{ transform: isHov ? "scale(1.05)" : "scale(1)", transition: "transform 0.2s ease" }}
                              whileHover={{ rotate: 5 }}
                              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                            >
                              {getSoftwareIcon(softwareConfig)}
                            </motion.div>
                            <div style={{ minWidth:0, flex:1, position: 'relative', zIndex: 10 }}>
                              <div style={{ display:"flex", alignItems:"center", gap:7, flexWrap:"wrap", marginBottom:6 }}>
                                <motion.span 
                                  style={{ fontSize:14, fontWeight:700, color:"white" }}
                                  animate={{
                                    textShadow: isActive 
                                      ? `0 0 10px ${currentTheme.primary}` 
                                      : "none"
                                  }}
                                  transition={{ duration: 0.3 }}
                                >
                                  <MassiveGlitch intensity={1} triggerOnHover={isHov}>
                                    {softwareConfig.name}
                                  </MassiveGlitch>
                                </motion.span>
                                {softwareConfig.category === 'Runtime' && (
                                  <motion.div
                                    animate={{ scale: isActive ? [1, 1.1, 1] : 1 }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                  >
                                    <Badge label="Popular"/>
                                  </motion.div>
                                )}
                              </div>
                              <p style={{ fontSize:12.5, color:MT, lineHeight:1.52 }}>
                                <MassiveTextReveal animationType="slideLeft" staggerDelay={0.02}>
                                  {softwareConfig.description}
                                </MassiveTextReveal>
                              </p>
                            </div>
                          </motion.div>
                        </Massive3DCard>
                      </MassiveRipple>
                    </MassiveMagnetic>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
          {/* divider */}
          <motion.div 
            style={{ height:1, background:`linear-gradient(90deg,transparent,${BD} 25%,${BD} 75%,transparent)`, margin:"0 0 38px" }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1, delay: 2 }}
          />

          {/* ══ PLANS ═══════════════════════════════ */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.1 }}
          >
            <motion.p 
              style={{ fontSize:15, fontWeight:600, color:"white", marginBottom:22 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 2.2 }}
            >
              <MassiveTextReveal animationType="slideRight" staggerDelay={0.1}>
                4. Choose Plan
              </MassiveTextReveal>
            </motion.p>

            {loading ? (
              <motion.div 
                style={{ textAlign:"center", padding:"60px 20px" }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 2.3 }}
              >
                <motion.div 
                  style={{ 
                    width:48, height:48, margin:"0 auto 16px",
                    border:`3px solid ${BD}`, borderTop:`3px solid ${currentTheme.primary}`,
                    borderRadius:"50%"
                  }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <p style={{ color:MT, fontSize:14 }}>Loading plans...</p>
              </motion.div>
            ) : plans.length === 0 ? (
              <motion.div 
                style={{ 
                  textAlign:"center", padding:"60px 20px",
                  background:"rgba(255,255,255,0.02)", border:`1px solid ${BD}`,
                  borderRadius:16
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 2.3 }}
              >
                <motion.svg 
                  width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MT} strokeWidth="2" 
                  style={{ margin:"0 auto 16px" }}
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </motion.svg>
                <p style={{ color:"white", fontSize:16, fontWeight:600, marginBottom:8 }}>No plans available</p>
                <p style={{ color:MT, fontSize:14 }}>No plans configured for this combination</p>
              </motion.div>
            ) : (
              <div className="plan-grid">
                {plans.map((p, i) => {
                  const hov = hovPlan === p.id;
                  const locationData = locations.find(l => l.id === p.locationId);
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 40, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.6, delay: 2.3 + i * 0.1 }}
                    >
                      <MassiveMagnetic strength={0.1}>
                        <MassiveRipple rippleColor={currentTheme.primary}>
                          <Massive3DCard intensity={10} glowColor={currentTheme.primary}>
                            <motion.div
                              onMouseEnter={()=>setHovPlan(p.id)}
                              onMouseLeave={()=>setHovPlan(null)}
                              style={{
                                background:"#080d18",
                                border:`1px solid ${hov ? currentTheme.primary : BD2}`,
                                borderRadius:16, padding:"24px 22px",
                                display:"flex", flexDirection:"column",
                                cursor:"pointer", transition:"all 0.2s ease",
                                boxShadow: hov
                                  ? `0 0 28px ${currentTheme.glow},0 18px 50px rgba(0,0,0,0.55)`
                                  : "0 2px 18px rgba(0,0,0,0.35)",
                              }}
                              whileHover={{ y: -8, scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                            >
                              {/* Particle system for hovered plan */}
                              <AnimatePresence>
                                {hov && (
                                  <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0"
                                  >
                                    <MassiveParticleSystem 
                                      particleCount={8} 
                                      className="opacity-40"
                                      colors={[currentTheme.primary, "#3b82f6"]}
                                    />
                                  </motion.div>
                                )}
                              </AnimatePresence>

                              {/* header */}
                              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:22, position: 'relative', zIndex: 10 }}>
                                <motion.span 
                                  style={{ fontSize:23 }}
                                  animate={{ 
                                    rotate: hov ? [0, 10, -10, 0] : 0,
                                    scale: hov ? [1, 1.2, 1] : 1
                                  }}
                                  transition={{ duration: 1, repeat: Infinity }}
                                >
                                  {locationData?.flag || "🌍"}
                                </motion.span>
                                <motion.span 
                                  style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:20, fontWeight:700, color:"white" }}
                                  animate={{
                                    textShadow: hov 
                                      ? `0 0 15px ${currentTheme.primary}` 
                                      : "none"
                                  }}
                                  transition={{ duration: 0.3 }}
                                >
                                  <MassiveGlitch intensity={1} triggerOnHover={hov}>
                                    {p.name}
                                  </MassiveGlitch>
                                </motion.span>
                              </div>

                              {/* features */}
                              <div style={{ display:"flex", flexDirection:"column", gap:13, marginBottom:28, position: 'relative', zIndex: 10 }}>
                                {p.features.map((feature, idx) => {
                                  const ico = idx === 0 ? <IcoRam/> : idx === 1 ? <IcoCpu/> : idx === 2 ? <IcoSsd/> : <IcoShield/>;
                                  return (
                                    <motion.div 
                                      key={feature} 
                                      style={{ display:"flex", alignItems:"center", gap:10, fontSize:14, color:"#cdd4e0" }}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ duration: 0.4, delay: 2.4 + i * 0.1 + idx * 0.05 }}
                                      whileHover={{ x: 5, scale: 1.02 }}
                                    >
                                      <motion.span
                                        animate={{ 
                                          scale: hov ? [1, 1.2, 1] : 1,
                                          rotate: hov ? [0, 5, -5, 0] : 0
                                        }}
                                        transition={{ duration: 1, repeat: Infinity }}
                                      >
                                        {ico}
                                      </motion.span>
                                      <span>
                                        <MassiveTextReveal animationType="slideLeft" staggerDelay={0.02}>
                                          {feature}
                                        </MassiveTextReveal>
                                      </span>
                                    </motion.div>
                                  );
                                })}
                              </div>

                              {/* price */}
                              <div style={{ display:"flex", alignItems:"baseline", gap:2, marginBottom:20, position: 'relative', zIndex: 10 }}>
                                <motion.span 
                                  style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:40, fontWeight:700, color:currentTheme.primary, lineHeight:1 }}
                                  animate={{
                                    scale: hov ? [1, 1.05, 1] : 1,
                                    textShadow: hov 
                                      ? `0 0 20px ${currentTheme.primary}` 
                                      : `0 0 10px ${currentTheme.primary}`
                                  }}
                                  transition={{ duration: 0.5, repeat: Infinity }}
                                >
                                  ₹{p.priceMonthly.toFixed(0)}
                                </motion.span>
                                <span style={{ fontSize:14, color:MT, marginLeft:3 }}>/mo</span>
                              </div>

                              {/* order button */}
                              <MassiveMagnetic strength={0.1}>
                                <MassiveRipple rippleColor={currentTheme.primary}>
                                  <motion.button 
                                    onClick={() => handleOrder(p)}
                                    disabled={processingPayment}
                                    style={{
                                      width:"100%", height:46, borderRadius:10,
                                      background: hov ? currentTheme.secondary : currentTheme.primary,
                                      color:"white", fontWeight:600, fontSize:15,
                                      display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                                      border:"none", cursor: processingPayment ? "not-allowed" : "pointer", 
                                      transition:"all 0.2s ease",
                                      fontFamily:"'DM Sans',sans-serif",
                                      boxShadow: hov ? `0 0 18px ${currentTheme.glow}` : "none",
                                      opacity: processingPayment ? 0.7 : 1,
                                      position: 'relative',
                                      zIndex: 10
                                    }}
                                    whileHover={{ scale: 1.02, y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                                  >
                                    {processingPayment ? (
                                      <>
                                        <motion.div 
                                          style={{
                                            width: 16, height: 16,
                                            border: "2px solid rgba(255,255,255,0.3)",
                                            borderTop: "2px solid white",
                                            borderRadius: "50%"
                                          }}
                                          animate={{ rotate: 360 }}
                                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                        />
                                        Processing...
                                      </>
                                    ) : (
                                      <>
                                        {isAuthenticated ? 'Order Now' : 'Login to Order'} 
                                        <motion.span 
                                          style={{ fontSize:17, lineHeight:1 }}
                                          animate={{ x: hov ? [0, 3, 0] : 0 }}
                                          transition={{ duration: 1, repeat: Infinity }}
                                        >
                                          ›
                                        </motion.span>
                                      </>
                                    )}
                                  </motion.button>
                                </MassiveRipple>
                              </MassiveMagnetic>
                            </motion.div>
                          </Massive3DCard>
                        </MassiveRipple>
                      </MassiveMagnetic>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>

        </motion.div>

        {/* Enhanced Footer with massive animations */}
        <MassiveParallax speed={0.2}>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px 0px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <Footer />
          </motion.div>
        </MassiveParallax>
      </motion.div>
    </>
  );
}

// Export as dynamic component to prevent SSR issues
export default dynamic(() => Promise.resolve(BotServerPage), {
  ssr: false
});
