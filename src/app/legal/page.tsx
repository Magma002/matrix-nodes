'use client';

import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import PageWrapper from '@/components/ui/PageWrapper';

const LegalPage = () => {
    const { currentTheme } = useTheme();
    const [activeSection, setActiveSection] = useState('acceptance');

    const tabs = [
        { id: 'terms', label: 'Terms of Service', icon: 'fas fa-file-contract' },
        { id: 'privacy', label: 'Privacy Policy', icon: 'fas fa-shield-alt' },
        { id: 'acceptable', label: 'Acceptable Use', icon: 'fas fa-check-circle' },
        { id: 'refund', label: 'Refund Policy', icon: 'fas fa-money-bill-wave' },
        { id: 'sla', label: 'Service Level Agreement', icon: 'fas fa-handshake' }
    ];

    const [activeTab, setActiveTab] = useState('terms');

    const sections = {
        terms: [
            { id: 'acceptance', label: '1. Acceptance of Terms' },
            { id: 'service', label: '2. Service Description' },
            { id: 'account', label: '3. Account Responsibilities' },
            { id: 'payment', label: '4. Payment Terms' },
            { id: 'limitations', label: '5. Service Limitations' },
        ],
        privacy: [
            { id: 'collect', label: '1. Information We Collect' },
            { id: 'use', label: '2. How We Use Your Information' },
            { id: 'security', label: '3. Data Security' },
            { id: 'rights', label: '4. Your Rights' },
        ],
        acceptable: [
            { id: 'prohibited', label: '1. Prohibited Activities' },
            { id: 'resources', label: '2. Resource Usage' },
            { id: 'content', label: '3. Content Guidelines' },
            { id: 'enforcement', label: '4. Enforcement' },
        ],
        refund: [
            { id: 'eligibility', label: '1. Refund Eligibility' },
            { id: 'process', label: '2. Refund Process' },
            { id: 'nonrefundable', label: '3. Non-Refundable Items' },
            { id: 'partial', label: '4. Partial Refunds' },
        ],
        sla: [
            { id: 'uptime', label: '1. Uptime Guarantee' },
            { id: 'credits', label: '2. Service Credits' },
            { id: 'exclusions', label: '3. Exclusions' },
            { id: 'support', label: '4. Support Response Times' },
        ],
    };

    const tabTitles = {
        terms: 'Terms of Service',
        privacy: 'Privacy Policy',
        acceptable: 'Acceptable Use Policy',
        refund: 'Refund Policy',
        sla: 'Service Level Agreement',
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'terms':
                return (
                    <div className="space-y-10">
                        <div id="acceptance">
                            <h3 className="text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h3>
                            <p className="text-gray-300 leading-relaxed">
                                By accessing and using Nova Nodes services, you accept and agree to be bound by the terms
                                and provision of this agreement. If you do not agree to abide by the above, please do not
                                use this service.
                            </p>
                        </div>
                        <div id="service">
                            <h3 className="text-2xl font-bold text-white mb-4">2. Service Description</h3>
                            <p className="text-gray-300 leading-relaxed">
                                Nova Nodes provides game server hosting, VPS hosting, web hosting, and related services.
                                We reserve the right to modify, suspend, or discontinue any aspect of our services at any time.
                            </p>
                        </div>
                        <div id="account">
                            <h3 className="text-2xl font-bold text-white mb-4">3. Account Responsibilities</h3>
                            <ul className="text-gray-300 space-y-2 ml-4">
                                <li>• You are responsible for maintaining the confidentiality of your account credentials</li>
                                <li>• You must provide accurate and complete information when creating an account</li>
                                <li>• You are responsible for all activities that occur under your account</li>
                                <li>• You must notify us immediately of any unauthorized use of your account</li>
                            </ul>
                        </div>
                        <div id="payment">
                            <h3 className="text-2xl font-bold text-white mb-4">4. Payment Terms</h3>
                            <p className="text-gray-300 leading-relaxed">
                                All services are billed in advance. Failure to pay may result in service suspension or
                                termination. Prices are subject to change with 30 days notice.
                            </p>
                        </div>
                        <div id="limitations">
                            <h3 className="text-2xl font-bold text-white mb-4">5. Service Limitations</h3>
                            <p className="text-gray-300 leading-relaxed">
                                While we strive for 99.99% uptime, we cannot guarantee uninterrupted service. We are not
                                liable for any damages resulting from service interruptions or data loss.
                            </p>
                        </div>
                    </div>
                );
            case 'privacy':
                return (
                    <div className="space-y-10">
                        <div id="collect">
                            <h3 className="text-2xl font-bold text-white mb-4">1. Information We Collect</h3>
                            <p className="text-gray-300 leading-relaxed mb-3">
                                We collect information you provide directly to us, such as when you create an account,
                                make a purchase, or contact us for support.
                            </p>
                            <ul className="text-gray-300 space-y-2 ml-4">
                                <li>• Account information (name, email, billing details)</li>
                                <li>• Usage data and server statistics</li>
                                <li>• Support communications</li>
                                <li>• Payment information (processed securely by third parties)</li>
                            </ul>
                        </div>
                        <div id="use">
                            <h3 className="text-2xl font-bold text-white mb-4">2. How We Use Your Information</h3>
                            <ul className="text-gray-300 space-y-2 ml-4">
                                <li>• To provide and maintain our services</li>
                                <li>• To process payments and send billing notifications</li>
                                <li>• To provide customer support</li>
                                <li>• To improve our services and develop new features</li>
                                <li>• To comply with legal obligations</li>
                            </ul>
                        </div>
                        <div id="security">
                            <h3 className="text-2xl font-bold text-white mb-4">3. Data Security</h3>
                            <p className="text-gray-300 leading-relaxed">
                                We implement appropriate security measures to protect your personal information against
                                unauthorized access, alteration, disclosure, or destruction.
                            </p>
                        </div>
                        <div id="rights">
                            <h3 className="text-2xl font-bold text-white mb-4">4. Your Rights</h3>
                            <p className="text-gray-300 leading-relaxed">
                                You have the right to access, update, or delete your personal information. Contact us
                                at privacy@novanodes.com for any privacy-related requests.
                            </p>
                        </div>
                    </div>
                );
            case 'acceptable':
                return (
                    <div className="space-y-10">
                        <div id="prohibited">
                            <h3 className="text-2xl font-bold text-white mb-4">1. Prohibited Activities</h3>
                            <p className="text-gray-300 leading-relaxed mb-3">The following activities are strictly prohibited:</p>
                            <ul className="text-gray-300 space-y-2 ml-4">
                                <li>• Illegal activities or content that violates applicable laws</li>
                                <li>• Harassment, abuse, or threatening behavior</li>
                                <li>• Spam, phishing, or fraudulent activities</li>
                                <li>• Malware, viruses, or malicious code</li>
                                <li>• Copyright infringement or intellectual property violations</li>
                                <li>• Resource abuse or attempts to compromise our infrastructure</li>
                            </ul>
                        </div>
                        <div id="resources">
                            <h3 className="text-2xl font-bold text-white mb-4">2. Resource Usage</h3>
                            <p className="text-gray-300 leading-relaxed">
                                You must use resources responsibly and within the limits of your plan. Excessive resource
                                usage that affects other customers may result in service limitations or termination.
                            </p>
                        </div>
                        <div id="content">
                            <h3 className="text-2xl font-bold text-white mb-4">3. Content Guidelines</h3>
                            <p className="text-gray-300 leading-relaxed">
                                All content hosted on our platform must comply with applicable laws and regulations.
                                We reserve the right to remove content that violates our policies.
                            </p>
                        </div>
                        <div id="enforcement">
                            <h3 className="text-2xl font-bold text-white mb-4">4. Enforcement</h3>
                            <p className="text-gray-300 leading-relaxed">
                                Violations of this policy may result in warnings, service suspension, or account termination.
                                We reserve the right to take appropriate action to protect our platform and users.
                            </p>
                        </div>
                    </div>
                );
            case 'refund':
                return (
                    <div className="space-y-10">
                        <div id="eligibility">
                            <h3 className="text-2xl font-bold text-white mb-4">1. Refund Eligibility</h3>
                            <p className="text-gray-300 leading-relaxed mb-3">We offer refunds under the following conditions:</p>
                            <ul className="text-gray-300 space-y-2 ml-4">
                                <li>• Service cancellation within 7 days of initial purchase</li>
                                <li>• Significant service outages exceeding our SLA commitments</li>
                                <li>• Technical issues that prevent service usage (case-by-case basis)</li>
                                <li>• Billing errors or duplicate charges</li>
                            </ul>
                        </div>
                        <div id="process">
                            <h3 className="text-2xl font-bold text-white mb-4">2. Refund Process</h3>
                            <p className="text-gray-300 leading-relaxed">
                                To request a refund, contact our support team with your account details and reason for
                                the refund request. Refunds are processed within 5-10 business days.
                            </p>
                        </div>
                        <div id="nonrefundable">
                            <h3 className="text-2xl font-bold text-white mb-4">3. Non-Refundable Items</h3>
                            <ul className="text-gray-300 space-y-2 ml-4">
                                <li>• Setup fees and one-time charges</li>
                                <li>• Domain registrations and renewals</li>
                                <li>• Third-party software licenses</li>
                                <li>• Services used for more than 7 days</li>
                            </ul>
                        </div>
                        <div id="partial">
                            <h3 className="text-2xl font-bold text-white mb-4">4. Partial Refunds</h3>
                            <p className="text-gray-300 leading-relaxed">
                                In cases of service downtime exceeding our SLA, we may provide service credits or
                                partial refunds based on the duration and impact of the outage.
                            </p>
                        </div>
                    </div>
                );
            case 'sla':
                return (
                    <div className="space-y-10">
                        <div id="uptime">
                            <h3 className="text-2xl font-bold text-white mb-4">1. Uptime Guarantee</h3>
                            <p className="text-gray-300 leading-relaxed">
                                Nova Nodes guarantees 99.99% uptime for all hosting services. This translates to a
                                maximum of 4.32 minutes of downtime per month.
                            </p>
                        </div>
                        <div id="credits">
                            <h3 className="text-2xl font-bold text-white mb-4">2. Service Credits</h3>
                            <p className="text-gray-300 leading-relaxed mb-3">If we fail to meet our uptime guarantee, you may be eligible for service credits:</p>
                            <ul className="text-gray-300 space-y-2 ml-4">
                                <li>• 99.9% – 99.99% uptime: 5% service credit</li>
                                <li>• 99.0% – 99.9% uptime: 10% service credit</li>
                                <li>• Below 99.0% uptime: 25% service credit</li>
                            </ul>
                        </div>
                        <div id="exclusions">
                            <h3 className="text-2xl font-bold text-white mb-4">3. Exclusions</h3>
                            <ul className="text-gray-300 space-y-2 ml-4">
                                <li>• Scheduled maintenance (with 24-hour notice)</li>
                                <li>• Issues caused by customer configuration or content</li>
                                <li>• Third-party service failures beyond our control</li>
                                <li>• DDoS attacks or other malicious activities</li>
                                <li>• Force majeure events</li>
                            </ul>
                        </div>
                        <div id="support">
                            <h3 className="text-2xl font-bold text-white mb-4">4. Support Response Times</h3>
                            <ul className="text-gray-300 space-y-2 ml-4">
                                <li>• Critical issues: 15 minutes</li>
                                <li>• High priority: 1 hour</li>
                                <li>• Medium priority: 4 hours</li>
                                <li>• Low priority: 24 hours</li>
                            </ul>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    const handleTabChange = (tabId: string) => {
        setActiveTab(tabId);
        setActiveSection(sections[tabId as keyof typeof sections][0].id);
    };

    return (
        <PageWrapper currentPage="legal">
            {/* ── Hero ── */}
            <section className="relative pt-32 pb-16 overflow-hidden" style={{ background: '#0a0a0a' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">

                    {/* "Legal" pill — matches screenshot exactly */}
                    <div className="inline-flex items-center gap-2 rounded-full px-5 py-2 mb-8"
                        style={{ background: currentTheme.glow.replace('0.5', '0.1'), border: `1px solid ${currentTheme.primary}` }}>
                        <i className="fas fa-file-alt" style={{ color: currentTheme.accent }} />
                        <span className="text-sm font-medium" style={{ color: currentTheme.accent }}>Legal</span>
                    </div>

                    {/* Two-tone heading: white + theme color */}
                    <h1 className="text-5xl sm:text-6xl font-bold mb-4">
                        <span className="text-white">Terms of </span>
                        <span style={{ color: currentTheme.primary }}>Service</span>
                    </h1>

                    <p className="text-gray-400 text-base mt-3">Last updated: July 2025</p>
                </div>
            </section>

            {/* ── Tab bar (policy switcher) ── */}
            <div style={{ background: currentTheme.glow.replace('0.5', '0.05'), borderBottom: `1px solid ${currentTheme.primary}30` }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex overflow-x-auto gap-1 py-3 scrollbar-none">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200"
                                style={
                                    activeTab === tab.id
                                        ? { background: currentTheme.primary, color: '#fff' }
                                        : { color: '#9ca3af', background: 'transparent' }
                                }
                                onMouseEnter={e => { if (activeTab !== tab.id) e.currentTarget.style.color = currentTheme.accent; }}
                                onMouseLeave={e => { if (activeTab !== tab.id) e.currentTarget.style.color = '#9ca3af'; }}
                            >
                                <i className={`${tab.icon} text-xs`} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Main content ── */}
            <section className="py-16" style={{ background: '#0a0a0a', minHeight: '70vh' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-4 gap-8 items-start">

                        {/* Sidebar: section anchors */}
                        <div className="lg:col-span-1 sticky top-24">
                            <nav className="space-y-1">
                                {(sections[activeTab as keyof typeof sections] || []).map((sec) => (
                                    <button
                                        key={sec.id}
                                        onClick={() => {
                                            setActiveSection(sec.id);
                                            document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                        }}
                                        className="w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200"
                                        style={
                                            activeSection === sec.id
                                                ? { background: currentTheme.primary, color: '#fff' }
                                                : { color: '#9ca3af', background: 'transparent' }
                                        }
                                        onMouseEnter={e => { if (activeSection !== sec.id) e.currentTarget.style.color = currentTheme.accent; }}
                                        onMouseLeave={e => { if (activeSection !== sec.id) e.currentTarget.style.color = '#9ca3af'; }}
                                    >
                                        {sec.label}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        {/* Content panel */}
                        <div className="lg:col-span-3 rounded-xl p-8"
                            style={{ background: currentTheme.glow.replace('0.5', '0.08'), border: `1px solid ${currentTheme.primary}30` }}>

                            {/* Panel header */}
                            <div className="mb-10 pb-6" style={{ borderBottom: `1px solid ${currentTheme.primary}30` }}>
                                <h2 className="text-3xl font-bold mb-1">
                                    <span className="text-white">
                                        {tabTitles[activeTab as keyof typeof tabTitles]?.split(' ').slice(0, -1).join(' ')}{' '}
                                    </span>
                                    <span style={{ color: currentTheme.primary }}>
                                        {tabTitles[activeTab as keyof typeof tabTitles]?.split(' ').slice(-1)}
                                    </span>
                                </h2>
                                <p className="text-sm text-gray-500">Last updated: July 2025</p>
                            </div>

                            {renderContent()}

                            {/* Footer row */}
                            <div className="mt-12 pt-6 flex items-center justify-between"
                                style={{ borderTop: `1px solid ${currentTheme.primary}30` }}>
                                <span className="text-sm text-gray-500">
                                    Questions? Contact us at{' '}
                                    <a href="mailto:legal@novanodes.com"
                                        style={{ color: currentTheme.primary }}
                                        className="hover:underline">
                                        legal@novanodes.com
                                    </a>
                                </span>
                                <span className="text-sm text-gray-600">Version 2.1</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Contact CTA ── */}
            <section className="py-20" style={{ background: '#0a0a0a' }}>
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="rounded-2xl p-12"
                        style={{ background: currentTheme.glow.replace('0.5', '0.08'), border: `1px solid ${currentTheme.primary}30` }}>
                        <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-6"
                            style={{ background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.accent})` }}>
                            <i className="fas fa-question-circle text-white text-2xl" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-4">Have Questions?</h2>
                        <p className="text-gray-400 mb-8 leading-relaxed">
                            Our legal team is here to help clarify any questions about our policies or terms of service.
                        </p>
                        <a href="mailto:legal@novanodes.com"
                            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-medium text-white transition-all duration-300"
                            style={{ background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.accent})` }}
                            onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                            onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                            <i className="fas fa-envelope" />
                            <span>Contact Legal Team</span>
                        </a>
                    </div>
                </div>
            </section>
        </PageWrapper>
    );
};

export default LegalPage;