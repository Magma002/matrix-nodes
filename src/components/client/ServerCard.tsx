'use client';

import React, { useState, useEffect } from 'react';
import { Server } from '@/types';
import Button from '@/components/ui/Button';
import { cn } from '@/utils/cn';

interface ServerCardProps {
    server: Server;
    onUpdate?: () => void;
    lifecycleInfo?: {
        expiresAt: number;
        status: 'active' | 'suspended' | 'deleted';
        daysRemaining: number;
        suspendedAt?: number;
        deleteAt?: number;
    };
    onRenew?: (serverId: string) => void;
}

// Calculate renewal price based on server config
const calculateRenewalPrice = (server: Server): number => {
    // First check if server has stored monthly price
    if (server?.monthlyPrice && server.monthlyPrice > 0) {
        return server.monthlyPrice;
    }
    if (server?.price && server.price > 0) {
        return server.price;
    }
    if (server?.config) {
        const { ram = 4, cpu = 2, storage = 50, backup = 3, allocation = 1 } = server.config;

        // Get node-based RAM pricing
        const nodeId = server.node?.id?.toString() || '1';
        const ramPricePerGB = nodeId === '3' ? 70 : nodeId === '2' ? 60 : 50;

        // Calculate using the same formula as pricing.ts
        const ramCost = ram * ramPricePerGB;
        const cpuCost = cpu * 60;
        const storageCost = storage * 20;
        const backupCost = backup * 10;
        const allocationCost = allocation * 20;

        return ramCost + cpuCost + storageCost + backupCost + allocationCost;
    }
    return 299; // Default fallback
};

const ServerCard: React.FC<ServerCardProps> = ({ server, onUpdate, lifecycleInfo, onRenew }) => {
    const [countdown, setCountdown] = useState<string>('');
    const [isRenewing, setIsRenewing] = useState(false);

    // Calculate renewal price
    const renewalPrice = calculateRenewalPrice(server);

    // Calculate lifecycle status
    const getLifecycleStatus = () => {
        if (!lifecycleInfo) {
            // Fallback: calculate from server.expiry if available
            if (server.expiry) {
                const now = Date.now();
                const daysRemaining = Math.ceil((server.expiry - now) / (24 * 60 * 60 * 1000));
                if (daysRemaining <= 0) return 'expired';
                if (daysRemaining <= 5) return 'expiring_soon';
                return 'active';
            }
            return 'unknown';
        }

        if (lifecycleInfo.status === 'suspended') return 'suspended';
        if (lifecycleInfo.status === 'deleted') return 'deleted';
        if (lifecycleInfo.daysRemaining <= 0) return 'expired';
        if (lifecycleInfo.daysRemaining <= 5) return 'expiring_soon';
        return 'active';
    };

    const lifecycleStatus = getLifecycleStatus();

    // Update countdown timer
    useEffect(() => {
        const updateCountdown = () => {
            const targetDate = lifecycleInfo?.status === 'suspended'
                ? lifecycleInfo.deleteAt
                : (lifecycleInfo?.expiresAt || server.expiry);

            if (!targetDate) {
                setCountdown('');
                return;
            }

            const diff = targetDate - Date.now();

            if (diff <= 0) {
                setCountdown(lifecycleInfo?.status === 'suspended' ? 'Deletion imminent' : 'Expired');
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            if (days > 0) {
                setCountdown(`${days}d ${hours}h`);
            } else if (hours > 0) {
                setCountdown(`${hours}h ${minutes}m`);
            } else {
                setCountdown(`${minutes}m`);
            }
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 60000);
        return () => clearInterval(interval);
    }, [lifecycleInfo, server.expiry]);

    const getStatusColor = (status: string | undefined | null) => {
        switch (status) {
            case 'active':
                return 'text-green-400 bg-green-400/20 border-green-400/30';
            case 'installing':
                return 'text-yellow-400 bg-yellow-400/20 border-yellow-400/30';
            case 'stopped':
                return 'text-gray-400 bg-gray-400/20 border-gray-400/30';
            case 'suspended':
                return 'text-orange-400 bg-orange-400/20 border-orange-400/30';
            case 'error':
                return 'text-red-400 bg-red-400/20 border-red-400/30';
            case 'unknown':
            default:
                return 'text-gray-400 bg-gray-400/20 border-gray-400/30';
        }
    };

    const getStatusIcon = (status: string | undefined | null) => {
        switch (status) {
            case 'active':
                return 'fas fa-play-circle';
            case 'installing':
                return 'fas fa-spinner fa-spin';
            case 'stopped':
                return 'fas fa-stop-circle';
            case 'suspended':
                return 'fas fa-pause-circle';
            case 'error':
                return 'fas fa-exclamation-triangle';
            case 'unknown':
            default:
                return 'fas fa-question-circle';
        }
    };

    const getLifecycleBadgeColor = () => {
        switch (lifecycleStatus) {
            case 'active':
                return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'expiring_soon':
                return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
            case 'expired':
            case 'suspended':
                return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
            case 'deleted':
                return 'bg-red-500/20 text-red-400 border-red-500/30';
            default:
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
        }
    };

    const getLifecycleLabel = () => {
        switch (lifecycleStatus) {
            case 'active':
                return 'ACTIVE';
            case 'expiring_soon':
                return 'EXPIRING SOON';
            case 'expired':
                return 'EXPIRED';
            case 'suspended':
                return 'SUSPENDED';
            case 'deleted':
                return 'DELETED';
            default:
                return '';
        }
    };

    const handleGoToPanel = () => {
        window.open('https://portal.novanodes.space', '_blank');
    };

    const handleRenew = async () => {
        if (!onRenew || isRenewing) return;
        setIsRenewing(true);
        try {
            await onRenew(server.id);
            onUpdate?.();
        } finally {
            setIsRenewing(false);
        }
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const expiryDate = lifecycleInfo?.expiresAt || server.expiry;
    const daysRemaining = lifecycleInfo?.daysRemaining ??
        (expiryDate ? Math.ceil((expiryDate - Date.now()) / (24 * 60 * 60 * 1000)) : null);

    return (
        <div className={cn(
            "bg-white/5 backdrop-blur-xl border rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:bg-white/10 transition-all duration-300 group",
            lifecycleStatus === 'suspended' && "border-orange-500/50",
            lifecycleStatus === 'expiring_soon' && "border-yellow-500/50",
            lifecycleStatus === 'expired' && "border-red-500/50",
            lifecycleStatus === 'active' && "border-white/10"
        )}>
            {/* Lifecycle Warning Banner */}
            {(lifecycleStatus === 'suspended' || lifecycleStatus === 'expiring_soon' || lifecycleStatus === 'expired') && (
                <div className={cn(
                    "rounded-lg p-3 mb-4 border",
                    lifecycleStatus === 'suspended' && "bg-orange-500/10 border-orange-500/30",
                    lifecycleStatus === 'expiring_soon' && "bg-yellow-500/10 border-yellow-500/30",
                    lifecycleStatus === 'expired' && "bg-red-500/10 border-red-500/30"
                )}>
                    <div className="flex items-center gap-2">
                        <i className={cn(
                            "fas text-sm",
                            lifecycleStatus === 'suspended' && "fa-pause-circle text-orange-400",
                            lifecycleStatus === 'expiring_soon' && "fa-clock text-yellow-400",
                            lifecycleStatus === 'expired' && "fa-exclamation-triangle text-red-400"
                        )} />
                        <span className={cn(
                            "text-sm font-medium",
                            lifecycleStatus === 'suspended' && "text-orange-400",
                            lifecycleStatus === 'expiring_soon' && "text-yellow-400",
                            lifecycleStatus === 'expired' && "text-red-400"
                        )}>
                            {lifecycleStatus === 'suspended' && `Server suspended! Renew within ${daysRemaining} day(s) to restore.`}
                            {lifecycleStatus === 'expiring_soon' && `Expires in ${daysRemaining} day(s) - renew soon!`}
                            {lifecycleStatus === 'expired' && 'Server expired! Renew now to prevent suspension.'}
                        </span>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex items-start justify-between mb-4 sm:mb-6">
                <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                    <div className="relative flex-shrink-0">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-lg sm:rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                            <i className="fas fa-server text-white text-base sm:text-lg" />
                        </div>
                        <div className={cn(
                            'absolute -bottom-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 border-slate-900 flex items-center justify-center',
                            server.status === 'active' ? 'bg-green-500' :
                                server.status === 'installing' ? 'bg-yellow-500' :
                                    server.status === 'stopped' ? 'bg-gray-500' :
                                        server.status === 'suspended' ? 'bg-orange-500' :
                                            server.status === 'error' ? 'bg-red-500' : 'bg-gray-500'
                        )}>
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full" />
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold text-white group-hover:text-blue-400 transition-colors truncate">
                            {server.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-400 font-mono truncate">ID: {server.id}</p>
                    </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                    <div className={cn(
                        'px-2 sm:px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 sm:gap-2 border flex-shrink-0',
                        getStatusColor(server.status || 'unknown')
                    )}>
                        <i className={getStatusIcon(server.status || 'unknown')} />
                        <span className="hidden xs:inline">
                            {server.status ?
                                server.status.charAt(0).toUpperCase() + server.status.slice(1) :
                                'Unknown'
                            }
                        </span>
                    </div>
                    {lifecycleStatus !== 'unknown' && (
                        <div className={cn(
                            'px-2 py-0.5 rounded text-xs font-medium border',
                            getLifecycleBadgeColor()
                        )}>
                            {getLifecycleLabel()}
                        </div>
                    )}
                </div>
            </div>

            {/* Expiry Timer */}
            {expiryDate && (
                <div className="bg-gray-900/50 rounded-lg p-3 mb-4 border border-white/10">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide">
                                {lifecycleStatus === 'suspended' ? 'Deletes In' : 'Time Remaining'}
                            </p>
                            <p className={cn(
                                "text-lg font-bold",
                                lifecycleStatus === 'active' && "text-green-400",
                                lifecycleStatus === 'expiring_soon' && "text-yellow-400",
                                (lifecycleStatus === 'expired' || lifecycleStatus === 'suspended') && "text-orange-400"
                            )}>
                                {countdown || `${daysRemaining} days`}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-500">
                                {lifecycleStatus === 'suspended' ? 'Deletes' : 'Expires'}
                            </p>
                            <p className="text-sm text-gray-400">
                                {formatDate(lifecycleStatus === 'suspended' && lifecycleInfo?.deleteAt
                                    ? lifecycleInfo.deleteAt
                                    : expiryDate)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Server Specs */}
            {server.config && (
                <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-4 sm:mb-6">
                    <div className="bg-white/5 rounded-lg p-2.5 sm:p-3 border border-white/10">
                        <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                            <i className="fas fa-memory text-blue-400 text-xs sm:text-sm" />
                            <span className="text-xs text-gray-400 uppercase tracking-wide">RAM</span>
                        </div>
                        <p className="text-white font-semibold text-sm sm:text-base">{server.config.ram}GB</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2.5 sm:p-3 border border-white/10">
                        <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                            <i className="fas fa-microchip text-green-400 text-xs sm:text-sm" />
                            <span className="text-xs text-gray-400 uppercase tracking-wide">CPU</span>
                        </div>
                        <p className="text-white font-semibold text-sm sm:text-base">{server.config.cpu} Cores</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2.5 sm:p-3 border border-white/10">
                        <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                            <i className="fas fa-hdd text-purple-400 text-xs sm:text-sm" />
                            <span className="text-xs text-gray-400 uppercase tracking-wide">Storage</span>
                        </div>
                        <p className="text-white font-semibold text-sm sm:text-base">{server.config.storage}GB</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2.5 sm:p-3 border border-white/10">
                        <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                            <i className="fas fa-users text-orange-400 text-xs sm:text-sm" />
                            <span className="text-xs text-gray-400 uppercase tracking-wide">Players</span>
                        </div>
                        <p className="text-white font-semibold text-sm sm:text-base">{server.config.players || 20} Max</p>
                    </div>
                </div>
            )}

            {/* Connection Info */}
            {server.ip && (
                <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                    <div className="flex items-center gap-2 mb-2">
                        <i className="fas fa-globe text-blue-400 text-sm" />
                        <span className="text-xs sm:text-sm font-medium text-white">Connection Details</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-white font-mono text-xs sm:text-sm bg-black/20 px-2 sm:px-3 py-1 rounded flex-1 min-w-0 truncate">
                            {server.ip}:{server.port || 25565}
                        </p>
                        <button
                            onClick={() => navigator.clipboard.writeText(`${server.ip}:${server.port || 25565}`)}
                            className="text-blue-400 hover:text-blue-300 transition-colors p-1 flex-shrink-0"
                        >
                            <i className="fas fa-copy text-sm" />
                        </button>
                    </div>
                </div>
            )}

            {/* Server Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs sm:text-sm text-gray-400 mb-4 sm:mb-6 gap-2">
                <span>Created {formatDate(typeof server.createdAt === 'string' ? new Date(server.createdAt).getTime() : server.createdAt)}</span>
                <div className="flex items-center gap-3 sm:gap-4">
                    <div className="flex items-center gap-1">
                        <div className={cn(
                            "w-2 h-2 rounded-full",
                            server.status === 'active' ? "bg-green-400 animate-pulse" : "bg-gray-400"
                        )} />
                        <span>{server.status === 'active' ? 'Online' : 'Offline'}</span>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                {/* Always show renew button if expiry data exists and onRenew is provided */}
                {expiryDate && onRenew && (
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={handleRenew}
                        disabled={isRenewing}
                        className={cn(
                            "flex-1 border-0",
                            lifecycleStatus === 'suspended'
                                ? "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400"
                                : lifecycleStatus === 'expiring_soon' || lifecycleStatus === 'expired'
                                    ? "bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400"
                                    : "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400"
                        )}
                    >
                        {isRenewing ? (
                            <>
                                <i className="fas fa-spinner fa-spin mr-2" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <i className="fas fa-sync-alt mr-2" />
                                {lifecycleStatus === 'suspended' ? `Restore - ₹${renewalPrice}` :
                                    lifecycleStatus === 'expiring_soon' || lifecycleStatus === 'expired' ? `Renew - ₹${renewalPrice}` :
                                        `Renew - ₹${renewalPrice}/mo`}
                            </>
                        )}
                    </Button>
                )}
                <Button
                    variant="primary"
                    size="sm"
                    onClick={handleGoToPanel}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 border-0"
                    disabled={lifecycleStatus === 'suspended'}
                >
                    <i className="fas fa-external-link-alt mr-2" />
                    Manage Server
                </Button>
                <Button
                    variant="secondary"
                    size="sm"
                    className="px-4 sm:w-auto"
                >
                    <i className="fas fa-ellipsis-v" />
                </Button>
            </div>
        </div>
    );
};

export default ServerCard;
