'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ServerConfig } from '@/types';
import PageWrapper from '@/components/ui/PageWrapper';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import MinecraftConfigurator from '@/components/configurator/MinecraftConfigurator';
import { useNodeStatus } from '@/hooks/useNodeStatus';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import LoadingText from '@/components/ui/LoadingText';
import LoadingCard from '@/components/ui/LoadingCard';

const MinecraftPage = () => {
    const [showConfigurator, setShowConfigurator] = useState(false);
    const [nodes, setNodes] = useState<any>({});
    const [serverTypes, setServerTypes] = useState<any>({});
    const [loading, setLoading] = useState(true);

    // Get node status
    const { nodes: nodeStatus, getAllNodes, getAvailableNodes, loading: nodeLoading } = useNodeStatus();
    const allNodes = getAllNodes();
    const availableNodes = getAvailableNodes();

    useEffect(() => {
        // Load Minecraft nodes and server types
        const loadMinecraftConfig = async () => {
            try {
                const [nodesResponse, serverTypesResponse] = await Promise.all([
                    fetch('/api/minecraft-nodes'),
                    fetch('/api/minecraft-server-types')
                ]);

                if (nodesResponse.ok && serverTypesResponse.ok) {
                    const nodesData = await nodesResponse.json();
                    const serverTypesData = await serverTypesResponse.json();

                    setNodes(nodesData.nodes || {});
                    setServerTypes(serverTypesData.serverTypes || {});
                }
            } catch (error) {
                console.error('Failed to load Minecraft configuration:', error);
            } finally {
                setLoading(false);
            }
        };

        loadMinecraftConfig();
    }, []);

    const handleDeploy = (config: ServerConfig) => {
        console.log('Deploying server with config:', config);
        // Handle server deployment
        setShowConfigurator(false);
    };

    const features = [
        {
            icon: 'fas fa-rocket',
            title: 'Instant Setup',
            description: 'Get your Minecraft server running in under 60 seconds with our automated deployment system.',
            bgImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-shield-alt',
            title: 'DDoS Protection',
            description: 'Enterprise-grade DDoS protection keeps your server online 24/7, even during attacks.',
            bgImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-cogs',
            title: 'Full Control Panel',
            description: 'Manage your server with our intuitive Pterodactyl-based control panel. File manager, console access, and more.',
            bgImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-download',
            title: 'One-Click Modpacks',
            description: 'Install popular modpacks like FTB, Tekkit, and custom modpacks with a single click.',
            bgImage: 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-database',
            title: 'Automatic Backups',
            description: 'Daily automated backups ensure your world is never lost. Restore any backup instantly.',
            bgImage: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-users',
            title: 'Multi-Player Support',
            description: 'Scale from 20 to 500+ players with our high-performance infrastructure.',
            bgImage: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        }
    ];



    const popularModpacks = [
        {
            name: 'All The Mods 9',
            players: '2.5M+',
            description: 'Kitchen sink modpack with 400+ mods',
            image: '/images/modpacks/atm9.jpg'
        },
        {
            name: 'FTB Skies',
            players: '1.8M+',
            description: 'Skyblock adventure with tech and magic',
            image: '/images/modpacks/ftb-skies.jpg'
        },
        {
            name: 'Create: Above and Beyond',
            players: '1.2M+',
            description: 'Engineering-focused progression pack',
            image: '/images/modpacks/create.jpg'
        },
        {
            name: 'Enigmatica 9',
            players: '900K+',
            description: 'Expert mode with guided quests',
            image: '/images/modpacks/enigmatica.jpg'
        }
    ];

    return (
        <PageWrapper currentPage="minecraft">
            {/* Hero Section - Minecraft Block Background Style */}
            <section className="relative pt-16 sm:pt-20 py-16 sm:py-20 overflow-hidden">
                {/* Minecraft Background Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-90"
                    style={{
                        backgroundImage: "url('/assets/minecraft-header.png')"
                    }}
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-900/90" />

                {/* Blurred Minecraft Block Background Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-900/20 via-emerald-900/20 to-green-900/20">
                    <div className="absolute inset-0 opacity-30">
                        {/* Block Pattern */}
                        <div className="absolute inset-0" style={{
                            backgroundImage: `
                                repeating-linear-gradient(90deg, 
                                    transparent 0px, 
                                    rgba(34, 197, 94, 0.1) 1px, 
                                    transparent 2px, 
                                    transparent 40px
                                ),
                                repeating-linear-gradient(0deg, 
                                    transparent 0px, 
                                    rgba(16, 185, 129, 0.1) 1px, 
                                    transparent 2px, 
                                    transparent 40px
                                )
                            `,
                            backgroundSize: '80px 80px'
                        }} />
                        {/* Glowing Minecraft Blocks */}
                        {[...Array(12)].map((_, i) => (
                            <div
                                key={i}
                                className="absolute w-2 h-2 sm:w-3 sm:h-3 rounded-sm animate-pulse"
                                style={{
                                    backgroundColor: i % 2 === 0 ? 'rgba(34, 197, 94, 0.6)' : 'rgba(16, 185, 129, 0.6)',
                                    left: `${10 + (i % 4) * 25}%`,
                                    top: `${15 + Math.floor(i / 4) * 30}%`,
                                    animationDelay: `${i * 0.3}s`,
                                    boxShadow: `0 0 20px ${i % 2 === 0 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(16, 185, 129, 0.8)'}`,
                                    transform: 'rotate(45deg)'
                                }}
                            />
                        ))}
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-4xl mx-auto">
                        {/* Main Heading */}
                        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-6 sm:mb-8 font-display leading-tight">
                            <span className="inline-block bg-green-600/30 px-2 sm:px-3 py-1 rounded-md mb-2">Unleash</span>{' '}
                            Your Minecraft Dreams with Powerful Server Hosting Solutions Built for Gamers
                        </h1>

                        {/* Descriptive Text */}
                        <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-8 sm:mb-10 leading-relaxed max-w-3xl mx-auto">
                            Discover lag-free Minecraft hosting with NOVASHIELD DDoS protection, instant setup, and full mod/plugin support. Whether you're running a small lobby or a massive modded SMP, choose a plan tailored to your server's needs.
                        </p>

                        {/* CTA Button */}
                        <div className="flex flex-col items-center gap-4">
                            {/* Node Status Indicator */}
                            {!nodeLoading && (
                                <div className="flex items-center gap-2 text-sm">
                                    <div className={`w-2 h-2 rounded-full ${availableNodes.length > 0 ? 'bg-green-400 animate-pulse' : 'bg-red-400'
                                        }`}></div>
                                    <span className={`${availableNodes.length > 0 ? 'text-green-400' : 'text-red-400'
                                        }`}>
                                        {allNodes.length > 0
                                            ? `${availableNodes.length}/${allNodes.length} server${allNodes.length > 1 ? 's' : ''} available`
                                            : 'Loading server status...'
                                        }
                                    </span>
                                </div>
                            )}

                            <Button
                                variant="primary"
                                size="lg"
                                onClick={() => setShowConfigurator(true)}
                                disabled={availableNodes.length === 0}
                                className={`bg-gradient-to-r from-green-600 via-green-500 to-green-600 hover:from-green-500 hover:via-green-400 hover:to-green-500 border-0 text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto max-w-xs sm:max-w-none ${availableNodes.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
                                    }`}
                            >
                                <i className="fas fa-rocket mr-2" />
                                {availableNodes.length === 0 ? 'Servers Full' : 'Get Started Today'}
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Server Configurator Section - Right after Hero */}
            <section id="configure" className="py-20 scroll-mt-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-2 mb-6">
                            <i className="fas fa-cogs text-green-400" />
                            <span className="text-green-400 font-medium">Server Configuration</span>
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-4 font-display">
                            Configure Your Perfect Server
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            Watch our Nova Robot upgrade as you customize your server specifications.
                            Real-time pricing and instant deployment.
                        </p>
                    </div>

                    {/* Server Configurator */}
                    <MinecraftConfigurator
                        onDeploy={handleDeploy}
                        loading={false}
                        theme="minecraft"
                        serverTypes={serverTypes}
                    />
                </div>
            </section>

            {/* Feature Cards Section - Below Plans */}
            <section id="highlights" className="py-16 scroll-mt-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Card 1: Instant Server Setup */}
                        <div className="glass glass-hover rounded-xl p-6 transition-all duration-300 hover:-translate-y-1">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-14 h-14 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center mb-4">
                                    <i className="fas fa-server text-white text-xl" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">Instant Server Setup</h3>
                                <p className="text-gray-400 text-sm">Get online in seconds, no waiting.</p>
                            </div>
                        </div>

                        {/* Card 2: 99.99% Uptime SLA */}
                        <div className="glass glass-hover rounded-xl p-6 transition-all duration-300 hover:-translate-y-1">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-14 h-14 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mb-4">
                                    <i className="fas fa-clock text-white text-xl" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">99.99% Uptime SLA</h3>
                                <p className="text-gray-400 text-sm">Your players stay connected, always.</p>
                            </div>
                        </div>

                        {/* Card 3: NOVASHIELD DDoS Protection */}
                        <div className="glass glass-hover rounded-xl p-6 transition-all duration-300 hover:-translate-y-1">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-14 h-14 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center mb-4">
                                    <i className="fas fa-shield-alt text-white text-xl" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">NOVASHIELD DDoS Protection</h3>
                                <p className="text-gray-400 text-sm">Advanced Layer 3/4 defense with Cloudflare Spectrum.</p>
                            </div>
                        </div>

                        {/* Card 4: Mod & Plugin Support */}
                        <div className="glass glass-hover rounded-xl p-6 transition-all duration-300 hover:-translate-y-1">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-4">
                                    <i className="fas fa-plug text-white text-xl" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">Mod & Plugin Support</h3>
                                <p className="text-gray-400 text-sm">Run Forge, Spigot, Fabric, or custom modpacks hassle-free.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 scroll-mt-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-2 mb-6">
                            <i className="fas fa-star text-green-400" />
                            <span className="text-green-400 font-medium">Premium Features</span>
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-4 font-display">
                            Why Choose Nova Nodes?
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            Built for gamers, by gamers. Our infrastructure is optimized specifically for Minecraft hosting.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {loading ? (
                            // Loading state for features
                            [...Array(6)].map((_, index) => (
                                <LoadingCard
                                    key={index}
                                    variant="feature"
                                    className={`animate-pulse animate-delay-${index * 100}`}
                                />
                            ))
                        ) : (
                            // Actual features with staggered animations
                            features.map((feature, index) => (
                                <div
                                    key={index}
                                    className="relative group overflow-hidden rounded-2xl bg-slate-900/50 backdrop-blur-sm border border-slate-700/50 hover:border-slate-600/50 transition-all duration-300 hover:-translate-y-2 animate-fade-in-up animate-delay-${index * 100}"
                                >
                                    {/* Background Image */}
                                    <div
                                        className="absolute inset-0 bg-cover bg-center opacity-70 group-hover:opacity-80 transition-opacity duration-300"
                                        style={{ backgroundImage: `url('${feature.bgImage}')` }}
                                    />

                                    {/* Gradient Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/80 to-slate-900/90" />

                                    {/* Content */}
                                    <div className="relative z-10 p-6 h-full flex flex-col">
                                        <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <i className={`${feature.icon} text-white text-xl`} />
                                        </div>
                                        <h3 className="text-xl font-semibold text-white mb-3 font-display">
                                            {feature.title}
                                        </h3>
                                        <p className="text-gray-300 leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section id="cta" className="py-20 scroll-mt-20" data-scroll-animate>
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="glass glass-hover rounded-2xl p-12">
                        <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
                            <i className="fas fa-rocket text-white text-2xl" />
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-6 font-display">
                            Ready to Start Your Minecraft Adventure?
                        </h2>
                        <p className="text-xl text-gray-400 mb-8">
                            Join thousands of players who trust Nova Nodes for their Minecraft hosting needs.
                        </p>
                        <Button
                            variant="primary"
                            size="lg"
                            onClick={() => setShowConfigurator(true)}
                            disabled={availableNodes.length === 0}
                            className={`bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 ${availableNodes.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                        >
                            <i className="fas fa-rocket" />
                            {availableNodes.length === 0 ? 'Servers Full' : 'Configure Your Server'}
                        </Button>
                    </div>
                </div>
            </section>

            {/* Server Configurator Modal */}
            <Modal
                isOpen={showConfigurator}
                onClose={() => setShowConfigurator(false)}
                title="Configure Your Minecraft Server"
                size="xl"
            >
                <MinecraftConfigurator
                    onDeploy={handleDeploy}
                    serverTypes={serverTypes}
                />
            </Modal>
        </PageWrapper>
    );
};

export default MinecraftPage;