'use client';

import React, { useState } from 'react';
import PageWrapper from '@/components/ui/PageWrapper';
import Button from '@/components/ui/Button';
import { useTheme } from '@/contexts/ThemeContext';

const PartnerPage = () => {
    const { currentTheme } = useTheme();
    const [activeProgram, setActiveProgram] = useState('reseller');

    const partnerPrograms = [
        {
            id: 'reseller',
            title: 'Reseller Program',
            icon: 'fas fa-store',
            description: 'Sell our services under your brand',
            commission: 'Up to 30%',
        },
        {
            id: 'affiliate',
            title: 'Affiliate Program',
            icon: 'fas fa-handshake',
            description: 'Earn commissions for referrals',
            commission: 'Up to 20%',
        },
        {
            id: 'technology',
            title: 'Technology Partners',
            icon: 'fas fa-cogs',
            description: 'Integrate with our platform',
            commission: 'Revenue Share',
        },
        {
            id: 'enterprise',
            title: 'Enterprise Partners',
            icon: 'fas fa-building',
            description: 'Large-scale partnerships',
            commission: 'Custom Terms',
        }
    ];

    const benefits = [
        {
            icon: 'fas fa-dollar-sign',
            title: 'Competitive Commissions',
            description: 'Earn up to 30% commission on all sales with transparent tracking and monthly payouts.'
        },
        {
            icon: 'fas fa-chart-line',
            title: 'Marketing Support',
            description: 'Access to marketing materials, co-branded content, and promotional campaigns.'
        },
        {
            icon: 'fas fa-headset',
            title: 'Dedicated Support',
            description: 'Priority support channel and dedicated partner success manager.'
        },
        {
            icon: 'fas fa-graduation-cap',
            title: 'Training & Certification',
            description: 'Comprehensive training programs and certification courses for your team.'
        },
        {
            icon: 'fas fa-tools',
            title: 'Partner Portal',
            description: 'Advanced dashboard with analytics, commission tracking, and sales tools.'
        },
        {
            icon: 'fas fa-trophy',
            title: 'Performance Rewards',
            description: 'Bonus incentives, exclusive events, and recognition for top performers.'
        }
    ];

    const currentPartners = [
        {
            name: 'GameHost Pro',
            logo: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80',
            type: 'Reseller Partner',
            description: 'Leading Minecraft hosting provider in Europe'
        },
        {
            name: 'CloudTech Solutions',
            logo: 'https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80',
            type: 'Technology Partner',
            description: 'Cloud infrastructure and automation tools'
        },
        {
            name: 'ServerMaster',
            logo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80',
            type: 'Affiliate Partner',
            description: 'Gaming community and server management'
        },
        {
            name: 'Enterprise Gaming Corp',
            logo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80',
            type: 'Enterprise Partner',
            description: 'Large-scale gaming infrastructure solutions'
        }
    ];

    const requirements = {
        reseller: [
            'Established business with hosting experience',
            'Minimum $10,000 monthly revenue commitment',
            'Technical support capabilities',
            'Marketing and sales team',
            'Legal business registration'
        ],
        affiliate: [
            'Active online presence or community',
            'Relevant audience in gaming/hosting',
            'Content creation capabilities',
            'Social media following (1000+ followers)',
            'Commitment to promoting our services'
        ],
        technology: [
            'Established technology company',
            'Compatible products or services',
            'Technical integration capabilities',
            'Shared customer base',
            'Long-term partnership commitment'
        ],
        enterprise: [
            'Large enterprise organization',
            'Significant hosting requirements',
            'Strategic partnership potential',
            'Global presence or reach',
            'Custom integration needs'
        ]
    };

    const [formData, setFormData] = useState({
        companyName: '',
        contactName: '',
        email: '',
        phone: '',
        website: '',
        programType: 'reseller',
        experience: '',
        message: ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Partner application submitted:', formData);
    };

    const inputStyle = {
        width: '100%',
        padding: '12px 16px',
        background: currentTheme.glow.replace('0.5', '0.05'),
        border: `1px solid ${currentTheme.primary}30`,
        borderRadius: '8px',
        color: '#fff',
        outline: 'none',
        transition: 'border-color 0.2s',
    };

    const labelStyle = {
        display: 'block',
        fontSize: '0.875rem',
        fontWeight: 500,
        color: '#d1d5db',
        marginBottom: '8px',
    };

    return (
        <PageWrapper currentPage="partner">

            {/* ── Hero ── */}
            <section className="relative pt-32 pb-16 overflow-hidden" style={{ background: '#0a0a0a' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">

                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 rounded-full px-5 py-2 mb-8"
                        style={{
                            background: currentTheme.glow.replace('0.5', '0.1'),
                            border: `1px solid ${currentTheme.primary}`,
                        }}>
                        <i className="fas fa-handshake" style={{ color: currentTheme.accent }} />
                        <span className="text-sm font-medium" style={{ color: currentTheme.accent }}>
                            Partnership Opportunities
                        </span>
                    </div>

                    {/* Two-tone heading */}
                    <h1 className="text-5xl sm:text-6xl font-bold mb-4">
                        <span className="text-white">Grow Your Business </span>
                        <span style={{ color: currentTheme.primary }}>with Nova Nodes</span>
                    </h1>

                    <p className="text-gray-400 text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
                        Join our partner ecosystem and unlock new revenue streams. Whether you're a reseller,
                        affiliate, or technology partner, we have programs designed to help you succeed.
                    </p>
                </div>
            </section>

            {/* ── Partner Programs ── */}
            <section className="py-20" style={{ background: '#0a0a0a' }} data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold mb-3">
                            <span className="text-white">Partnership </span>
                            <span style={{ color: currentTheme.primary }}>Programs</span>
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Choose the partnership model that best fits your business goals and capabilities.
                        </p>
                    </div>

                    {/* Program cards */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                        {partnerPrograms.map((program) => {
                            const isActive = activeProgram === program.id;
                            return (
                                <button
                                    key={program.id}
                                    onClick={() => setActiveProgram(program.id)}
                                    className="rounded-xl p-6 text-center transition-all duration-300"
                                    style={{
                                        background: isActive
                                            ? currentTheme.glow.replace('0.5', '0.12')
                                            : '#0f1a1a',
                                        border: isActive
                                            ? `2px solid ${currentTheme.primary}`
                                            : '1px solid #1a2e2e',
                                        boxShadow: isActive
                                            ? `0 0 20px ${currentTheme.glow}`
                                            : 'none',
                                    }}
                                >
                                    <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4"
                                        style={{
                                            background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                        }}>
                                        <i className={`${program.icon} text-white text-2xl`} />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white mb-1">{program.title}</h3>
                                    <p className="text-gray-400 text-sm mb-3">{program.description}</p>
                                    <span className="text-sm font-semibold" style={{ color: currentTheme.accent }}>
                                        {program.commission}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Program detail panel */}
                    <div className="rounded-xl p-8"
                        style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}30` }}>
                        <div className="grid lg:grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-2xl font-bold text-white mb-5">
                                    {partnerPrograms.find(p => p.id === activeProgram)?.title} Requirements
                                </h3>
                                <ul className="space-y-3">
                                    {requirements[activeProgram as keyof typeof requirements].map((req, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <i className="fas fa-check-circle mt-1 flex-shrink-0"
                                                style={{ color: currentTheme.accent }} />
                                            <span className="text-gray-300">{req}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white mb-5">What You Get</h3>
                                <div className="space-y-4">
                                    {[
                                        { icon: 'fas fa-dollar-sign', text: 'Competitive commission structure' },
                                        { icon: 'fas fa-headset', text: 'Dedicated partner support' },
                                        { icon: 'fas fa-chart-line', text: 'Marketing resources and tools' },
                                        { icon: 'fas fa-graduation-cap', text: 'Training and certification' },
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <i className={`${item.icon} w-4`} style={{ color: currentTheme.accent }} />
                                            <span className="text-gray-300">{item.text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Benefits ── */}
            <section className="py-20" style={{ background: '#0a0a0a' }} data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold mb-3">
                            <span className="text-white">Partner </span>
                            <span style={{ color: currentTheme.primary }}>Benefits</span>
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            We invest in our partners' success with comprehensive support and resources.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {benefits.map((benefit, i) => (
                            <div key={i} className="rounded-xl p-6 transition-all duration-300"
                                style={{
                                    background: '#0f1a1a',
                                    border: `1px solid ${currentTheme.primary}30`,
                                }}
                                onMouseEnter={e => {
                                    (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}`;
                                    (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 20px ${currentTheme.glow}`;
                                }}
                                onMouseLeave={e => {
                                    (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}30`;
                                    (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                                }}
                            >
                                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                                    style={{
                                        background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                    }}>
                                    <i className={`${benefit.icon} text-white text-xl`} />
                                </div>
                                <h3 className="text-xl font-semibold text-white mb-2">{benefit.title}</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">{benefit.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Current Partners ── */}
            <section className="py-20" style={{ background: '#0a0a0a' }} data-scroll-animate>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold mb-3">
                            <span className="text-white">Our </span>
                            <span style={{ color: currentTheme.primary }}>Partners</span>
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Join a growing network of successful partners worldwide.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {currentPartners.map((partner, i) => (
                            <div key={i} className="rounded-xl p-6 text-center transition-all duration-300"
                                style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}30` }}
                                onMouseEnter={e => {
                                    (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}`;
                                    (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 16px ${currentTheme.glow}`;
                                }}
                                onMouseLeave={e => {
                                    (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}30`;
                                    (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                                }}
                            >
                                <img src={partner.logo} alt={partner.name}
                                    className="w-16 h-16 rounded-lg mx-auto mb-4 object-cover"
                                    style={{ border: `2px solid ${currentTheme.primary}40` }} />
                                <h3 className="text-lg font-semibold text-white mb-1">{partner.name}</h3>
                                <div className="text-sm font-medium mb-2" style={{ color: currentTheme.accent }}>
                                    {partner.type}
                                </div>
                                <p className="text-gray-400 text-sm">{partner.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Application Form ── */}
            <section className="py-20" style={{ background: '#0a0a0a' }} data-scroll-animate>
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="rounded-xl p-8"
                        style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}30` }}>

                        <div className="text-center mb-10 pb-6"
                            style={{ borderBottom: `1px solid ${currentTheme.primary}20` }}>
                            <h2 className="text-3xl font-bold mb-2">
                                <span className="text-white">Apply for </span>
                                <span style={{ color: currentTheme.primary }}>Partnership</span>
                            </h2>
                            <p className="text-gray-400">
                                Ready to join our partner network? Fill out the application below.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                {[
                                    { label: 'Company Name *', name: 'companyName', type: 'text', placeholder: 'Your company name' },
                                    { label: 'Contact Name *', name: 'contactName', type: 'text', placeholder: 'Your full name' },
                                ].map(field => (
                                    <div key={field.name}>
                                        <label style={labelStyle}>{field.label}</label>
                                        <input
                                            type={field.type}
                                            name={field.name}
                                            value={formData[field.name as keyof typeof formData]}
                                            onChange={handleInputChange}
                                            required
                                            placeholder={field.placeholder}
                                            style={inputStyle}
                                            onFocus={e => e.currentTarget.style.borderColor = currentTheme.primary}
                                            onBlur={e => e.currentTarget.style.borderColor = `${currentTheme.primary}30`}
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label style={labelStyle}>Email Address *</label>
                                    <input type="email" name="email" value={formData.email}
                                        onChange={handleInputChange} required
                                        placeholder="your@company.com" style={inputStyle}
                                        onFocus={e => e.currentTarget.style.borderColor = currentTheme.primary}
                                        onBlur={e => e.currentTarget.style.borderColor = `${currentTheme.primary}30`}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Phone Number</label>
                                    <input type="tel" name="phone" value={formData.phone}
                                        onChange={handleInputChange}
                                        placeholder="+1 (555) 123-4567" style={inputStyle}
                                        onFocus={e => e.currentTarget.style.borderColor = currentTheme.primary}
                                        onBlur={e => e.currentTarget.style.borderColor = `${currentTheme.primary}30`}
                                    />
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label style={labelStyle}>Website</label>
                                    <input type="url" name="website" value={formData.website}
                                        onChange={handleInputChange}
                                        placeholder="https://yourcompany.com" style={inputStyle}
                                        onFocus={e => e.currentTarget.style.borderColor = currentTheme.primary}
                                        onBlur={e => e.currentTarget.style.borderColor = `${currentTheme.primary}30`}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Program Type *</label>
                                    <select name="programType" value={formData.programType}
                                        onChange={handleInputChange} required
                                        style={{ ...inputStyle, cursor: 'pointer' }}
                                        onFocus={e => e.currentTarget.style.borderColor = currentTheme.primary}
                                        onBlur={e => e.currentTarget.style.borderColor = `${currentTheme.primary}30`}
                                    >
                                        <option value="reseller">Reseller Program</option>
                                        <option value="affiliate">Affiliate Program</option>
                                        <option value="technology">Technology Partner</option>
                                        <option value="enterprise">Enterprise Partner</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label style={labelStyle}>Experience & Background</label>
                                <textarea name="experience" value={formData.experience}
                                    onChange={handleInputChange} rows={4}
                                    placeholder="Tell us about your company's experience in hosting, gaming, or related industries..."
                                    style={{ ...inputStyle, resize: 'none' }}
                                    onFocus={e => e.currentTarget.style.borderColor = currentTheme.primary}
                                    onBlur={e => e.currentTarget.style.borderColor = `${currentTheme.primary}30`}
                                />
                            </div>

                            <div>
                                <label style={labelStyle}>Additional Message</label>
                                <textarea name="message" value={formData.message}
                                    onChange={handleInputChange} rows={4}
                                    placeholder="Any additional information you'd like to share..."
                                    style={{ ...inputStyle, resize: 'none' }}
                                    onFocus={e => e.currentTarget.style.borderColor = currentTheme.primary}
                                    onBlur={e => e.currentTarget.style.borderColor = `${currentTheme.primary}30`}
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-4 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2"
                                style={{
                                    background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                    boxShadow: `0 4px 20px ${currentTheme.glow}`,
                                }}
                                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.opacity = '0.85'}
                                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.opacity = '1'}
                            >
                                <i className="fas fa-paper-plane" />
                                Submit Application
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* ── CTA ── */}
            <section className="py-20" style={{ background: '#0a0a0a' }} data-scroll-animate>
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="rounded-2xl p-12"
                        style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}30` }}>

                        <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-6"
                            style={{
                                background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                boxShadow: `0 0 24px ${currentTheme.glow}`,
                            }}>
                            <i className="fas fa-rocket text-white text-2xl" />
                        </div>

                        <h2 className="text-3xl font-bold mb-4">
                            <span className="text-white">Ready to Partner </span>
                            <span style={{ color: currentTheme.primary }}>with Us?</span>
                        </h2>
                        <p className="text-gray-400 mb-8 leading-relaxed">
                            Join our growing network of successful partners and unlock new revenue opportunities
                            in the gaming and hosting industry.
                        </p>

                        <a href="mailto:partners@novanodes.com"
                            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-medium text-white transition-all duration-300"
                            style={{
                                background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                boxShadow: `0 4px 20px ${currentTheme.glow}`,
                            }}
                            onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.opacity = '0.85'}
                            onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.opacity = '1'}
                        >
                            <i className="fas fa-envelope" />
                            Contact Partner Team
                        </a>
                    </div>
                </div>
            </section>

        </PageWrapper>
    );
};

export default PartnerPage;