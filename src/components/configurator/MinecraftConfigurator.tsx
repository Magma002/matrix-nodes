'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { ServerConfig } from '@/types';
import { pricingCalculator } from '@/utils/pricing';
import PremiumNovaRobot from '@/components/robot/PremiumNovaRobot';
import ConfigSlider from './ConfigSlider';
import MinecraftPaymentModal from '@/components/payment/MinecraftPaymentModal';
import Button from '@/components/ui/Button';
import { useNodeStatus } from '@/hooks/useNodeStatus';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import LoadingText from '@/components/ui/LoadingText';

interface MinecraftConfiguratorProps {
    onDeploy: (config: ServerConfig) => void;
    loading?: boolean;
    theme?: 'default' | 'minecraft' | 'vps' | 'web' | 'bot';
    serverTypes?: any;
    selectedNodeId?: string;
}

const MinecraftConfigurator: React.FC<MinecraftConfiguratorProps> = ({
    onDeploy,
    loading = false,
    theme = 'minecraft',
    serverTypes = {},
    selectedNodeId = '1',
}) => {
    // Get node status
    const { nodes: nodeStatus, isNodeAvailable, getNodeStatusMessage } = useNodeStatus();

    // Theme colors
    const themeColors = {
        minecraft: {
            primary: 'green',
            gradient: 'from-green-500 to-emerald-500',
            text: 'text-green-400',
            border: 'border-green-500/20',
            bg: 'bg-green-500/10',
        },
        vps: {
            primary: 'blue',
            gradient: 'from-blue-500 to-cyan-500',
            text: 'text-blue-400',
            border: 'border-blue-500/20',
            bg: 'bg-blue-500/10',
        },
        web: {
            primary: 'purple',
            gradient: 'from-purple-500 to-pink-500',
            text: 'text-purple-400',
            border: 'border-purple-500/20',
            bg: 'bg-purple-500/10',
        },
        bot: {
            primary: 'orange',
            gradient: 'from-orange-500 to-red-500',
            text: 'text-orange-400',
            border: 'border-orange-500/20',
            bg: 'bg-orange-500/10',
        },
        default: {
            primary: 'primary',
            gradient: 'from-secondary-500 to-accent-500',
            text: 'text-primary-400',
            border: 'border-white/10',
            bg: 'bg-white/5',
        },
    };

    const colors = themeColors[theme] || themeColors.default;
    const [config, setConfig] = useState<ServerConfig>({
        ram: 4,
        cpu: 2,
        storage: 5,
        backup: 3,
        allocation: 1,
        location: 'mumbai',
    });

    const [selectedNode, setSelectedNode] = useState<string>(selectedNodeId);
    const [selectedServerType, setSelectedServerType] = useState<string>('paper');
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

    // Auto-select first available node when nodes load
    useEffect(() => {
        if (nodeStatus.length > 0 && (!selectedNode || !nodeStatus.find(n => n.id === selectedNode))) {
            const firstAvailableNode = nodeStatus.find(node => isNodeAvailable(node.id));
            if (firstAvailableNode) {
                setSelectedNode(firstAvailableNode.id);
                pricingCalculator.setSelectedNode(firstAvailableNode.id);
            } else {
                // If no nodes are available, select the first one anyway for display
                setSelectedNode(nodeStatus[0].id);
                pricingCalculator.setSelectedNode(nodeStatus[0].id);
            }
        }
    }, [nodeStatus, selectedNode, isNodeAvailable]);

    // Update selected node when prop changes
    useEffect(() => {
        setSelectedNode(selectedNodeId);
        pricingCalculator.setSelectedNode(selectedNodeId);
    }, [selectedNodeId]);

    // Calculate pricing based on selected node
    const pricing = useMemo(() => {
        return pricingCalculator.getComponentBreakdown(config, selectedNode);
    }, [config, selectedNode]);

    // Get pricing info for current node
    const pricingInfo = useMemo(() => {
        return pricingCalculator.getPricingInfo(selectedNode);
    }, [selectedNode]);

    const handleConfigChange = useCallback((type: keyof ServerConfig, value: number | string) => {
        console.log(`🔍 ALLOCATION DEBUG - Config change: ${type} = ${value}`);
        setConfig(prev => {
            const newConfig = {
                ...prev,
                [type]: value,
            };
            console.log('🔍 ALLOCATION DEBUG - New config:', newConfig);
            return newConfig;
        });
    }, []);

    const handleDeploy = () => {
        setIsPaymentModalOpen(true);
    };

    const handlePaymentSuccess = (serverId: string) => {
        setIsPaymentModalOpen(false);
        onDeploy(config);
        console.log('Server created successfully:', serverId);
    };

    return (
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sm:p-6 lg:p-8">
            {/* Header */}
            <div className="text-center mb-6 sm:mb-8">
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 sm:mb-3">Configure Your Minecraft Server</h3>
                <p className="text-sm sm:text-base text-gray-400">
                    Choose your server location, type, and customize specifications
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-start">
                {/* Robot Display - Hidden on mobile, shown on larger screens */}
                <div className="hidden lg:flex flex-col items-center gap-6 lg:sticky lg:top-24">
                    <PremiumNovaRobot
                        config={config}
                        nodeId={selectedNode}
                    />
                </div>

                {/* Configuration Panel */}
                <div className="space-y-4 sm:space-y-6 lg:col-span-1">
                    {/* Node Selection */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 sm:p-6">
                        <div className="flex items-center gap-3 mb-4 sm:mb-6">
                            <div className={`w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r ${colors.gradient} rounded-lg flex items-center justify-center`}>
                                <i className="fas fa-globe text-white text-xs sm:text-sm" />
                            </div>
                            <div>
                                <h3 className="text-base sm:text-lg font-semibold text-white">Server Location</h3>
                                <p className="text-xs sm:text-sm text-gray-400">Choose your server node for optimal performance</p>
                            </div>
                        </div>

                        {nodeStatus.length === 0 ? (
                            <div className="text-center py-8">
                                <LoadingSpinner size="lg" color="primary" className="mx-auto mb-4" />
                                <LoadingText text="Loading server nodes" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                                {nodeStatus.map((node, index) => {
                                    const nodePrice = pricingCalculator.getRamPriceForNode(node.id);
                                    const nodeProcessor = pricingCalculator.getProcessorForNode(node.id);
                                    const isAvailable = isNodeAvailable(node.id);
                                    const statusMessage = getNodeStatusMessage(node.id);

                                    return (
                                        <div
                                            key={node.id}
                                            className={`relative p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 touch-manipulation animate-fade-in-up animate-delay-${index * 100} ${!isAvailable
                                                ? 'border-red-500/30 bg-gradient-to-br from-red-500/5 to-red-500/10 cursor-not-allowed'
                                                : selectedNode === node.id
                                                    ? `border-cyan-500 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 cursor-pointer shadow-lg shadow-cyan-500/20`
                                                    : 'border-white/10 bg-white/5 hover:border-cyan-500/50 hover:bg-white/10 cursor-pointer'
                                                }`}
                                            onClick={() => {
                                                if (isAvailable) {
                                                    setSelectedNode(node.id);
                                                    pricingCalculator.setSelectedNode(node.id);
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
                                                        : selectedNode === node.id
                                                            ? 'bg-cyan-500 shadow-lg shadow-cyan-500/50'
                                                            : 'bg-gray-500'
                                                        }`} />
                                                    <div>
                                                        <h4 className="text-sm sm:text-base text-white font-medium">{node.name}</h4>
                                                        <p className="text-xs text-gray-400">
                                                            {node.location}
                                                        </p>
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

                                                    <div className="text-xs text-gray-400 mb-1">
                                                        {node.currentServers}/{node.maxServers} servers
                                                    </div>
                                                </div>

                                                {nodeProcessor && (
                                                    <div className="ml-6 mt-2 space-y-1.5">
                                                        <div className="flex items-center gap-2">
                                                            <i className="fas fa-microchip text-blue-400 text-xs flex-shrink-0" />
                                                            <span className="text-xs text-gray-300 font-mono break-words">
                                                                {nodeProcessor}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <i className="fas fa-tag text-cyan-400 text-xs flex-shrink-0" />
                                                            <span className="text-xs text-cyan-400 font-medium">
                                                                ₹{nodePrice}/GB RAM
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {selectedNode === node.id && isAvailable && (
                                                <div className="absolute top-2 right-2">
                                                    <div className="bg-cyan-500 rounded-full p-1">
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

                    {/* Server Type Selection */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 sm:p-6">
                        <div className="flex items-center gap-3 mb-4 sm:mb-6">
                            <div className={`w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r ${colors.gradient} rounded-lg flex items-center justify-center`}>
                                <i className="fas fa-server text-white text-xs sm:text-sm" />
                            </div>
                            <div>
                                <h3 className="text-base sm:text-lg font-semibold text-white">Server Type</h3>
                                <p className="text-xs sm:text-sm text-gray-400">Select your Minecraft server software</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            {Object.entries(serverTypes).map(([typeId, type]: [string, any]) => {
                                return (
                                    <div
                                        key={typeId}
                                        className={`relative p-3 sm:p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 touch-manipulation ${selectedServerType === typeId
                                            ? `border-cyan-500 bg-gradient-to-r from-cyan-500/10 to-blue-500/10`
                                            : 'border-white/10 bg-white/5 hover:border-cyan-500/50'
                                            }`}
                                        onClick={() => setSelectedServerType(typeId)}
                                    >
                                        <div className="flex items-start">
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm sm:text-base text-white font-medium mb-1">{type.name}</h4>
                                                <p className="text-xs text-gray-400 leading-relaxed">{type.description}</p>
                                            </div>
                                        </div>
                                        {selectedServerType === typeId && (
                                            <div className="absolute top-2 right-2">
                                                <i className="fas fa-check text-cyan-500 text-sm" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Hardware Configuration */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 sm:p-6">
                        <div className="flex items-center gap-3 mb-4 sm:mb-6">
                            <div className={`w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r ${colors.gradient} rounded-lg flex items-center justify-center`}>
                                <i className="fas fa-cogs text-white text-xs sm:text-sm" />
                            </div>
                            <div>
                                <h3 className="text-base sm:text-lg font-semibold text-white">Hardware Configuration</h3>
                                <p className="text-xs sm:text-sm text-gray-400">Customize your server specifications</p>
                            </div>
                        </div>

                        <div className="space-y-4 sm:space-y-6">
                            {/* RAM Slider */}
                            <ConfigSlider
                                label={`RAM (₹${pricingInfo.ramPerGB}/GB)`}
                                icon="fas fa-memory"
                                value={config.ram}
                                min={1}
                                max={32}
                                step={1}
                                unit="GB"
                                price={pricingCalculator.calculateComponentCost('ram', config.ram, selectedNode)}
                                onChange={(value) => handleConfigChange('ram', value)}
                                marks={['1GB', '4GB', '8GB', '16GB', '32GB']}
                                theme={theme}
                            />

                            {/* CPU Slider */}
                            <ConfigSlider
                                label={`CPU Cores (₹${pricingInfo.cpuPerCore}/core)`}
                                icon="fas fa-microchip"
                                value={config.cpu}
                                min={1}
                                max={16}
                                step={1}
                                unit=""
                                price={pricingCalculator.calculateComponentCost('cpu', config.cpu, selectedNode)}
                                onChange={(value) => handleConfigChange('cpu', value)}
                                marks={['1', '2', '4', '8', '16']}
                                theme={theme}
                            />

                            {/* Storage Slider */}
                            <ConfigSlider
                                label={`NVMe Storage (₹${pricingInfo.storagePerGB}/GB)`}
                                icon="fas fa-hdd"
                                value={config.storage}
                                min={5}
                                max={50}
                                step={5}
                                unit="GB"
                                price={pricingCalculator.calculateComponentCost('storage', config.storage, selectedNode)}
                                onChange={(value) => handleConfigChange('storage', value)}
                                marks={['5GB', '15GB', '25GB', '35GB', '50GB']}
                                theme={theme}
                            />

                            {/* Backup Slots Slider */}
                            <ConfigSlider
                                label={`Backup Slots (₹${pricingInfo.backupPerSlot}/slot)`}
                                icon="fas fa-save"
                                value={config.backup}
                                min={1}
                                max={10}
                                step={1}
                                unit=""
                                price={pricingCalculator.calculateComponentCost('backup', config.backup, selectedNode)}
                                onChange={(value) => handleConfigChange('backup', value)}
                                marks={['1', '3', '5', '7', '10']}
                                theme={theme}
                            />

                            {/* Allocation Slots Slider */}
                            <ConfigSlider
                                label={`Allocations (₹${pricingInfo.allocationPerSlot}/slot)`}
                                icon="fas fa-network-wired"
                                value={config.allocation}
                                min={1}
                                max={5}
                                step={1}
                                unit=""
                                price={pricingCalculator.calculateComponentCost('allocation', config.allocation, selectedNode)}
                                onChange={(value) => handleConfigChange('allocation', value)}
                                marks={['1', '2', '3', '4', '5']}
                                theme={theme}
                            />
                        </div>
                    </div>

                    {/* Pricing Summary */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 sm:p-6 mt-6 sm:mt-8">
                        <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                            <div className="flex justify-between text-sm text-gray-400">
                                <span>RAM ({config.ram}GB × ₹{pricingInfo.ramPerGB})</span>
                                <span>₹{pricing.ram}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-400">
                                <span>CPU ({config.cpu} cores × ₹{pricingInfo.cpuPerCore})</span>
                                <span>₹{pricing.cpu}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-400">
                                <span>Storage ({config.storage}GB × ₹{pricingInfo.storagePerGB})</span>
                                <span>₹{pricing.storage}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-400">
                                <span>Backups ({config.backup} × ₹{pricingInfo.backupPerSlot})</span>
                                <span>₹{pricing.backup}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-400">
                                <span>Allocations ({config.allocation} × ₹{pricingInfo.allocationPerSlot})</span>
                                <span>₹{pricing.allocation}</span>
                            </div>
                            <div className="flex justify-between text-lg sm:text-xl font-bold text-white pt-2 sm:pt-3 border-t border-white/10">
                                <span>Total Monthly</span>
                                <span className={colors.text}>₹{pricing.total}</span>
                            </div>
                        </div>

                        <Button
                            variant="primary"
                            size="lg"
                            loading={loading}
                            onClick={handleDeploy}
                            className={`w-full mb-3 sm:mb-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 py-3 sm:py-4 text-base sm:text-lg`}
                        >
                            <i className="fas fa-rocket" />
                            Deploy Server Now
                        </Button>

                        <div className="flex flex-col sm:flex-row justify-between gap-2 sm:gap-4 text-xs sm:text-sm text-gray-400">
                            <div className="flex items-center gap-2">
                                <i className="fas fa-clock text-cyan-400" />
                                <span>Ready in 60 seconds</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <i className="fas fa-shield-check text-cyan-400" />
                                <span>99.99% uptime SLA</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Modal */}
            <MinecraftPaymentModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                config={config}
                selectedNode={selectedNode}
                selectedServerType={selectedServerType}
                onSuccess={handlePaymentSuccess}
            />
        </div>
    );
};

export default MinecraftConfigurator;