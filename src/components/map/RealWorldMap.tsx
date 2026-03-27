'use client';

import React, { useState, useEffect, useRef } from 'react';

// Static node configuration - visual positions calibrated to map artwork
// These are NOT geographic coordinates - they are visual percentages
const STATIC_NODES = {
    '1': {
        id: '1',
        name: 'India-Mumbai-1',
        city: 'Mumbai',
        country: 'India',
        processor: 'Intel Xeon E-2386G',
        latencyMin: 35,
        latencyMax: 60,
        mapX: 64.5,  // Visual X position (%)
        mapY: 42.0,  // Visual Y position (%)
    },
    '2': {
        id: '2',
        name: 'India-Mumbai-2',
        city: 'Mumbai',
        country: 'India',
        processor: 'AMD EPYC 7763',
        latencyMin: 40,
        latencyMax: 65,
        mapX: 65.5,  // Offset for visibility
        mapY: 43.0,
    },
    '3': {
        id: '3',
        name: 'Singapore',
        city: 'Singapore',
        country: 'Singapore',
        processor: 'Intel i7-7700K',
        latencyMin: 65,
        latencyMax: 95,
        mapX: 72.5,
        mapY: 52.0,
    }
};

interface ServerLocation {
    id: string;
    name: string;
    country: string;
    city: string;
    processor: string;
    status: 'online' | 'warning';
    ping: number;
    load: string;
    players: number;
    uptime: number;
    mapX: number;
    mapY: number;
}

interface RealWorldMapProps {
    className?: string;
    selectedNodeId?: string;
    onNodeSelect?: (nodeId: string) => void;
}

const generateLatency = (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

const getStatusFromLatency = (ping: number): 'online' | 'warning' => {
    return ping < 100 ? 'online' : 'warning';
};

const RealWorldMap: React.FC<RealWorldMapProps> = ({
    className = '',
    selectedNodeId,
    onNodeSelect
}) => {
    const [serverLocations, setServerLocations] = useState<ServerLocation[]>([]);
    const [hoveredNode, setHoveredNode] = useState<string | null>(null);
    const initializedRef = useRef(false);

    const initializeNodes = (): ServerLocation[] => {
        return Object.entries(STATIC_NODES).map(([nodeId, config]) => {
            const ping = generateLatency(config.latencyMin, config.latencyMax);
            return {
                id: nodeId,
                name: config.name,
                country: config.country,
                city: config.city,
                processor: config.processor,
                status: getStatusFromLatency(ping),
                ping,
                load: `${Math.floor(Math.random() * 30) + 40}%`,
                players: Math.floor(Math.random() * 20) + 5,
                uptime: Math.floor(Math.random() * 864000) + 86400,
                mapX: config.mapX,
                mapY: config.mapY,
            };
        });
    };

    const updateLatencies = () => {
        setServerLocations(prev => prev.map(loc => {
            const config = STATIC_NODES[loc.id as keyof typeof STATIC_NODES];
            if (!config) return loc;
            const ping = generateLatency(config.latencyMin, config.latencyMax);
            return { ...loc, ping, status: getStatusFromLatency(ping) };
        }));
    };

    useEffect(() => {
        if (!initializedRef.current) {
            setServerLocations(initializeNodes());
            initializedRef.current = true;
        }
    }, []);

    useEffect(() => {
        const interval = setInterval(updateLatencies, 300000);
        return () => clearInterval(interval);
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'online': return { bg: 'bg-green-500', text: 'text-green-400' };
            case 'warning': return { bg: 'bg-yellow-500', text: 'text-yellow-400' };
            default: return { bg: 'bg-gray-500', text: 'text-gray-400' };
        }
    };

    const formatPing = (ping: number) => `${ping}ms`;
    const formatUptime = (seconds: number) => {
        const days = Math.floor(seconds / 86400);
        const hours = Math.floor((seconds % 86400) / 3600);
        return days > 0 ? `${days}d ${hours}h` : `${hours}h`;
    };

    const displayNode = hoveredNode
        ? serverLocations.find(n => n.id === hoveredNode)
        : serverLocations.find(n => n.id === selectedNodeId);

    if (serverLocations.length === 0) {
        return (
            <div className={className}>
                <div className="bg-slate-900/80 border border-slate-700 rounded-2xl p-6">
                    <div className="flex items-center justify-center h-80">
                        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={className}>
            <div className="bg-slate-900/80 border border-slate-700 rounded-2xl p-4 md:p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold">Server Locations</h3>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        Live
                    </div>
                </div>

                <div className="relative w-full rounded-xl overflow-hidden" style={{ aspectRatio: '16/9', minHeight: '300px' }}>
                    <img src="/images/map.png" alt="Server Map" className="w-full h-full object-cover" />

                    {serverLocations.map((loc) => {
                        const colors = getStatusColor(loc.status);
                        const isActive = hoveredNode === loc.id || selectedNodeId === loc.id;

                        return (
                            <div
                                key={loc.id}
                                className="absolute cursor-pointer"
                                style={{
                                    left: `${loc.mapX}%`,
                                    top: `${loc.mapY}%`,
                                    transform: 'translate(-50%, -50%)',
                                    zIndex: isActive ? 20 : 10
                                }}
                                onClick={() => onNodeSelect?.(loc.id)}
                                onMouseEnter={() => setHoveredNode(loc.id)}
                                onMouseLeave={() => setHoveredNode(null)}
                            >
                                {loc.status === 'online' && (
                                    <span className={`absolute w-6 h-6 rounded-full ${colors.bg} opacity-40 animate-ping`} style={{ left: '-5px', top: '-5px' }} />
                                )}
                                <div className={`w-4 h-4 rounded-full ${colors.bg} border-2 border-white shadow-lg transition-transform ${isActive ? 'scale-150' : ''}`} />
                                {isActive && (
                                    <div className="absolute bottom-full left-1/2 mb-3 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-xs whitespace-nowrap shadow-xl" style={{ transform: 'translateX(-50%)' }}>
                                        <div className="font-bold text-cyan-400">{loc.name}</div>
                                        <div className="text-gray-300">{loc.city}, {loc.country}</div>
                                        <div className="flex items-center gap-2 mt-1 pt-1 border-t border-slate-700">
                                            <span className={`w-2 h-2 rounded-full ${colors.bg}`}></span>
                                            <span className="text-gray-400 capitalize">{loc.status}</span>
                                            <span className="text-green-400 font-mono">{formatPing(loc.ping)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {serverLocations.map((a, i) =>
                            serverLocations.slice(i + 1).map((b) => (
                                <line key={`${a.id}-${b.id}`} x1={`${a.mapX}%`} y1={`${a.mapY}%`} x2={`${b.mapX}%`} y2={`${b.mapY}%`} stroke="rgba(6, 182, 212, 0.4)" strokeWidth="1" strokeDasharray="4 4" />
                            ))
                        )}
                    </svg>
                </div>

                {displayNode && (
                    <div className="mt-4 p-4 bg-slate-800/50 border border-slate-700 rounded-xl">
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <h4 className="text-white font-semibold">{displayNode.name}</h4>
                                <p className="text-gray-400 text-sm">{displayNode.city}, {displayNode.country}</p>
                            </div>
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full bg-slate-700 ${getStatusColor(displayNode.status).text}`}>
                                <span className={`w-2 h-2 rounded-full ${getStatusColor(displayNode.status).bg}`}></span>
                                <span className="text-sm capitalize">{displayNode.status}</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-4 gap-3">
                            <div className="text-center p-2 bg-slate-900/50 rounded-lg">
                                <div className="text-xl font-bold text-green-400">{formatPing(displayNode.ping)}</div>
                                <div className="text-xs text-gray-500">Latency</div>
                            </div>
                            <div className="text-center p-2 bg-slate-900/50 rounded-lg">
                                <div className="text-xl font-bold text-blue-400">{displayNode.load}</div>
                                <div className="text-xs text-gray-500">CPU</div>
                            </div>
                            <div className="text-center p-2 bg-slate-900/50 rounded-lg">
                                <div className="text-xl font-bold text-purple-400">{displayNode.players}</div>
                                <div className="text-xs text-gray-500">Users</div>
                            </div>
                            <div className="text-center p-2 bg-slate-900/50 rounded-lg">
                                <div className="text-xl font-bold text-cyan-400">{formatUptime(displayNode.uptime)}</div>
                                <div className="text-xs text-gray-500">Uptime</div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-4 space-y-2">
                    {serverLocations.map((node) => {
                        const colors = getStatusColor(node.status);
                        const isSelected = selectedNodeId === node.id;
                        return (
                            <div key={node.id} className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-cyan-500/20 border border-cyan-500/50' : 'bg-slate-800/50 hover:bg-slate-700/50'}`} onClick={() => onNodeSelect?.(node.id)}>
                                <div className="flex items-center gap-3">
                                    <span className={`w-3 h-3 rounded-full ${colors.bg}`}></span>
                                    <div>
                                        <div className="text-white text-sm font-medium">{node.name}</div>
                                        <div className="text-gray-500 text-xs">{node.processor}</div>
                                    </div>
                                </div>
                                <div className="text-green-400 font-mono text-sm">{formatPing(node.ping)}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default RealWorldMap;
