'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { RobotProps } from '@/types';
import { animationManager } from '@/utils/animations';
import { cn } from '@/utils/cn';

// Tier calculation helpers
const getTier = (value: number, thresholds: { medium: number; high: number; ultra: number }) => {
    if (value >= thresholds.ultra) return 'ultra';
    if (value >= thresholds.high) return 'high';
    if (value >= thresholds.medium) return 'medium';
    return 'low';
};

const TIER_THRESHOLDS = {
    ram: { medium: 4, high: 8, ultra: 16 },
    cpu: { medium: 4, high: 8, ultra: 12 },
    storage: { medium: 100, high: 250, ultra: 500 },
    players: { medium: 50, high: 150, ultra: 300 }
};

const NovaRobot: React.FC<RobotProps> = ({
    config,
    size = 'md',
    interactive = false,
    showStats = false,
}) => {
    const robotRef = useRef<HTMLDivElement>(null);
    const [isUpgrading, setIsUpgrading] = useState(false);
    const [previousConfig, setPreviousConfig] = useState(config || {
        ram: 2,
        cpu: 2,
        storage: 25,
        players: 20,
        location: 'mumbai'
    });

    // Calculate tiers for each resource
    const tiers = useMemo(() => ({
        ram: getTier(config.ram || 2, TIER_THRESHOLDS.ram),
        cpu: getTier(config.cpu || 2, TIER_THRESHOLDS.cpu),
        storage: getTier(config.storage || 25, TIER_THRESHOLDS.storage),
        players: getTier(config.players || 20, TIER_THRESHOLDS.players)
    }), [config]);

    const sizeClasses = {
        sm: 'w-48 h-56',
        md: 'w-64 h-72',
        lg: 'w-80 h-96',
    };

    useEffect(() => {
        if (!robotRef.current) return;

        // Ensure config has valid values
        const safeConfig = {
            ram: Math.max(0, config.ram || 2),
            cpu: Math.max(0, config.cpu || 2),
            storage: Math.max(0, config.storage || 25),
            players: Math.max(0, config.players || 20),
            location: config.location || 'mumbai'
        };

        // Check if any config value changed to trigger upgrade animation
        const hasUpgrade = Object.keys(safeConfig).some(key =>
            safeConfig[key as keyof typeof safeConfig] !== previousConfig[key as keyof typeof previousConfig]
        );

        if (hasUpgrade) {
            setIsUpgrading(true);
            setTimeout(() => setIsUpgrading(false), 1000);
        }

        const robotState = animationManager.calculateRobotState(safeConfig);
        animationManager.applyRobotAnimations(robotRef.current, robotState);

        setPreviousConfig(safeConfig);
    }, [config, previousConfig]);

    const handleRobotClick = () => {
        if (!interactive || !robotRef.current) return;

        // Trigger celebration animation
        robotRef.current.style.transform = 'scale(1.05)';
        setTimeout(() => {
            if (robotRef.current) {
                robotRef.current.style.transform = 'scale(1)';
            }
        }, 300);

        // Flash eyes
        const eyes = robotRef.current.querySelectorAll('.eye') as NodeListOf<HTMLElement>;
        eyes.forEach(eye => {
            const originalColor = eye.style.backgroundColor;
            eye.style.backgroundColor = '#00ffff';
            setTimeout(() => {
                eye.style.backgroundColor = originalColor;
            }, 500);
        });
    };

    const robotState = animationManager.calculateRobotState(config);
    const powerLevel = Math.max(1, Math.min(10, robotState.powerLevel));

    return (
        <div className="flex flex-col items-center gap-6">
            {/* Robot Container */}
            <div
                ref={robotRef}
                className={cn(
                    'relative animate-robot-float cursor-pointer transition-all duration-500',
                    sizeClasses[size],
                    interactive && 'hover:scale-105',
                    isUpgrading && 'animate-upgrade-pulse'
                )}
                onClick={handleRobotClick}
            >
                {/* Upgrade Effect Overlay */}
                {isUpgrading && (
                    <div className="absolute inset-0 pointer-events-none z-20">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/30 to-secondary-500/30 rounded-full animate-ping" />
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white font-bold text-lg animate-bounce">
                            UPGRADING...
                        </div>
                        {/* Upgrade particles */}
                        <div className="upgrade-particles absolute inset-0">
                            {[...Array(8)].map((_, i) => (
                                <div
                                    key={i}
                                    className="absolute w-2 h-2 bg-accent-400 rounded-full animate-upgrade-particle"
                                    style={{
                                        left: `${20 + (i * 10)}%`,
                                        top: `${30 + (i % 3) * 20}%`,
                                        animationDelay: `${i * 0.1}s`
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Overclocked Mode Effect */}
                {powerLevel >= 9 && (
                    <div className="absolute inset-0 pointer-events-none z-10">
                        <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-full animate-pulse" />
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-red-400 font-bold text-sm animate-bounce">
                            OVERCLOCKED!
                        </div>
                        {/* Heat particles */}
                        <div className="heat-particles absolute inset-0">
                            {[...Array(6)].map((_, i) => (
                                <div
                                    key={i}
                                    className="absolute w-1 h-1 bg-red-400 rounded-full animate-upgrade-particle"
                                    style={{
                                        left: `${25 + (i * 8)}%`,
                                        top: `${20 + (i % 4) * 15}%`,
                                        animationDelay: `${i * 0.2}s`,
                                        animationDuration: '3s'
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Robot Structure - Enhanced Design */}
                <div className="robot-container relative w-full h-full">
                    {/* Location Flag Display */}
                    {robotState.locationEffect && (
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-10">
                            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-3 py-1 flex items-center gap-2">
                                <span className="text-lg">{robotState.locationEffect.flag}</span>
                                <div className="w-2 h-2 rounded-full animate-pulse"
                                    style={{ backgroundColor: robotState.locationEffect.color }} />
                            </div>
                        </div>
                    )}

                    {/* Location Aura Effect */}
                    {robotState.locationEffect && (
                        <div
                            className="absolute inset-0 rounded-full pointer-events-none animate-pulse"
                            style={{
                                background: `radial-gradient(circle, ${robotState.locationEffect.color}20 0%, transparent 70%)`,
                                opacity: robotState.locationEffect.intensity * 0.3
                            }}
                        />
                    )}

                    {/* Antenna - Player Slots */}
                    <div
                        className={cn(
                            "absolute -top-6 left-1/2 transform -translate-x-1/2 z-10 transition-all duration-300",
                            `antenna--${tiers.players}`
                        )}
                        style={{
                            '--antenna-height': `${Math.min(config.players / 10, 20)}px`,
                            '--signal-intensity': (config.players || 20) / 500
                        } as React.CSSProperties}
                    >
                        <div className="w-2 h-2 bg-gray-500 rounded-full mx-auto mb-1" />
                        <div
                            className="w-0.5 bg-gradient-to-t from-gray-500 to-cyan-400 mx-auto transition-all duration-300"
                            style={{ height: `${Math.min((config.players || 20) / 10, 20)}px` }}
                        />
                        <div
                            className={cn(
                                "absolute -top-1 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 rounded-full animate-pulse",
                                tiers.players === 'low' && "border-gray-500",
                                tiers.players === 'medium' && "border-blue-400",
                                tiers.players === 'high' && "border-cyan-400",
                                tiers.players === 'ultra' && "border-cyan-300 shadow-lg shadow-cyan-300/50"
                            )}
                            style={{
                                animationDuration: tiers.players === 'ultra' ? '1s' :
                                    tiers.players === 'high' ? '1.5s' :
                                        tiers.players === 'medium' ? '2s' : '3s'
                            }}
                        />
                    </div>

                    {/* Head */}
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-16 h-12 bg-gradient-to-b from-gray-200 to-gray-300 rounded-t-2xl rounded-b-lg shadow-lg border-2 border-cyan-400 transition-all duration-300">
                        {/* Eyes */}
                        <div className="flex gap-2 justify-center mt-3">
                            <div
                                className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse transition-all duration-300"
                                style={{
                                    boxShadow: `0 0 ${Math.max(8, robotState.coreGlow / 3)}px rgba(6, 182, 212, 0.8)`
                                }}
                            />
                            <div
                                className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse transition-all duration-300"
                                style={{
                                    boxShadow: `0 0 ${Math.max(8, robotState.coreGlow / 3)}px rgba(6, 182, 212, 0.8)`
                                }}
                            />
                        </div>
                    </div>

                    {/* Core/Chest - RAM Power */}
                    <div
                        className={cn(
                            "absolute top-16 left-1/2 transform -translate-x-1/2 w-24 h-20 bg-gradient-to-b from-gray-300 to-gray-400 rounded-2xl shadow-lg border-2 transition-all duration-300",
                            tiers.ram === 'low' && "border-gray-500",
                            tiers.ram === 'medium' && "border-blue-400",
                            tiers.ram === 'high' && "border-cyan-400 shadow-cyan-400/30",
                            tiers.ram === 'ultra' && "border-cyan-300 shadow-lg shadow-cyan-300/50"
                        )}
                    >
                        {/* Core Center */}
                        <div
                            className={cn(
                                "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300",
                                tiers.ram === 'low' && "bg-gradient-to-br from-gray-500 to-gray-600 shadow-gray-500/30",
                                tiers.ram === 'medium' && "bg-gradient-to-br from-blue-400 to-blue-600 shadow-blue-400/50",
                                tiers.ram === 'high' && "bg-gradient-to-br from-cyan-400 to-cyan-600 shadow-cyan-400/70",
                                tiers.ram === 'ultra' && "bg-gradient-to-br from-cyan-300 to-cyan-500 shadow-cyan-300/90"
                            )}
                            style={{
                                width: `${20 + (config.ram || 2) * 1.5}px`,
                                height: `${20 + (config.ram || 2) * 1.5}px`,
                                boxShadow: `0 0 ${robotState.coreGlow}px ${tiers.ram === 'ultra' ? 'rgba(103, 232, 249, 0.9)' :
                                        tiers.ram === 'high' ? 'rgba(6, 182, 212, 0.7)' :
                                            tiers.ram === 'medium' ? 'rgba(59, 130, 246, 0.5)' : 'rgba(107, 114, 128, 0.3)'
                                    }`,
                                animation: `corePulse ${Math.max(0.5, 2 - ((config.ram || 2) / 16))}s infinite`
                            }}
                        />

                        {/* Core Rings */}
                        <div
                            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 border-2 border-cyan-400/30 rounded-full"
                            style={{ animation: 'spin 3s linear infinite' }}
                        />

                        {/* RAM Modules */}
                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                            {[...Array(Math.max(0, Math.min(Math.floor((config.ram || 2) / 2), 8)))].map((_, i) => (
                                <div
                                    key={i}
                                    className={cn(
                                        "w-1 h-2 rounded-sm animate-pulse",
                                        tiers.ram === 'low' && "bg-gray-400",
                                        tiers.ram === 'medium' && "bg-blue-400",
                                        tiers.ram === 'high' && "bg-cyan-400",
                                        tiers.ram === 'ultra' && "bg-cyan-300"
                                    )}
                                    style={{
                                        animationDelay: `${i * 0.3}s`,
                                        opacity: 0.7 + (i * 0.1)
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Arms - CPU Strength */}
                    <div className="absolute top-20 w-full h-16 flex justify-between px-4">
                        {/* Left Arm */}
                        <div
                            className={cn(
                                "bg-gradient-to-b from-gray-300 to-gray-400 rounded-xl shadow-md transition-all duration-300 border-2",
                                tiers.cpu === 'low' && "border-gray-500",
                                tiers.cpu === 'medium' && "border-blue-400",
                                tiers.cpu === 'high' && "border-cyan-400 shadow-cyan-400/30",
                                tiers.cpu === 'ultra' && "border-cyan-300 shadow-lg shadow-cyan-300/50"
                            )}
                            style={{
                                width: `${Math.min((config.cpu || 2) * 4 + 16, 32)}px`,
                                height: `${Math.min((config.cpu || 2) * 4 + 48, 72)}px`,
                                transformOrigin: 'top right',
                                animation: `armFlex 3s infinite`,
                                '--arm-strength': (config.cpu || 2) / 16
                            } as React.CSSProperties}
                        >
                            <div className="w-full h-3/5 bg-gradient-to-b from-gray-400 to-cyan-400 rounded-lg mb-1" />
                            <div className="w-4/5 h-3 bg-cyan-400 rounded-full mx-auto shadow-glow" />
                        </div>

                        {/* Right Arm */}
                        <div
                            className={cn(
                                "bg-gradient-to-b from-gray-300 to-gray-400 rounded-xl shadow-md transition-all duration-300 border-2",
                                tiers.cpu === 'low' && "border-gray-500",
                                tiers.cpu === 'medium' && "border-blue-400",
                                tiers.cpu === 'high' && "border-cyan-400 shadow-cyan-400/30",
                                tiers.cpu === 'ultra' && "border-cyan-300 shadow-lg shadow-cyan-300/50"
                            )}
                            style={{
                                width: `${Math.min((config.cpu || 2) * 4 + 16, 32)}px`,
                                height: `${Math.min((config.cpu || 2) * 4 + 48, 72)}px`,
                                transformOrigin: 'top left',
                                animation: `armFlex 3s infinite reverse`,
                                '--arm-strength': (config.cpu || 2) / 16
                            } as React.CSSProperties}
                        >
                            <div className="w-full h-3/5 bg-gradient-to-b from-gray-400 to-cyan-400 rounded-lg mb-1" />
                            <div className="w-4/5 h-3 bg-cyan-400 rounded-full mx-auto shadow-glow" />
                        </div>
                    </div>

                    {/* Backpack - Storage */}
                    <div
                        className={cn(
                            "absolute top-16 -right-8 bg-gradient-to-b from-gray-600 to-gray-700 rounded-lg shadow-md transition-all duration-300 border-2",
                            tiers.storage === 'low' && "border-gray-500",
                            tiers.storage === 'medium' && "border-purple-400",
                            tiers.storage === 'high' && "border-purple-300 shadow-purple-300/30",
                            tiers.storage === 'ultra' && "border-purple-200 shadow-lg shadow-purple-200/50"
                        )}
                        style={{
                            width: `${Math.min((config.storage || 25) / 10 + 24, 48)}px`,
                            height: `${Math.min((config.storage || 25) / 8 + 32, 64)}px`
                        }}
                    >
                        {/* Main compartment */}
                        <div className="w-full h-3/4 bg-gradient-to-b from-gray-500 to-purple-400 rounded-lg mb-1" />

                        {/* Storage level indicators */}
                        <div className="absolute inset-1 flex flex-col justify-end gap-0.5">
                            {[...Array(Math.max(0, Math.min(Math.floor((config.storage || 25) / 100), 10)))].map((_, i) => (
                                <div
                                    key={i}
                                    className={cn(
                                        "w-full h-0.5 rounded-sm animate-pulse",
                                        tiers.storage === 'low' && "bg-gray-400",
                                        tiers.storage === 'medium' && "bg-purple-400",
                                        tiers.storage === 'high' && "bg-purple-300",
                                        tiers.storage === 'ultra' && "bg-purple-200"
                                    )}
                                    style={{
                                        animationDelay: `${i * 0.1}s`,
                                        opacity: 0.6 + (i * 0.04)
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Base/Legs */}
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
                        <div className="w-6 h-8 bg-gradient-to-b from-gray-300 to-gray-400 rounded-b-lg border-2 border-cyan-400" />
                        <div className="w-6 h-8 bg-gradient-to-b from-gray-300 to-gray-400 rounded-b-lg border-2 border-cyan-400" />
                    </div>

                    {/* Power level indicators on base */}
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
                        {[...Array(Math.max(0, Math.min(powerLevel, 10)))].map((_, i) => (
                            <div
                                key={i}
                                className="w-1 h-1 rounded-full animate-pulse"
                                style={{
                                    backgroundColor: i < 3 ? '#10b981' : i < 7 ? '#f59e0b' : '#ef4444',
                                    animationDelay: `${i * 0.1}s`
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* Enhanced Glow Effect */}
                <div
                    className="robot-glow absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-radial from-primary-500/20 to-transparent rounded-full animate-pulse-glow pointer-events-none transition-all duration-500"
                    style={{
                        width: `${384 + robotState.overallGlow * 100}px`,
                        height: `${384 + robotState.overallGlow * 100}px`,
                        opacity: robotState.overallGlow
                    }}
                />

                {/* Shadow */}
                <div className="robot-shadow absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-black/20 rounded-full blur-sm" />
            </div>

            {/* Enhanced Stats Panel */}
            {showStats && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 w-full max-w-64">
                    <div className="text-center mb-4">
                        <span className="block text-sm text-gray-400 mb-2 font-medium">Power Level</span>
                        <div className="relative h-3 bg-white/10 rounded-full overflow-hidden mb-2">
                            <div
                                className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-500"
                                style={{ width: `${(powerLevel / 10) * 100}%` }}
                            />
                            {/* Power level indicator */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-xs font-bold text-white drop-shadow-lg">
                                    {powerLevel}/10
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-2xl font-bold text-white">{powerLevel}/10</span>
                            {powerLevel >= 8 && (
                                <div className="flex gap-1">
                                    <div className="w-1 h-1 bg-yellow-400 rounded-full animate-pulse" />
                                    <div className="w-1 h-1 bg-orange-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                                    <div className="w-1 h-1 bg-red-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Component Stats */}
                        <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-white/5 rounded-lg p-2 text-center transition-all duration-300 hover:bg-white/10">
                            <div className="text-green-400 font-semibold flex items-center justify-center gap-1">
                                <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse" />
                                {config.ram}GB
                            </div>
                            <div className="text-gray-400">RAM</div>
                            <div className="w-full h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                                <div
                                    className="h-full bg-green-400 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min((config.ram / 32) * 100, 100)}%` }}
                                />
                            </div>
                        </div>
                        <div className="bg-[rgba(255,255,255,0.05)] rounded-lg p-2 text-center transition-all duration-300 hover:bg-[rgba(255,255,255,0.10)]">
                            <div className="text-blue-400 font-semibold flex items-center justify-center gap-1">
                                <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse" />
                                {config.cpu}
                            </div>
                            <div className="text-gray-400">CPU</div>
                            <div className="w-full h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                                <div
                                    className="h-full bg-blue-400 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min((config.cpu / 16) * 100, 100)}%` }}
                                />
                            </div>
                        </div>
                        <div className="bg-[rgba(255,255,255,0.05)] rounded-lg p-2 text-center transition-all duration-300 hover:bg-[rgba(255,255,255,0.10)]">
                            <div className="text-purple-400 font-semibold flex items-center justify-center gap-1">
                                <div className="w-1 h-1 bg-purple-400 rounded-full animate-pulse" />
                                {config.storage}GB
                            </div>
                            <div className="text-gray-400">Storage</div>
                            <div className="w-full h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                                <div
                                    className="h-full bg-purple-400 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min((config.storage / 1000) * 100, 100)}%` }}
                                />
                            </div>
                        </div>
                        <div className="bg-[rgba(255,255,255,0.05)] rounded-lg p-2 text-center transition-all duration-300 hover:bg-[rgba(255,255,255,0.10)]">
                            <div className="text-yellow-400 font-semibold flex items-center justify-center gap-1">
                                <div className="w-1 h-1 bg-yellow-400 rounded-full animate-pulse" />
                                {config.players}
                            </div>
                            <div className="text-gray-400">Players</div>
                            <div className="w-full h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                                <div
                                    className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min((config.players / 500) * 100, 100)}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Performance Status */}
                    <div className="mt-4 pt-3 border-t border-white/10">
                        <div className="flex items-center justify-between text-xs mb-2">
                            <span className="text-gray-400">Performance</span>
                            <span className={cn(
                                "font-semibold",
                                powerLevel >= 8 ? "text-red-400" :
                                    powerLevel >= 6 ? "text-yellow-400" :
                                        powerLevel >= 4 ? "text-blue-400" : "text-green-400"
                            )}>
                                {powerLevel >= 8 ? "MAXIMUM" :
                                    powerLevel >= 6 ? "HIGH" :
                                        powerLevel >= 4 ? "MEDIUM" : "OPTIMAL"}
                            </span>
                        </div>

                        {/* Location Info */}
                        {robotState.locationEffect && (
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-400">Location</span>
                                <div className="flex items-center gap-1">
                                    <span>{robotState.locationEffect.flag}</span>
                                    <div
                                        className="w-2 h-2 rounded-full animate-pulse"
                                        style={{ backgroundColor: robotState.locationEffect.color }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NovaRobot;