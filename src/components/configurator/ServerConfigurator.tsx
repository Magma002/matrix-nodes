'use client';

import React, { useState, useCallback } from 'react';
import { ServerConfig } from '@/types';
import { pricingCalculator } from '@/utils/pricing';
import PremiumNovaRobot from '@/components/robot/PremiumNovaRobot';
import ConfigSlider from './ConfigSlider';
import LocationSelector from './LocationSelector';
import PaymentModal from '@/components/payment/PaymentModal';
import Button from '@/components/ui/Button';

interface ServerConfiguratorProps {
    onDeploy: (config: ServerConfig) => void;
    loading?: boolean;
    theme?: 'default' | 'minecraft' | 'vps' | 'web' | 'bot';
}

const ServerConfigurator: React.FC<ServerConfiguratorProps> = ({
    onDeploy,
    loading = false,
    theme = 'default',
}) => {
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
        storage: 50,
        backup: 3,
        allocation: 1,
        players: 25,
        location: 'mumbai',
    });

    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

    const pricing = pricingCalculator.getComponentBreakdown(config);

    const handleConfigChange = useCallback((type: keyof ServerConfig, value: number | string) => {
        setConfig(prev => ({
            ...prev,
            [type]: value,
        }));
    }, []);

    const handleLocationChange = useCallback((locationId: string) => {
        handleConfigChange('location', locationId);
    }, [handleConfigChange]);

    const handleDeploy = () => {
        setIsPaymentModalOpen(true);
    };

    const handlePaymentSuccess = (serverId: string) => {
        setIsPaymentModalOpen(false);
        onDeploy(config);
        // You could also redirect to dashboard or show success message
        console.log('Server created successfully:', serverId);
    };

    return (
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
            {/* Header */}
            <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white mb-3">Configure Your Server</h3>
                <p className="text-gray-400">
                    Watch your Nova Robot upgrade as you customize your server specifications
                </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-12 items-start">
                {/* Robot Display */}
                <div className="flex flex-col items-center gap-6 lg:sticky lg:top-24">
                    <PremiumNovaRobot
                        config={config}
                    />
                </div>

                {/* Configuration Panel */}
                <div className="space-y-6">
                    {/* Location Selector */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                        <LocationSelector
                            selectedLocation={config.location}
                            onChange={handleLocationChange}
                        />
                    </div>

                    {/* Hardware Configuration */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className={`w-8 h-8 bg-gradient-to-r ${colors.gradient} rounded-lg flex items-center justify-center`}>
                                <i className="fas fa-cogs text-white text-sm" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white">Hardware Configuration</h3>
                                <p className="text-sm text-gray-400">Customize your server specifications</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* RAM Slider */}
                            <ConfigSlider
                                label="RAM"
                                icon="fas fa-memory"
                                value={config.ram}
                                min={1}
                                max={32}
                                step={1}
                                unit="GB"
                                price={pricingCalculator.calculateComponentCost('ram', config.ram)}
                                onChange={(value) => handleConfigChange('ram', value)}
                                marks={['1GB', '4GB', '8GB', '16GB', '32GB']}
                                theme={theme}
                            />

                            {/* CPU Slider */}
                            <ConfigSlider
                                label="CPU Cores"
                                icon="fas fa-microchip"
                                value={config.cpu}
                                min={1}
                                max={16}
                                step={1}
                                unit=""
                                price={pricingCalculator.calculateComponentCost('cpu', config.cpu)}
                                onChange={(value) => handleConfigChange('cpu', value)}
                                marks={['1', '2', '4', '8', '16']}
                                theme={theme}
                            />

                            {/* Storage Slider */}
                            <ConfigSlider
                                label="NVMe Storage"
                                icon="fas fa-hdd"
                                value={config.storage}
                                min={10}
                                max={1000}
                                step={5}
                                unit="GB"
                                price={pricingCalculator.calculateComponentCost('storage', config.storage)}
                                onChange={(value) => handleConfigChange('storage', value)}
                                marks={['10GB', '50GB', '100GB', '250GB', '500GB', '1TB']}
                                theme={theme}
                            />

                            {/* Players Slider */}
                            <ConfigSlider
                                label="Max Players"
                                icon="fas fa-users"
                                value={config.players}
                                min={10}
                                max={500}
                                step={5}
                                unit=""
                                price={pricingCalculator.calculateComponentCost('players', config.players)}
                                onChange={(value) => handleConfigChange('players', value)}
                                marks={['10', '25', '50', '100', '250', '500']}
                                theme={theme}
                            />
                        </div>
                    </div>

                    {/* Pricing Summary */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 mt-8">
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-gray-300">
                                <span>Base Plan</span>
                                <span>₹{pricing.base}/mo</span>
                            </div>
                            <div className="flex justify-between text-gray-300">
                                <span>Upgrades</span>
                                <span>+₹{pricing.upgrades}/mo</span>
                            </div>
                            <div className="flex justify-between text-xl font-bold text-white pt-3 border-t border-white/10">
                                <span>Total Monthly</span>
                                <span className={colors.text}>₹{pricing.total}</span>
                            </div>
                        </div>

                        <Button
                            variant="primary"
                            size="lg"
                            loading={loading}
                            onClick={handleDeploy}
                            className={`w-full mb-4 bg-gradient-to-r ${colors.gradient} hover:opacity-90`}
                        >
                            <i className="fas fa-rocket" />
                            Deploy Server Now
                        </Button>

                        <div className="flex justify-between text-sm text-gray-400">
                            <div className="flex items-center gap-2">
                                <i className="fas fa-clock text-green-400" />
                                <span>Ready in 60 seconds</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <i className="fas fa-shield-check text-green-400" />
                                <span>99.99% uptime SLA</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Modal */}
            <PaymentModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                config={config}
                onSuccess={handlePaymentSuccess}
            />
        </div>
    );
};

export default ServerConfigurator;