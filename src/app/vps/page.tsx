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

const FEATURED_OS_SHOWCASE = [
  {
    id: "ubuntu",
    title: "Ubuntu",
    desc: "The most popular Linux distribution for servers.",
    badge: "Popular",
    header: "/images/mc-header.jpg", // Using standard present images
    logo: "/images/mc-logo.jpg",     // Placeholder if VPS logos are missing
  },
  {
    id: "debian",
    title: "Debian",
    desc: "Rock-solid stability for your production workloads.",
    badge: "Stable",
    header: "/images/rust-header.jpg", 
    logo: "/images/rust-logo.png",
  },
];

/* ─── Ryzen CHIP ─────────────────────────── */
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

type OSType = "ubuntu"|"debian"|"windows"|"almalinux";

interface VPSPlan {
  id: string;
  name: string;
  priceMonthly: number;
  features: string[];
  planTypeId: string;
  locationId: string;
  osType: string;
}

const MOCK_VPS_PLANS = [
  { id: "vps-1", name: "VPS Starter", priceMonthly: 499, features: ["1 vCore", "2GB RAM", "20GB NVMe", "1Gbps Port"], planTypeId: "kvm-standard", locationId: "germany", osType: "ubuntu" },
  { id: "vps-2", name: "VPS Professional", priceMonthly: 999, features: ["2 vCores", "4GB RAM", "40GB NVMe", "1Gbps Port"], planTypeId: "kvm-standard", locationId: "germany", osType: "ubuntu" },
  { id: "vps-3", name: "VPS Extreme", priceMonthly: 1999, features: ["4 vCores", "8GB RAM", "80GB NVMe", "1Gbps Port"], planTypeId: "kvm-standard", locationId: "germany", osType: "ubuntu" },
];

function VPSServerPage() {
  const { currentTheme } = useTheme();
  const { isAuthenticated } = useAuth();
  const { success: showSuccess, error: showError } = useToastContext();
  const [plan, setPlan] = useState<string>("kvm-standard");
  const [loc, setLoc] = useState<string>("germany");
  const [os, setOs] = useState<OSType>("ubuntu");
  const [hovPlan, setHovPlan] = useState<string|null>(null);
  const [plans, setPlans] = useState<VPSPlan[]>([]);
  
  const planTypes = [
    { id: "kvm-standard", name: "Standard KVM", icon: "🚀" },
    { id: "kvm-premium", name: "Premium NVMe", icon: "⚡" }
  ];
  const locations = [
    { id: "germany", name: "Germany", flag: "🇩🇪" },
    { id: "singapore", name: "Singapore", flag: "🇸🇬" },
  ];

  const [loading, setLoading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    loadPlans();
  }, [plan, loc, os]);

  const loadPlans = async () => {
    setLoading(true);
    // Simulate API call for now to mimic other pages
    setTimeout(() => {
      setPlans(MOCK_VPS_PLANS);
      setLoading(false);
    }, 600);
  };

  const handleOrder = async (planData: VPSPlan) => {
    if (!isAuthenticated) {
      showError('Please login to purchase a VPS');
      window.location.href = '/login';
      return;
    }

    try {
      setProcessingPayment(true);
      showSuccess('Processing... Redirecting to payment');
      setTimeout(() => {
        window.location.href = '/payment'; // generic endpoint
        setProcessingPayment(false);
      }, 1500);
    } catch (error) {
      showError('Failed to create VPS order.');
      setProcessingPayment(false);
    }
  };

  /* pixel-grid bg SVG inline */
  const bgSvg = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="800" fill="${currentTheme.primary}">
    ${Array.from({length:6},(_,c)=>Array.from({length:4},(_,r)=>`<rect x="${60+c*52}" y="${260+r*52-(c%2)*26}" width="46" height="46"/>`).join("")).join("")}
    ${Array.from({length:4},(_,c)=>Array.from({length:3},(_,r)=>`<rect x="${980+c*52}" y="${140+r*52-(c%2)*26}" width="46" height="46"/>`).join("")).join("")}
    <rect x="430" y="490" width="42" height="42"/><rect x="472" y="448" width="42" height="42"/>
    <rect x="514" y="490" width="42" height="42"/><rect x="710" y="550" width="36" height="36"/>
    <rect x="746" y="514" width="36" height="36"/>
  </svg>`);

  if (!mounted) return null;

  return (
    <>
      <MassiveCursorFollower />
      <MassiveScrollProgress />
      <MassiveFloatingElements count={12} className="opacity-20" />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .os-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
        .plan-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
        .steps-row{display:flex;gap:52px;flex-wrap:wrap}
        @keyframes spin{to{transform:rotate(360deg)}}
        @media(max-width:1100px){.plan-grid{grid-template-columns:repeat(2,1fr)!important}}
        @media(max-width:760px){.os-grid{grid-template-columns:1fr!important}.plan-grid{grid-template-columns:1fr!important}.steps-row{flex-direction:column!important;gap:24px!important}}
      `}</style>

      <motion.div 
        style={{ fontFamily:"'DM Sans',sans-serif", background:`linear-gradient(180deg,${BG} 0%,#030712 100%)`, minHeight:"100vh", color:"white", position:"relative", overflowX:"hidden" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <MassiveMorphingBackground className="fixed inset-0 pointer-events-none z-0 opacity-30" />
        <div aria-hidden style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0, opacity:0.045, filter:"blur(1.8px)", backgroundImage:`url("data:image/svg+xml,${bgSvg}")`, backgroundSize:"cover" }}/>

        <motion.div 
          style={{ maxWidth:1250, margin:"0 auto", padding:"72px 28px 96px", position:"relative", zIndex:1 }}
          initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* HEADER */}
          <motion.div style={{ position:"relative", marginBottom:48 }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}>
            <MassiveMagnetic strength={0.08}>
              <MassiveRipple rippleColor={currentTheme.primary}>
                <motion.div 
                  style={{
                    display:"inline-flex", alignItems:"center", gap:7, marginBottom:18,
                    background:`color-mix(in srgb, ${currentTheme.primary} 15%, transparent)`, 
                    color:currentTheme.primary, padding:"6px 14px", borderRadius:999,
                    fontSize:13, fontWeight:600, border:`1px solid color-mix(in srgb, ${currentTheme.primary} 28%, transparent)`,
                  }}
                  whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}
                >
                  <motion.svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </motion.svg>
                  Virtual Private Servers
                </motion.div>
              </MassiveRipple>
            </MassiveMagnetic>

            <motion.h1 style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:50, fontWeight:700, lineHeight:1.08, marginBottom:16, letterSpacing:"-0.5px" }}>
              <MassiveTextReveal animationType="slideUp" staggerDelay={0.1}>Deploy your</MassiveTextReveal>
              <MassiveGlitch intensity={2} triggerOnHover={true}>
                <span style={{ color:currentTheme.primary }}> Cloud Instance</span>
              </MassiveGlitch>
            </motion.h1>
            <motion.p style={{ color:MT, fontSize:15.5, maxWidth:680, lineHeight:1.65 }}>
              <MassiveTextReveal animationType="slideLeft" staggerDelay={0.03}>
                High-performance VPS hosting with NVMe storage, dedicated resources, and DDoS protection.
              </MassiveTextReveal>
            </motion.p>
          </motion.div>

          <motion.div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 12 }}>
              <motion.p style={{ fontSize: 15, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#e2e8f0', margin: 0 }}>
                <MassiveTextReveal animationType="slideRight" staggerDelay={0.05}>Operating Systems</MassiveTextReveal>
              </motion.p>
            </div>
            <div className="os-grid">
              {FEATURED_OS_SHOWCASE.map((osItem, i) => {
                const isActive = os === osItem.id;
                return (
                  <motion.div key={osItem.id} initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, delay: 0.8 + i * 0.1 }}>
                    <MassiveMagnetic strength={0.1}>
                      <MassiveRipple rippleColor={currentTheme.primary}>
                        <Massive3DCard intensity={8} glowColor={currentTheme.primary}>
                          <motion.button onClick={() => setOs(osItem.id as OSType)}
                            style={{
                              position: 'relative', overflow: 'hidden', borderRadius: 14,
                              border: `1px solid ${isActive ? currentTheme.primary : 'rgba(255,255,255,.12)'}`,
                              minHeight: 130, padding: 0, background: 'transparent', cursor: 'pointer',
                              transition: 'border .2s ease, box-shadow .2s ease',
                              boxShadow: isActive ? `0 0 30px ${currentTheme.glow}` : 'none', width: '100%'
                            }}
                          >
                            <AnimatePresence>
                              {isActive && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0">
                                  <MassiveParticleSystem particleCount={8} className="opacity-40" colors={[currentTheme.primary, "#3b82f6"]} />
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <motion.div style={{
                                position: 'absolute', inset: 0,
                                backgroundImage: `linear-gradient(180deg, rgba(4,6,12,.3), rgba(3,4,9,.95)), url(${osItem.header})`,
                                backgroundSize: 'cover', backgroundPosition: 'center', filter: 'saturate(1.1)',
                              }}
                              animate={{ scale: isActive ? 1.02 : 1 }} transition={{ duration: 0.3 }}
                            />
                            <div style={{ position: 'relative', zIndex: 2, padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <motion.div style={{
                                    width: 44, height: 44, borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,.35)', background: 'rgba(0,0,0,.35)',
                                  }} whileHover={{ scale: 1.1, rotate: 5 }}>
                                  <img src={osItem.logo} alt={osItem.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.currentTarget.style.display='none';}} />
                                </motion.div>
                                <div>
                                  <motion.p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#fff' }} animate={{ textShadow: isActive ? `0 0 15px ${currentTheme.primary}` : "none" }}>{osItem.title}</motion.p>
                                  <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#c8cee9', lineHeight: 1.4 }}>{osItem.desc}</p>
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                                <motion.span style={{
                                    fontSize: 9.5, letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 700, color: '#cddfff',
                                    padding: '3px 9px', borderRadius: 999, background: 'rgba(255,255,255,.08)',
                                  }} animate={{ scale: isActive ? [1, 1.1, 1] : 1, backgroundColor: isActive ? `color-mix(in srgb, ${currentTheme.primary} 20%, rgba(255,255,255,.08))` : 'rgba(255,255,255,.08)' }}>
                                  {osItem.badge}
                                </motion.span>
                                <motion.span style={{ fontSize: 12, fontWeight: 600, color: currentTheme.primary }} animate={{ x: isActive ? [0, 3, 0] : 0 }} transition={{ duration: 1, repeat: Infinity }}>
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

          {/* PLAN TYPE + LOCATION */}
          <motion.div className="steps-row" style={{ marginBottom:38 }}>
            <div>
              <motion.p style={{ fontSize:13.5, color:MT, marginBottom:12, fontWeight:500 }}>1. Plan Type</motion.p>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                {planTypes.map((pt, i) => (
                  <ToggleBtn key={pt.id} active={plan === pt.id} onClick={() => setPlan(pt.id)}>
                    <span style={{ fontSize:16 }}>{pt.icon}</span>
                    <Ryzen dim={plan !== pt.id} />
                    <span>{pt.name}</span>
                  </ToggleBtn>
                ))}
              </div>
            </div>

            <div>
              <motion.p style={{ fontSize:13.5, color:MT, marginBottom:12, fontWeight:500 }}>2. Location</motion.p>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                {locations.map((location, i) => (
                  <ToggleBtn key={location.id} active={loc === location.id} onClick={() => setLoc(location.id)}>
                    <motion.span style={{ fontSize:22 }}>{location.flag}</motion.span>
                    <span>{location.name}</span>
                  </ToggleBtn>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div style={{ height:1, background:`linear-gradient(90deg,transparent,${BD} 25%,${BD} 75%,transparent)`, margin:"0 0 38px" }} />

          {/* PLANS */}
          <div>
            <p style={{ fontSize:15, fontWeight:600, color:"white", marginBottom:22 }}>3. Choose Plan</p>
            {loading ? (
              <div style={{ textAlign:"center", padding:"60px 20px" }}>
                <div style={{ width:48, height:48, margin:"0 auto 16px", border:`3px solid ${BD}`, borderTop:`3px solid ${currentTheme.primary}`, borderRadius:"50%", animation:"spin 1s linear infinite" }}/>
                <p style={{ color:MT, fontSize:14 }}>Loading VPS plans...</p>
              </div>
            ) : plans.length === 0 ? (
              <div style={{ textAlign:"center", padding:"60px 20px", background:"rgba(255,255,255,0.02)", border:`1px solid ${BD}`, borderRadius:16 }}>
                <p style={{ color:"white", fontSize:16, fontWeight:600, marginBottom:8 }}>No plans available</p>
              </div>
            ) : (
              <div className="plan-grid">
                {plans.map(p => {
                  const hov = hovPlan === p.id;
                  const locationData = locations.find(l => l.id === p.locationId);
                  return (
                    <div key={p.id} onMouseEnter={()=>setHovPlan(p.id)} onMouseLeave={()=>setHovPlan(null)}
                      style={{
                        background:"#080d18", border:`1px solid ${hov ? currentTheme.primary : BD2}`,
                        borderRadius:16, padding:"24px 22px", display:"flex", flexDirection:"column",
                        cursor:"pointer", transition:"all 0.2s ease", transform: hov ? "translateY(-5px)" : "translateY(0)",
                        boxShadow: hov ? `0 0 28px ${currentTheme.glow},0 18px 50px rgba(0,0,0,0.55)` : "0 2px 18px rgba(0,0,0,0.35)",
                      }}
                    >
                      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:22 }}>
                        <span style={{ fontSize:23 }}>{locationData?.flag || "🌍"}</span>
                        <span style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:20, fontWeight:700, color:"white" }}>{p.name}</span>
                      </div>
                      <div style={{ display:"flex", flexDirection:"column", gap:13, marginBottom:28 }}>
                        {p.features.map((feature, idx) => {
                          const ico = idx === 0 ? <IcoCpu/> : idx === 1 ? <IcoRam/> : idx === 2 ? <IcoSsd/> : <IcoShield/>;
                          return (
                            <div key={feature} style={{ display:"flex", alignItems:"center", gap:10, fontSize:14, color:"#cdd4e0" }}>
                              {ico}<span>{feature}</span>
                            </div>
                          );
                        })}
                      </div>
                      <div style={{ display:"flex", alignItems:"baseline", gap:2, marginBottom:20 }}>
                        <span style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:40, fontWeight:700, color:currentTheme.primary, lineHeight:1 }}>
                          ₹{p.priceMonthly.toFixed(0)}
                        </span>
                        <span style={{ fontSize:14, color:MT, marginLeft:3 }}>/mo</span>
                      </div>
                      <button 
                        onClick={() => handleOrder(p)}
                        disabled={processingPayment}
                        style={{
                          width:"100%", height:46, borderRadius:10,
                          background: hov ? currentTheme.secondary : currentTheme.primary,
                          color:"white", fontWeight:600, fontSize:15,
                          display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                          border:"none", cursor: processingPayment ? "not-allowed" : "pointer", 
                          transition:"all 0.2s ease", fontFamily:"'DM Sans',sans-serif",
                          boxShadow: hov ? `0 0 18px ${currentTheme.glow}` : "none",
                          opacity: processingPayment ? 0.7 : 1,
                        }}
                      >
                        {processingPayment ? "Processing..." : isAuthenticated ? "Deploy VPS ›" : "Login to Deploy ›"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
        <Footer />
      </motion.div>
    </>
  );
}

// Export as dynamic component to prevent SSR issues
export default dynamic(() => Promise.resolve(VPSServerPage), {
  ssr: false
});
