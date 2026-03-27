'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';

interface QuickActionsProps {
    onCreateServer?: () => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({ onCreateServer }) => {
    const { currentTheme } = useTheme();
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [featHovered, setFeatHovered] = useState(false);

    const actions = [
        {
            title: 'Server Templates',
            description: 'Pre-configured server setups',
            icon: '⚡',
            onClick: () => console.log('Server templates'),
        },
        {
            title: 'Backup Manager',
            description: 'Backups & restores',
            icon: '🗄️',
            onClick: () => console.log('Backup manager'),
        },
        {
            title: 'Performance',
            description: 'Real-time metrics',
            icon: '📊',
            onClick: () => console.log('Performance monitor'),
        },
        {
            title: 'Plugin Manager',
            description: 'Install & manage plugins',
            icon: '🧩',
            onClick: () => console.log('Plugin manager'),
        },
        {
            title: 'File Manager',
            description: 'Files & configurations',
            icon: '📁',
            onClick: () => window.open('https://portal.novanodes.space', '_blank'),
        },
        {
            title: 'Account Settings',
            description: 'Manage preferences',
            icon: '⚙️',
            onClick: () => console.log('Account settings'),
        },
        {
            title: 'Billing & Usage',
            description: 'Invoices & statistics',
            icon: '💳',
            onClick: () => console.log('Billing'),
        },
        {
            title: 'API Docs',
            description: 'Integrate our API',
            icon: '📡',
            onClick: () => window.open('https://docs.novanodes.com/api', '_blank'),
        },
        {
            title: 'Support Center',
            description: 'Expert team help',
            icon: '🎧',
            onClick: () => window.open('https://discord.gg/novanodes', '_blank'),
        },
        {
            title: 'System Status',
            description: 'Uptime & incidents',
            icon: '🟢',
            onClick: () => window.open('/status', '_blank'),
        },
        {
            title: 'Community',
            description: 'Join our Discord',
            icon: '🎮',
            onClick: () => window.open('https://discord.gg/novanodes', '_blank'),
        },
    ];

    const quickLinks = [
        { label: 'Minecraft', href: '/minecraft' },
        { label: 'Bot Hosting', href: '/bot' },
        { label: 'VPS', href: '/vps' },
        { label: 'Status', href: '/status' },
    ];

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,300&family=DM+Mono:wght@400;500&display=swap');

                .qa-root * { box-sizing: border-box; }

                /* Stagger reveal */
                .qa-action-item {
                    animation: qa-slide-up .35s cubic-bezier(.22,1,.36,1) both;
                }
                @keyframes qa-slide-up {
                    from { opacity: 0; transform: translateY(10px); }
                    to   { opacity: 1; transform: translateY(0); }
                }

                /* Featured pulse ring */
                @keyframes qa-ring-pulse {
                    0%,100% { box-shadow: 0 0 0 0 rgba(var(--qa-rgb), .35); }
                    50%     { box-shadow: 0 0 0 6px rgba(var(--qa-rgb), 0); }
                }

                /* Shimmer sweep on featured */
                @keyframes qa-shimmer {
                    0%   { transform: translateX(-100%) skewX(-15deg); }
                    100% { transform: translateX(260%) skewX(-15deg); }
                }
                .qa-featured-btn::after {
                    content: '';
                    position: absolute; inset-y: 0; left: 0; width: 40%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,.15), transparent);
                    animation: qa-shimmer 2.8s ease-in-out infinite;
                    pointer-events: none;
                }

                /* Subtle noise texture overlay */
                .qa-root::before {
                    content: '';
                    position: absolute; inset: 0; border-radius: inherit;
                    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.04'/%3E%3C/svg%3E");
                    background-size: 180px;
                    pointer-events: none; z-index: 0; opacity: .6;
                }

                .qa-grid-line {
                    background: linear-gradient(var(--qa-primary), var(--qa-primary));
                    background-repeat: no-repeat;
                }

                /* Quick link pill */
                .qa-pill {
                    font-family: 'DM Mono', monospace;
                    font-size: 10.5px; font-weight: 500; letter-spacing: .06em;
                    text-transform: uppercase;
                    padding: 5px 12px; border-radius: 99px;
                    color: rgba(180,195,215,.55);
                    background: rgba(255,255,255,.04);
                    border: 1px solid rgba(255,255,255,.07);
                    text-decoration: none;
                    transition: all .2s ease;
                }
                .qa-pill:hover {
                    color: #fff;
                    background: rgba(var(--qa-rgb), .12);
                    border-color: rgba(var(--qa-rgb), .3);
                }
            `}</style>

            <div
                className="qa-root"
                style={{
                    fontFamily: "'DM Sans', sans-serif",
                    position: 'relative',
                    background: 'linear-gradient(160deg, #0b0e16 0%, #080b12 60%, #070910 100%)',
                    border: `1px solid ${currentTheme.primary}22`,
                    borderRadius: 20,
                    padding: 0,
                    overflow: 'hidden',
                    // Feed theme RGB to CSS for use in keyframes/classes
                    ['--qa-primary' as any]: currentTheme.primary,
                    ['--qa-rgb' as any]: hexToRgb(currentTheme.primary),
                }}
            >
                {/* ── Ambient corner glow ── */}
                <div style={{
                    position: 'absolute', top: -60, right: -60, width: 220, height: 220,
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${currentTheme.primary}18 0%, transparent 70%)`,
                    pointerEvents: 'none', zIndex: 0,
                }}/>
                <div style={{
                    position: 'absolute', bottom: -40, left: -40, width: 160, height: 160,
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${currentTheme.secondary}12 0%, transparent 70%)`,
                    pointerEvents: 'none', zIndex: 0,
                }}/>

                {/* ── Top edge accent line ── */}
                <div style={{
                    position: 'absolute', top: 0, left: 40, right: 40, height: 1,
                    background: `linear-gradient(90deg, transparent, ${currentTheme.primary}60 50%, transparent)`,
                    zIndex: 1,
                }}/>

                {/* ── Inner content ── */}
                <div style={{ position: 'relative', zIndex: 1, padding: '22px 22px 20px' }}>

                    {/* ── Header ── */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {/* Animated status dot */}
                            <div style={{ position: 'relative', width: 8, height: 8 }}>
                                <div style={{
                                    position: 'absolute', inset: 0, borderRadius: '50%',
                                    background: currentTheme.primary,
                                    animation: 'qa-ring-pulse 2s ease-in-out infinite',
                                }}/>
                                <div style={{
                                    position: 'absolute', inset: '1px', borderRadius: '50%',
                                    background: currentTheme.accent,
                                }}/>
                            </div>
                            <span style={{
                                fontSize: 15, fontWeight: 600, color: '#fff',
                                letterSpacing: '-.02em',
                            }}>
                                Quick Actions
                            </span>
                        </div>
                        <div style={{
                            fontFamily: "'DM Mono', monospace",
                            fontSize: 10, fontWeight: 500, letterSpacing: '.08em',
                            color: currentTheme.accent,
                            background: `${currentTheme.primary}15`,
                            border: `1px solid ${currentTheme.primary}30`,
                            padding: '3px 10px', borderRadius: 99,
                        }}>
                            {actions.length + 1} TOOLS
                        </div>
                    </div>

                    {/* ── FEATURED: Deploy Server ── */}
                    <button
                        className="qa-featured-btn"
                        onClick={onCreateServer}
                        onMouseEnter={() => setFeatHovered(true)}
                        onMouseLeave={() => setFeatHovered(false)}
                        style={{
                            position: 'relative', overflow: 'hidden',
                            width: '100%', marginBottom: 16,
                            padding: '18px 20px',
                            borderRadius: 14,
                            background: `linear-gradient(135deg, ${currentTheme.primary} 0%, ${currentTheme.secondary} 100%)`,
                            border: `1px solid ${currentTheme.primary}50`,
                            boxShadow: featHovered
                                ? `0 12px 40px ${currentTheme.primary}50, 0 0 0 1px ${currentTheme.primary}40`
                                : `0 6px 24px ${currentTheme.primary}30`,
                            cursor: 'pointer',
                            transition: 'box-shadow .25s ease, transform .2s ease',
                            transform: featHovered ? 'translateY(-2px)' : 'none',
                            display: 'flex', alignItems: 'center', gap: 16,
                            textAlign: 'left',
                        }}
                    >
                        {/* Icon box */}
                        <div style={{
                            width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                            background: 'rgba(0,0,0,.25)',
                            border: '1px solid rgba(255,255,255,.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 22,
                            transition: 'transform .2s',
                            transform: featHovered ? 'scale(1.08) rotate(-4deg)' : 'none',
                        }}>
                            🚀
                        </div>

                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: '-.01em', marginBottom: 3 }}>
                                Deploy Server
                            </div>
                            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.7)', lineHeight: 1.4 }}>
                                Launch a new server instantly
                            </div>
                        </div>

                        {/* Arrow */}
                        <div style={{
                            width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                            background: 'rgba(0,0,0,.2)',
                            border: '1px solid rgba(255,255,255,.15)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 14, color: '#fff',
                            transition: 'transform .2s',
                            transform: featHovered ? 'translateX(4px)' : 'none',
                        }}>
                            →
                        </div>
                    </button>

                    {/* ── Divider with label ── */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,.07)' }}/>
                        <span style={{
                            fontFamily: "'DM Mono', monospace",
                            fontSize: 9.5, fontWeight: 600, letterSpacing: '.1em',
                            textTransform: 'uppercase', color: '#2d3a50',
                        }}>
                            All Tools
                        </span>
                        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,.07)' }}/>
                    </div>

                    {/* ── Action grid ── */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 8,
                        marginBottom: 20,
                    }}>
                        {actions.map((action, i) => {
                            const isHov = hoveredIndex === i;
                            return (
                                <button
                                    key={i}
                                    className="qa-action-item"
                                    onClick={action.onClick}
                                    onMouseEnter={() => setHoveredIndex(i)}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                    style={{
                                        animationDelay: `${i * 0.04}s`,
                                        position: 'relative', overflow: 'hidden',
                                        padding: '12px 10px 11px',
                                        borderRadius: 12,
                                        background: isHov
                                            ? `${currentTheme.primary}14`
                                            : 'rgba(255,255,255,.04)',
                                        border: isHov
                                            ? `1px solid ${currentTheme.primary}40`
                                            : '1px solid rgba(255,255,255,.07)',
                                        cursor: 'pointer',
                                        transition: 'background .18s, border-color .18s, transform .18s, box-shadow .18s',
                                        transform: isHov ? 'translateY(-2px)' : 'none',
                                        boxShadow: isHov ? `0 8px 24px ${currentTheme.primary}20` : 'none',
                                        display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8,
                                        textAlign: 'left',
                                    }}
                                >
                                    {/* Top accent on hover */}
                                    <div style={{
                                        position: 'absolute', top: 0, left: '20%', right: '20%', height: 1,
                                        background: `linear-gradient(90deg, transparent, ${currentTheme.primary}80, transparent)`,
                                        opacity: isHov ? 1 : 0,
                                        transition: 'opacity .18s',
                                    }}/>

                                    {/* Emoji icon */}
                                    <div style={{
                                        fontSize: 20,
                                        transition: 'transform .2s',
                                        transform: isHov ? 'scale(1.15) translateY(-1px)' : 'none',
                                        lineHeight: 1,
                                    }}>
                                        {action.icon}
                                    </div>

                                    {/* Text */}
                                    <div>
                                        <div style={{
                                            fontSize: 11.5, fontWeight: 600,
                                            color: isHov ? '#fff' : 'rgba(220,230,245,.8)',
                                            letterSpacing: '-.01em',
                                            lineHeight: 1.3, marginBottom: 2,
                                            transition: 'color .18s',
                                        }}>
                                            {action.title}
                                        </div>
                                        <div style={{
                                            fontSize: 10, color: '#3a4a60',
                                            lineHeight: 1.35,
                                            transition: 'color .18s',
                                            ...(isHov ? { color: `${currentTheme.accent}99` } : {}),
                                        }}>
                                            {action.description}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* ── Footer: Quick Links ── */}
                    <div style={{
                        paddingTop: 16,
                        borderTop: '1px solid rgba(255,255,255,.07)',
                    }}>
                        <div style={{
                            fontFamily: "'DM Mono', monospace",
                            fontSize: 9.5, fontWeight: 600, letterSpacing: '.1em',
                            textTransform: 'uppercase', color: '#2d3a50',
                            marginBottom: 10,
                        }}>
                            Quick Links
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {quickLinks.map(link => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="qa-pill"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

// ── Helper: hex → "r,g,b" for CSS variable use in rgba() ─────────────────────
function hexToRgb(hex: string): string {
    const clean = hex.replace('#', '');
    const full = clean.length === 3
        ? clean.split('').map(c => c + c).join('')
        : clean;
    const n = parseInt(full, 16);
    return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

export default QuickActions;