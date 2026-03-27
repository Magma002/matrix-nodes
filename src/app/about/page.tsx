'use client';

import React from 'react';
import PageWrapper from '@/components/ui/PageWrapper';

const AboutPage = () => {
    const teamMembers = [
        {
            name: 'Alex Johnson',
            role: 'CEO & Founder',
            image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
            description: 'Former Google engineer with 10+ years in cloud infrastructure.'
        },
        {
            name: 'Sarah Chen',
            role: 'CTO',
            image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
            description: 'Expert in distributed systems and game server optimization.'
        },
        {
            name: 'Mike Rodriguez',
            role: 'Head of Operations',
            image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
            description: 'Ensures 99.99% uptime with our enterprise infrastructure.'
        },
        {
            name: 'Emma Wilson',
            role: 'Customer Success',
            image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
            description: '24/7 support specialist dedicated to your success.'
        }
    ];

    const stats = [
        { value: '50,000+', label: 'Active Servers' },
        { value: '99.99%', label: 'Uptime SLA' },
        { value: '24/7', label: 'Support' },
        { value: '15+', label: 'Global Locations' }
    ];

    const values = [
        {
            icon: 'fas fa-rocket',
            title: 'Innovation',
            description: 'We constantly push the boundaries of hosting technology to deliver cutting-edge solutions.'
        },
        {
            icon: 'fas fa-shield-alt',
            title: 'Reliability',
            description: 'Your success depends on our uptime. We guarantee enterprise-grade reliability.'
        },
        {
            icon: 'fas fa-heart',
            title: 'Community',
            description: 'Built by gamers, for gamers. We understand what the gaming community needs.'
        },
        {
            icon: 'fas fa-users',
            title: 'Support',
            description: 'Our expert team is available 24/7 to help you succeed with your projects.'
        }
    ];

    return (
        <PageWrapper currentPage="about">
            {/* Hero Section */}
            <section className="relative pt-32 pb-20 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-6">
                            <i className="fas fa-info-circle text-blue-400" />
                            <span className="text-blue-400 font-medium">About Nova Nodes</span>
                        </div>
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 font-display">
                            Powering the Future of 
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400"> Game Hosting</span>
                        </h1>
                        <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                            Founded in 2020, Nova Nodes has grown from a small startup to a leading provider of 
                            game server hosting, serving over 50,000 active servers worldwide with enterprise-grade infrastructure.
                        </p>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, index) => (
                            <div key={index} className="text-center">
                                <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                                    {stat.value}
                                </div>
                                <div className="text-gray-400 font-medium">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our Story Section */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 font-display">
                                Our Story
                            </h2>
                            <div className="space-y-6 text-gray-300 leading-relaxed">
                                <p>
                                    Nova Nodes was born from frustration. As passionate gamers, our founders experienced 
                                    countless server crashes, poor performance, and unreliable hosting providers that 
                                    simply didn't understand the gaming community's needs.
                                </p>
                                <p>
                                    We set out to build something different - a hosting platform designed specifically 
                                    for gamers, by gamers. Every feature, every optimization, and every decision is made 
                                    with one goal in mind: delivering the best possible gaming experience.
                                </p>
                                <p>
                                    Today, we're proud to power some of the largest gaming communities in the world, 
                                    from small friend groups to massive networks with thousands of concurrent players.
                                </p>
                            </div>
                        </div>
                        <div className="relative">
                            <div className="glass rounded-2xl p-8">
                                <img 
                                    src="https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                                    alt="Team working"
                                    className="w-full h-64 object-cover rounded-xl"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Our Values Section */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 font-display">
                            Our Values
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            These core principles guide everything we do at Nova Nodes.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {values.map((value, index) => (
                            <div key={index} className="glass glass-hover rounded-xl p-6 text-center">
                                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                                    <i className={`${value.icon} text-white text-2xl`} />
                                </div>
                                <h3 className="text-xl font-semibold text-white mb-3">
                                    {value.title}
                                </h3>
                                <p className="text-gray-400">
                                    {value.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team Section */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 font-display">
                            Meet Our Team
                        </h2>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                            The passionate individuals behind Nova Nodes, dedicated to your success.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {teamMembers.map((member, index) => (
                            <div key={index} className="glass glass-hover rounded-xl p-6 text-center">
                                <img 
                                    src={member.image}
                                    alt={member.name}
                                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                                />
                                <h3 className="text-xl font-semibold text-white mb-1">
                                    {member.name}
                                </h3>
                                <div className="text-blue-400 font-medium mb-3">
                                    {member.role}
                                </div>
                                <p className="text-gray-400 text-sm">
                                    {member.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Mission Section */}
            <section className="py-20" data-scroll-animate>
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="glass glass-hover rounded-2xl p-12">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-6">
                            <i className="fas fa-bullseye text-white text-2xl" />
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 font-display">
                            Our Mission
                        </h2>
                        <p className="text-xl text-gray-300 leading-relaxed">
                            To empower gamers and developers worldwide with reliable, high-performance hosting 
                            solutions that enable them to focus on what they do best - creating amazing gaming experiences.
                        </p>
                    </div>
                </div>
            </section>
        </PageWrapper>
    );
};

export default AboutPage;