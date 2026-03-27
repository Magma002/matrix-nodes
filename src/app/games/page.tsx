'use client';

import { useState, useEffect } from "react";
import { useTheme } from '@/contexts/ThemeContext';
import ThemeSelector from '@/components/ui/ThemeSelector';
import Footer from '@/components/ui/Footer';
import { apiClient } from '@/utils/api';
import { GamePlan, CustomGame, GameConfig, GameEgg, LOCATIONS } from '@/types/gamePlans';
import { useAuth } from '@/contexts/AuthContext';
import { useToastContext } from '@/contexts/ToastContext';
import dynamic from 'next/dynamic';

/* ─── TOKENS ─────────────────────────────── */
// These will be replaced with theme variables in the component
const G    = "var(--theme-primary, #22C55E)";
const G15  = "var(--theme-glow, rgba(34,197,94,0.15))";
const G08  = "var(--theme-glow, rgba(34,197,94,0.08))";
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

/* ─── MINECRAFT GRASS BLOCK ──────────────── */
function MCBlock() {
  return (
    <div style={{ width:42, height:42, borderRadius:8, flexShrink:0, overflow:"hidden", position:"relative", background:"#7D5230" }}>
      {/* grass top */}
      <div style={{ position:"absolute", top:0, left:0, right:0, height:14, background:"#4a9e3a" }}/>
      {/* side-grass line */}
      <div style={{ position:"absolute", top:13, left:0, right:0, height:5, background:"#3d8a2e" }}/>
      {/* dirt texture dots */}
      {[[4,20],[14,20],[24,20],[34,20],[4,30],[14,30],[24,30],[34,30]].map(([x,y])=>(
        <div key={`${x}${y}`} style={{ position:"absolute", left:x, top:y, width:5, height:5, background:"rgba(0,0,0,0.18)", borderRadius:1 }}/>
      ))}
      {/* grass pixel dots */}
      {[[6,3],[16,2],[28,4],[38,2]].map(([x,y])=>(
        <div key={`g${x}${y}`} style={{ position:"absolute", left:x, top:y, width:4, height:5, background:"rgba(0,0,0,0.12)", borderRadius:1 }}/>
      ))}
    </div>
  );
}

/* ─── GAME ICON WRAPPER ──────────────────── */
function GIcon({ bg, bc, children }: { bg:string; bc:string; children:React.ReactNode }) {
  return (
    <div style={{ width:42, height:42, borderRadius:8, flexShrink:0, background:bg,
      border:`1.5px solid ${bc}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
      {children}
    </div>
  );
}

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

/* ─── SOFTWARE DATA ──────────────────────── */
const SW_DATA: {
  id:SW; name:string; desc:string; icon:React.ReactNode;
  badge?:{label:string;orange?:boolean}; bc:string; glow:string;
}[] = [];

type SW = "minecraft"|"gmod"|"csgo"|"rust"|"ark"|"valheim"|"discord"|"hytale";

const FEATURED_GAME_SHOWCASE: Array<{
  id: SW;
  title: string;
  desc: string;
  badge: string;
  header: string;
  logo: string;
}> = [
  {
    id: 'minecraft',
    title: 'Minecraft',
    desc: 'Build, explore, and survive in the ultimate sandbox world.',
    badge: 'Featured',
    header: '/images/mc-header.jpg',
    logo: '/images/mc-logo.jpg',
  },
  {
    id: 'rust',
    title: 'Rust',
    desc: 'Survive brutal raiding, PvP and base building.',
    badge: 'Popular',
    header: '/images/rust-header.jpg',
    logo: '/images/rust-logo.png',
  },
  {
    id: 'hytale',
    title: 'Hytale',
    desc: 'Adventure through cinematic biomes and RPG quests.',
    badge: 'New',
    header: '/images/hytale-header.jpg',
    logo: '/images/hytale-logo.jpg',
  },
];

/* ─── MAIN COMPONENT ─────────────────────── */
function GameServerPage() {
  const { currentTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const { success: showSuccess, error: showError } = useToastContext();
  const [plan,   setPlan]   = useState<string>("budget-ryzen"); // Updated to use dynamic plan type ID
  const [loc,    setLoc]    = useState<string>("germany"); // Updated to use dynamic location ID
  const [sw,     setSw]     = useState<SW>("minecraft");
  const [hovSw,  setHovSw]  = useState<SW|null>(null);
  const [hovPlan,setHovPlan]= useState<string|null>(null);
  const [plans,  setPlans]  = useState<GamePlan[]>([]);
  const [customGames, setCustomGames] = useState<CustomGame[]>([]);
  const [planTypes, setPlanTypes] = useState<any[]>([]); // Dynamic plan types
  const [locations, setLocations] = useState<any[]>([]); // Dynamic locations
  const [loading, setLoading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [gameConfigs, setGameConfigs] = useState<GameConfig[]>([]);
  const [eggModalOpen, setEggModalOpen] = useState(false);
  const [pendingPlan, setPendingPlan] = useState<GamePlan | null>(null);
  const [selectedEgg, setSelectedEgg] = useState<GameEgg | null>(null);
  const [availableEggs, setAvailableEggs] = useState<GameEgg[]>([]);

  // Ensure component is mounted before rendering to prevent hydration issues
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load custom games on mount
  useEffect(() => {
    loadCustomGames();
    loadPlanTypes();
    loadLocations();
    
    // Debug authentication state
    console.log('🔍 Auth Debug - isAuthenticated:', isAuthenticated);
    console.log('🔍 Auth Debug - user:', user);
    console.log('🔍 Auth Debug - token:', apiClient.getToken());
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadGameConfigs();
  }, []);

  // Load plans when filters change
  useEffect(() => {
    loadPlans();
  }, [plan, loc, sw]);

  const loadPlanTypes = async () => {
    try {
      const response = await fetch('/api/admin/plan-types');
      const data = await response.json();
      if (data.success) {
        setPlanTypes(data.planTypes);
        // Only set default if no plan is currently selected
        if (data.planTypes.length > 0 && !plan) {
          const defaultPlan = data.planTypes[0].id;
          console.log('🔍 Setting default plan type:', defaultPlan);
          setPlan(defaultPlan);
        }
      }
    } catch (error) {
      console.error('Failed to load plan types:', error);
      // Fallback to legacy plan types
      const fallbackPlanTypes = [
        { id: 'budget-ryzen', name: 'Budget Ryzen', icon: '💰' },
        { id: 'premium-ryzen-9', name: 'Premium Ryzen 9', icon: '⚡' }
      ];
      setPlanTypes(fallbackPlanTypes);
      // Only set default if no plan is currently selected
      if (!plan) {
        console.log('🔍 Setting fallback plan type:', fallbackPlanTypes[0].id);
        setPlan(fallbackPlanTypes[0].id);
      }
    }
  };

  const loadLocations = async () => {
    try {
      const response = await fetch('/api/admin/locations');
      const data = await response.json();
      if (data.success) {
        setLocations(data.locations);
        // Only set default if no location is currently selected
        if (data.locations.length > 0 && !loc) {
          const defaultLocation = data.locations[0].id;
          console.log('🔍 Setting default location:', defaultLocation);
          setLoc(defaultLocation);
        }
      }
    } catch (error) {
      console.error('Failed to load locations:', error);
      // Fallback to legacy locations
      const fallbackLocations = [
        { id: 'germany', name: 'Germany', flag: '🇩🇪' },
        { id: 'singapore', name: 'Singapore', flag: '🇸🇬' }
      ];
      setLocations(fallbackLocations);
      // Only set default if no location is currently selected
      if (!loc) {
        console.log('🔍 Setting fallback location:', fallbackLocations[0].id);
        setLoc(fallbackLocations[0].id);
      }
    }
  };

  const loadCustomGames = async () => {
    try {
      const response = await apiClient.getCustomGames();
      if (response.success) {
        const allowed = response.games.filter((g: CustomGame) => ['minecraft', 'rust', 'hytale'].includes(g.id));
        setCustomGames(allowed);
        if (allowed.length > 0) {
          setSw(allowed[0].id as SW);
        }
      }
    } catch (error) {
      console.error('Failed to load custom games:', error);
      // Fallback to default games if API fails
      const fallbackGames = [
        {
          id: 'minecraft',
          name: 'Minecraft',
          description: 'Build, explore, and survive in the ultimate sandbox game',
          icon: '🎮',
          category: 'Sandbox'
        },
        {
          id: 'rust',
          name: 'Rust',
          description: 'Survive, build, and dominate in this harsh multiplayer world',
          icon: '⚔️',
          category: 'Survival'
        },
        {
          id: 'hytale',
          name: 'Hytale',
          description: 'Adventure in a procedurally generated block world with RPG elements',
          icon: '🏰',
          category: 'Adventure'
        }
      ];
      setCustomGames(fallbackGames as any);
      setSw('minecraft');
    }
  };

  const ALLOWED_GAME_IDS: SW[] = ['minecraft', 'rust', 'hytale'];

  const loadPlans = async () => {
    try {
      setLoading(true);
      const url = `/game-plans?planTypeId=${plan}&locationId=${loc}&game=${sw}`;
      console.log('🔍 Frontend - Loading plans with URL:', url);
      console.log('🔍 Frontend - Filters:', { planTypeId: plan, locationId: loc, game: sw });
      
      const response = await apiClient.get<{ success: boolean; plans: GamePlan[] }>(url);
      if (response.success) {
        console.log('🔍 Frontend - Received plans:', response.plans.length);
        console.log('🔍 Frontend - Plans received:', response.plans.map(p => ({ id: p.id, name: p.name, planTypeId: p.planTypeId, locationId: p.locationId, gameType: p.gameType })));
        const filteredPlans = response.plans.filter((planItem) => ALLOWED_GAME_IDS.includes(planItem.gameType as SW));
        console.log('🔍 Frontend - After game type filter:', filteredPlans.length);
        console.log('🔍 Frontend - Final plans to display:', filteredPlans.map(p => ({ id: p.id, name: p.name })));
        setPlans(filteredPlans);
      }
    } catch (error) {
      console.error('Failed to load plans:', error);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const loadGameConfigs = async () => {
    try {
      const response = await fetch('/api/games-config');
      const data = await response.json();
      if (data.success && Array.isArray(data.games)) {
        setGameConfigs(data.games);
      } else {
        setGameConfigs([]);
      }
    } catch (error) {
      console.error('Failed to load game configurations:', error);
      setGameConfigs([]);
    }
  };

  const handleOrder = async (planData: GamePlan, eggOverride?: GameEgg) => {
    if (!isAuthenticated) {
      showError('Please login to purchase a game server');
      window.location.href = '/login';
      return;
    }

    try {
      setProcessingPayment(true);
      showSuccess('Creating order... Please wait.');

      console.log('🔵 Creating order with plan data:', planData);
      console.log('🔵 User authenticated:', isAuthenticated);
      console.log('🔵 User data:', user);
      
      const token = apiClient.getToken();
      console.log('🔵 API Token exists:', !!token);
      console.log('🔵 API Token length:', token?.length || 0);
      console.log('🔵 API Token preview:', token?.substring(0, 20) + '...' || 'No token');

      // Create order with game plan details
      const customPlanPayload: any = {
        ...planData
      };

      if (eggOverride) {
        customPlanPayload.eggId = eggOverride.eggId;
        customPlanPayload.selectedEgg = {
          id: eggOverride.id,
          name: eggOverride.name,
          description: eggOverride.description
        };
      }

      const nodeIdValue = planData.nodeId ? planData.nodeId.toString() : undefined;

      const response = await apiClient.createOrder(
        planData.id,
        planData.priceMonthly,
        'game-server',
        undefined, // targetServerId
        undefined, // botType
        undefined, // serverType (defaults to Paper on backend)
        nodeIdValue, // nodeId
        customPlanPayload // customPlan
      );

      console.log('🔵 Order creation response:', response);

      if (response.success && response.orderId) {
        showSuccess('Order created! Redirecting to payment...');
        // Redirect to payment page with orderId
        window.location.href = `/payment?orderId=${response.orderId}`;
      } else {
        console.error('❌ Order creation failed:', response);
        showError('Failed to create order: ' + (response.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('❌ Order creation error:', error);
      showError('Failed to create order. Please try again.');
    } finally {
      setProcessingPayment(false);
    }
  };

  const openEggSelector = (plan: GamePlan) => {
    const gameConfig = gameConfigs.find((game) => game.id === plan.gameType);
    const eggs = gameConfig?.eggs || [];
    const fallbackEgg: GameEgg = {
      id: `${plan.gameType}-default`,
      name: plan.name,
      eggId: plan.eggId,
      description: 'Default egg fallback'
    };
    const choices = eggs.length > 0 ? eggs : [fallbackEgg];
    setAvailableEggs(choices);
    setSelectedEgg(choices[0]);
    setPendingPlan(plan);
    setEggModalOpen(true);
  };

  const closeEggModal = () => {
    setEggModalOpen(false);
    setPendingPlan(null);
    setSelectedEgg(null);
  };

  const confirmEggSelection = () => {
    if (!pendingPlan) {
      closeEggModal();
      return;
    }

    setEggModalOpen(false);
    handleOrder(pendingPlan, selectedEgg || availableEggs[0]);
    setPendingPlan(null);
    setSelectedEgg(null);
  };

  // Generate game icon based on game data
  const getGameIcon = (game: CustomGame) => {
    // Map game names to their corresponding logo files
    const gameLogos: Record<string, string> = {
  'minecraft': '/images/mc-logo.jpg',
  'rust': '/images/rust-logo.png',
  'hytale': '/images/hytale-logo.jpg',
      'ark': '/assets/ark-icon.jpg',
      'csgo': '/assets/csgo-icon.jpg',
      'cs:go': '/assets/csgo-icon.jpg',
      'gmod': '/assets/gmod-icon.jpg',
      'garrys mod': '/assets/gmod-icon.jpg',
      "garry's mod": '/assets/gmod-icon.jpg',
  'discord': '/images/node-logo.jpg',
  'nodejs': '/images/node-logo.jpg',
  'node.js': '/images/node-logo.jpg',
  'python': '/images/py-logo.jpg',
      'bot': '/assets/bot-logo.png',
      'valheim': '/images/vps.jpg', // Fallback for valheim until we get a proper logo
    };

    // Try to find a logo based on game ID or name
    const gameKey = game.id.toLowerCase();
    const gameName = game.name.toLowerCase();
    
    let logoPath = gameLogos[gameKey] || gameLogos[gameName];
    
    // Try partial matches for common game names
    if (!logoPath) {
      for (const [key, path] of Object.entries(gameLogos)) {
        if (gameKey.includes(key) || gameName.includes(key)) {
          logoPath = path;
          break;
        }
      }
    }

    // If we found a logo, use it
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
            alt={game.name}
            style={{
              width: '100%', 
              height: '100%', 
              objectFit: 'cover',
              transition: 'transform 0.2s ease'
            }}
            onError={(e) => {
              // Fallback to emoji icon if image fails to load
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement!;
              parent.innerHTML = `<span style="font-size: 24px; color: ${currentTheme.primary}">${game.icon || '🎮'}</span>`;
              parent.style.background = `color-mix(in srgb, ${currentTheme.primary} 10%, transparent)`;
            }}
          />
        </div>
      );
    }
    
    // Fallback to emoji icon if provided
    if (game.icon) {
      return <span style={{ fontSize: 42 }}>{game.icon}</span>;
    }
    
    // Fallback for Minecraft (special case with custom block)
    if (game.name.toLowerCase().includes('minecraft')) {
      return <MCBlock/>;
    }
    
    // Final fallback - generic game icon
    return <GIcon bg="linear-gradient(135deg,#0c1e44,#162e60)" bc="#2a5aac">
      <span style={{fontFamily:"'Rajdhani',sans-serif",fontSize:22,fontWeight:900,color:"#4a8fd6"}}>
        {game.name.charAt(0)}
      </span>
    </GIcon>;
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
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .sw-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
        .plan-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
        .steps-row{display:flex;gap:52px;flex-wrap:wrap}
        .hero-cur{position:absolute;top:0;right:0}
        @keyframes spin{to{transform:rotate(360deg)}}
        @media(max-width:1100px){.sw-grid{grid-template-columns:repeat(3,1fr)!important}.plan-grid{grid-template-columns:repeat(2,1fr)!important}}
        @media(max-width:760px){.sw-grid{grid-template-columns:repeat(2,1fr)!important}.plan-grid{grid-template-columns:1fr!important}.steps-row{flex-direction:column!important;gap:24px!important}.hero-cur{position:static!important;margin-top:14px!important;display:inline-flex!important}}
        @media(max-width:480px){.sw-grid{grid-template-columns:1fr!important}}
      `}</style>

      <div style={{ fontFamily:"'DM Sans',sans-serif", background:`linear-gradient(180deg,${BG} 0%,#030712 100%)`, minHeight:"100vh", color:"white", position:"relative", overflowX:"hidden" }}>

        {/* bg silhouettes */}
        <div aria-hidden style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0, opacity:0.045, filter:"blur(1.8px)",
          backgroundImage:`url("data:image/svg+xml,${bgSvg}")`, backgroundSize:"cover" }}/>

        <div style={{ maxWidth:1250, margin:"0 auto", padding:"72px 28px 96px", position:"relative", zIndex:1 }}>

          {/* ══ HEADER ══════════════════════════════ */}
          <div style={{ position:"relative", marginBottom:48 }}>

            {/* Top pill */}
            <div style={{
              display:"inline-flex", alignItems:"center", gap:7, marginBottom:18,
              background:`color-mix(in srgb, ${currentTheme.primary} 15%, transparent)`, 
              color:currentTheme.primary, padding:"6px 14px", borderRadius:999,
              fontSize:13, fontWeight:600, 
              border:`1px solid color-mix(in srgb, ${currentTheme.primary} 28%, transparent)`,
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              Game Servers
            </div>

            <h1 style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:50, fontWeight:700, lineHeight:1.08, marginBottom:16, letterSpacing:"-0.5px" }}>
              Choose your <span style={{ color:currentTheme.primary }}>Game Server</span>
            </h1>
            <p style={{ color:MT, fontSize:15.5, maxWidth:680, lineHeight:1.65 }}>
              Select from our wide range of optimized game servers. Each server is configured for maximum performance and comes with DDoS protection.
            </p>
          </div>

          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 12 }}>
              <p style={{ fontSize: 15, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#e2e8f0', margin: 0 }}>
                Featured worlds
              </p>
              <span style={{ fontSize: 12, color: '#9ca5c3' }}>Choose a spotlighted game to pre-filter plans</span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 14,
            }}>
              {FEATURED_GAME_SHOWCASE.map(game => {
                const isActive = sw === game.id;
                return (
                  <button
                    key={game.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSw(game.id)}
                    style={{
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: 16,
                      border: `1px solid ${isActive ? currentTheme.primary : 'rgba(255,255,255,.12)'}`,
                      background: 'transparent',
                      minHeight: 130,
                      cursor: 'pointer',
                      padding: 0,
                      textAlign: 'left',
                      transition: 'border .2s ease, box-shadow .2s ease',
                      boxShadow: isActive ? `0 0 32px ${currentTheme.glow}` : 'none',
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundImage: `linear-gradient(180deg, rgba(5,8,15,.3), rgba(4,5,10,.95)), url(${game.header})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      transform: isActive ? 'scale(1.02)' : 'scale(1)',
                      transition: 'transform .3s ease',
                      filter: 'saturate(1.1)',
                    }}/>
                    <div style={{ position: 'relative', zIndex: 2, padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 44,
                          height: 44,
                          borderRadius: 12,
                          overflow: 'hidden',
                          border: '1px solid rgba(255,255,255,.35)',
                          background: 'rgba(0,0,0,.35)',
                        }}>
                          <img
                            src={game.logo}
                            alt={`${game.title} logo`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                        <div>
                          <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#fff' }}>{game.title}</p>
                          <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#c8cee9', lineHeight: 1.4 }}>{game.desc}</p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                        <span style={{
                          fontSize: 9.5,
                          letterSpacing: '.14em',
                          textTransform: 'uppercase',
                          fontWeight: 700,
                          color: '#cddfff',
                          padding: '3px 9px',
                          borderRadius: 999,
                          background: 'rgba(255,255,255,.08)',
                        }}>
                          {game.badge}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: currentTheme.primary }}>Select</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          {/* ══ PLAN TYPE + LOCATION ════════════════ */}
          <div className="steps-row" style={{ marginBottom:38 }}>

            <div>
              <p style={{ fontSize:13.5, color:MT, marginBottom:12, fontWeight:500 }}>1. Plan Type</p>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                {planTypes.map(planType => (
                  <ToggleBtn key={planType.id} active={plan === planType.id} onClick={() => setPlan(planType.id)}>
                    {planType.icon && <span style={{ fontSize:16 }}>{planType.icon}</span>}
                    <Ryzen dim={plan !== planType.id} />
                    <span>{planType.name}</span>
                  </ToggleBtn>
                ))}
              </div>
            </div>

            <div>
              <p style={{ fontSize:13.5, color:MT, marginBottom:12, fontWeight:500 }}>2. Location</p>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                {locations.map(location => (
                  <ToggleBtn key={location.id} active={loc === location.id} onClick={() => setLoc(location.id)}>
                    <span style={{ fontSize:22 }}>{location.flag}</span>
                    <span>{location.name}</span>
                  </ToggleBtn>
                ))}
              </div>
            </div>
          </div>

          {/* divider */}
          <div style={{ height:1, background:`linear-gradient(90deg,transparent,${BD} 25%,${BD} 75%,transparent)`, margin:"0 0 38px" }}/>

          {/* ══ SOFTWARE GRID ═══════════════════════ */}
          <div style={{ marginBottom:46 }}>
            <p style={{ fontSize:15, fontWeight:600, color:"white", marginBottom:16 }}>3. Select Software</p>

            {customGames.length === 0 ? (
              <div style={{ 
                textAlign:"center", padding:"60px 20px",
                background:"rgba(255,255,255,0.02)", border:`1px solid ${BD}`,
                borderRadius:16
              }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MT} strokeWidth="2" style={{ margin:"0 auto 16px" }}>
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <p style={{ color:"white", fontSize:16, fontWeight:600, marginBottom:8 }}>Loading games...</p>
                <p style={{ color:MT, fontSize:14 }}>Please wait while we load available games</p>
              </div>
            ) : (
              <div className="sw-grid">
                {customGames.map(game => {
                const isActive = sw === game.id;
                const isHov    = hovSw === game.id;
                return (
                  <div key={game.id}
                    onClick={()=>setSw(game.id as SW)}
                    onMouseEnter={()=>setHovSw(game.id as SW)}
                    onMouseLeave={()=>setHovSw(null)}
                    style={{
                      background: isActive ? `color-mix(in srgb, ${currentTheme.primary} 8%, transparent)` : BG,
                      border:`1px solid ${isActive ? currentTheme.primary : isHov ? currentTheme.primary : BD}`,
                      borderRadius:12, padding:"15px 15px",
                      display:"flex", alignItems:"flex-start", gap:13,
                      cursor:"pointer", transition:"all 0.18s ease",
                      boxShadow:(isActive||isHov) ? `0 0 20px ${currentTheme.glow}` : "none",
                      transform: isHov && !isActive ? "translateY(-2px)" : "translateY(0)",
                    }}
                  >
                    <div style={{ transform: isHov ? "scale(1.05)" : "scale(1)", transition: "transform 0.2s ease" }}>
                      {getGameIcon(game)}
                    </div>
                    <div style={{ minWidth:0, flex:1 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:7, flexWrap:"wrap", marginBottom:6 }}>
                        <span style={{ fontSize:14, fontWeight:700, color:"white" }}>{game.name}</span>
                        {game.category === 'Sandbox' && <Badge label="Featured"/>}
                        {game.category === 'FPS' && <Badge label="Featured" orange/>}
                        {game.category === 'Bot' && <Badge label="Popular"/>}
                      </div>
                      <p style={{ fontSize:12.5, color:MT, lineHeight:1.52 }}>{game.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

          {/* divider */}
          <div style={{ height:1, background:`linear-gradient(90deg,transparent,${BD} 25%,${BD} 75%,transparent)`, margin:"0 0 38px" }}/>

          {/* ══ PLANS ═══════════════════════════════ */}
          <div>
            <p style={{ fontSize:15, fontWeight:600, color:"white", marginBottom:22 }}>4. Choose Plan</p>

            {loading ? (
              <div style={{ textAlign:"center", padding:"60px 20px" }}>
                <div style={{ 
                  width:48, height:48, margin:"0 auto 16px",
                  border:`3px solid ${BD}`, borderTop:`3px solid ${currentTheme.primary}`,
                  borderRadius:"50%", animation:"spin 1s linear infinite"
                }}/>
                <p style={{ color:MT, fontSize:14 }}>Loading plans...</p>
              </div>
            ) : plans.length === 0 ? (
              <div style={{ 
                textAlign:"center", padding:"60px 20px",
                background:"rgba(255,255,255,0.02)", border:`1px solid ${BD}`,
                borderRadius:16
              }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MT} strokeWidth="2" style={{ margin:"0 auto 16px" }}>
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <p style={{ color:"white", fontSize:16, fontWeight:600, marginBottom:8 }}>No plans available</p>
                <p style={{ color:MT, fontSize:14 }}>No plans configured for this combination</p>
              </div>
            ) : (
              <div className="plan-grid">
                {plans.map(p => {
                  const hov = hovPlan === p.id;
                  const locationData = locations.find(l => l.id === p.locationId); // Updated to use locationId and dynamic locations
                  return (
                    <div key={p.id}
                      onMouseEnter={()=>setHovPlan(p.id)}
                      onMouseLeave={()=>setHovPlan(null)}
                      style={{
                        background:"#080d18",
                        border:`1px solid ${hov ? currentTheme.primary : BD2}`,
                        borderRadius:16, padding:"24px 22px",
                        display:"flex", flexDirection:"column",
                        cursor:"pointer", transition:"all 0.2s ease",
                        transform: hov ? "translateY(-5px)" : "translateY(0)",
                        boxShadow: hov
                          ? `0 0 28px ${currentTheme.glow},0 18px 50px rgba(0,0,0,0.55)`
                          : "0 2px 18px rgba(0,0,0,0.35)",
                      }}
                    >
                      {/* header */}
                      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:22 }}>
                        <span style={{ fontSize:23 }}>{locationData?.flag || "🌍"}</span>
                        <span style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:20, fontWeight:700, color:"white" }}>{p.name}</span>
                      </div>

                      {/* features */}
                      <div style={{ display:"flex", flexDirection:"column", gap:13, marginBottom:28 }}>
                        {p.features.map((feature, idx) => {
                          const ico = idx === 0 ? <IcoRam/> : idx === 1 ? <IcoCpu/> : idx === 2 ? <IcoSsd/> : <IcoShield/>;
                          return (
                            <div key={feature} style={{ display:"flex", alignItems:"center", gap:10, fontSize:14, color:"#cdd4e0" }}>
                              {ico}<span>{feature}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* price */}
                      <div style={{ display:"flex", alignItems:"baseline", gap:2, marginBottom:20 }}>
                        <span style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:40, fontWeight:700, color:currentTheme.primary, lineHeight:1 }}>
                          ₹{p.priceMonthly.toFixed(0)}
                        </span>
                        <span style={{ fontSize:14, color:MT, marginLeft:3 }}>/mo</span>
                      </div>

                      {/* order button */}
                      <button 
                        onClick={() => openEggSelector(p)}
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
                        }}
                      >
                        {processingPayment ? (
                          <>
                            <div style={{
                              width: 16, height: 16,
                              border: "2px solid rgba(255,255,255,0.3)",
                              borderTop: "2px solid white",
                              borderRadius: "50%",
                              animation: "spin 1s linear infinite"
                            }} />
                            Processing...
                          </>
                        ) : (
                          <>
                            {isAuthenticated ? 'Order Now' : 'Login to Order'} 
                            <span style={{ fontSize:17, lineHeight:1 }}>›</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <Footer />
      </div>

      {eggModalOpen && pendingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900/90 p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-400">Select Egg</p>
                <h3 className="text-xl font-semibold text-white">{pendingPlan.name}</h3>
              </div>
              <button
                className="text-sm text-gray-400 hover:text-white"
                onClick={closeEggModal}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-3 max-h-80 overflow-y-auto pr-1">
              {availableEggs.map((egg) => {
                const isActive = selectedEgg?.id === egg.id;
                return (
                  <button
                    key={egg.id}
                    onClick={() => setSelectedEgg(egg)}
                    className={`w-full rounded-2xl border px-4 py-3 text-left transition ${isActive
                      ? 'border-emerald-400 bg-emerald-500/10 text-white'
                      : 'border-slate-700 bg-slate-900/60 text-gray-100 hover:border-slate-500'
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{egg.name}</span>
                      <span className="text-xs text-gray-400">Egg ID: {egg.eggId}</span>
                    </div>
                    {egg.description && (
                      <p className="text-xs text-gray-500 mt-1">{egg.description}</p>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                onClick={closeEggModal}
                className="rounded-2xl border border-slate-600 px-5 py-2 text-sm font-semibold text-gray-300 hover:border-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={confirmEggSelection}
                className="rounded-2xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-400"
              >
                Continue to payment
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Export as dynamic component to prevent SSR issues
export default dynamic(() => Promise.resolve(GameServerPage), {
  ssr: false
});
