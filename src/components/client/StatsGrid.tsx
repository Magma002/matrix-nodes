'use client';

import React, { useState, useEffect } from 'react';
import { Server } from '@/types';

interface StatsGridProps {
    servers: Record<string, Server>;
}

const StatsGrid: React.FC<StatsGridProps> = ({ servers }) => {
    const [animatedValues, setAnimatedValues] = useState({
        activeServers: 0,
        totalPlayers: 0,
        monthlyCost: 0
    });

    const serverList = Object.values(servers);

    const stats = {
        activeServers: serverList.filter(s => s.status === 'active').length,
        totalServers: serverList.length,
        uptime: '99.9%',
        totalPlayers: serverList.reduce((sum, server) => {
            return sum + (server.config?.players || 0);
        }, 0),
        monthlyCost: serverList.reduce((sum, server) => {
            const baseCost = 299;
            const ramCost = Math.max(0, (server.config?.ram || 2) - 2) * 75;
            const cpuCost = Math.max(0, (server.config?.cpu || 2) - 2) * 50;
            const storageCost = Math.max(0, (server.config?.storage || 25) - 25) * 2;
            return sum + baseCost + ramCost + cpuCost + storageCost;
        }, 0),
        avgPing: 42, // This would come from monitoring data
        dataTransfer: '2.4TB', // This would come from monitoring data
        incidents: 0 // This would come from monitoring data
    };

    // Animate numbers on mount
    useEffect(() => {
        const animateValue = (start: number, end: number, duration: number, callback: (value: number) => void) => {
            const startTime = Date.now();
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easeOutQuart = 1 - Math.pow(1 - progress, 4);
                const current = Math.floor(start + (end - start) * easeOutQuart);
                callback(current);
                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };
            animate();
        };

        animateValue(0, stats.activeServers, 1000, (value) =>
            setAnimatedValues(prev => ({ ...prev, activeServers: value }))
        );
        animateValue(0, stats.totalPlayers, 1500, (value) =>
            setAnimatedValues(prev => ({ ...prev, totalPlayers: value }))
        );
        animateValue(0, stats.monthlyCost, 2000, (value) =>
            setAnimatedValues(prev => ({ ...prev, monthlyCost: value }))
        );
    }, [stats.activeServers, stats.totalPlayers, stats.monthlyCost]);

    const statCards = [
        {
            title: 'Active Servers',
            value: animatedValues.activeServers,
            total: stats.totalServers,
            icon: 'fas fa-server',
            color: 'primary',
            bgColor: 'bg-primary-500/20',
            textColor: 'text-primary-400',
            trend: '+12%',
            trendUp: true,
            description: 'Running smoothly'
        },
        {
            title: 'System Uptime',
            value: stats.uptime,
            icon: 'fas fa-chart-line',
            color: 'green',
            bgColor: 'bg-green-500/20',
            textColor: 'text-green-400',
            trend: '+0.1%',
            trendUp: true,
            description: 'Last 30 days'
        },
        {
            title: 'Total Players',
            value: animatedValues.totalPlayers,
            icon: 'fas fa-users',
            color: 'accent',
            bgColor: 'bg-accent-500/20',
            textColor: 'text-accent-400',
            trend: '+24%',
            trendUp: true,
            description: 'Capacity available'
        },
        {
            title: 'Monthly Cost',
            value: `₹${animatedValues.monthlyCost.toLocaleString()}`,
            icon: 'fas fa-credit-card',
            color: 'secondary',
            bgColor: 'bg-secondary-500/20',
            textColor: 'text-secondary-400',
            trend: '-5%',
            trendUp: false,
            description: 'Optimized pricing'
        },
        {
            title: 'Average Ping',
            value: `${stats.avgPing}ms`,
            icon: 'fas fa-wifi',
            color: 'blue',
            bgColor: 'bg-blue-500/20',
            textColor: 'text-blue-400',
            trend: '-8ms',
            trendUp: true,
            description: 'Network latency'
        },
        {
            title: 'Data Transfer',
            value: stats.dataTransfer,
            icon: 'fas fa-exchange-alt',
            color: 'purple',
            bgColor: 'bg-purple-500/20',
            textColor: 'text-purple-400',
            trend: '+15%',
            trendUp: true,
            description: 'This month'
        },
        {
            title: 'Incidents',
            value: stats.incidents,
            icon: 'fas fa-shield-alt',
            color: 'orange',
            bgColor: 'bg-orange-500/20',
            textColor: 'text-orange-400',
            trend: '0',
            trendUp: true,
            description: 'Zero downtime'
        },
        {
            title: 'Support Tickets',
            value: '2',
            icon: 'fas fa-headset',
            color: 'cyan',
            bgColor: 'bg-cyan-500/20',
            textColor: 'text-cyan-400',
            trend: '-1',
            trendUp: true,
            description: 'Resolved quickly'
        }
    ];

    return (
        <div className="mb-8">
            {/* Main Stats - Top Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                {statCards.slice(0, 4).map((stat, index) => (
                    <div
                        key={index}
                        className="relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300 group overflow-hidden"
                    >
                        {/* Background Gradient */}
                        <div className={`absolute inset-0 ${stat.bgColor} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                                    <i className={`${stat.icon} ${stat.textColor} text-lg`} />
                                </div>
                                <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${stat.trendUp ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                    }`}>
                                    <i className={`fas fa-arrow-${stat.trendUp ? 'up' : 'down'} text-xs`} />
                                    <span>{stat.trend}</span>
                                </div>
                            </div>

                            <div className="mb-2">
                                <p className="text-3xl font-bold text-white mb-1">
                                    {stat.value}
                                    {stat.total !== undefined && (
                                        <span className="text-lg text-gray-400 font-normal">
                                            /{stat.total}
                                        </span>
                                    )}
                                </p>
                                <p className="text-sm font-medium text-gray-300">{stat.title}</p>
                            </div>

                            <p className="text-xs text-gray-500">{stat.description}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Secondary Stats - Bottom Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.slice(4).map((stat, index) => (
                    <div
                        key={index + 4}
                        className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all duration-300 group"
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 ${stat.bgColor} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                                <i className={`${stat.icon} ${stat.textColor} text-sm`} />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <p className="text-xl font-bold text-white">{stat.value}</p>
                                    <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${stat.trendUp ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                        }`}>
                                        <i className={`fas fa-arrow-${stat.trendUp ? 'up' : 'down'} text-xs`} />
                                        <span>{stat.trend}</span>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-400">{stat.title}</p>
                                <p className="text-xs text-gray-500">{stat.description}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StatsGrid;