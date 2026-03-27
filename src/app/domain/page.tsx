'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import PageWrapper from '@/components/ui/PageWrapper';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

const DomainPage = () => {
    const [showDomainSearch, setShowDomainSearch] = useState(false);
    const [domainQuery, setDomainQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [domainCache, setDomainCache] = useState<{ [key: string]: any }>({});

    // Comprehensive list of well-known domains that are definitely taken
    const knownTakenDomains = [
        'google', 'facebook', 'amazon', 'microsoft', 'apple', 'twitter', 'youtube', 
        'instagram', 'linkedin', 'netflix', 'spotify', 'github', 'stackoverflow',
        'reddit', 'wikipedia', 'yahoo', 'ebay', 'paypal', 'adobe', 'salesforce',
        'oracle', 'ibm', 'intel', 'nvidia', 'tesla', 'uber', 'airbnb', 'dropbox',
        'slack', 'zoom', 'discord', 'twitch', 'tiktok', 'snapchat', 'pinterest',
        'cloudflare', 'aws', 'azure', 'digitalocean', 'linode', 'vultr', 'heroku',
        'vercel', 'netlify', 'firebase', 'mongodb', 'postgresql', 'mysql', 'redis',
        'docker', 'kubernetes', 'jenkins', 'gitlab', 'bitbucket', 'jira', 'confluence'
    ];

    const handleDomainSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!domainQuery.trim()) return;

        const cleanDomain = domainQuery.toLowerCase().trim();
        
        // Check cache first
        if (domainCache[cleanDomain]) {
            setSearchResults(domainCache[cleanDomain]);
            return;
        }

        setIsSearching(true);
        
        // Simulate search delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        try {
            const domains = [
                `${cleanDomain}.com`,
                `${cleanDomain}.net`,
                `${cleanDomain}.org`,
                `${cleanDomain}.io`,
                `${cleanDomain}.co`,
                `${cleanDomain}.dev`
            ];

            const results = domains.map((domain) => {
                const tld = '.' + domain.split('.').pop();
                const getPricing = (tld: string) => {
                    const pricing: { [key: string]: number } = {
                        '.com': 12.99,
                        '.net': 14.99,
                        '.org': 13.99,
                        '.io': 49.99,
                        '.co': 29.99,
                        '.dev': 19.99
                    };
                    return pricing[tld] || 15.99;
                };

                return {
                    domain,
                    available: null, // Don't show availability
                    price: getPricing(tld),
                    showDiscord: true // Flag to show Discord button
                };
            });

            // Cache the results
            setDomainCache(prev => ({
                ...prev,
                [cleanDomain]: results
            }));

            setSearchResults(results);
        } catch (error) {
            console.error('Domain search error:', error);
        } finally {
            setIsSearching(false);
        }
    };

    const features = [
        {
            icon: 'fas fa-search',
            title: 'Domain Search',
            description: 'Find the perfect domain name with our advanced search tools and suggestions.',
            bgImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-shield-alt',
            title: 'Domain Privacy',
            description: 'Protect your personal information with WHOIS privacy protection included free.',
            bgImage: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-sync-alt',
            title: 'Easy Management',
            description: 'Manage DNS, redirects, and subdomains with our intuitive control panel.',
            bgImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-clock',
            title: 'Auto-Renewal',
            description: 'Never lose your domain with automatic renewal and expiration notifications.',
            bgImage: 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-exchange-alt',
            title: 'Free Transfers',
            description: 'Transfer your existing domains to us for free with no downtime.',
            bgImage: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-headset',
            title: '24/7 Support',
            description: 'Expert domain support available around the clock for all your needs.',
            bgImage: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        }
    ];

    const popularTlds = [
        { extension: '.com', price: '$12.99', description: 'Most popular and trusted' },
        { extension: '.net', price: '$14.99', description: 'Perfect for networks' },
        { extension: '.org', price: '$13.99', description: 'Ideal for organizations' },
        { extension: '.io', price: '$49.99', description: 'Popular with tech startups' },
        { extension: '.co', price: '$29.99', description: 'Short and memorable' },
        { extension: '.dev', price: '$19.99', description: 'For developers' },
        { extension: '.app', price: '$24.99', description: 'For mobile apps' },
        { extension: '.tech', price: '$39.99', description: 'Technology focused' }
    ];

    const domainServices = [
        {
            title: 'Domain Registration',
            description: 'Register new domains with instant activation',
            icon: 'fas fa-plus-circle',
            features: ['500+ TLD options', 'Instant activation', 'Free WHOIS privacy', 'DNS management']
        },
        {
            title: 'Domain Transfer',
            description: 'Transfer existing domains with zero downtime',
            icon: 'fas fa-exchange-alt',
            features: ['Free transfers', 'No downtime', 'Bulk transfers', 'Transfer protection']
        },
        {
            title: 'Domain Management',
            description: 'Complete control over your domain portfolio',
            icon: 'fas fa-cogs',
            features: ['DNS editor', 'Subdomain creation', 'URL forwarding', 'Email forwarding']
        }
    ];

    return (
        <PageWrapper currentPage="domain">
            {/* Hero Section - Domain Theme */}
            <section className="relative pt-16 sm:pt-20 py-16 sm:py-20 overflow-hidden">
                {/* Domain Background Pattern */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `
                            radial-gradient(circle at 25% 25%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
                            radial-gradient(circle at 75% 75%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)
                        `
                    }} />
                    {/* Floating Domain Icons */}
                    {[...Array(8)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute w-3 h-3 bg-blue-400/30 rounded-full animate-pulse"
                            style={{
                                left: `${15 + (i % 4) * 20}%`,
                                top: `${20 + Math.floor(i / 4) * 25}%`,
                                animationDelay: `${i * 0.5}s`,
                                boxShadow: '0 0 15px rgba(59, 130, 246, 0.5)'
                            }}
                        />
                    ))}
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-4xl mx-auto">
                        {/* Main Heading */}
                        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-6 sm:mb-8 font-display leading-tight">
                            <span className="inline-block bg-blue-600/30 px-2 sm:px-3 py-1 rounded-md mb-2">Secure</span>{' '}
                            Your Perfect Domain Name with Professional Domain Hosting Solutions
                        </h1>

                        {/* Descriptive Text */}
                        <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-8 sm:mb-10 leading-relaxed max-w-3xl mx-auto">
                            Find and register the perfect domain name for your business. With over 500 TLD options, 
                            free WHOIS privacy, and expert support, we make domain management simple and secure.
                        </p>

                        {/* Domain Search Bar */}
                        <div className="max-w-2xl mx-auto mb-8">
                            <form onSubmit={handleDomainSearch} className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1">
                                    <input
                                        type="text"
                                        value={domainQuery}
                                        onChange={(e) => setDomainQuery(e.target.value)}
                                        placeholder="Enter your domain name..."
                                        className="w-full px-6 py-4 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors text-lg"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="lg"
                                    loading={isSearching}
                                    className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 hover:from-blue-500 hover:via-blue-400 hover:to-blue-500 border-0 px-8 py-4"
                                >
                                    <i className="fas fa-search mr-2" />
                                    Search Domains
                                </Button>
                            </form>
                        </div>

                        {/* Quick TLD Options */}
                        <div className="flex flex-wrap justify-center gap-3 mb-8">
                            {['.com', '.net', '.org', '.io', '.co'].map((tld) => (
                                <button
                                    key={tld}
                                    onClick={() => setDomainQuery(domainQuery.replace(/\.[^.]*$/, '') + tld)}
                                    className="px-4 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-gray-300 hover:text-white hover:border-blue-500 transition-colors"
                                >
                                    {tld}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Domain Search Results */}
            {searchResults.length > 0 && (
                <section className="py-16" data-scroll-animate>
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="glass rounded-xl p-8">
                            <h2 className="text-2xl font-bold text-white mb-6 text-center">
                                Domain Search Results for "{domainQuery}"
                            </h2>
                            <p className="text-center text-gray-400 mb-6">
                                Join our Discord community to check domain availability and get expert assistance with your domain registration.
                            </p>
                            <div className="space-y-4">
                                {searchResults.map((result, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-600">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-3 h-3 rounded-full bg-blue-400 animate-pulse" />
                                            <span className="text-white font-medium">{result.domain}</span>
                                            <span className="text-blue-400 text-sm">
                                                Check availability in Discord
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <span className="text-blue-400 font-bold">${result.price}/year</span>
                                            <a 
                                                href="https://discord.gg/novanodes" 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                                            >
                                                <i className="fab fa-discord" />
                                                <span>Join Discord</span>
                                            </a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Popular TLDs */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-6">
                            <i className="fas fa-globe text-blue-400" />
                            <span className="text-blue-400 font-medium">Domain Extensions</span>
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-4 font-display">
                            Popular Domain Extensions
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            Choose from hundreds of domain extensions to find the perfect fit for your brand.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {popularTlds.map((tld, index) => (
                            <div key={index} className="glass glass-hover rounded-xl p-6 text-center">
                                <div className="text-3xl font-bold text-blue-400 mb-2">
                                    {tld.extension}
                                </div>
                                <div className="text-2xl font-bold text-white mb-2">
                                    {tld.price}
                                </div>
                                <div className="text-gray-400 text-sm mb-4">
                                    {tld.description}
                                </div>
                                <a 
                                    href="https://discord.gg/novanodes" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm font-medium"
                                >
                                    <i className="fab fa-discord mr-2" />
                                    Join Discord
                                </a>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Domain Services */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-white mb-4 font-display">
                            Complete Domain Solutions
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            Everything you need to manage your domain portfolio effectively.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {domainServices.map((service, index) => (
                            <div key={index} className="glass glass-hover rounded-xl p-8">
                                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mb-6">
                                    <i className={`${service.icon} text-white text-2xl`} />
                                </div>
                                <h3 className="text-2xl font-semibold text-white mb-4">
                                    {service.title}
                                </h3>
                                <p className="text-gray-400 mb-6">
                                    {service.description}
                                </p>
                                <ul className="space-y-3">
                                    {service.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-center space-x-3">
                                            <i className="fas fa-check text-green-400 text-sm" />
                                            <span className="text-gray-300">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Feature Cards Section */}
            <section id="highlights" className="py-16 scroll-mt-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Card 1: Instant Registration */}
                        <div className="glass glass-hover rounded-xl p-6 transition-all duration-300 hover:-translate-y-1">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-14 h-14 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center mb-4">
                                    <i className="fas fa-bolt text-white text-xl" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">Instant Registration</h3>
                                <p className="text-gray-400 text-sm">Domains activated immediately after purchase.</p>
                            </div>
                        </div>

                        {/* Card 2: Free Privacy Protection */}
                        <div className="glass glass-hover rounded-xl p-6 transition-all duration-300 hover:-translate-y-1">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-14 h-14 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mb-4">
                                    <i className="fas fa-user-shield text-white text-xl" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">Free Privacy Protection</h3>
                                <p className="text-gray-400 text-sm">WHOIS privacy included at no extra cost.</p>
                            </div>
                        </div>

                        {/* Card 3: Easy DNS Management */}
                        <div className="glass glass-hover rounded-xl p-6 transition-all duration-300 hover:-translate-y-1">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-14 h-14 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center mb-4">
                                    <i className="fas fa-network-wired text-white text-xl" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">Easy DNS Management</h3>
                                <p className="text-gray-400 text-sm">Intuitive control panel for all DNS settings.</p>
                            </div>
                        </div>

                        {/* Card 4: 24/7 Expert Support */}
                        <div className="glass glass-hover rounded-xl p-6 transition-all duration-300 hover:-translate-y-1">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-4">
                                    <i className="fas fa-headset text-white text-xl" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">24/7 Expert Support</h3>
                                <p className="text-gray-400 text-sm">Domain experts available around the clock.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 scroll-mt-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-6">
                            <i className="fas fa-star text-blue-400" />
                            <span className="text-blue-400 font-medium">Premium Features</span>
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-4 font-display">
                            Why Choose Nova Domains?
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            Professional domain management with enterprise-grade features and support.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="relative group overflow-hidden rounded-2xl bg-slate-900/50 backdrop-blur-sm border border-slate-700/50 hover:border-slate-600/50 transition-all duration-300 hover:-translate-y-2"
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
                                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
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
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section id="cta" className="py-20 scroll-mt-20" data-scroll-animate>
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="glass glass-hover rounded-2xl p-12">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
                            <i className="fas fa-globe text-white text-2xl" />
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-6 font-display">
                            Ready to Secure Your Domain?
                        </h2>
                        <p className="text-xl text-gray-400 mb-8">
                            Join thousands of businesses who trust Nova Nodes for their domain hosting needs.
                        </p>
                        <Button
                            variant="primary"
                            size="lg"
                            onClick={() => setShowDomainSearch(true)}
                            className="bg-gradient-to-r from-blue-600 to-purple-500 hover:from-blue-500 hover:to-purple-400"
                        >
                            <i className="fas fa-search" />
                            Search Domains Now
                        </Button>
                    </div>
                </div>
            </section>

            {/* Domain Search Modal */}
            <Modal
                isOpen={showDomainSearch}
                onClose={() => setShowDomainSearch(false)}
                title="Domain Search"
                size="lg"
            >
                <div className="p-6">
                    <form onSubmit={handleDomainSearch} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Enter Domain Name
                            </label>
                            <input
                                type="text"
                                value={domainQuery}
                                onChange={(e) => setDomainQuery(e.target.value)}
                                placeholder="mydomain"
                                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                            />
                        </div>
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            loading={isSearching}
                            className="w-full"
                        >
                            <i className="fas fa-search mr-2" />
                            Search Available Domains
                        </Button>
                    </form>
                </div>
            </Modal>
        </PageWrapper>
    );
};

export default DomainPage;