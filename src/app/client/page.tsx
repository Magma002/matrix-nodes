'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/utils/api';
import type { Server } from '@/types';
import Button from '@/components/ui/Button';
import ServerList from '@/components/client/ServerList';
import SimpleUserInvoices from '@/components/client/SimpleUserInvoices';
import PageWrapper from '@/components/ui/PageWrapper';
import { isAdminUser } from '@/utils/adminCheck';
import { useNodeStatus } from '@/hooks/useNodeStatus';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import LoadingText from '@/components/ui/LoadingText';

const ClientPage: React.FC = () => {
    const router = useRouter();
    const { currentTheme } = useTheme();
    const { user, isAuthenticated, isLoading, logout } = useAuth();
    const [servers, setServers] = useState<Record<string, Server>>({});
    const [currentTime, setCurrentTime] = useState<Date | null>(null);
    const [activeTab, setActiveTab] = useState('overview');
    const { nodes: liveNodes, isNodeAvailable, getNodeStatusMessage, loading: nodesLoading } = useNodeStatus();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) router.push('/login?redirect=/client');
    }, [isAuthenticated, isLoading, router]);

    useEffect(() => {
        if (isAuthenticated) fetchServers();
    }, [isAuthenticated]);

    useEffect(() => {
        setCurrentTime(new Date());
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const fetchServers = async () => {
        try {
            const response = await apiClient.getUserServers();
            if (response.success && response.data) setServers(response.data.servers);
        } catch (error) {
            console.error('Failed to fetch servers:', error);
        }
    };

    const getGreeting = () => {
        if (!currentTime) return 'Welcome';
        const h = currentTime.getHours();
        if (h < 12) return 'Good morning';
        if (h < 17) return 'Good afternoon';
        return 'Good evening';
    };

    const serverList = Object.values(servers);
    const activeServers = serverList.filter(s => s.status === 'active').length;
    const totalPlayers = serverList.reduce((sum, s) => sum + (s.config?.players || 0), 0);
    const monthlyCost = serverList.reduce((sum, s) => {
        const base = 299;
        const ram = Math.max(0, (s.config?.ram || 2) - 2) * 75;
        const cpu = Math.max(0, (s.config?.cpu || 2) - 2) * 50;
        const storage = Math.max(0, (s.config?.storage || 25) - 25) * 2;
        return sum + base + ram + cpu + storage;
    }, 0);

    const isUserAdmin = isAdminUser(user);

    const tabs = [
        { id: 'overview',  name: 'Overview',  icon: '📊' },
        { id: 'servers',   name: 'Servers',   icon: '🖥️' },
        { id: 'analytics', name: 'Analytics', icon: '📈' },
        { id: 'billing',   name: 'Billing',   icon: '💳' },
        { id: 'support',   name: 'Support',   icon: '🎧' },
        { id: 'settings',  name: 'Settings',  icon: '⚙️' },
        ...(isUserAdmin ? [{ id: 'admin', name: 'Admin', icon: '🛡️' }] : []),
    ];

    // ── Loading ──────────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <PageWrapper showNavigation={false}>
                <div className="min-h-screen flex items-center justify-center" style={{ background: '#070910' }}>
                    <div className="text-center">
                        <div className="relative w-20 h-20 mx-auto mb-8">
                            <div className="absolute inset-0 rounded-2xl animate-pulse"
                                style={{ background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})` }}/>
                            <div className="absolute inset-0 rounded-2xl blur-xl opacity-40 animate-pulse"
                                style={{ background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})` }}/>
                            <div className="relative w-full h-full rounded-2xl flex items-center justify-center text-2xl"
                                style={{ background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})` }}>
                                🚀
                            </div>
                        </div>
                        <div className="w-12 h-12 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-6"
                            style={{ borderColor: `${currentTheme.primary} transparent transparent transparent` }}/>
                        <h3 className="text-xl font-semibold text-white mb-2">Loading Client Area</h3>
                        <p className="text-gray-500 text-sm">Preparing your mission control...</p>
                    </div>
                </div>
            </PageWrapper>
        );
    }

    if (!isAuthenticated) return null;

    // ── Shared styles ────────────────────────────────────────────────────────
    const card: React.CSSProperties = {
        background: 'rgba(255,255,255,.04)',
        border: `1px solid ${currentTheme.primary}20`,
        borderRadius: 16,
        backdropFilter: 'blur(12px)',
    };

    return (
        <PageWrapper currentPage="client">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=DM+Mono:wght@400;500&display=swap');
                .cp-root { font-family: 'DM Sans', sans-serif; }
                .cp-mono { font-family: 'DM Mono', monospace; }

                /* Tab hover */
                .cp-tab { transition: all .2s ease; }
                .cp-tab:hover { background: rgba(255,255,255,.06) !important; color: #fff !important; }

                /* Card hover */
                .cp-card-hover {
                    transition: border-color .2s, box-shadow .2s, transform .2s;
                    cursor: pointer;
                }
                .cp-card-hover:hover {
                    border-color: var(--cp-primary-30) !important;
                    box-shadow: 0 8px 32px var(--cp-glow);
                    transform: translateY(-2px);
                }

                /* Node card */
                .cp-node-online  { border-color: rgba(74,222,128,.25) !important; }
                .cp-node-offline { border-color: rgba(248,113,113,.25) !important; }
                .cp-node-online:hover  { border-color: rgba(74,222,128,.6) !important; box-shadow: 0 0 20px rgba(74,222,128,.15); }
                .cp-node-offline:hover { border-color: rgba(248,113,113,.6) !important; box-shadow: 0 0 20px rgba(248,113,113,.15); }

                /* Stagger */
                .cp-stagger { animation: cp-up .4s cubic-bezier(.22,1,.36,1) both; }
                @keyframes cp-up { from { opacity:0; transform:translateY(12px) } to { opacity:1; transform:none } }

                /* Pulsing glow dot */
                @keyframes cp-dot-pulse {
                    0%,100% { box-shadow: 0 0 0 0 rgba(74,222,128,.5); }
                    50%     { box-shadow: 0 0 0 5px rgba(74,222,128,.0); }
                }

                /* Shimmer on featured header */
                @keyframes cp-shimmer {
                    0%   { transform: translateX(-100%) skewX(-15deg); }
                    100% { transform: translateX(340%) skewX(-15deg); }
                }
                .cp-header-shimmer::after {
                    content: '';
                    position: absolute; inset-y: 0; left: 0; width: 25%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,.06), transparent);
                    animation: cp-shimmer 4s ease-in-out infinite;
                    pointer-events: none;
                }

                /* Progress bar pulse */
                @keyframes cp-bar-pulse {
                    0%,100% { opacity: 1; } 50% { opacity: .7; }
                }

                .scrollbar-hide::-webkit-scrollbar { display: none; }
                .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>

            <div className="cp-root min-h-screen" style={{ background: '#070910' }}>

                {/* ── HEADER ────────────────────────────────────────────────── */}
                <div className="cp-header-shimmer relative overflow-hidden"
                    style={{
                        background: 'linear-gradient(160deg, rgba(8,11,20,.95) 0%, rgba(6,8,14,.98) 100%)',
                        borderBottom: `1px solid ${currentTheme.primary}18`,
                        boxShadow: `0 1px 0 ${currentTheme.primary}10, 0 20px 40px rgba(0,0,0,.4)`,
                    }}>

                    {/* Ambient glow */}
                    <div style={{
                        position: 'absolute', top: -80, right: -80, width: 300, height: 300,
                        borderRadius: '50%',
                        background: `radial-gradient(circle, ${currentTheme.primary}12 0%, transparent 70%)`,
                        pointerEvents: 'none',
                    }}/>

                    {/* Top accent line */}
                    <div style={{
                        position: 'absolute', top: 0, left: '20%', right: '20%', height: 1,
                        background: `linear-gradient(90deg, transparent, ${currentTheme.primary}70 50%, transparent)`,
                    }}/>

                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-0">

                        {/* User row */}
                        <div className="flex items-center gap-4 sm:gap-6 mb-8">

                            {/* Avatar */}
                            <div className="relative flex-shrink-0">
                                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-white text-xl font-bold select-none"
                                    style={{
                                        background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                        boxShadow: `0 0 24px ${currentTheme.primary}40`,
                                    }}>
                                    {user?.fullName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                                </div>
                                {/* Online dot */}
                                <div style={{
                                    position: 'absolute', bottom: -2, right: -2,
                                    width: 14, height: 14, borderRadius: '50%',
                                    background: '#4ade80',
                                    border: '2px solid #070910',
                                    animation: 'cp-dot-pulse 2s ease-in-out infinite',
                                }}/>
                            </div>

                            {/* Greeting */}
                            <div className="flex-1 min-w-0">
                                <h1 style={{
                                    fontSize: 'clamp(20px, 3vw, 28px)',
                                    fontWeight: 700, color: '#fff',
                                    letterSpacing: '-.025em', marginBottom: 4,
                                }}>
                                    {getGreeting()},{' '}
                                    <span style={{ color: currentTheme.primary }}>
                                        {user?.fullName?.split(' ')[0] || 'User'}
                                    </span>
                                </h1>
                                <div className="flex flex-wrap items-center gap-3">
                                    <span style={{ fontSize: 13, color: '#4a5a70' }}>Welcome to Nova Nodes</span>
                                    <span className="cp-mono" style={{
                                        fontSize: 11, color: currentTheme.accent,
                                        background: `${currentTheme.primary}12`,
                                        border: `1px solid ${currentTheme.primary}25`,
                                        padding: '2px 10px', borderRadius: 99,
                                    }}>
                                        {currentTime ? currentTime.toLocaleTimeString() : '--:--:--'}
                                    </span>
                                    <span style={{
                                        fontSize: 11, color: '#4ade80',
                                        background: 'rgba(74,222,128,.1)',
                                        border: '1px solid rgba(74,222,128,.25)',
                                        padding: '2px 10px', borderRadius: 99,
                                        display: 'flex', alignItems: 'center', gap: 5,
                                    }}>
                                        <span style={{
                                            width: 6, height: 6, borderRadius: '50%',
                                            background: '#4ade80', display: 'inline-block',
                                        }}/>
                                        All Systems Online
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* ── Tab bar ── */}
                        <div className="flex overflow-x-auto gap-1 scrollbar-hide pb-0"
                            style={{ borderBottom: `1px solid ${currentTheme.primary}12` }}>
                            {tabs.map((tab, i) => {
                                const active = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        className="cp-tab"
                                        onClick={() => setActiveTab(tab.id)}
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: 7,
                                            padding: '10px 16px',
                                            borderRadius: '10px 10px 0 0',
                                            fontSize: 13, fontWeight: active ? 600 : 500,
                                            whiteSpace: 'nowrap', border: 'none', cursor: 'pointer',
                                            background: active ? `${currentTheme.primary}18` : 'transparent',
                                            color: active ? '#fff' : '#4a5a70',
                                            borderBottom: active ? `2px solid ${currentTheme.primary}` : '2px solid transparent',
                                            transition: 'all .2s ease',
                                            marginBottom: -1,
                                        }}
                                    >
                                        <span style={{ fontSize: 14 }}>{tab.icon}</span>
                                        {tab.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* ── CONTENT ───────────────────────────────────────────────── */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

                    {/* ══ OVERVIEW ════════════════════════════════════════════ */}
                    {activeTab === 'overview' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                            {/* Metric cards */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                                {[
                                    {
                                        label: 'Active Servers', value: activeServers,
                                        sub: `of ${serverList.length} total`, badge: '+12%', badgeGood: true,
                                        pct: serverList.length > 0 ? (activeServers / serverList.length) * 100 : 0,
                                        icon: '🖥️',
                                    },
                                    {
                                        label: 'Total Players', value: totalPlayers,
                                        sub: 'max capacity', badge: '+24%', badgeGood: true,
                                        pct: 75, icon: '👥',
                                    },
                                    {
                                        label: 'Monthly Cost', value: `₹${monthlyCost.toLocaleString()}`,
                                        sub: 'per month', badge: '-5%', badgeGood: false,
                                        pct: 65, icon: '💳',
                                    },
                                    {
                                        label: 'System Health', value: '99.9%',
                                        sub: 'uptime', badge: '+0.1%', badgeGood: true,
                                        pct: 99.9, icon: '💚',
                                    },
                                ].map((m, i) => (
                                    <div key={i} className="cp-stagger cp-card-hover"
                                        style={{
                                            ...card,
                                            padding: '20px 22px',
                                            animationDelay: `${i * 0.07}s`,
                                            ['--cp-primary-30' as any]: `${currentTheme.primary}50`,
                                            ['--cp-glow' as any]: `${currentTheme.primary}20`,
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                                            <div style={{
                                                width: 42, height: 42, borderRadius: 12,
                                                background: `${currentTheme.primary}18`,
                                                border: `1px solid ${currentTheme.primary}30`,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: 18,
                                            }}>
                                                {m.icon}
                                            </div>
                                            <span className="cp-mono" style={{
                                                fontSize: 10, fontWeight: 600,
                                                color: m.badgeGood ? '#4ade80' : '#f87171',
                                                background: m.badgeGood ? 'rgba(74,222,128,.1)' : 'rgba(248,113,113,.1)',
                                                border: m.badgeGood ? '1px solid rgba(74,222,128,.25)' : '1px solid rgba(248,113,113,.25)',
                                                padding: '2px 8px', borderRadius: 99,
                                            }}>
                                                {m.badge}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: 26, fontWeight: 700, color: '#fff', letterSpacing: '-.02em', marginBottom: 2 }}>
                                            {m.value}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#4a5a70', marginBottom: 14 }}>
                                            {m.label} · <span style={{ color: '#2d3a50' }}>{m.sub}</span>
                                        </div>
                                        {/* Progress */}
                                        <div style={{ height: 3, borderRadius: 99, background: 'rgba(255,255,255,.06)' }}>
                                            <div style={{
                                                height: '100%', borderRadius: 99,
                                                width: `${m.pct}%`,
                                                background: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.accent})`,
                                                transition: 'width .8s cubic-bezier(.22,1,.36,1)',
                                            }}/>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Infrastructure Status */}
                            <div className="cp-stagger" style={{ ...card, padding: '24px', animationDelay: '.28s' }}>
                                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 24 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{
                                            width: 38, height: 38, borderRadius: 10,
                                            background: `${currentTheme.primary}18`,
                                            border: `1px solid ${currentTheme.primary}30`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: 18,
                                        }}>📡</div>
                                        <div>
                                            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#fff', marginBottom: 2 }}>
                                                Infrastructure Status
                                            </h3>
                                            <p style={{ fontSize: 12, color: '#4a5a70' }}>Real-time monitoring of all server nodes</p>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <span style={{
                                            fontSize: 11, color: '#4ade80',
                                            background: 'rgba(74,222,128,.1)',
                                            border: '1px solid rgba(74,222,128,.2)',
                                            padding: '4px 12px', borderRadius: 99,
                                            display: 'flex', alignItems: 'center', gap: 6,
                                        }}>
                                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', animation: 'cp-dot-pulse 2s ease-in-out infinite', display: 'inline-block' }}/>
                                            Live Data
                                        </span>
                                        <button onClick={() => window.location.reload()}
                                            style={{
                                                fontSize: 11, color: currentTheme.accent,
                                                background: `${currentTheme.primary}10`,
                                                border: `1px solid ${currentTheme.primary}25`,
                                                padding: '4px 12px', borderRadius: 99,
                                                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                                                transition: 'background .2s',
                                            }}>
                                            ↻ Refresh
                                        </button>
                                        <Link href="/status"
                                            style={{ fontSize: 12, color: currentTheme.accent, textDecoration: 'none', fontWeight: 500 }}>
                                            View Details →
                                        </Link>
                                    </div>
                                </div>

                                {nodesLoading ? (
                                    <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                        <LoadingSpinner size="lg" color="primary" className="mx-auto mb-4" />
                                        <LoadingText text="Loading live node status..." className="text-gray-400" />
                                    </div>
                                ) : liveNodes.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                        <div style={{ fontSize: 36, marginBottom: 12 }}>🌐</div>
                                        <p style={{ color: '#4a5a70', fontSize: 13 }}>No nodes available</p>
                                        <p style={{ color: '#2d3a50', fontSize: 12, marginTop: 4 }}>Check your connection or contact support</p>
                                    </div>
                                ) : (
                                    <>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
                                            {liveNodes.map((node, i) => {
                                                const avail = isNodeAvailable(node.id);
                                                const msg = getNodeStatusMessage(node.id);
                                                const pct = node.maxServers > 0 ? (node.currentServers / node.maxServers) * 100 : 0;
                                                return (
                                                    <div key={node.id}
                                                        className={`cp-stagger cp-card-hover cp-node-${avail ? 'online' : 'offline'}`}
                                                        style={{
                                                            background: avail ? 'rgba(74,222,128,.04)' : 'rgba(248,113,113,.04)',
                                                            border: `1px solid ${avail ? 'rgba(74,222,128,.25)' : 'rgba(248,113,113,.25)'}`,
                                                            borderRadius: 12,
                                                            padding: 16,
                                                            animationDelay: `${i * 0.05}s`,
                                                            transition: 'all .2s ease',
                                                        }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                                                            <span style={{ fontSize: 13, fontWeight: 600, color: '#fff', flex: 1, marginRight: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                {node.name}
                                                            </span>
                                                            <span style={{
                                                                fontSize: 10, fontWeight: 700,
                                                                color: avail ? '#4ade80' : '#f87171',
                                                                background: avail ? 'rgba(74,222,128,.12)' : 'rgba(248,113,113,.12)',
                                                                border: `1px solid ${avail ? 'rgba(74,222,128,.3)' : 'rgba(248,113,113,.3)'}`,
                                                                padding: '2px 8px', borderRadius: 99,
                                                                display: 'flex', alignItems: 'center', gap: 4,
                                                                flexShrink: 0,
                                                            }}>
                                                                <span style={{ width: 5, height: 5, borderRadius: '50%', background: avail ? '#4ade80' : '#f87171', display: 'inline-block', animation: 'cp-dot-pulse 2s ease-in-out infinite' }}/>
                                                                {avail ? 'Online' : 'Offline'}
                                                            </span>
                                                        </div>

                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                                                            {[
                                                                { label: 'Location', val: node.location, mono: false },
                                                                { label: 'Node ID',  val: `#${node.id}`, mono: true },
                                                                { label: 'Servers',  val: `${node.currentServers}/${node.maxServers}`, mono: true },
                                                            ].map(row => (
                                                                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <span style={{ fontSize: 11, color: '#4a5a70' }}>{row.label}</span>
                                                                    <span className={row.mono ? 'cp-mono' : ''}
                                                                        style={{ fontSize: 11, color: '#c8d8e8', fontWeight: row.mono ? 400 : 500 }}>
                                                                        {row.val}
                                                                    </span>
                                                                </div>
                                                            ))}
                                                        </div>

                                                        {avail && (
                                                            <div style={{ marginTop: 12 }}>
                                                                <div style={{ height: 3, borderRadius: 99, background: 'rgba(255,255,255,.06)' }}>
                                                                    <div style={{
                                                                        height: '100%', borderRadius: 99,
                                                                        width: `${pct}%`,
                                                                        background: 'linear-gradient(90deg, #4ade80, #22d3ee)',
                                                                        transition: 'width .6s ease',
                                                                    }}/>
                                                                </div>
                                                                <div style={{ textAlign: 'right', fontSize: 10, color: '#4ade80', marginTop: 4 }}>
                                                                    {Math.round(pct)}% capacity
                                                                </div>
                                                            </div>
                                                        )}

                                                        {!avail && msg && (
                                                            <div style={{
                                                                marginTop: 10, padding: '6px 10px', borderRadius: 8,
                                                                background: 'rgba(248,113,113,.08)',
                                                                border: '1px solid rgba(248,113,113,.2)',
                                                                fontSize: 10, color: '#fca5a5',
                                                            }}>
                                                                ⚠️ {msg}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Summary */}
                                        <div style={{
                                            marginTop: 20, paddingTop: 20,
                                            borderTop: `1px solid ${currentTheme.primary}12`,
                                            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12,
                                        }}>
                                            {[
                                                { label: 'Total Nodes',     val: liveNodes.length,                                       color: '#fff' },
                                                { label: 'Online',          val: liveNodes.filter(n => isNodeAvailable(n.id)).length,    color: '#4ade80' },
                                                { label: 'Active Servers',  val: liveNodes.reduce((s, n) => s + n.currentServers, 0),    color: currentTheme.accent },
                                                { label: 'Max Capacity',    val: liveNodes.reduce((s, n) => s + n.maxServers, 0),         color: currentTheme.primary },
                                            ].map((s, i) => (
                                                <div key={i} style={{ textAlign: 'center' }}>
                                                    <div style={{ fontSize: 22, fontWeight: 700, color: s.color, letterSpacing: '-.02em' }}>{s.val}</div>
                                                    <div style={{ fontSize: 11, color: '#4a5a70', marginTop: 2 }}>{s.label}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Quick Actions + Recent Activity */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                                {/* Quick Actions */}
                                <div className="cp-stagger" style={{ ...card, padding: 24, animationDelay: '.35s' }}>
                                    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span>⚡</span> Quick Actions
                                    </h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                        {[
                                            { icon: '🗄️', label: 'Backups', action: () => console.log('Backups') },
                                            { icon: '📊', label: 'Analytics', action: () => console.log('Analytics') },
                                        ].map((a, i) => (
                                            <button key={i} onClick={a.action}
                                                style={{
                                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                                                    padding: '16px 12px', borderRadius: 12, cursor: 'pointer',
                                                    background: `${currentTheme.primary}08`,
                                                    border: `1px solid ${currentTheme.primary}18`,
                                                    transition: 'all .2s ease',
                                                }}
                                                onMouseEnter={e => {
                                                    (e.currentTarget as HTMLElement).style.background = `${currentTheme.primary}16`;
                                                    (e.currentTarget as HTMLElement).style.borderColor = `${currentTheme.primary}40`;
                                                    (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                                                }}
                                                onMouseLeave={e => {
                                                    (e.currentTarget as HTMLElement).style.background = `${currentTheme.primary}08`;
                                                    (e.currentTarget as HTMLElement).style.borderColor = `${currentTheme.primary}18`;
                                                    (e.currentTarget as HTMLElement).style.transform = '';
                                                }}
                                            >
                                                <span style={{ fontSize: 22 }}>{a.icon}</span>
                                                <span style={{ fontSize: 12, fontWeight: 500, color: '#c8d8e8' }}>{a.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Recent Activity */}
                                <div className="cp-stagger" style={{ ...card, padding: 24, animationDelay: '.42s' }}>
                                    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span>🕐</span> Recent Activity
                                    </h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        {[
                                            { dot: '#4ade80', text: 'Server deployed successfully', time: '2 minutes ago' },
                                            { dot: currentTheme.primary, text: 'Payment processed', time: '1 hour ago' },
                                            { dot: '#facc15', text: 'Backup completed', time: '3 hours ago' },
                                        ].map((item, i) => (
                                            <div key={i} style={{
                                                display: 'flex', alignItems: 'flex-start', gap: 10,
                                                padding: '10px 12px', borderRadius: 10,
                                                background: 'rgba(255,255,255,.03)',
                                                border: '1px solid rgba(255,255,255,.06)',
                                            }}>
                                                <div style={{
                                                    width: 7, height: 7, borderRadius: '50%',
                                                    background: item.dot, marginTop: 4, flexShrink: 0,
                                                    boxShadow: `0 0 6px ${item.dot}`,
                                                }}/>
                                                <div>
                                                    <p style={{ fontSize: 12, color: '#c8d8e8', margin: 0, marginBottom: 2 }}>{item.text}</p>
                                                    <p style={{ fontSize: 10, color: '#4a5a70', margin: 0 }}>{item.time}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ══ SERVERS ═════════════════════════════════════════════ */}
                    {activeTab === 'servers' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            <div>
                                <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-.02em', marginBottom: 4 }}>Your Servers</h2>
                                <p style={{ fontSize: 13, color: '#4a5a70' }}>Manage and monitor your game servers</p>
                            </div>
                            <ServerList />
                        </div>
                    )}

                    {/* ══ ANALYTICS ═══════════════════════════════════════════ */}
                    {activeTab === 'analytics' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            <div>
                                <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-.02em', marginBottom: 4 }}>Analytics</h2>
                                <p style={{ fontSize: 13, color: '#4a5a70' }}>Performance metrics and usage statistics</p>
                            </div>
                            <div style={{ ...card, padding: 48, textAlign: 'center' }}>
                                <div style={{ fontSize: 40, marginBottom: 14 }}>📈</div>
                                <h3 style={{ fontSize: 18, fontWeight: 600, color: '#fff', marginBottom: 8 }}>Analytics Dashboard</h3>
                                <p style={{ fontSize: 13, color: '#4a5a70' }}>Coming soon — Detailed analytics and performance metrics</p>
                            </div>
                        </div>
                    )}

                    {/* ══ BILLING ═════════════════════════════════════════════ */}
                    {activeTab === 'billing' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            <div>
                                <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-.02em', marginBottom: 4 }}>Billing & Invoices</h2>
                                <p style={{ fontSize: 13, color: '#4a5a70' }}>Manage your subscription and view invoices</p>
                            </div>
                            <SimpleUserInvoices />
                        </div>
                    )}

                    {/* ══ SUPPORT ═════════════════════════════════════════════ */}
                    {activeTab === 'support' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            <div>
                                <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-.02em', marginBottom: 4 }}>Support Center</h2>
                                <p style={{ fontSize: 13, color: '#4a5a70' }}>Get help with your servers and account</p>
                            </div>

                            {/* Support cards */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                                {[
                                    { href: '/create-ticket', icon: '🎫', label: 'Create Ticket',  desc: 'Get help from our support team',  accent: currentTheme.primary },
                                    { href: '/support',       icon: '📋', label: 'My Tickets',     desc: 'View and manage your tickets',    accent: '#4ade80' },
                                    { href: '/status',        icon: '📡', label: 'System Status',  desc: 'Check service availability',      accent: '#facc15' },
                                ].map((c, i) => (
                                    <Link key={i} href={c.href} style={{ textDecoration: 'none' }}>
                                        <div style={{
                                            ...card, padding: 20,
                                            display: 'flex', alignItems: 'center', gap: 14,
                                            transition: 'all .2s ease', cursor: 'pointer',
                                        }}
                                            onMouseEnter={e => {
                                                const el = e.currentTarget as HTMLElement;
                                                el.style.borderColor = `${c.accent}40`;
                                                el.style.boxShadow = `0 8px 24px ${c.accent}18`;
                                                el.style.transform = 'translateY(-2px)';
                                            }}
                                            onMouseLeave={e => {
                                                const el = e.currentTarget as HTMLElement;
                                                el.style.borderColor = `${currentTheme.primary}20`;
                                                el.style.boxShadow = 'none';
                                                el.style.transform = '';
                                            }}
                                        >
                                            <div style={{
                                                width: 44, height: 44, borderRadius: 12, fontSize: 20,
                                                background: `${c.accent}15`,
                                                border: `1px solid ${c.accent}30`,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                flexShrink: 0,
                                            }}>
                                                {c.icon}
                                            </div>
                                            <div>
                                                <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', margin: 0, marginBottom: 3 }}>{c.label}</p>
                                                <p style={{ fontSize: 11, color: '#4a5a70', margin: 0 }}>{c.desc}</p>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Support resources */}
                            <div style={{ ...card, padding: 24 }}>
                                <h3 style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 18 }}>Support Resources</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
                                    {[
                                        { heading: '📚 Knowledge Base', items: ['Server Setup Guides', 'Troubleshooting Common Issues', 'Performance Optimization', 'Plugin Installation'] },
                                        { heading: '💬 Contact Options', items: ['🎫 Support Tickets (24/7)', '📧 support@novanodes.com', '💬 Live Chat 9 AM–6 PM EST', '📱 Discord Community'] },
                                    ].map((col, i) => (
                                        <div key={i}>
                                            <h4 style={{ fontSize: 13, fontWeight: 600, color: '#c8d8e8', marginBottom: 10 }}>{col.heading}</h4>
                                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                {col.items.map((item, j) => (
                                                    <li key={j} style={{ fontSize: 12, color: '#4a5a70', paddingLeft: 12, borderLeft: `2px solid ${currentTheme.primary}30` }}>
                                                        {item}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Recent tickets */}
                            <div style={{ ...card, padding: 24 }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                                    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#fff' }}>Recent Support Activity</h3>
                                    <Link href="/support" style={{ fontSize: 12, color: currentTheme.accent, textDecoration: 'none', fontWeight: 500 }}>View All →</Link>
                                </div>
                                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                                    <div style={{ fontSize: 36, marginBottom: 12 }}>🎫</div>
                                    <p style={{ fontSize: 13, color: '#4a5a70', marginBottom: 16 }}>No recent support tickets</p>
                                    <Link href="/create-ticket">
                                        <Button variant="primary" size="sm">
                                            + Create Your First Ticket
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ══ ADMIN ════════════════════════════════════════════════ */}
                    {activeTab === 'admin' && isUserAdmin && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            <div>
                                <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-.02em', marginBottom: 4 }}>Admin Panel</h2>
                                <p style={{ fontSize: 13, color: '#4a5a70' }}>Administrative tools and system management</p>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                                {[
                                    { href: '/admin/invoices', icon: '🧾', label: 'Admin Invoices',   desc: 'Manage all system invoices',     accent: '#4ade80' },
                                    { href: '/admin/tickets',  icon: '🎫', label: 'Admin Tickets',    desc: 'Manage all support tickets',     accent: '#f87171' },
                                    { href: '/admin/nodes',    icon: '🖥️', label: 'Node Management',  desc: 'Configure server nodes',         accent: '#22d3ee' },
                                    { href: '/admin/plans',    icon: '📦', label: 'Plan Management',  desc: 'Manage VPS & Web plans',         accent: currentTheme.primary },
                                    { href: '/admin/users',    icon: '👥', label: 'User Management',  desc: 'View and manage all users',      accent: '#fb923c' },
                                    { href: '/status',         icon: '📡', label: 'System Status',    desc: 'Monitor system health',          accent: '#60a5fa' },
                                ].map((c, i) => (
                                    <Link key={i} href={c.href} style={{ textDecoration: 'none' }}>
                                        <div style={{
                                            ...card, padding: 20,
                                            display: 'flex', alignItems: 'center', gap: 14,
                                            transition: 'all .2s ease',
                                        }}
                                            onMouseEnter={e => {
                                                const el = e.currentTarget as HTMLElement;
                                                el.style.borderColor = `${c.accent}40`;
                                                el.style.boxShadow = `0 8px 24px ${c.accent}18`;
                                                el.style.transform = 'translateY(-2px)';
                                            }}
                                            onMouseLeave={e => {
                                                const el = e.currentTarget as HTMLElement;
                                                el.style.borderColor = `${currentTheme.primary}20`;
                                                el.style.boxShadow = 'none';
                                                el.style.transform = '';
                                            }}
                                        >
                                            <div style={{
                                                width: 44, height: 44, borderRadius: 12, fontSize: 20,
                                                background: `${c.accent}15`,
                                                border: `1px solid ${c.accent}30`,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                flexShrink: 0,
                                            }}>
                                                {c.icon}
                                            </div>
                                            <div>
                                                <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', margin: 0, marginBottom: 3 }}>{c.label}</p>
                                                <p style={{ fontSize: 11, color: '#4a5a70', margin: 0 }}>{c.desc}</p>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Admin status */}
                            <div style={{ ...card, padding: 24 }}>
                                <h3 style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 18 }}>Admin Status</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
                                    <div>
                                        <h4 style={{ fontSize: 13, fontWeight: 600, color: '#c8d8e8', marginBottom: 10 }}>🔐 Access Level</h4>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                                            {[
                                                { dot: '#4ade80', text: 'Admin Access: Granted' },
                                                { dot: currentTheme.primary, text: `Role: ${user?.role || 'Admin'}` },
                                                { dot: currentTheme.accent, text: `Email: ${user?.email}` },
                                            ].map((r, i) => (
                                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#4a5a70' }}>
                                                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: r.dot, flexShrink: 0, boxShadow: `0 0 5px ${r.dot}` }}/>
                                                    {r.text}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 style={{ fontSize: 13, fontWeight: 600, color: '#c8d8e8', marginBottom: 10 }}>⚡ Quick Links</h4>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                            {[
                                                { href: '/admin/tickets',     color: '#f87171', label: 'Manage Support Tickets' },
                                                { href: '/admin/invoices',    color: '#4ade80', label: 'Manage System Invoices' },
                                                { href: '/admin/nodes',       color: '#22d3ee', label: 'Configure Server Nodes' },
                                                { href: '/admin/users',       color: '#fb923c', label: 'Manage Users' },
                                                { href: '/admin-access-demo', color: currentTheme.primary, label: 'Test Admin Access' },
                                            ].map((l, i) => (
                                                <Link key={i} href={l.href} style={{
                                                    fontSize: 12, color: l.color,
                                                    textDecoration: 'none',
                                                    display: 'flex', alignItems: 'center', gap: 6,
                                                    transition: 'opacity .15s',
                                                }}
                                                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '.75'; }}
                                                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
                                                >
                                                    → {l.label}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ══ SETTINGS ════════════════════════════════════════════ */}
                    {activeTab === 'settings' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            <div>
                                <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-.02em', marginBottom: 4 }}>Account Settings</h2>
                                <p style={{ fontSize: 13, color: '#4a5a70' }}>Manage your account preferences and security</p>
                            </div>
                            <div style={{ ...card, padding: 48, textAlign: 'center' }}>
                                <div style={{ fontSize: 40, marginBottom: 14 }}>⚙️</div>
                                <h3 style={{ fontSize: 18, fontWeight: 600, color: '#fff', marginBottom: 8 }}>Settings Panel</h3>
                                <p style={{ fontSize: 13, color: '#4a5a70' }}>Coming soon — Account settings and preferences</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </PageWrapper>
    );
};

export default ClientPage;