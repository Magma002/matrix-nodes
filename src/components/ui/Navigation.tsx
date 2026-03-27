'use client';

import Link from 'next/link';
import { useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ThemeSelector from './ThemeSelector';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MassiveMagnetic,
  MassiveRipple,
  MassiveGlitch
} from '@/components/ui/MassiveInteractions';

// ── Data ──────────────────────────────────────────────────────────────────────
const gameItems = [
  {
    name: 'Minecraft',
    desc: 'Minecraft hosting',
    href: '/games',
    img: '/images/mc-header.jpg',
  },
  {
    name: 'Rust',
    desc: 'Rust hosting',
    href: '/games',
    img: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/252490/capsule_231x87.jpg',
  },
  {
    name: 'Hytale',
    desc: 'Hytale hosting',
    href: '/games',
    img: '/images/hytale-logo.jpg',
  },
];

const botItems = [
  {
    name: 'Node.js Apps',
    desc: 'Supports Node-powered bots',
    href: '/bot?software=nodejs',
    bg: '/images/node-logo.jpg',
  },
  {
    name: 'Python Bots',
    desc: 'Run Python scripts/Discord bots',
    href: '/bot?software=python',
    bg: '/images/py-logo.jpg?auto=format&fit=crop&w=400&q=60',
  },
];

// ── Icons — context-appropriate ───────────────────────────────────────────────

// Games → game controller
const IconGame = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="6" width="20" height="12" rx="4"/>
    <path d="M8 12h4M10 10v4"/>
    <circle cx="17" cy="11" r=".8" fill="currentColor" stroke="none"/>
    <circle cx="15" cy="13" r=".8" fill="currentColor" stroke="none"/>
  </svg>
);

// Bot → robot / cpu face
const IconBot = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="8" width="18" height="12" rx="2"/>
    <path d="M12 8V4M9 4h6"/>
    <circle cx="9" cy="14" r="1.5"/>
    <circle cx="15" cy="14" r="1.5"/>
    <path d="M9 18h6"/>
  </svg>
);

// VPS → server rack
const IconVPS = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="5" rx="1"/>
    <rect x="2" y="10" width="20" height="5" rx="1"/>
    <rect x="2" y="17" width="20" height="5" rx="1"/>
    <circle cx="6" cy="5.5" r=".8" fill="currentColor" stroke="none"/>
    <circle cx="6" cy="12.5" r=".8" fill="currentColor" stroke="none"/>
    <circle cx="6" cy="19.5" r=".8" fill="currentColor" stroke="none"/>
  </svg>
);

// Other → grid / apps
const IconOther = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1"/>
    <rect x="14" y="3" width="7" height="7" rx="1"/>
    <rect x="3" y="14" width="7" height="7" rx="1"/>
    <rect x="14" y="14" width="7" height="7" rx="1"/>
  </svg>
);

// Legal → scales of justice
const IconLegal = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v18"/>
    <path d="M8 6l4-3 4 3"/>
    <path d="M8 6v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6"/>
    <path d="M16 6v5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V6"/>
  </svg>
);

// Partner → handshake
const IconPartner = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14"/>
    <path d="M8 12h2a2 2 0 1 1 0 4H7c-.6 0-1.1-.2-1.4-.6L1 10"/>
    <path d="M12 12V8a2 2 0 0 1 2-2h3c.6 0 1.1.2 1.4.6L21 10"/>
    <path d="M12 12v4a2 2 0 0 0 2 2h3c.6 0 1.1-.2 1.4-.6L21 14"/>
  </svg>
);

// Payment → credit card
const IconPayment = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
    <line x1="1" y1="10" x2="23" y2="10"/>
  </svg>
);

// Status → activity/signal
const IconStatus = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
  </svg>
);

const otherItems = [
  { name: 'Legal Center',    desc: 'Policies & terms',      href: '/legal',   icon: <IconLegal /> },
  { name: 'Partner Program', desc: 'Reseller & affiliates', href: '/partner', icon: <IconPartner /> },
  { name: 'Payments',        desc: 'Billing & invoices',    href: '/payment', icon: <IconPayment /> },
  { name: 'Status',          desc: 'Service uptime',        href: '/status',  icon: <IconStatus /> },
];

const IconChevron = ({ open }: { open: boolean }) => (
  <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"
    strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"
    style={{ transition: 'transform .25s cubic-bezier(.4,0,.2,1)', transform: open ? 'rotate(180deg)' : 'none', flexShrink: 0 }}>
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const IconDiscord = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.069.069 0 0 0-.032.027C.533 9.048-.32 13.579.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.862-1.297 1.197-1.99a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.863-.886.077.077 0 0 1-.008-.128c.125-.094.248-.19.369-.288a.077.077 0 0 1 .081-.01c3.911 1.787 8.124 1.787 12.022 0a.077.077 0 0 1 .081.01c.121.097.244.194.369.288a.077.077 0 0 1-.008.128 12.978 12.978 0 0 1-1.863.886.076.076 0 0 0-.041.106c.335.693.735 1.36 1.197 1.99a.078.078 0 0 0 .084.028 19.83 19.83 0 0 0 6.054-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
  </svg>
);

const IconSignIn = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
    <polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>
  </svg>
);

const IconLogout = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

const IconUser = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
  </svg>
);

const IconArrowOut = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
  </svg>
);

const IconClose = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const IconMenu = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

const IconCaret = () => (
  <svg width="7" height="7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

// ── useDropdown — timer-based, generous delay ─────────────────────────────────
function useDropdown() {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onEnter = () => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(true);
  };
  const onLeave = () => {
    // 200ms grace — plenty of time to move into the panel
    timer.current = setTimeout(() => setOpen(false), 200);
  };

  return { open, onEnter, onLeave };
}

// ── DropdownPanel — positioned flush under trigger, no gap ───────────────────
function DropdownPanel({ open, width = 240, children }: {
  open: boolean; width?: number; children: React.ReactNode;
}) {
  return (
    <div style={{
      position: 'absolute',
      top: '100%',          // flush — no gap, so cursor never "leaves" the zone
      left: '50%',
      transform: open
        ? 'translateX(-50%) translateY(0) scale(1)'
        : 'translateX(-50%) translateY(-6px) scale(.97)',
      width,
      // top padding creates a visual gap while keeping hover zone continuous
      paddingTop: 8,
      pointerEvents: open ? 'all' : 'none',
      opacity: open ? 1 : 0,
      transition: 'opacity .2s ease, transform .2s cubic-bezier(.4,0,.2,1)',
      zIndex: 200,
    }}>
      {/* Actual visible panel */}
      <div style={{
        background: 'linear-gradient(160deg, rgba(12,15,22,0.98) 0%, rgba(8,10,15,0.99) 100%)',
        border: '1px solid rgba(var(--theme-rgb,61,169,252),.18)',
        borderRadius: 14,
        padding: 10,
        boxShadow: '0 24px 60px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.04), 0 4px 40px rgba(var(--theme-rgb,61,169,252),.1)',
        position: 'relative',
      }}>
        {/* Shimmer top border */}
        <div style={{
          position: 'absolute', top: -1, left: 20, right: 20, height: 1,
          background: 'linear-gradient(90deg, transparent, var(--theme-primary,#3da9fc) 50%, transparent)',
        }}/>
        {/* Inner top glow */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 50,
          borderRadius: '14px 14px 0 0',
          background: 'linear-gradient(180deg, rgba(var(--theme-rgb,61,169,252),.04) 0%, transparent 100%)',
          pointerEvents: 'none',
        }}/>
        {children}
      </div>
    </div>
  );
}

// ── NavTrigger ────────────────────────────────────────────────────────────────
function NavTrigger({ href, icon, label, open }: {
  href: string; icon: React.ReactNode; label: string; open: boolean;
}) {
  return (
    <Link href={href} style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '7px 11px', borderRadius: 8,
      fontSize: 13.5, fontWeight: 500, textDecoration: 'none',
      letterSpacing: '.01em',
      border: `1px solid ${open ? 'rgba(var(--theme-rgb,61,169,252),.28)' : 'transparent'}`,
      color: open ? '#fff' : 'rgba(200,210,225,.75)',
      background: open ? 'rgba(var(--theme-rgb,61,169,252),.09)' : 'transparent',
      boxShadow: open ? 'inset 0 1px 6px rgba(var(--theme-rgb,61,169,252),.12), 0 4px 14px rgba(var(--theme-rgb,61,169,252),.18)' : 'none',
      transition: 'all .2s ease',
    }}
      onMouseEnter={e => {
        if (!open) {
          const el = e.currentTarget as HTMLElement;
          el.style.color = '#fff';
          el.style.borderColor = 'rgba(var(--theme-rgb,61,169,252),.2)';
          el.style.background = 'rgba(var(--theme-rgb,61,169,252),.07)';
        }
      }}
      onMouseLeave={e => {
        if (!open) {
          const el = e.currentTarget as HTMLElement;
          el.style.color = 'rgba(200,210,225,.75)';
          el.style.borderColor = 'transparent';
          el.style.background = 'transparent';
        }
      }}
    >
      <span style={{ opacity: open ? 1 : 0.65, transition: 'opacity .2s' }}>{icon}</span>
      <span>{label}</span>
      <IconChevron open={open}/>
    </Link>
  );
}

// ── NavLink ───────────────────────────────────────────────────────────────────
function NavLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link href={href} style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '7px 11px', borderRadius: 8,
      fontSize: 13.5, fontWeight: 500, textDecoration: 'none', letterSpacing: '.01em',
      color: 'rgba(200,210,225,.75)', border: '1px solid transparent', background: 'transparent',
      transition: 'all .2s ease',
    }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.color = '#fff';
        el.style.borderColor = 'rgba(var(--theme-rgb,61,169,252),.2)';
        el.style.background = 'rgba(var(--theme-rgb,61,169,252),.07)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.color = 'rgba(200,210,225,.75)';
        el.style.borderColor = 'transparent';
        el.style.background = 'transparent';
      }}
    >
      <span style={{ opacity: 0.65 }}>{icon}</span>
      <span>{label}</span>
    </Link>
  );
}

// ── GameCard ──────────────────────────────────────────────────────────────────
function GameCard({ game }: { game: typeof gameItems[0] }) {
  return (
    <Link href={game.href} style={{
      position: 'relative', display: 'flex', flexDirection: 'column',
      borderRadius: 9, overflow: 'hidden', minHeight: 90,
      border: '1px solid rgba(255,255,255,.08)',
      background: '#080a0e', textDecoration: 'none',
      transition: 'border-color .22s, box-shadow .22s, transform .22s',
    }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = 'rgba(var(--theme-rgb,61,169,252),.55)';
        el.style.boxShadow = '0 0 24px rgba(var(--theme-rgb,61,169,252),.22)';
        el.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = 'rgba(255,255,255,.08)';
        el.style.boxShadow = 'none';
        el.style.transform = '';
      }}
    >
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${game.img})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: .38 }}/>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.92) 0%, rgba(0,0,0,.1) 100%)' }}/>
      <div style={{ position: 'absolute', top: 7, right: 7, zIndex: 3, color: 'rgba(255,255,255,.3)' }}><IconArrowOut/></div>
      <div style={{ position: 'relative', zIndex: 2, padding: '8px 10px', marginTop: 'auto' }}>
        <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: '#fff' }}>{game.name}</p>
        <p style={{ margin: '2px 0 0', fontSize: 10.5, color: '#7a8faa' }}>{game.desc}</p>
      </div>
    </Link>
  );
}

// ── BotCard ───────────────────────────────────────────────────────────────────
function BotCard({ item }: { item: typeof botItems[0] }) {
  return (
    <Link href={item.href} style={{
      position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
      borderRadius: 9, overflow: 'hidden', padding: 12, minHeight: 90,
      backgroundImage: `url(${item.bg})`, backgroundSize: 'cover', backgroundPosition: 'center',
      border: '1px solid rgba(255,255,255,.1)', textDecoration: 'none',
      transition: 'transform .2s, box-shadow .2s, border-color .2s',
    }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = 'translateY(-2px)';
        el.style.boxShadow = '0 14px 34px rgba(0,0,0,.55)';
        el.style.borderColor = 'rgba(var(--theme-rgb,61,169,252),.4)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = '';
        el.style.boxShadow = 'none';
        el.style.borderColor = 'rgba(255,255,255,.1)';
      }}
    >
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,7,18,.08) 20%, rgba(3,7,18,.9) 100%)' }}/>
      <p style={{ position: 'relative', zIndex: 1, margin: '0 0 3px', fontSize: 12.5, fontWeight: 700, color: '#fff' }}>{item.name}</p>
      <p style={{ position: 'relative', zIndex: 1, margin: 0, fontSize: 10.5, color: 'rgba(255,255,255,.75)', lineHeight: 1.35 }}>{item.desc}</p>
    </Link>
  );
}

// ── OtherLink ─────────────────────────────────────────────────────────────────
function OtherLink({ item }: { item: typeof otherItems[0] }) {
  return (
    <Link href={item.href} style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '9px 10px', borderRadius: 9, textDecoration: 'none',
      background: 'rgba(255,255,255,.03)', border: '1px solid transparent',
      transition: 'background .18s, border-color .18s, transform .18s',
    }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.background = 'rgba(var(--theme-rgb,61,169,252),.1)';
        el.style.borderColor = 'rgba(var(--theme-rgb,61,169,252),.22)';
        el.style.transform = 'translateX(3px)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.background = 'rgba(255,255,255,.03)';
        el.style.borderColor = 'transparent';
        el.style.transform = '';
      }}
    >
      <span style={{ color: 'currentColor', opacity: 0.7 }}>{item.icon}</span>
      <div>
        <p style={{ margin: 0, fontSize: 12.5, fontWeight: 600, color: '#e2e8f0', letterSpacing: '.01em' }}>{item.name}</p>
        <p style={{ margin: 0, fontSize: 10.5, color: '#4a5568' }}>{item.desc}</p>
      </div>
    </Link>
  );
}

// ── CTAButton ─────────────────────────────────────────────────────────────────
function CTAButton({ href, icon, children, fullWidth }: {
  href: string; icon: React.ReactNode; children: React.ReactNode; fullWidth?: boolean;
}) {
  return (
    <Link href={href} style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7,
      padding: '8px 16px', borderRadius: 8, width: fullWidth ? '100%' : undefined,
      background: 'linear-gradient(135deg, var(--theme-primary,#3da9fc) 0%, var(--theme-secondary,#2563eb) 100%)',
      color: '#fff', fontSize: 12, fontWeight: 700,
      letterSpacing: '.07em', textTransform: 'uppercase',
      textDecoration: 'none', whiteSpace: 'nowrap',
      border: '1px solid rgba(var(--theme-rgb,61,169,252),.4)', flexShrink: 0,
      boxShadow: '0 2px 12px rgba(var(--theme-rgb,61,169,252),.3)',
      transition: 'transform .2s, box-shadow .2s',
    }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = 'translateY(-1px) scale(1.02)';
        el.style.boxShadow = '0 8px 28px rgba(var(--theme-rgb,61,169,252),.5)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = '';
        el.style.boxShadow = '0 2px 12px rgba(var(--theme-rgb,61,169,252),.3)';
      }}
    >
      {icon}{children}
    </Link>
  );
}

// ── MobileAccordion ───────────────────────────────────────────────────────────
function MobileAccordion({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(v => !v)} style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%',
        padding: '10px 12px', borderRadius: 9, background: 'transparent', border: 'none',
        color: open ? '#fff' : 'rgba(200,210,225,.75)', fontSize: 14.5, fontWeight: 500,
        cursor: 'pointer', transition: 'background .18s, color .18s',
      }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,.05)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
      >
        <span style={{ opacity: .65 }}>{icon}</span>
        <span style={{ flex: 1, textAlign: 'left' }}>{label}</span>
        <IconChevron open={open}/>
      </button>
      {open && (
        <div style={{
          marginLeft: 16, paddingLeft: 14,
          borderLeft: '1px solid rgba(var(--theme-rgb,61,169,252),.2)',
          display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2,
        }}>
          {children}
        </div>
      )}
    </div>
  );
}

// ── Navigation ────────────────────────────────────────────────────────────────
export default function Navigation() {
  const { isAuthenticated, logout } = useAuth();
  const games = useDropdown();
  const bot   = useDropdown();
  const other = useDropdown();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  const iconBtnStyle: React.CSSProperties = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 34, height: 34, borderRadius: 8,
    background: 'transparent', border: '1px solid transparent',
    color: '#64748b', cursor: 'pointer', textDecoration: 'none',
    transition: 'all .2s ease',
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }

        .nn-nav {
          font-family: 'Sora', sans-serif;
          position: fixed; top: 0; left: 0; width: 100%; height: 66px; z-index: 1000;
          display: flex; align-items: center;
        }
        .nn-nav::before {
          content: '';
          position: absolute; inset: 0;
          background: rgba(6,8,13,.82);
          backdrop-filter: blur(48px) saturate(200%);
          -webkit-backdrop-filter: blur(48px) saturate(200%);
          border-bottom: 1px solid rgba(255,255,255,.07);
        }
        .nn-nav::after {
          content: '';
          position: absolute; inset: 0;
          background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,.008) 2px, rgba(255,255,255,.008) 4px);
          pointer-events: none;
        }
        .nn-glow-bar {
          position: absolute; bottom: -1px; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg,
            transparent 0%,
            rgba(var(--theme-rgb,61,169,252),.0) 10%,
            rgba(var(--theme-rgb,61,169,252),.4) 35%,
            rgba(var(--theme-rgb,61,169,252),.6) 50%,
            rgba(var(--theme-rgb,61,169,252),.4) 65%,
            rgba(var(--theme-rgb,61,169,252),.0) 90%,
            transparent 100%
          );
          animation: nn-pulse 3s ease-in-out infinite;
          z-index: 2;
        }
        @keyframes nn-pulse { 0%,100% { opacity:.7 } 50% { opacity:1 } }

        .nn-inner {
          position: relative; z-index: 1;
          max-width: 1400px; width: 100%; margin: 0 auto;
          padding: 0 24px;
          display: flex; align-items: center; justify-content: space-between; gap: 12px;
        }
        .nn-logo {
          display: flex; align-items: center; gap: 9px;
          text-decoration: none; flex-shrink: 0;
          transition: opacity .2s, transform .2s;
        }
        .nn-logo:hover { opacity: .88; transform: translateY(-1px); }
        .nn-logo img { width: 30px; height: 30px; object-fit: contain; }
        .nn-logo-text { font-size: 18px; font-weight: 700; color: #fff; letter-spacing: -.025em; }
        .nn-logo-dot {
          display: inline-block; width: 5px; height: 5px; border-radius: 50%;
          background: var(--theme-primary,#3da9fc);
          box-shadow: 0 0 8px var(--theme-primary,#3da9fc);
          margin-left: 1px; vertical-align: middle; position: relative; top: -2px;
        }
        .nn-desktop-links { display: flex; align-items: center; gap: 2px; }
        .nn-right { display: flex; align-items: center; gap: 6px; }
        .nn-divider {
          width: 1px; height: 26px;
          background: linear-gradient(180deg, transparent, rgba(255,255,255,.1) 50%, transparent);
        }
        .nn-icon-btn:hover {
          color: #fff !important; background: rgba(255,255,255,.07) !important;
          border-color: rgba(255,255,255,.12) !important; transform: translateY(-1px);
        }
        .nn-icon-discord:hover {
          color: #818cf8 !important; background: rgba(88,101,242,.12) !important;
          border-color: rgba(88,101,242,.28) !important;
        }
        .nn-section-label {
          font-size: 9.5px; font-weight: 700; letter-spacing: .1em;
          text-transform: uppercase; color: #2d3a4a; padding: 6px 4px 4px; margin: 0;
        }
        .nn-mobile-only { display: none !important; }

        .nn-backdrop {
          position: fixed; inset: 0; background: rgba(0,0,0,.7);
          backdrop-filter: blur(8px); z-index: 998;
          animation: nn-fadein .2s ease;
        }
        @keyframes nn-fadein { from { opacity:0 } to { opacity:1 } }

        .nn-drawer {
          font-family: 'Sora', sans-serif;
          position: fixed; top: 0; right: 0;
          width: min(300px,90vw); height: 100dvh;
          background: linear-gradient(160deg,#0c0e15 0%,#080a10 100%);
          border-left: 1px solid rgba(255,255,255,.07);
          z-index: 999; display: flex; flex-direction: column; overflow-y: auto;
          transform: translateX(100%);
          transition: transform .32s cubic-bezier(.4,0,.2,1);
        }
        .nn-drawer.open { transform: translateX(0); }
        .nn-drawer-sub {
          display: flex; align-items: center; gap: 8px;
          padding: 7px 10px; border-radius: 7px;
          color: #4a5568; font-size: 13px; text-decoration: none;
          transition: color .18s, background .18s;
        }
        .nn-drawer-sub:hover { color: var(--theme-primary,#3da9fc); background: rgba(var(--theme-rgb,61,169,252),.07); }
        .nn-drawer-plain {
          display: flex; align-items: center; gap: 12px;
          padding: 10px 12px; border-radius: 9px;
          color: rgba(200,210,225,.75); font-size: 14.5px; font-weight: 500;
          text-decoration: none; transition: background .18s,color .18s;
        }
        .nn-drawer-plain:hover { background: rgba(255,255,255,.05); color: #fff; }
        .nn-drawer-other {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 10px; border-radius: 9px;
          background: rgba(255,255,255,.025); border: 1px solid transparent;
          text-decoration: none; transition: background .18s,border-color .18s,transform .18s;
        }
        .nn-drawer-other:hover {
          background: rgba(var(--theme-rgb,61,169,252),.1);
          border-color: rgba(var(--theme-rgb,61,169,252),.2);
          transform: translateX(3px);
        }

        @media (max-width: 900px) {
          .nn-desktop-links { display: none !important; }
          .nn-desktop-only  { display: none !important; }
          .nn-mobile-only   { display: flex !important; }
        }
      `}</style>

      <nav className="nn-nav">
        <div className="nn-glow-bar"/>
        <motion.div 
          className="nn-inner"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >

          {/* Logo */}
          <MassiveMagnetic strength={0.1}>
            <MassiveRipple rippleColor="var(--theme-primary, #3da9fc)">
              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <Link href="/" className="nn-logo">
                  <motion.img 
                    src="/images/novanodelogo.webp" 
                    alt="NovaNodes"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <span className="nn-logo-text">
                    <MassiveGlitch intensity={1} triggerOnHover={true}>
                      Nova<span style={{ color: 'var(--theme-primary,#3da9fc)' }}>Nodes</span>
                    </MassiveGlitch>
                    <motion.span 
                      className="nn-logo-dot"
                      animate={{ 
                        scale: [1, 1.3, 1],
                        boxShadow: [
                          '0 0 8px var(--theme-primary,#3da9fc)',
                          '0 0 20px var(--theme-primary,#3da9fc)',
                          '0 0 8px var(--theme-primary,#3da9fc)'
                        ]
                      }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </span>
                </Link>
              </motion.div>
            </MassiveRipple>
          </MassiveMagnetic>

          {/* Desktop nav */}
          <motion.div 
            className="nn-desktop-links"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          >

            {/* ── THE FIX ──
                The wrapper div owns ALL mouse events (trigger + panel together).
                DropdownPanel starts at top:100% with paddingTop:8px so there is
                NO pixel gap — the cursor never truly "leaves" the zone.           */}

            {/* Games */}
            <MassiveMagnetic strength={0.05}>
              <div style={{ position: 'relative' }}
                onMouseEnter={games.onEnter}
                onMouseLeave={games.onLeave}
              >
                <NavTrigger href="/games" icon={<IconGame/>} label="Games" open={games.open}/>
                <AnimatePresence>
                  {games.open && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <DropdownPanel open={games.open} width={316}>
                        <p className="nn-section-label">Game Servers</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                          {gameItems.map((g, i) => (
                            <motion.div
                              key={g.name}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: i * 0.1 }}
                            >
                              <GameCard game={g}/>
                            </motion.div>
                          ))}
                        </div>
                      </DropdownPanel>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </MassiveMagnetic>

            {/* Bot */}
            <MassiveMagnetic strength={0.05}>
              <div style={{ position: 'relative' }}
                onMouseEnter={bot.onEnter}
                onMouseLeave={bot.onLeave}
              >
                <NavTrigger href="/bot" icon={<IconBot/>} label="Bot" open={bot.open}/>
                <AnimatePresence>
                  {bot.open && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <DropdownPanel open={bot.open} width={294}>
                        <p className="nn-section-label">Bot Hosting</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                          {botItems.map((b, i) => (
                            <motion.div
                              key={b.name}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: i * 0.1 }}
                            >
                              <BotCard item={b}/>
                            </motion.div>
                          ))}
                        </div>
                      </DropdownPanel>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </MassiveMagnetic>

            {/* VPS — no dropdown */}
            <MassiveMagnetic strength={0.05}>
              <NavLink href="/vps" icon={<IconVPS/>} label="VPS"/>
            </MassiveMagnetic>

            {/* Other */}
            <MassiveMagnetic strength={0.05}>
              <div style={{ position: 'relative' }}
                onMouseEnter={other.onEnter}
                onMouseLeave={other.onLeave}
              >
                <NavTrigger href="/other" icon={<IconOther/>} label="Other" open={other.open}/>
                <AnimatePresence>
                  {other.open && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <DropdownPanel open={other.open} width={220}>
                        <p className="nn-section-label">More Pages</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          {otherItems.map((o, i) => (
                            <motion.div
                              key={o.name}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: i * 0.05 }}
                            >
                              <OtherLink item={o}/>
                            </motion.div>
                          ))}
                        </div>
                      </DropdownPanel>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </MassiveMagnetic>
          </motion.div>

          {/* Right side */}
          <motion.div 
            className="nn-right"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
          >
            <div className="nn-desktop-only"><ThemeSelector/></div>
            <MassiveMagnetic strength={0.08}>
              <MassiveRipple rippleColor="#818cf8">
                <motion.a 
                  href="https://discord.gg/novanodes" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="nn-icon-btn nn-icon-discord nn-desktop-only" 
                  style={iconBtnStyle}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <IconDiscord/>
                  </motion.div>
                </motion.a>
              </MassiveRipple>
            </MassiveMagnetic>
            <div className="nn-divider nn-desktop-only"/>
            <div className="nn-desktop-only" style={{ display:'flex', alignItems:'center', gap:7 }}>
              {isAuthenticated ? (
                <>
                  <MassiveMagnetic strength={0.1}>
                    <MassiveRipple rippleColor="var(--theme-primary, #3da9fc)">
                      <motion.div
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      >
                        <CTAButton href="/client" icon={<IconUser/>}>Client Area</CTAButton>
                      </motion.div>
                    </MassiveRipple>
                  </MassiveMagnetic>
                  <MassiveMagnetic strength={0.08}>
                    <motion.button 
                      onClick={logout} 
                      className="nn-icon-btn" 
                      style={iconBtnStyle} 
                      title="Logout"
                      whileHover={{ scale: 1.1, rotate: 15 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <IconLogout/>
                    </motion.button>
                  </MassiveMagnetic>
                </>
              ) : (
                <MassiveMagnetic strength={0.1}>
                  <MassiveRipple rippleColor="var(--theme-primary, #3da9fc)">
                    <motion.div
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <CTAButton href="/login" icon={<IconSignIn/>}>Sign In</CTAButton>
                    </motion.div>
                  </MassiveRipple>
                </MassiveMagnetic>
              )}
            </div>
            <MassiveMagnetic strength={0.08}>
              <motion.button 
                className="nn-mobile-only nn-icon-btn" 
                style={iconBtnStyle}
                onClick={() => setMobileOpen(v => !v)} 
                aria-label="Menu"
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <IconMenu/>
              </motion.button>
            </MassiveMagnetic>
          </motion.div>
        </motion.div>
      </nav>

      {/* Mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div 
            className="nn-backdrop" 
            onClick={closeMobile}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </AnimatePresence>
      
      <motion.div 
        className={`nn-drawer ${mobileOpen ? 'open' : ''}`}
        initial={{ x: '100%' }}
        animate={{ x: mobileOpen ? 0 : '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      >
        <div style={{ padding:16, display:'flex', flexDirection:'column', gap:0, flex:1 }}>
          <motion.div 
            style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <MassiveMagnetic strength={0.1}>
              <Link href="/" className="nn-logo" onClick={closeMobile}>
                <img src="/assets/nova-logo.gif" alt="NovaNodes"/>
                <span className="nn-logo-text" style={{ fontSize:16 }}>
                  <MassiveGlitch intensity={1} triggerOnHover={true}>
                    Nova<span style={{ color:'var(--theme-primary,#3da9fc)' }}>Nodes</span>
                  </MassiveGlitch>
                </span>
              </Link>
            </MassiveMagnetic>
            <MassiveMagnetic strength={0.1}>
              <motion.button 
                style={{ ...iconBtnStyle, border:'none' }} 
                className="nn-icon-btn" 
                onClick={closeMobile}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <IconClose/>
              </motion.button>
            </MassiveMagnetic>
          </motion.div>

          <motion.div 
            style={{ display:'flex', flexDirection:'column', gap:2, flex:1 }}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <MobileAccordion icon={<IconGame/>} label="Games">
              {gameItems.map((g, i) => (
                <motion.div
                  key={g.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.4 + i * 0.1 }}
                >
                  <Link href={g.href} className="nn-drawer-sub" onClick={closeMobile}>
                    <IconCaret/>{g.name}
                  </Link>
                </motion.div>
              ))}
            </MobileAccordion>
            <MobileAccordion icon={<IconBot/>} label="Bot">
              {botItems.map((b, i) => (
                <motion.div
                  key={b.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.5 + i * 0.1 }}
                >
                  <Link href={b.href} className="nn-drawer-sub" onClick={closeMobile}>
                    <IconCaret/>{b.name}
                  </Link>
                </motion.div>
              ))}
            </MobileAccordion>
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.6 }}
            >
              <Link href="/vps" className="nn-drawer-plain" onClick={closeMobile}>
                <span style={{ opacity:.65 }}><IconVPS/></span><span>VPS</span>
              </Link>
            </motion.div>
            <motion.div 
              style={{ marginTop:12, paddingTop:12, borderTop:'1px solid rgba(255,255,255,.06)' }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
            >
              <p style={{ margin:'0 0 8px 4px', fontSize:10, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'#2d3a4a' }}>More</p>
              <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                {otherItems.map((o, i) => (
                  <motion.div
                    key={o.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.8 + i * 0.05 }}
                  >
                    <Link href={o.href} className="nn-drawer-other" onClick={closeMobile}>
                      <span style={{ color: 'currentColor', opacity: 0.7 }}>{o.icon}</span>
                      <div>
                        <p style={{ margin:0, fontSize:13, fontWeight:600, color:'#e2e8f0' }}>{o.name}</p>
                        <p style={{ margin:0, fontSize:11, color:'#4a5568' }}>{o.desc}</p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          <motion.div 
            style={{ paddingTop:16, borderTop:'1px solid rgba(255,255,255,.06)', display:'flex', flexDirection:'column', gap:9, marginTop:16 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1 }}
          >
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'6px 0' }}>
              <span style={{ fontSize:13, fontWeight:600, color:'#e2e8f0' }}>Theme</span>
              <ThemeSelector/>
            </div>
            {isAuthenticated ? (
              <>
                <MassiveMagnetic strength={0.1}>
                  <MassiveRipple rippleColor="var(--theme-primary, #3da9fc)">
                    <motion.div
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <CTAButton href="/client" icon={<IconUser/>} fullWidth>Client Area</CTAButton>
                    </motion.div>
                  </MassiveRipple>
                </MassiveMagnetic>
                <MassiveMagnetic strength={0.08}>
                  <motion.button 
                    onClick={() => { logout(); closeMobile(); }} 
                    style={{
                      display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                      padding:'9px 18px', borderRadius:8, width:'100%',
                      background:'rgba(239,68,68,.08)', color:'#f87171', fontSize:12, fontWeight:700,
                      letterSpacing:'.07em', textTransform:'uppercase',
                      border:'1px solid rgba(239,68,68,.25)', cursor:'pointer', transition:'all .2s',
                    }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,.14)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,.08)'; }}
                  >
                    <IconLogout/> Logout
                  </motion.button>
                </MassiveMagnetic>
              </>
            ) : (
              <MassiveMagnetic strength={0.1}>
                <MassiveRipple rippleColor="var(--theme-primary, #3da9fc)">
                  <motion.div
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  >
                    <CTAButton href="/login" icon={<IconSignIn/>} fullWidth>Sign In</CTAButton>
                  </motion.div>
                </MassiveRipple>
              </MassiveMagnetic>
            )}
            <MassiveMagnetic strength={0.08}>
              <MassiveRipple rippleColor="#818cf8">
                <motion.a 
                  href="https://discord.gg/novanodes" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{
                    display:'flex', alignItems:'center', justifyContent:'center', gap:9,
                    padding:'9px 14px', borderRadius:8,
                    background:'rgba(88,101,242,.08)', border:'1px solid rgba(88,101,242,.2)',
                    color:'#818cf8', fontSize:13, fontWeight:500, textDecoration:'none', transition:'background .2s',
                  }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(88,101,242,.16)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(88,101,242,.08)'; }}
                >
                  <IconDiscord/> Join Discord
                </motion.a>
              </MassiveRipple>
            </MassiveMagnetic>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}