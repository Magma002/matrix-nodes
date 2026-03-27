'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import PageWrapper from '@/components/ui/PageWrapper';

const WebPage = () => {
    const [plans, setPlans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPlans();
    }, []);

    const loadPlans = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/custom-plans?type=webhosting`);
            const data = await response.json();

            if (data.success && data.plans) {
                // Get the first processor's plans (or combine all)
                const allPlans: any[] = [];
                Object.values(data.plans).forEach((processorGroup: any) => {
                    processorGroup.plans.forEach((plan: any) => {
                        allPlans.push({
                            name: plan.name,
                            price: `₹${plan.price}`,
                            period: '/month',
                            websites: plan.domains === 'unlimited' ? 'Unlimited' : `${plan.domains} Website${plan.domains > 1 ? 's' : ''}`,
                            storage: `${plan.storage} GB SSD`,
                            bandwidth: `${plan.bandwidth} GB`,
                            email: plan.email === 'unlimited' ? 'Unlimited Email' : `${plan.email} Email Account${plan.email > 1 ? 's' : ''}`,
                            popular: plan.popular,
                            bgImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
                        });
                    });
                });
                setPlans(allPlans.slice(0, 3)); // Take first 3 plans
            }
        } catch (error) {
            console.error('Failed to load web hosting plans:', error);
            // Fallback to default plans
            setPlans(getDefaultPlans());
        } finally {
            setLoading(false);
        }
    };

    const getDefaultPlans = () => {
        return [
            {
                name: 'Starter',
                price: '₹199',
                period: '/month',
                websites: '1 Website',
                storage: '10 GB SSD',
                bandwidth: '100 GB',
                email: '5 Email Accounts',
                popular: false,
                bgImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
            },
            {
                name: 'Professional',
                price: '₹399',
                period: '/month',
                websites: '5 Websites',
                storage: '50 GB SSD',
                bandwidth: '500 GB',
                email: '25 Email Accounts',
                popular: true,
                bgImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
            },
            {
                name: 'Business',
                price: '₹799',
                period: '/month',
                websites: 'Unlimited',
                storage: '100 GB SSD',
                bandwidth: '1000 GB',
                email: 'Unlimited Email',
                popular: false,
                bgImage: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
            }
        ];
    };

    const handlePurchase = () => {
        window.open('https://discord.gg/dsZy7CHM5p', '_blank');
    };
    const features = [
        {
            icon: 'fas fa-lock',
            title: 'Free SSL Certificates',
            description: 'Automatic SSL certificates for all your domains with auto-renewal',
            bgImage: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-tachometer-alt',
            title: 'Global CDN',
            description: 'Lightning-fast content delivery with our global CDN network',
            bgImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-mouse-pointer',
            title: 'One-Click Apps',
            description: 'Install WordPress, Drupal, Joomla, and more with one click',
            bgImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-database',
            title: 'MySQL Databases',
            description: 'Unlimited MySQL databases with phpMyAdmin access',
            bgImage: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-envelope',
            title: 'Email Hosting',
            description: 'Professional email accounts with webmail access',
            bgImage: 'https://images.unsplash.com/photo-1596526131083-e8c633c948d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        {
            icon: 'fas fa-chart-bar',
            title: 'Website Analytics',
            description: 'Built-in analytics and performance monitoring tools',
            bgImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        }
    ];

    return (
        <PageWrapper currentPage="web">
            {/* Hero Section - Cloud/Network Background Style */}
            <section className="relative py-20 overflow-hidden">
                {/* Web Hosting Background Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-90"
                    style={{
                        backgroundImage: "url('/assets/web-header.jpg')"
                    }}
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-900/85 via-slate-900/70 to-slate-900/90" />

                {/* Blurred Cloud/Network Background Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-pink-900/20 to-purple-900/20">
                    <div className="absolute inset-0 opacity-30">
                        {/* Network Pattern */}
                        <div className="absolute inset-0" style={{
                            backgroundImage: `
                                radial-gradient(circle at 20% 30%, rgba(147, 51, 234, 0.2) 0%, transparent 50%),
                                radial-gradient(circle at 80% 70%, rgba(236, 72, 153, 0.2) 0%, transparent 50%),
                                radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.15) 0%, transparent 70%)
                            `
                        }} />
                        {/* Floating Cloud Nodes */}
                        {[...Array(15)].map((_, i) => (
                            <div
                                key={i}
                                className="absolute w-3 h-3 rounded-full animate-pulse"
                                style={{
                                    backgroundColor: i % 3 === 0 ? 'rgba(147, 51, 234, 0.6)' : i % 3 === 1 ? 'rgba(236, 72, 153, 0.6)' : 'rgba(139, 92, 246, 0.6)',
                                    left: `${5 + (i % 5) * 20}%`,
                                    top: `${10 + Math.floor(i / 5) * 25}%`,
                                    animationDelay: `${i * 0.2}s`,
                                    boxShadow: `0 0 25px ${i % 3 === 0 ? 'rgba(147, 51, 234, 0.8)' : i % 3 === 1 ? 'rgba(236, 72, 153, 0.8)' : 'rgba(139, 92, 246, 0.8)'}`
                                }}
                            />
                        ))}
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-4xl mx-auto">
                        {/* Main Heading */}
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-8 font-display leading-tight">
                            <span className="inline-block bg-purple-600/30 px-3 py-1 rounded-md mb-2">Unleash</span>{' '}
                            Your Website's Potential with Lightning-Fast Web Hosting Built for Modern Businesses
                        </h1>

                        {/* Descriptive Text */}
                        <p className="text-lg md:text-xl text-gray-300 mb-10 leading-relaxed max-w-3xl mx-auto">
                            Discover the perfect blend of speed, security, and simplicity. Choose a web hosting plan designed to scale with your business and deliver exceptional performance for your visitors.
                        </p>

                        {/* CTA Button */}
                        <div className="flex justify-center">
                            <Button
                                variant="primary"
                                size="lg"
                                onClick={handlePurchase}
                                className="bg-gradient-to-r from-purple-600 via-purple-500 to-purple-600 hover:from-purple-500 hover:via-purple-400 hover:to-purple-500 border-0 text-lg px-8 py-4"
                            >
                                <i className="fas fa-rocket mr-2" />
                                Get Started Today
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section - Right after Hero */}
            <section id="pricing" className="py-20 scroll-mt-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-6">
                            <i className="fas fa-tags text-purple-400" />
                            <span className="text-purple-400 font-medium">Pricing Plans</span>
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-4 font-display">
                            Choose Your Web Hosting Plan
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            Affordable plans for every website, from personal blogs to business sites
                        </p>
                    </div>

                    {loading ? (
                        <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4" />
                            <p className="text-gray-400">Loading web hosting plans...</p>
                        </div>
                    ) : plans.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-400">No plans available at the moment.</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-3 gap-8">
                            {plans.map((plan, index) => (
                                <div
                                    key={index}
                                    className={`relative overflow-hidden glass glass-hover rounded-2xl text-center transition-all duration-300 hover:-translate-y-2 ${plan.popular ? 'border-purple-400/50 pt-12 pb-8 px-8' : 'p-8'
                                        }`}
                                >
                                    {/* Most Popular Badge */}
                                    {plan.popular && (
                                        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
                                            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                                                MOST POPULAR
                                            </div>
                                        </div>
                                    )}

                                    {/* Gradient Border Effect */}
                                    <div className={`absolute inset-0 bg-gradient-to-br ${plan.popular ? 'from-purple-500/10 to-pink-500/10' : 'from-slate-700/10 to-slate-600/10'} opacity-0 hover:opacity-100 transition-opacity duration-300`} />

                                    {/* Content */}
                                    <div className="relative z-10">
                                        <h3 className="text-2xl font-bold text-white mb-4 font-display">{plan.name}</h3>
                                        <div className="mb-6">
                                            <span className={`text-5xl font-bold ${plan.popular ? 'bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent' : 'text-purple-400'}`}>
                                                {plan.price}
                                            </span>
                                            <span className="text-gray-200 text-lg">{plan.period}</span>
                                        </div>

                                        <div className="space-y-3 mb-8">
                                            <div className="flex items-center justify-center gap-2 text-white">
                                                <i className="fas fa-globe text-purple-400" />
                                                <span className="font-medium">{plan.websites}</span>
                                            </div>
                                            <div className="flex items-center justify-center gap-2 text-white">
                                                <i className="fas fa-hdd text-purple-400" />
                                                <span className="font-medium">{plan.storage}</span>
                                            </div>
                                            <div className="flex items-center justify-center gap-2 text-white">
                                                <i className="fas fa-exchange-alt text-purple-400" />
                                                <span className="font-medium">{plan.bandwidth}</span>
                                            </div>
                                            <div className="flex items-center justify-center gap-2 text-white">
                                                <i className="fas fa-envelope text-purple-400" />
                                                <span className="font-medium">{plan.email}</span>
                                            </div>
                                        </div>

                                        <Button
                                            variant="primary"
                                            size="lg"
                                            className={`w-full ${plan.popular ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600' : ''}`}
                                            onClick={handlePurchase}
                                        >
                                            <i className="fas fa-rocket mr-1" />
                                            Get Started
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 scroll-mt-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-6">
                            <i className="fas fa-star text-purple-400" />
                            <span className="text-purple-400 font-medium">Premium Features</span>
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-4 font-display">
                            Everything You Need to Succeed Online
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            Professional web hosting features designed for modern websites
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
                                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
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
                        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
                            <i className="fas fa-globe text-white text-2xl" />
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-6 font-display">
                            Ready to Launch Your Website?
                        </h2>
                        <p className="text-xl text-gray-400 mb-8">
                            Get online in minutes with our easy-to-use web hosting platform
                        </p>
                        <Button
                            variant="primary"
                            size="lg"
                            onClick={handlePurchase}
                            className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400"
                        >
                            <i className="fas fa-rocket" />
                            Start Hosting Now
                        </Button>
                    </div>
                </div>
            </section>
        </PageWrapper>
    );
};

export default WebPage;