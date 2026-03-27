'use client';

import React, { useState, useEffect } from 'react';
import {
    ManagedServer,
    ServerLifecycleStatus,
    getStatusColor,
    getStatusLabel,
    getDaysRemainingColor,
    formatExpirationDate,
    getUrgencyLevel
} from '@/types/serverLifecycle';

interface ServerLifecycleCardProps {
    server: ManagedServer & { daysRemaining: number; isExpired: boolean; canRenew: boolean };
    onRenew?: (serverId: string) => Promise<void>;
    showDetails?: boolean;
}

export function ServerLifecycleCard({ server, onRenew, showDetails = false }: ServerLifecycleCardProps) {
    const [isRenewing, setIsRenewing] = useState(false);
    const [countdown, setCountdown] = useState<string>('');

    const urgency = getUrgencyLevel(server);
    const statusColor = getStatusColor(server.status);
    const daysColor = getDaysRemainingColor(server.daysRemaining, server.status);

    // Update countdown every second
    useEffect(() => {
        const updateCountdown = () => {
            const now = Date.now();
            const targetDate = server.status === 'suspended' ? server.deleteAt : server.expiresAt;

            if (!targetDate) {
                setCountdown('');
                return;
            }

            const diff = targetDate - now;

            if (diff <= 0) {
                setCountdown(server.status === 'suspended' ? 'Deletion imminent' : 'Expired');
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            if (days > 0) {
                setCountdown(`${days}d ${hours}h ${minutes}m`);
            } else if (hours > 0) {
                setCountdown(`${hours}h ${minutes}m`);
            } else {
                setCountdown(`${minutes}m`);
            }
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 60000); // Update every minute

        return () => clearInterval(interval);
    }, [server.expiresAt, server.deleteAt, server.status]);

    const handleRenew = async () => {
        if (!onRenew || isRenewing) return;

        setIsRenewing(true);
        try {
            await onRenew(server.serverId);
        } finally {
            setIsRenewing(false);
        }
    };

    const getUrgencyBanner = () => {
        if (server.status === 'deleted') {
            return (
                <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4">
                    <p className="text-red-400 text-sm font-medium">
                        ⚠️ This server has been permanently deleted and cannot be recovered.
                    </p>
                </div>
            );
        }

        if (server.status === 'suspended') {
            return (
                <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-3 mb-4">
                    <p className="text-yellow-400 text-sm font-medium">
                        ⚠️ Server suspended! Renew within {server.daysRemaining} day(s) to restore access.
                    </p>
                    <p className="text-yellow-400/70 text-xs mt-1">
                        Server will be permanently deleted on {formatExpirationDate(server.deleteAt!)}
                    </p>
                </div>
            );
        }

        if (urgency === 'critical') {
            return (
                <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4">
                    <p className="text-red-400 text-sm font-medium">
                        ⚠️ Server has expired! Renew now to prevent suspension.
                    </p>
                </div>
            );
        }

        if (urgency === 'warning') {
            return (
                <div className="bg-orange-500/20 border border-orange-500/50 rounded-lg p-3 mb-4">
                    <p className="text-orange-400 text-sm font-medium">
                        ⏰ Server expires in {server.daysRemaining} day(s). Consider renewing soon.
                    </p>
                </div>
            );
        }

        return null;
    };

    return (
        <div className={`
      bg-gray-800/50 rounded-xl border transition-all duration-200
      ${urgency === 'critical' ? 'border-red-500/50 shadow-red-500/20 shadow-lg' : ''}
      ${urgency === 'warning' ? 'border-yellow-500/50' : ''}
      ${urgency === 'normal' ? 'border-gray-700/50' : ''}
    `}>
            <div className="p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div>
                        <h3 className="text-lg font-semibold text-white">{server.serverName}</h3>
                        <p className="text-sm text-gray-400 capitalize">{server.serverType} Server</p>
                    </div>
                    <div className={`
            px-3 py-1 rounded-full text-xs font-medium
            ${statusColor === 'green' ? 'bg-green-500/20 text-green-400' : ''}
            ${statusColor === 'yellow' ? 'bg-yellow-500/20 text-yellow-400' : ''}
            ${statusColor === 'red' ? 'bg-red-500/20 text-red-400' : ''}
          `}>
                        {getStatusLabel(server.status)}
                    </div>
                </div>

                {/* Urgency Banner */}
                {getUrgencyBanner()}

                {/* Countdown */}
                {server.status !== 'deleted' && (
                    <div className="bg-gray-900/50 rounded-lg p-4 mb-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wide">
                                    {server.status === 'suspended' ? 'Time Until Deletion' : 'Time Remaining'}
                                </p>
                                <p className={`
                  text-2xl font-bold mt-1
                  ${daysColor === 'green' ? 'text-green-400' : ''}
                  ${daysColor === 'yellow' ? 'text-yellow-400' : ''}
                  ${daysColor === 'orange' ? 'text-orange-400' : ''}
                  ${daysColor === 'red' ? 'text-red-400' : ''}
                `}>
                                    {countdown || `${server.daysRemaining} days`}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-gray-500">
                                    {server.status === 'suspended' ? 'Deletes' : 'Expires'}
                                </p>
                                <p className="text-sm text-gray-400">
                                    {formatExpirationDate(server.status === 'suspended' ? server.deleteAt! : server.expiresAt)}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Details */}
                {showDetails && (
                    <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                        <div className="bg-gray-900/30 rounded-lg p-3">
                            <p className="text-gray-500 text-xs">Plan</p>
                            <p className="text-white">{server.planName || server.planId}</p>
                        </div>
                        <div className="bg-gray-900/30 rounded-lg p-3">
                            <p className="text-gray-500 text-xs">Created</p>
                            <p className="text-white">{new Date(server.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="bg-gray-900/30 rounded-lg p-3">
                            <p className="text-gray-500 text-xs">Renewals</p>
                            <p className="text-white">{server.renewalCount || 0}</p>
                        </div>
                        <div className="bg-gray-900/30 rounded-lg p-3">
                            <p className="text-gray-500 text-xs">Server ID</p>
                            <p className="text-white font-mono text-xs truncate">{server.serverId}</p>
                        </div>
                    </div>
                )}

                {/* Actions */}
                {server.canRenew && onRenew && (
                    <button
                        onClick={handleRenew}
                        disabled={isRenewing}
                        className={`
              w-full py-3 px-4 rounded-lg font-medium transition-all duration-200
              ${server.status === 'suspended'
                                ? 'bg-yellow-500 hover:bg-yellow-600 text-black'
                                : urgency === 'critical'
                                    ? 'bg-red-500 hover:bg-red-600 text-white'
                                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                            }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
                    >
                        {isRenewing ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Processing...
                            </span>
                        ) : server.status === 'suspended' ? (
                            '🔄 Restore & Renew Server'
                        ) : urgency === 'critical' ? (
                            '⚠️ Renew Now'
                        ) : (
                            '🔄 Renew for 30 Days'
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}

export default ServerLifecycleCard;
