'use client';

import React, { useMemo } from 'react';
import { ServerConfig } from '@/types';

interface MechaNovaRobotProps {
    config: ServerConfig;
    size?: 'sm' | 'md' | 'lg';
    interactive?: boolean;
    showStats?: boolean;
}

// Tier calculation helpers
type TierLevel = 'low' | 'medium' | 'high' | 'ultra';

const getTier = (value: number, thresholds: { medium: number; high: number; ultra: number }): TierLevel => {
    if (value >= thresholds.ultra) return 'ultra';
    if (value >= thresholds.high) return 'high';
    if (value >= thresholds.medium) return 'medium';
    return 'low';
};

const TIER_THRESHOLDS = {
    ram: { medium: 8, high: 16, ultra: 24 },
    cpu: { medium: 4, high: 8, ultra: 12 },
    storage: { medium: 100, high: 250, ultra: 500 },
    players: { medium: 50, high: 150, ultra: 300 }
};

// Iron Man inspired color scheme
const TIER_COLORS: Record<TierLevel, string> = {
    low: 'rgb(59, 130, 246)', // blue-500 - arc reactor blue
    medium: 'rgb(34, 197, 94)', // green-500 - charging green
    high: 'rgb(249, 115, 22)', // orange-500 - power orange
    ultra: 'rgb(251, 191, 36)' // amber-400 - maximum gold
};

const TIER_GLOW: Record<TierLevel, string> = {
    low: '0 0 20px rgba(59, 130, 246, 0.6), 0 0 40px rgba(59, 130, 246, 0.3)',
    medium: '0 0 25px rgba(34, 197, 94, 0.7), 0 0 50px rgba(34, 197, 94, 0.4)',
    high: '0 0 30px rgba(249, 115, 22, 0.8), 0 0 60px rgba(249, 115, 22, 0.5)',
    ultra: '0 0 40px rgba(251, 191, 36, 0.9), 0 0 80px rgba(251, 191, 36, 0.6), 0 0 120px rgba(251, 191, 36, 0.3)'
};

const MechaNovaRobot: React.FC<MechaNovaRobotProps> = ({
    config,
    size = 'md',
    interactive = false,
    showStats = false
}) => {
    // Calculate tiers for each resource
    const tiers = useMemo(() => ({
        ram: getTier(config.ram, TIER_THRESHOLDS.ram),
        cpu: getTier(config.cpu, TIER_THRESHOLDS.cpu),
        storage: getTier(config.storage, TIER_THRESHOLDS.storage),
        players: getTier(config.players, TIER_THRESHOLDS.players)
    }), [config]);

    // Calculate overall power level and dominant tier
    const powerLevel = useMemo(() => {
        const ramScore = (config.ram / 32) * 25;
        const cpuScore = (config.cpu / 16) * 25;
        const storageScore = (config.storage / 1000) * 25;
        const playersScore = (config.players / 500) * 25;
        return Math.round(ramScore + cpuScore + storageScore + playersScore);
    }, [config]);

    // Get dominant tier for overall robot appearance
    const dominantTier = useMemo(() => {
        const tierValues = Object.values(tiers);
        if (tierValues.includes('ultra')) return 'ultra';
        if (tierValues.includes('high')) return 'high';
        if (tierValues.includes('medium')) return 'medium';
        return 'low';
    }, [tiers]);

    // Size classes
    const sizeClasses = {
        sm: 'w-64 h-80',
        md: 'w-80 h-96',
        lg: 'w-96 h-[28rem]'
    };

    return (
        <div className={`robot-container relative ${sizeClasses[size]} mx-auto`}>
            {/* Dashboard Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 rounded-2xl overflow-hidden border border-slate-700/50">
                {/* Grid Pattern */}
                <div 
                    className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: `
                            linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
                        `,
                        backgroundSize: '24px 24px'
                    }}
                />
                
                {/* Corner UI Elements */}
                <div className="absolute top-4 left-4 text-xs text-slate-400 font-mono">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
                        <span>RAM</span>
                    </div>
                    <div className="w-8 h-1 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                                width: `${Math.min((config.ram / 32) * 100, 100)}%`,
                                backgroundColor: TIER_COLORS[tiers.ram],
                                boxShadow: `0 0 8px ${TIER_COLORS[tiers.ram]}50`
                            }}
                        />
                    </div>
                </div>

                <div className="absolute top-4 right-4 text-xs text-slate-400 font-mono text-right">
                    <div className="flex items-center gap-2 mb-1 justify-end">
                        <span>STORAGE</span>
                        <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
                    </div>
                    <div className="w-8 h-1 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                                width: `${Math.min((config.storage / 1000) * 100, 100)}%`,
                                backgroundColor: TIER_COLORS[tiers.storage],
                                boxShadow: `0 0 8px ${TIER_COLORS[tiers.storage]}50`
                            }}
                        />
                    </div>
                </div>

                <div className="absolute bottom-16 left-4 text-xs text-slate-400 font-mono">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
                        <span>CPU</span>
                    </div>
                    <div className="w-8 h-1 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                                width: `${Math.min((config.cpu / 16) * 100, 100)}%`,
                                backgroundColor: TIER_COLORS[tiers.cpu],
                                boxShadow: `0 0 8px ${TIER_COLORS[tiers.cpu]}50`
                            }}
                        />
                    </div>
                </div>

                <div className="absolute bottom-16 right-4 text-xs text-slate-400 font-mono text-right">
                    <div className="flex items-center gap-2 mb-1 justify-end">
                        <span>PLAYERS</span>
                        <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
                    </div>
                    <div className="w-8 h-1 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                                width: `${Math.min((config.players / 500) * 100, 100)}%`,
                                backgroundColor: TIER_COLORS[tiers.players],
                                boxShadow: `0 0 8px ${TIER_COLORS[tiers.players]}50`
                            }}
                        />
                    </div>
                </div>

                {/* Power Mode Indicator */}
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-xs text-slate-400 font-mono text-center">
                    <div className="text-slate-500 mb-1">
                        {dominantTier === 'ultra' ? 'MAXIMUM POWER' : 
                         dominantTier === 'high' ? 'HIGH POWER MODE' :
                         dominantTier === 'medium' ? 'STANDARD MODE' : 'LOW POWER MODE'}
                    </div>
                </div>

                {/* Bottom Status Bar */}
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center text-xs text-slate-400 font-mono">
                    <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                            {Array.from({ length: 3 }).map((_, i) => (
                                <div 
                                    key={i}
                                    className="w-1 h-1 rounded-full animate-pulse"
                                    style={{
                                        backgroundColor: powerLevel > 30 ? TIER_COLORS[dominantTier] : 'rgb(71, 85, 105)',
                                        animationDelay: `${i * 0.3}s`
                                    }}
                                />
                            ))}
                        </div>
                        <span>SYSTEM STATUS</span>
                    </div>
                    
                    <div className="text-center">
                        <div className="text-slate-500">ENERGY LEVEL: {powerLevel}%</div>
                        <div className="w-16 h-1 bg-slate-700 rounded-full overflow-hidden mt-1">
                            <div 
                                className="h-full rounded-full transition-all duration-1000"
                                style={{
                                    width: `${powerLevel}%`,
                                    backgroundColor: TIER_COLORS[dominantTier],
                                    boxShadow: `0 0 8px ${TIER_COLORS[dominantTier]}50`
                                }}
                            />
                        </div>
                    </div>

                    <div className="text-right">
                        <span>{dominantTier === 'low' ? 'STANDBY MODE' : 'ACTIVE'}</span>
                        <div className="flex gap-1 justify-end mt-1">
                            {Array.from({ length: 3 }).map((_, i) => (
                                <div key={i} className="w-1 h-1 bg-slate-600 rounded-full" />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Iron Man Style Robot */}
            <div className="relative w-full h-full flex flex-col items-center justify-center p-8">

                {/* Head - Sleek Helmet Design */}
                <div className="relative mb-6">
                    <div className="w-20 h-16 relative">
                        {/* Main Helmet */}
                        <div className="w-full h-full bg-gradient-to-b from-slate-600 to-slate-800 rounded-t-2xl rounded-b-lg relative overflow-hidden border border-slate-500/50">
                            {/* Helmet Glow */}
                            <div 
                                className="absolute inset-0 rounded-t-2xl rounded-b-lg transition-all duration-500"
                                style={{
                                    background: `linear-gradient(135deg, ${TIER_COLORS[dominantTier]}15, transparent 60%)`,
                                }}
                            />
                            
                            {/* Face Plate */}
                            <div className="absolute inset-2 bg-gradient-to-b from-slate-700 to-slate-900 rounded-t-xl rounded-b-md">
                                {/* Eye Slits */}
                                <div className="absolute top-3 left-2 right-2 flex justify-between">
                                    <div 
                                        className="w-4 h-2 rounded-full transition-all duration-300"
                                        style={{
                                            backgroundColor: TIER_COLORS[dominantTier],
                                            boxShadow: TIER_GLOW[dominantTier],
                                            animation: 'pulse 2s infinite'
                                        }}
                                    />
                                    <div 
                                        className="w-4 h-2 rounded-full transition-all duration-300"
                                        style={{
                                            backgroundColor: TIER_COLORS[dominantTier],
                                            boxShadow: TIER_GLOW[dominantTier],
                                            animation: 'pulse 2s infinite 0.5s'
                                        }}
                                    />
                                </div>

                                {/* Mouth Vent */}
                                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2">
                                    <div className="w-6 h-1 bg-slate-600 rounded-full" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Arc Reactor - Central Power Core */}
                <div className="relative mb-8">
                    <div className="w-32 h-32 relative">
                        {/* Outer Housing */}
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-600 to-slate-800 rounded-full border-2 border-slate-500/50">
                            {/* Housing Glow */}
                            <div 
                                className="absolute inset-0 rounded-full transition-all duration-1000"
                                style={{
                                    background: `radial-gradient(circle, ${TIER_COLORS[dominantTier]}20 0%, transparent 70%)`,
                                    boxShadow: `inset 0 0 30px ${TIER_COLORS[dominantTier]}30`
                                }}
                            />
                        </div>

                        {/* Rotating Outer Ring */}
                        <div 
                            className="absolute inset-4 border-2 rounded-full transition-all duration-1000 animate-spin"
                            style={{
                                borderColor: TIER_COLORS[dominantTier],
                                opacity: 0.6,
                                animationDuration: dominantTier === 'ultra' ? '4s' : 
                                                 dominantTier === 'high' ? '6s' :
                                                 dominantTier === 'medium' ? '8s' : '12s'
                            }}
                        >
                            {/* Ring Segments */}
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="absolute w-2 h-2 rounded-full"
                                    style={{
                                        backgroundColor: TIER_COLORS[dominantTier],
                                        top: '50%',
                                        left: '50%',
                                        transform: `translate(-50%, -50%) rotate(${i * 45}deg) translateY(-40px)`,
                                        boxShadow: `0 0 8px ${TIER_COLORS[dominantTier]}`,
                                        opacity: 0.8
                                    }}
                                />
                            ))}
                        </div>

                        {/* Inner Core */}
                        <div 
                            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full transition-all duration-500"
                            style={{
                                background: `radial-gradient(circle, ${TIER_COLORS[dominantTier]} 0%, ${TIER_COLORS[dominantTier]}80 40%, transparent 100%)`,
                                boxShadow: TIER_GLOW[dominantTier],
                                animation: 'pulse 1.5s infinite'
                            }}
                        >
                            {/* Core Center */}
                            <div 
                                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full"
                                style={{
                                    backgroundColor: TIER_COLORS[dominantTier],
                                    boxShadow: `0 0 20px ${TIER_COLORS[dominantTier]}, inset 0 0 10px ${TIER_COLORS[dominantTier]}80`
                                }}
                            />

                            {/* Inner Ring Details */}
                            <div 
                                className="absolute inset-2 border rounded-full animate-spin"
                                style={{
                                    borderColor: TIER_COLORS[dominantTier],
                                    opacity: 0.4,
                                    animationDuration: '3s',
                                    animationDirection: 'reverse'
                                }}
                            />
                        </div>

                        {/* Power Conduits */}
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div
                                key={i}
                                className="absolute w-1 bg-gradient-to-t from-transparent via-slate-500 to-transparent"
                                style={{
                                    height: '40%',
                                    top: '30%',
                                    left: '50%',
                                    transformOrigin: 'bottom center',
                                    transform: `translateX(-50%) rotate(${i * 90}deg)`,
                                    opacity: 0.6
                                }}
                            />
                        ))}

                        {/* Ultra Tier Energy Rings */}
                        {dominantTier === 'ultra' && (
                            <>
                                {Array.from({ length: 3 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="absolute border-2 rounded-full animate-ping"
                                        style={{
                                            width: `${120 + i * 20}px`,
                                            height: `${120 + i * 20}px`,
                                            top: '50%',
                                            left: '50%',
                                            transform: 'translate(-50%, -50%)',
                                            borderColor: TIER_COLORS.ultra,
                                            opacity: 0.3 - i * 0.1,
                                            animationDelay: `${i * 0.5}s`,
                                            animationDuration: '2s'
                                        }}
                                    />
                                ))}
                            </>
                        )}
                    </div>
                </div>

                {/* Chest Armor Plates */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-8">
                    <div className="w-24 h-12 bg-gradient-to-b from-slate-600 to-slate-800 rounded-lg relative overflow-hidden border border-slate-500/50">
                        <div 
                            className="absolute inset-0 rounded-lg transition-all duration-500"
                            style={{
                                background: `linear-gradient(180deg, ${TIER_COLORS[tiers.ram]}15, transparent 70%)`,
                            }}
                        />
                        
                        {/* Chest Details */}
                        <div className="absolute inset-2 flex items-center justify-center">
                            <div className="flex gap-1">
                                {Array.from({ length: Math.min(Math.floor(config.ram / 4) + 2, 6) }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="w-1 h-6 rounded-full transition-all duration-300"
                                        style={{
                                            backgroundColor: TIER_COLORS[tiers.ram],
                                            opacity: 0.7,
                                            animation: `pulse ${2 + i * 0.2}s infinite`
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Shoulder Armor */}
                <div className="absolute top-1/3 left-0 right-0 flex justify-between px-6">
                    {/* Left Shoulder */}
                    <div className="w-12 h-16 bg-gradient-to-b from-slate-600 to-slate-800 rounded-xl relative overflow-hidden border border-slate-500/50 transform -rotate-12">
                        <div 
                            className="absolute inset-0 rounded-xl transition-all duration-500"
                            style={{
                                background: `linear-gradient(135deg, ${TIER_COLORS[tiers.cpu]}20, transparent 60%)`,
                            }}
                        />
                        
                        {/* Shoulder Details */}
                        {Array.from({ length: Math.min(Math.floor(config.cpu / 2) + 1, 4) }).map((_, i) => (
                            <div
                                key={i}
                                className="absolute left-2 right-2 h-0.5 rounded-full transition-all duration-300"
                                style={{
                                    backgroundColor: TIER_COLORS[tiers.cpu],
                                    top: `${25 + i * 15}%`,
                                    opacity: 0.8,
                                    animation: `pulse ${1.5 + i * 0.3}s infinite`
                                }}
                            />
                        ))}
                    </div>

                    {/* Right Shoulder */}
                    <div className="w-12 h-16 bg-gradient-to-b from-slate-600 to-slate-800 rounded-xl relative overflow-hidden border border-slate-500/50 transform rotate-12">
                        <div 
                            className="absolute inset-0 rounded-xl transition-all duration-500"
                            style={{
                                background: `linear-gradient(135deg, ${TIER_COLORS[tiers.cpu]}20, transparent 60%)`,
                            }}
                        />
                        
                        {/* Shoulder Details */}
                        {Array.from({ length: Math.min(Math.floor(config.cpu / 2) + 1, 4) }).map((_, i) => (
                            <div
                                key={i}
                                className="absolute left-2 right-2 h-0.5 rounded-full transition-all duration-300"
                                style={{
                                    backgroundColor: TIER_COLORS[tiers.cpu],
                                    top: `${25 + i * 15}%`,
                                    opacity: 0.8,
                                    animation: `pulse ${1.5 + i * 0.3}s infinite ${i * 0.2}s`
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* Leg Armor/Base */}
                <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2">
                    <div className="w-28 h-8 bg-gradient-to-r from-slate-600 to-slate-800 rounded-xl relative overflow-hidden border border-slate-500/50">
                        <div 
                            className="absolute inset-0 rounded-xl transition-all duration-500"
                            style={{
                                background: `linear-gradient(90deg, ${TIER_COLORS[tiers.storage]}15, ${TIER_COLORS[tiers.players]}15)`,
                            }}
                        />
                        
                        {/* Base Details */}
                        <div className="absolute inset-2 flex justify-between items-center">
                            {/* Storage Indicators */}
                            <div className="flex gap-0.5">
                                {Array.from({ length: Math.min(Math.floor(config.storage / 100) + 1, 4) }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="w-1 h-3 rounded-full transition-all duration-300"
                                        style={{
                                            backgroundColor: TIER_COLORS[tiers.storage],
                                            opacity: 0.8,
                                            animation: `pulse ${2 + i * 0.2}s infinite`
                                        }}
                                    />
                                ))}
                            </div>

                            {/* Players Indicators */}
                            <div className="flex gap-0.5">
                                {Array.from({ length: Math.min(Math.floor(config.players / 50) + 1, 4) }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="w-1 h-3 rounded-full transition-all duration-300"
                                        style={{
                                            backgroundColor: TIER_COLORS[tiers.players],
                                            opacity: 0.8,
                                            animation: `pulse ${2.5 + i * 0.15}s infinite`
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Ultra Tier Maximum Power Effects */}
                {dominantTier === 'ultra' && (
                    <div className="absolute inset-0 pointer-events-none">
                        {/* Golden Aura */}
                        <div
                            className="absolute inset-0 rounded-2xl opacity-30 animate-pulse"
                            style={{
                                background: `radial-gradient(circle, ${TIER_COLORS.ultra} 0%, transparent 60%)`,
                                filter: 'blur(60px)',
                                animationDuration: '2s'
                            }}
                        />
                        
                        {/* Energy Particles */}
                        {Array.from({ length: 12 }).map((_, i) => (
                            <div
                                key={i}
                                className="absolute w-1 h-1 rounded-full animate-ping"
                                style={{
                                    backgroundColor: TIER_COLORS.ultra,
                                    top: `${15 + Math.random() * 70}%`,
                                    left: `${15 + Math.random() * 70}%`,
                                    animationDelay: `${Math.random() * 3}s`,
                                    animationDuration: '1.5s',
                                    boxShadow: `0 0 4px ${TIER_COLORS.ultra}`
                                }}
                            />
                        ))}

                        {/* Power Surge Lines */}
                                                <svg className="absolute inset-0 w-full h-full">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <path
                                    key={i}
                                    d={`M ${20 + i * 10}% 5% Q 50% ${30 + i * 8}% ${80 - i * 10}% 95%`}
                                    stroke={TIER_COLORS.ultra}
                                    strokeWidth="1"
                                    fill="none"
                                    opacity="0.4"
                                    className="animate-pulse"
                                    style={{
                                        animationDelay: `${i * 0.3}s`,
                                        filter: `drop-shadow(0 0 6px ${TIER_COLORS.ultra})`
                                    }}
                                />
                            ))}
                        </svg>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MechaNovaRobot;
