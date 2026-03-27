'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Button from '@/components/ui/Button';
import PremiumNovaRobot from '@/components/robot/PremiumNovaRobot';
import BotPaymentModal from '@/components/payment/BotPaymentModal';
import { ServerConfig } from '@/types';
import { cn } from '@/utils/cn';
import { pricingCalculator } from '@/utils/pricing';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import LoadingText from '@/components/ui/LoadingText';
import LoadingCard from '@/components/ui/LoadingCard';
import { useToastContext } from '@/contexts/ToastContext';

interface BotConfiguratorProps {
    onConfigChange?: (config: ServerConfig) => void;
    onDeploy?: (config: ServerConfig, botType: 'nodejs' | 'python') => void;
    initialConfig?: Partial<ServerConfig>;
    className?: string;
}

const BotConfigurator: React.FC<BotConfiguratorProps> = ({
    onConfigChange,
    onDeploy,
    initialConfig = {},
    className
}) => {
    const [config, setConfig] = useState<ServerConfig>({
        ram: 1,
        cpu: 50,
        storage: 0.25,
        backup: 1,
        allocation: 1,
        players: 1, // Fixed at 1 bot per server
        ...initialConfig
    });

    const [selectedBotType, setSelectedBotType] = useState<'nodejs' | 'python'>('nodejs');
    const [selectedNode, setSelectedNode] = useState<string>('1');
    const [isDeploying, setIsDeploying] = useState(false);
    const [botNodes, setBotNodes] = useState<any[]>([]);
    const [loadingNodes, setLoadingNodes] = useState(true);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const { success: showSuccess } = useToastContext();

    // Fetch bot-specific nodes with status
    useEffect(() => {
        const fetchBotNodes = async () => {
            try {
                const response = await fetch('/api/bot-nodes');
                const data = await response.json();

                if (data.success && data.nodes) {
                    // Get node status/pricing data which includes enabled status
                    const pricingResponse = await fetch('/api/dynamic-pricing');
                    const pricingData = await pricingResponse.json();

                    // Convert bot nodes object to array with enabled status
                    const nodesArray = Object.keys(data.nodes).map(key => {
                        const pterodactylId = data.nodes[key].id;
                        const nodeConfig = pricingData.pricing?.[pterodactylId];

                        return {
                            nodeKey: key, // This is what we send to backend (1, 2, 3)
                            pterodactylId: pterodactylId, // Actual Pterodactyl node ID (5, 4, 1)
                            name: data.nodes[key].name,
                            location: data.nodes[key].location,
                            processor: data.nodes[key].processor,
                            enabled: nodeConfig?.enabled !== false // Check if node is enabled
                        };
                    });
                    setBotNodes(nodesArray);

                    // Auto-select first ENABLED node
                    const firstEnabledNode = nodesArray.find(n => n.enabled);
                    if (firstEnabledNode && !selectedNode) {
                        setSelectedNode(firstEnabledNode.nodeKey);
                    }
                }
            } catch (error) {
                console.error('Error fetching bot nodes:', error);
            } finally {
                setLoadingNodes(false);
            }
        };

        fetchBotNodes();
    }, []);

    // Get node status - check if node is enabled
    const isNodeAvailable = (nodeKey: string) => {
        const node = botNodes.find(n => n.nodeKey === nodeKey);
        return node?.enabled !== false;
    };

    const getNodeStatusMessage = (nodeKey: string) => {
        const node = botNodes.find(n => n.nodeKey === nodeKey);
        if (!node) return 'Node not found';
        if (node.enabled === false) return 'Node is currently disabled';
        return 'Available';
    };

    // Bot type configurations
    const botTypes = [
        {
            id: 'nodejs' as const,
            name: 'Node.js',
            icon: 'fab fa-node-js',
            color: '#68D391',
            description: 'Perfect for Discord.js, Telegram bots, and web APIs',
            features: ['Discord.js Support', 'Express.js APIs', 'Real-time WebSockets', 'NPM Packages']
        },
        {
            id: 'python' as const,
            name: 'Python',
            icon: 'fab fa-python',
            color: '#4299E1',
            description: 'Great for discord.py, aiogram, and AI bots',
            features: ['Discord.py Support', 'AI/ML Libraries', 'Data Processing', 'Telegram Bots']
        }
    ];

    // Calculate estimated price based on resources - use simple calculation for consistency
    const estimatedPrice = useMemo(() => {
        // Simple bot pricing calculation (matches bot page calculation)
        const basePrice = 150;
        const ramPrice = config.ram * 200;
        const cpuPrice = config.cpu * 2;
        const storagePrice = config.storage * 10;
        return Math.round(basePrice + ramPrice + cpuPrice + storagePrice);
    }, [config]);

    // Update config and notify parent
    const updateConfig = (newConfig: Partial<ServerConfig>) => {
        const updatedConfig = { ...config, ...newConfig };
        setConfig(updatedConfig);
        onConfigChange?.(updatedConfig);
    };

    // Handle deployment - open payment modal
    const handleDeploy = () => {
        setIsPaymentModalOpen(true);
    };

    // Handle payment success
    const handlePaymentSuccess = (serverId: string) => {
        setIsPaymentModalOpen(false);
        showSuccess('Bot server created successfully! Redirecting to client area...');
        setTimeout(() => {
            window.location.href = '/client';
        }, 2000);
    };

    useEffect(() => {
        onConfigChange?.(config);
    }, [config, onConfigChange]);

    return (
        <div className={cn("space-y-8", className)}>
            {/* Bot Type Selection */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold text-white mb-4">Choose Bot Type</h3>
                <div className="grid md:grid-cols-2 gap-4">
                    {botTypes.map((type) => (
                        <div
                            key={type.id}
                            className={cn(
                                "p-4 rounded-xl border-2 cursor-pointer transition-all duration-300",
                                selectedBotType === type.id
                                    ? "border-orange-400 bg-orange-400/10"
                                    : "border-gray-600 bg-white/5 hover:border-gray-500 hover:bg-white/10"
                            )}
                            onClick={() => {
                                setSelectedBotType(type.id);
                            }}
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <i
                                    className={`${type.icon} text-2xl`}
                                    style={{ color: type.color }}
                                />
                                <div>
                                    <h4 className="font-semibold text-white">{type.name}</h4>
                                    <p className="text-sm text-gray-400">{type.description}</p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {type.features.map((feature, index) => (
                                    <span
                                        key={index}
                                        className="text-xs bg-white/10 text-gray-300 px-2 py-1 rounded-full"
                                    >
                                        {feature}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Node Selection */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold text-white mb-4">Server Location</h3>
                {loadingNodes ? (
                    <div className="text-center py-8">
                        <LoadingSpinner size="lg" color="secondary" className="mx-auto mb-4" />
                        <LoadingText text="Loading server nodes" />
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {botNodes.map((node, index) => {
                            const isAvailable = isNodeAvailable(node.nodeKey);
                            const statusMessage = getNodeStatusMessage(node.nodeKey);

                            return (
                                <div
                                    key={node.nodeKey}
                                    className={`relative p-4 rounded-xl border-2 transition-all duration-300 animate-fade-in-up animate-delay-${index * 100} ${!isAvailable
                                        ? 'border-red-500/30 bg-gradient-to-br from-red-500/5 to-red-500/10 cursor-not-allowed'
                                        : selectedNode === node.nodeKey
                                            ? 'border-orange-500 bg-gradient-to-br from-orange-500/10 to-orange-500/5 cursor-pointer shadow-lg shadow-orange-500/20'
                                            : 'border-white/10 bg-white/5 hover:border-orange-500/50 hover:bg-white/10 cursor-pointer'
                                        }`}
                                    onClick={() => {
                                        if (isAvailable) {
                                            setSelectedNode(node.nodeKey);
                                        }
                                    }}
                                >
                                    {/* Blocked Overlay */}
                                    {!isAvailable && (
                                        <div className="absolute inset-0 bg-red-500/5 backdrop-blur-[2px] rounded-xl flex items-center justify-center z-10">
                                            <div className="bg-red-500/20 border border-red-500/30 rounded-lg px-4 py-2 flex items-center gap-2">
                                                <i className="fas fa-ban text-red-400" />
                                                <span className="text-red-400 font-medium text-sm">BLOCKED</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-3 h-3 rounded-full ${!isAvailable
                                                ? 'bg-red-500 animate-pulse'
                                                : selectedNode === node.nodeKey
                                                    ? 'bg-orange-500 shadow-lg shadow-orange-500/50'
                                                    : 'bg-gray-500'
                                                }`} />
                                            <div>
                                                <h4 className="text-base text-white font-medium">{node.name}</h4>
                                                <p className="text-xs text-gray-400">Bot Hosting</p>
                                            </div>
                                        </div>

                                        {/* Node Status */}
                                        <div className="ml-6">
                                            <div className={`flex items-center gap-2 mb-1 ${!isAvailable ? 'text-red-400' : 'text-green-400'
                                                }`}>
                                                <i className={`fas ${!isAvailable ? 'fa-times-circle' : 'fa-check-circle'
                                                    } text-xs`} />
                                                <span className="text-xs font-medium">
                                                    {statusMessage}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Node Specs */}
                                        {node.processor && (
                                            <div className="ml-6 mt-1">
                                                <div className="flex items-center gap-2">
                                                    <i className="fas fa-microchip text-blue-400 text-xs" />
                                                    <span className="text-xs text-gray-300 font-mono">
                                                        {node.processor}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {selectedNode === node.nodeKey && isAvailable && (
                                        <div className="absolute top-2 right-2">
                                            <div className="bg-orange-500 rounded-full p-1">
                                                <i className="fas fa-check text-white text-xs" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Custom Configuration */}
            <div className="grid lg:grid-cols-2 gap-8">
                {/* Configuration Controls */}
                <div className="space-y-6">
                    <h3 className="text-xl font-semibold text-white mb-4">Bot Configuration</h3>

                    {/* RAM Slider */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-gray-300">
                                <i className="fas fa-memory text-green-400 mr-2" />
                                RAM Memory
                            </label>
                            <span className="text-green-400 font-semibold">{config.ram}GB</span>
                        </div>
                        <input
                            type="range"
                            min="0.5"
                            max="8"
                            step="0.5"
                            value={config.ram}
                            onChange={(e) => updateConfig({ ram: parseFloat(e.target.value) })}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-green"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>0.5GB</span>
                            <span>8GB</span>
                        </div>
                    </div>

                    {/* CPU Slider */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-gray-300">
                                <i className="fas fa-microchip text-orange-400 mr-2" />
                                CPU Power
                            </label>
                            <span className="text-orange-400 font-semibold">{config.cpu}%</span>
                        </div>
                        <input
                            type="range"
                            min="25"
                            max="200"
                            step="25"
                            value={config.cpu}
                            onChange={(e) => updateConfig({ cpu: parseInt(e.target.value) })}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-orange"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>25%</span>
                            <span>200%</span>
                        </div>
                    </div>

                    {/* Storage Slider */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-gray-300">
                                <i className="fas fa-hdd text-purple-400 mr-2" />
                                SSD Storage
                            </label>
                            <span className="text-purple-400 font-semibold">
                                {config.storage < 1 ? `${Math.round(config.storage * 1024)}MB` : `${config.storage}GB`}
                            </span>
                        </div>
                        <input
                            type="range"
                            min="0.25"
                            max="100"
                            step="0.25"
                            value={config.storage}
                            onChange={(e) => updateConfig({ storage: parseFloat(e.target.value) })}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-purple"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>256MB</span>
                            <span>100GB</span>
                        </div>
                    </div>

                    {/* Pricing Display */}
                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-gray-400">Estimated Price</span>
                            <span className="text-2xl font-bold text-orange-400">₹{estimatedPrice}</span>
                        </div>
                        <div className="text-sm text-gray-500">per month</div>

                        {/* Price Breakdown */}
                        <div className="mt-3 pt-3 border-t border-white/10 space-y-1 text-xs text-gray-400">
                            <div className="flex justify-between">
                                <span>Base Price</span>
                                <span>₹150</span>
                            </div>
                            <div className="flex justify-between">
                                <span>RAM ({config.ram}GB × ₹200)</span>
                                <span>₹{config.ram * 200}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>CPU ({config.cpu}% × ₹2)</span>
                                <span>₹{config.cpu * 2}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Storage ({config.storage < 1 ? `${Math.round(config.storage * 1024)}MB` : `${config.storage}GB`} × ₹10)</span>
                                <span>₹{Math.round(config.storage * 10)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Deploy Button */}
                    <Button
                        variant="primary"
                        size="lg"
                        className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500"
                        onClick={handleDeploy}
                        disabled={isDeploying}
                    >
                        {isDeploying ? (
                            <>
                                <i className="fas fa-spinner fa-spin mr-2" />
                                Deploying Bot...
                            </>
                        ) : (
                            <>
                                <i className="fas fa-rocket mr-2" />
                                Deploy {selectedBotType === 'nodejs' ? 'Node.js' : 'Python'} Bot
                            </>
                        )}
                    </Button>
                </div>

                {/* Premium Nova Robot Display */}
                <div className="flex flex-col items-center justify-center">
                    <PremiumNovaRobot
                        config={config}
                        isBotConfig={true}
                    />

                    {/* Configuration Summary */}
                    <div className="mt-6 bg-white/5 rounded-xl p-4 w-full max-w-sm">
                        <h4 className="text-white font-semibold mb-3 text-center">Bot Configuration</h4>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Type:</span>
                                <span className="text-white font-medium">
                                    {selectedBotType === 'nodejs' ? 'Node.js' : 'Python'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">RAM:</span>
                                <span className="text-green-400">{config.ram}GB</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">CPU:</span>
                                <span className="text-orange-400">{config.cpu}%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Storage:</span>
                                <span className="text-purple-400">
                                    {config.storage < 1 ? `${Math.round(config.storage * 1024)}MB` : `${config.storage}GB`}
                                </span>
                            </div>
                            <div className="pt-2 border-t border-white/10 flex justify-between">
                                <span className="text-gray-400">Monthly Cost:</span>
                                <span className="text-orange-400 font-bold">₹{estimatedPrice}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bot Payment Modal */}
            <BotPaymentModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                config={config}
                selectedNode={selectedNode}
                selectedBotType={selectedBotType}
                onSuccess={handlePaymentSuccess}
            />
        </div>
    );
};

export default BotConfigurator;