'use client';

import React, { useState, useEffect, useRef } from 'react';

// Static node configuration - visual positions calibrated to SVG artwork
// These are NOT geographic coordinates - they are visual pixel positions on 1000x500 SVG
const STATIC_NODES = {
    '1': {
        id: '1',
        name: 'India-Mumbai-1',
        city: 'Mumbai',
        country: 'India',
        processor: 'Intel Xeon E-2386G',
        latencyMin: 35,
        latencyMax: 60,
        mapX: 645,  // Visual X position (pixels)
        mapY: 210,  // Visual Y position (pixels)
    },
    '2': {
        id: '2',
        name: 'India-Mumbai-2',
        city: 'Mumbai',
        country: 'India',
        processor: 'AMD EPYC 7763',
        latencyMin: 40,
        latencyMax: 65,
        mapX: 660,  // Offset for visibility
        mapY: 225,
    },
    '3': {
        id: '3',
        name: 'Singapore',
        city: 'Singapore',
        country: 'Singapore',
        processor: 'Intel i7-7700K',
        latencyMin: 65,
        latencyMax: 95,
        mapX: 725,
        mapY: 260,
    }
};

const SVG_WIDTH = 1000;
const SVG_HEIGHT = 500;

interface NodeState {
    id: string;
    name: string;
    city: string;
    country: string;
    processor: string;
    ping: number;
    status: 'online' | 'warning';
    uptime: number;
    mapX: number;
    mapY: number;
    resources: {
        memory: { used: number; total: number; usage: number };
        disk: { used: number; total: number; usage: number };
        servers: number;
    };
}

interface WorldMapProps {
    className?: string;
    onNodeSelect?: (nodeId: string) => void;
    selectedNodeId?: string;
}

const generateLatency = (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

const getStatusFromLatency = (ping: number): 'online' | 'warning' => {
    return ping < 100 ? 'online' : 'warning';
};

const WorldMap: React.FC<WorldMapProps> = ({ className = '', onNodeSelect, selectedNodeId }) => {
    const [nodes, setNodes] = useState<{ [key: string]: NodeState }>({});
    const [selectedNode, setSelectedNode] = useState<string | null>(selectedNodeId || null);
    const [hoveredNode, setHoveredNode] = useState<string | null>(null);
    const [lastUpdate, setLastUpdate] = useState<number>(Date.now());
    const [scanLine, setScanLine] = useState(0);
    const initializedRef = useRef(false);

    const initializeNodes = () => {
        const initialNodes: { [key: string]: NodeState } = {};
        Object.entries(STATIC_NODES).forEach(([nodeId, config]) => {
            const ping = generateLatency(config.latencyMin, config.latencyMax);
            initialNodes[nodeId] = {
                id: nodeId,
                name: config.name,
                city: config.city,
                country: config.country,
                processor: config.processor,
                mapX: config.mapX,
                mapY: config.mapY,
                ping,
                status: getStatusFromLatency(ping),
                uptime: Math.floor(Math.random() * 864000) + 86400,
                resources: {
                    memory: { used: 8192, total: 16384, usage: Math.floor(Math.random() * 30) + 40 },
                    disk: { used: 50, total: 200, usage: Math.floor(Math.random() * 20) + 20 },
                    servers: Math.floor(Math.random() * 20) + 5
                }
            };
        });
        return initialNodes;
    };

    const updateLatencies = () => {
        setNodes(prev => {
            const updated = { ...prev };
            Object.entries(STATIC_NODES).forEach(([nodeId, config]) => {
                if (updated[nodeId]) {
                    const ping = generateLatency(config.latencyMin, config.latencyMax);
                    updated[nodeId] = { ...updated[nodeId], ping, status: getStatusFromLatency(ping) };
                }
            });
            return updated;
        });
        setLastUpdate(Date.now());
    };

    useEffect(() => {
        if (!initializedRef.current) {
            setNodes(initializeNodes());
            initializedRef.current = true;
        }
    }, []);

    useEffect(() => {
        const interval = setInterval(updateLatencies, 300000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const interval = setInterval(() => setScanLine(prev => (prev + 1) % 100), 50);
        return () => clearInterval(interval);
    }, []);

    const handleNodeClick = (nodeId: string) => {
        setSelectedNode(selectedNode === nodeId ? null : nodeId);
        onNodeSelect?.(nodeId);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'online': return '#00f5ff';
            case 'warning': return '#ffd700';
            default: return '#666666';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'online': return 'OPERATIONAL';
            case 'warning': return 'HIGH LATENCY';
            default: return 'UNKNOWN';
        }
    };

    const formatUptime = (seconds: number) => {
        const days = Math.floor(seconds / 86400);
        const hours = Math.floor((seconds % 86400) / 3600);
        return `${days}d ${hours}h`;
    };

    return (
        <div className={`relative bg-slate-900 border border-cyan-500/20 rounded-2xl overflow-hidden ${className}`}>
            <div className="relative bg-gradient-to-r from-slate-800/90 to-slate-900/90 border-b border-cyan-500/20 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
                            <i className="fas fa-satellite-dish text-white text-sm animate-pulse" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-cyan-400 font-mono">GLOBAL INFRASTRUCTURE</h3>
                            <p className="text-xs text-cyan-300/70 font-mono">Real-time node monitoring system</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-xs text-cyan-300/70 font-mono">LAST SCAN: {new Date(lastUpdate).toLocaleTimeString()}</div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-400" />
                            <span className="text-xs text-cyan-300 font-mono">ACTIVE</span>
                        </div>
                    </div>
                </div>
                <div className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" style={{ width: `${scanLine}%` }} />
            </div>

            <div className="relative bg-slate-900 p-6">
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(0,245,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

                <svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} className="w-full h-80 md:h-96" style={{ filter: 'drop-shadow(0 0 20px rgba(0,245,255,0.1))' }}>
                    <defs>
                        <filter id="nodeGlow"><feGaussianBlur stdDeviation="4" result="coloredBlur" /><feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
                        <filter id="pulseGlow"><feGaussianBlur stdDeviation="6" result="coloredBlur" /><feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
                    </defs>

                    <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill="rgba(15, 23, 42, 0.8)" />

                    <g fill="rgba(30, 41, 59, 0.6)" stroke="rgba(0, 245, 255, 0.3)" strokeWidth="1">
                        <path d="M30 70 L80 60 L140 55 L200 70 L230 100 L250 130 L240 170 L200 200 L160 210 L120 200 L80 180 L50 140 L30 100 Z" />
                        <path d="M200 230 L240 240 L260 280 L270 330 L260 380 L230 410 L200 400 L180 360 L175 310 L185 270 Z" />
                        <path d="M470 55 L500 50 L540 55 L560 70 L550 100 L530 120 L500 115 L470 100 L460 75 Z" />
                        <path d="M445 150 L490 145 L530 160 L550 200 L540 260 L520 320 L490 360 L450 350 L430 300 L440 240 L445 190 Z" />
                        <path d="M560 50 L620 45 L700 50 L780 70 L850 100 L900 80 L950 100 L970 150 L950 200 L900 220 L850 200 L800 180 L750 200 L700 220 L650 200 L600 170 L560 130 L550 90 Z" />
                        <path d="M620 180 L660 185 L680 210 L675 250 L650 275 L615 265 L600 235 L610 200 Z" />
                        <path d="M700 230 L740 235 L770 260 L780 295 L760 320 L720 310 L695 280 L695 250 Z" />
                        <path d="M780 330 L840 325 L880 340 L900 370 L880 400 L830 410 L785 395 L770 365 L780 340 Z" />
                    </g>

                    {Object.values(nodes).map((node, i) =>
                        Object.values(nodes).slice(i + 1).map((other) => (
                            <line key={`${node.id}-${other.id}`} x1={node.mapX} y1={node.mapY} x2={other.mapX} y2={other.mapY} stroke="rgba(0,245,255,0.4)" strokeWidth="2" strokeDasharray="10,5" className="animate-pulse" filter="url(#nodeGlow)" />
                        ))
                    )}

                    {Object.entries(nodes).map(([nodeId, node]) => {
                        const isSelected = selectedNode === nodeId;
                        const isHovered = hoveredNode === nodeId;
                        const color = getStatusColor(node.status);
                        return (
                            <g key={nodeId}>
                                <circle cx={node.mapX} cy={node.mapY} r={isSelected ? 35 : 30} fill="none" stroke={color} strokeWidth="2" opacity="0.6" className={node.status === 'online' ? 'animate-ping' : ''} filter="url(#pulseGlow)" />
                                <circle cx={node.mapX} cy={node.mapY} r="20" fill="none" stroke={color} strokeWidth="1" opacity="0.8" />
                                <circle cx={node.mapX} cy={node.mapY} r={isHovered ? 12 : 10} fill={color} stroke="rgba(255,255,255,0.8)" strokeWidth="2" className="cursor-pointer" filter="url(#nodeGlow)" onClick={() => handleNodeClick(nodeId)} onMouseEnter={() => setHoveredNode(nodeId)} onMouseLeave={() => setHoveredNode(null)} />
                                <text x={node.mapX} y={node.mapY + 3} textAnchor="middle" className="fill-slate-900 text-xs font-bold font-mono pointer-events-none">{nodeId}</text>
                                <circle cx={node.mapX + 15} cy={node.mapY - 15} r="4" fill={color} className={node.status === 'online' ? 'animate-pulse' : ''} />
                                <rect x={node.mapX - 40} y={node.mapY - 50} width="80" height="20" rx="10" fill="rgba(15,23,42,0.9)" stroke="rgba(0,245,255,0.3)" strokeWidth="1" />
                                <text x={node.mapX} y={node.mapY - 35} textAnchor="middle" className="fill-cyan-300 text-xs font-bold font-mono pointer-events-none">{node.city.toUpperCase()}</text>
                                <rect x={node.mapX - 25} y={node.mapY + 25} width="50" height="16" rx="8" fill="rgba(15,23,42,0.9)" stroke="rgba(0,245,255,0.3)" strokeWidth="1" />
                                <text x={node.mapX} y={node.mapY + 36} textAnchor="middle" className="fill-cyan-300 text-xs font-mono pointer-events-none">{node.ping}ms</text>
                            </g>
                        );
                    })}
                </svg>

                {selectedNode && nodes[selectedNode] && (
                    <div className="absolute top-6 right-6 w-80 bg-slate-800/95 backdrop-blur-sm border border-cyan-500/30 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-cyan-400 font-bold font-mono">NODE DETAILS</h4>
                            <button onClick={() => setSelectedNode(null)} className="text-cyan-300 hover:text-white"><i className="fas fa-times" /></button>
                        </div>
                        {(() => {
                            const node = nodes[selectedNode];
                            return (
                                <div className="space-y-3 text-sm font-mono">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><div className="text-cyan-300/70">IDENTIFIER</div><div className="text-white font-bold">NODE-{selectedNode}</div></div>
                                        <div><div className="text-cyan-300/70">STATUS</div><div className="font-bold" style={{ color: getStatusColor(node.status) }}>{getStatusText(node.status)}</div></div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><div className="text-cyan-300/70">LOCATION</div><div className="text-white">{node.city}, {node.country}</div></div>
                                        <div><div className="text-cyan-300/70">LATENCY</div><div className="text-white">{node.ping}ms</div></div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><div className="text-cyan-300/70">UPTIME</div><div className="text-white">{formatUptime(node.uptime)}</div></div>
                                        <div><div className="text-cyan-300/70">SERVERS</div><div className="text-white">{node.resources.servers}</div></div>
                                    </div>
                                    <div className="pt-2 border-t border-cyan-500/20">
                                        <div className="text-cyan-300/70 mb-2">RESOURCE USAGE</div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between"><span className="text-cyan-300">Memory</span><span className="text-white">{node.resources.memory.usage}%</span></div>
                                            <div className="w-full bg-slate-700 rounded-full h-2"><div className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full" style={{ width: `${node.resources.memory.usage}%` }} /></div>
                                            <div className="flex justify-between"><span className="text-cyan-300">Disk</span><span className="text-white">{node.resources.disk.usage}%</span></div>
                                            <div className="w-full bg-slate-700 rounded-full h-2"><div className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full" style={{ width: `${node.resources.disk.usage}%` }} /></div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                )}
            </div>

            <div className="bg-slate-800/90 border-t border-cyan-500/20 p-3">
                <div className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-cyan-400" /><span className="text-cyan-300">OPERATIONAL</span></div>
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-yellow-400" /><span className="text-yellow-300">HIGH LATENCY</span></div>
                    </div>
                    <div className="text-cyan-300/70">NOVA NODES INFRASTRUCTURE v2.1.0</div>
                </div>
            </div>
        </div>
    );
};

export default WorldMap;
