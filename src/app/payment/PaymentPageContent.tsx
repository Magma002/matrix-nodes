'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import PageWrapper from '@/components/ui/PageWrapper';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToastContext } from '@/contexts/ToastContext';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiClient } from '@/utils/api';

declare global {
    interface Window { Razorpay: any; }
}

const PaymentPageContent = () => {
    const { currentTheme } = useTheme();
    const searchParams = useSearchParams();
    const orderId = searchParams?.get('orderId');
    const { user } = useAuth();
    const { success: showSuccess, error: showError } = useToastContext();

    const [activeTab, setActiveTab] = useState('methods');
    const [processingPayment, setProcessingPayment] = useState(false);
    const [orderDetails, setOrderDetails] = useState<any>(null);

    useEffect(() => {
        if (orderId && user) {
            initiatePayment();
        }
    }, [orderId, user]);

    const initiatePayment = async () => {
        if (!orderId) return;
        try {
            setProcessingPayment(true);
            const response = await fetch(`/api/orders/${orderId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiClient.getToken()}`
                }
            });
            const data = await response.json();

            if (data.success && data.order) {
                const order = data.order;
                if (order.razorpayOrderId) {
                    setOrderDetails({
                        orderId: order.orderId,
                        razorpay_order_id: order.razorpayOrderId,
                        razorpay_key_id: data.razorpayKeyId,
                        amount: order.amount * 100,
                        currency: 'INR'
                    });
                } else {
                    showError('Invalid order. Please try again.');
                    setProcessingPayment(false);
                    return;
                }

                if (typeof window.Razorpay === 'undefined') {
                    await new Promise<void>((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                        script.onload = () => resolve();
                        script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
                        document.head.appendChild(script);
                    });
                }

                const options = {
                    key: data.razorpayKeyId,
                    amount: order.amount * 100,
                    currency: 'INR',
                    name: 'Nova Nodes',
                    description: 'Server Hosting Payment',
                    order_id: order.razorpayOrderId,
                    prefill: { email: user?.email || order.email || '' },
                    theme: { color: currentTheme.primary },
                    handler: async (paymentResponse: any) => {
                        try {
                            const verifyResponse = await fetch('/api/verify-payment', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${apiClient.getToken()}`
                                },
                                body: JSON.stringify({
                                    razorpay_order_id: paymentResponse.razorpay_order_id,
                                    razorpay_payment_id: paymentResponse.razorpay_payment_id,
                                    razorpay_signature: paymentResponse.razorpay_signature,
                                    orderId: order.orderId
                                })
                            });
                            const verifyData = await verifyResponse.json();
                            if (verifyData.success) {
                                showSuccess('Payment successful! Redirecting...');
                                setTimeout(() => {
                                    window.location.href = `/payment-success?orderId=${order.orderId}`;
                                }, 2000);
                            } else {
                                showError('Payment verification failed. Please contact support.');
                            }
                        } catch {
                            showError('Payment verification failed. Please contact support.');
                        }
                    },
                    modal: {
                        ondismiss: () => {
                            setProcessingPayment(false);
                            showError('Payment cancelled');
                        }
                    }
                };

                const razorpay = new window.Razorpay(options);
                razorpay.on('payment.failed', (response: any) => {
                    showError(response.error.description || 'Payment failed');
                    setProcessingPayment(false);
                });
                razorpay.open();
            } else {
                showError(data.error || 'Failed to load order details');
                setProcessingPayment(false);
            }
        } catch {
            showError('Failed to initiate payment. Please try again.');
            setProcessingPayment(false);
        }
    };

    // ── Processing state ──
    if (orderId && processingPayment) {
        return (
            <PageWrapper currentPage="payment">
                <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0a' }}>
                    <div className="text-center">
                        <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                            style={{
                                background: currentTheme.glow.replace('0.5', '0.15'),
                                border: `2px solid ${currentTheme.primary}`,
                                boxShadow: `0 0 30px ${currentTheme.glow}`,
                            }}>
                            <LoadingSpinner size="xl" color="primary" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Processing Payment</h2>
                        <p className="text-gray-400">Please complete your payment in the Razorpay checkout window...</p>
                    </div>
                </div>
            </PageWrapper>
        );
    }

    const paymentMethods = [
        {
            name: 'Credit & Debit Cards',
            icon: 'fas fa-credit-card',
            description: 'Visa, Mastercard, American Express, Discover',
            processing: 'Instant',
            fees: 'No additional fees',
            supported: ['Visa', 'Mastercard', 'Amex', 'Discover']
        },
        {
            name: 'Debit Cards',
            icon: 'fas fa-credit-card',
            description: 'Secure debit card payments with instant processing',
            processing: 'Instant',
            fees: 'No additional fees',
            supported: ['Visa Debit', 'Mastercard Debit', 'Maestro', 'Interac']
        },
        {
            name: 'Cryptocurrency',
            icon: 'fab fa-bitcoin',
            description: 'Bitcoin, Ethereum, and other cryptocurrencies',
            processing: '1-6 confirmations',
            fees: 'Network fees apply',
            supported: ['Bitcoin', 'Ethereum', 'Litecoin', 'USDC']
        },
        {
            name: 'Bank Transfer',
            icon: 'fas fa-university',
            description: 'Direct bank transfers for enterprise customers',
            processing: '1-3 business days',
            fees: 'No fees for $500+',
            supported: ['Wire Transfer', 'ACH', 'SEPA']
        },
        {
            name: 'Digital Wallets',
            icon: 'fas fa-wallet',
            description: 'Apple Pay, Google Pay, and other digital wallets',
            processing: 'Instant',
            fees: 'No additional fees',
            supported: ['Apple Pay', 'Google Pay', 'Samsung Pay']
        },
        {
            name: 'Gift Cards & Credits',
            icon: 'fas fa-gift',
            description: 'Nova Nodes gift cards and account credits',
            processing: 'Instant',
            fees: 'No fees',
            supported: ['Gift Cards', 'Account Credits', 'Promo Codes']
        }
    ];

    const securityFeatures = [
        { icon: 'fas fa-shield-alt', title: 'SSL Encryption', description: 'All payment data is encrypted with 256-bit SSL encryption during transmission.' },
        { icon: 'fas fa-lock', title: 'PCI DSS Compliant', description: 'We maintain the highest level of PCI DSS compliance for secure payment processing.' },
        { icon: 'fas fa-eye-slash', title: 'No Data Storage', description: 'We never store your payment information on our servers for maximum security.' },
        { icon: 'fas fa-user-shield', title: 'Fraud Protection', description: 'Advanced fraud detection and prevention systems protect your transactions.' },
        { icon: 'fas fa-certificate', title: '3D Secure', description: 'Additional authentication layer for credit card transactions when required.' },
        { icon: 'fas fa-history', title: 'Transaction Monitoring', description: '24/7 monitoring of all transactions for suspicious activity and anomalies.' }
    ];

    const billingOptions = [
        {
            title: 'Monthly Billing',
            description: 'Pay month-to-month with no long-term commitment',
            icon: 'fas fa-calendar-alt',
            features: ['No setup fees', 'Cancel anytime', 'Flexible scaling', 'Monthly invoices']
        },
        {
            title: 'Annual Billing',
            description: 'Save up to 20% with annual prepayment',
            icon: 'fas fa-calendar-check',
            features: ['20% discount', 'Priority support', 'Free migrations', 'Annual invoices']
        },
        {
            title: 'Enterprise Billing',
            description: 'Custom billing terms for large organizations',
            icon: 'fas fa-building',
            features: ['Custom terms', 'Net 30/60/90', 'Volume discounts', 'Dedicated account manager']
        }
    ];

    const currencies = [
        { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
        { code: 'EUR', name: 'Euro', symbol: '€' },
        { code: 'GBP', name: 'British Pound', symbol: '£' },
        { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
        { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
        { code: 'JPY', name: 'Japanese Yen', symbol: '¥' }
    ];

    const faqs = [
        { question: 'When will I be charged?', answer: "You are charged immediately upon server deployment. For monthly plans, you'll be billed on the same date each month. Annual plans are charged upfront with a 20% discount." },
        { question: 'Can I change my payment method?', answer: 'Yes, you can update your payment method anytime in your account dashboard. Changes take effect on your next billing cycle.' },
        { question: 'Do you offer refunds?', answer: 'We offer a 7-day money-back guarantee for new customers. Refunds are processed within 5-10 business days to your original payment method.' },
        { question: 'Are there any hidden fees?', answer: 'No hidden fees! Our pricing is transparent. The only additional costs might be optional add-ons like extra backups or premium support.' },
        { question: 'What happens if my payment fails?', answer: "We'll retry the payment automatically and send you notifications. If payment fails after 7 days, your service may be suspended until payment is resolved." },
        { question: 'Can I get invoices for my payments?', answer: 'Yes, detailed invoices are automatically generated and sent to your email after each payment. You can also download them from your dashboard.' }
    ];

    const tabs = [
        { id: 'methods', label: 'Payment Methods', icon: 'fas fa-credit-card' },
        { id: 'security', label: 'Security', icon: 'fas fa-shield-alt' },
        { id: 'billing', label: 'Billing Options', icon: 'fas fa-file-invoice' },
        { id: 'faq', label: 'FAQ', icon: 'fas fa-question-circle' }
    ];

    const certifications = [
        { label: 'PCI DSS', sub: 'Level 1 Compliant' },
        { label: 'SSL/TLS', sub: '256-bit Encryption' },
        { label: 'SOC 2', sub: 'Type II Certified' },
        { label: 'GDPR', sub: 'Compliant' },
    ];

    return (
        <PageWrapper currentPage="payment">

            {/* ── Hero ── */}
            <section className="relative pt-32 pb-16 overflow-hidden" style={{ background: '#0a0a0a' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">

                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 rounded-full px-5 py-2 mb-8"
                        style={{
                            background: currentTheme.glow.replace('0.5', '0.1'),
                            border: `1px solid ${currentTheme.primary}`,
                        }}>
                        <i className="fas fa-credit-card" style={{ color: currentTheme.accent }} />
                        <span className="text-sm font-medium" style={{ color: currentTheme.accent }}>
                            Payment Information
                        </span>
                    </div>

                    {/* Two-tone heading */}
                    <h1 className="text-5xl sm:text-6xl font-bold mb-4">
                        <span className="text-white">Secure & Flexible </span>
                        <span style={{ color: currentTheme.primary }}>Payment Options</span>
                    </h1>

                    <p className="text-gray-400 text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
                        We support multiple payment methods and currencies to make it easy for customers worldwide
                        to pay for our services securely and conveniently.
                    </p>

                    {/* Quick trust badges */}
                    <div className="flex flex-wrap justify-center gap-4 mt-10">
                        {[
                            { icon: 'fas fa-lock', text: 'SSL Secured' },
                            { icon: 'fas fa-shield-alt', text: 'PCI Compliant' },
                            { icon: 'fas fa-bolt', text: 'Instant Processing' },
                        ].map((badge, i) => (
                            <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
                                style={{
                                    background: currentTheme.glow.replace('0.5', '0.07'),
                                    border: `1px solid ${currentTheme.primary}30`,
                                    color: currentTheme.accent,
                                }}>
                                <i className={badge.icon} />
                                <span>{badge.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Tab bar ── */}
            <div style={{ background: '#0d1515', borderBottom: `1px solid ${currentTheme.primary}20` }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex overflow-x-auto gap-1 py-3 scrollbar-none justify-center">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200"
                                style={
                                    activeTab === tab.id
                                        ? {
                                            background: currentTheme.primary,
                                            color: '#fff',
                                            boxShadow: `0 0 16px ${currentTheme.glow}`,
                                        }
                                        : { color: '#9ca3af', background: 'transparent' }
                                }
                                onMouseEnter={e => { if (activeTab !== tab.id) (e.currentTarget as HTMLButtonElement).style.color = currentTheme.accent; }}
                                onMouseLeave={e => { if (activeTab !== tab.id) (e.currentTarget as HTMLButtonElement).style.color = '#9ca3af'; }}
                            >
                                <i className={`${tab.icon} text-xs`} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Payment Methods ── */}
            {activeTab === 'methods' && (
                <section className="py-20" style={{ background: '#0a0a0a' }}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold mb-3">
                                <span className="text-white">Accepted Payment </span>
                                <span style={{ color: currentTheme.primary }}>Methods</span>
                            </h2>
                            <p className="text-gray-400 max-w-2xl mx-auto">
                                Choose from a variety of secure payment options that work best for you.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {paymentMethods.map((method, i) => (
                                <div key={i} className="rounded-xl p-6 transition-all duration-300"
                                    style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}25` }}
                                    onMouseEnter={e => {
                                        (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}`;
                                        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 20px ${currentTheme.glow}`;
                                    }}
                                    onMouseLeave={e => {
                                        (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}25`;
                                        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                                    }}
                                >
                                    <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                                        style={{
                                            background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                            boxShadow: `0 4px 14px ${currentTheme.glow}`,
                                        }}>
                                        <i className={`${method.icon} text-white text-xl`} />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white mb-2">{method.name}</h3>
                                    <p className="text-gray-400 text-sm mb-4">{method.description}</p>

                                    <div className="space-y-2 text-sm mb-4">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Processing:</span>
                                            <span style={{ color: currentTheme.accent }}>{method.processing}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Fees:</span>
                                            <span style={{ color: currentTheme.accent }}>{method.fees}</span>
                                        </div>
                                    </div>

                                    <div className="pt-4" style={{ borderTop: `1px solid ${currentTheme.primary}20` }}>
                                        <div className="text-xs text-gray-500 mb-2">Supported:</div>
                                        <div className="flex flex-wrap gap-1">
                                            {method.supported.map((item, idx) => (
                                                <span key={idx} className="px-2 py-1 rounded text-xs"
                                                    style={{
                                                        background: currentTheme.glow.replace('0.5', '0.08'),
                                                        color: currentTheme.accent,
                                                        border: `1px solid ${currentTheme.primary}25`,
                                                    }}>
                                                    {item}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Supported Currencies */}
                        <div className="mt-16">
                            <h3 className="text-2xl font-bold text-white mb-8 text-center">
                                Supported <span style={{ color: currentTheme.primary }}>Currencies</span>
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                                {currencies.map((currency, i) => (
                                    <div key={i} className="rounded-xl p-4 text-center transition-all duration-200"
                                        style={{
                                            background: '#0f1a1a',
                                            border: `1px solid ${currentTheme.primary}25`,
                                        }}
                                        onMouseEnter={e => {
                                            (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}`;
                                            (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 12px ${currentTheme.glow}`;
                                        }}
                                        onMouseLeave={e => {
                                            (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}25`;
                                            (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                                        }}
                                    >
                                        <div className="text-2xl font-bold mb-1" style={{ color: currentTheme.primary }}>
                                            {currency.symbol}
                                        </div>
                                        <div className="text-sm text-white font-medium">{currency.code}</div>
                                        <div className="text-xs text-gray-500 mt-1">{currency.name}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* ── Security ── */}
            {activeTab === 'security' && (
                <section className="py-20" style={{ background: '#0a0a0a' }}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold mb-3">
                                <span className="text-white">Payment </span>
                                <span style={{ color: currentTheme.primary }}>Security</span>
                            </h2>
                            <p className="text-gray-400 max-w-2xl mx-auto">
                                Your payment information is protected by industry-leading security measures.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {securityFeatures.map((feature, i) => (
                                <div key={i} className="rounded-xl p-6 transition-all duration-300"
                                    style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}25` }}
                                    onMouseEnter={e => {
                                        (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}`;
                                        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 20px ${currentTheme.glow}`;
                                    }}
                                    onMouseLeave={e => {
                                        (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}25`;
                                        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                                    }}
                                >
                                    <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                                        style={{
                                            background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                            boxShadow: `0 4px 14px ${currentTheme.glow}`,
                                        }}>
                                        <i className={`${feature.icon} text-white text-lg`} />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
                                </div>
                            ))}
                        </div>

                        {/* Certifications */}
                        <div className="mt-16 text-center">
                            <h3 className="text-2xl font-bold mb-8">
                                <span className="text-white">Security </span>
                                <span style={{ color: currentTheme.primary }}>Certifications</span>
                            </h3>
                            <div className="flex flex-wrap justify-center gap-4">
                                {certifications.map((cert, i) => (
                                    <div key={i} className="px-6 py-4 rounded-xl"
                                        style={{
                                            background: '#0f1a1a',
                                            border: `1px solid ${currentTheme.primary}40`,
                                            boxShadow: `0 0 12px ${currentTheme.glow.replace('0.5', '0.15')}`,
                                        }}>
                                        <div className="font-bold text-lg" style={{ color: currentTheme.accent }}>
                                            {cert.label}
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">{cert.sub}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* ── Billing Options ── */}
            {activeTab === 'billing' && (
                <section className="py-20" style={{ background: '#0a0a0a' }}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold mb-3">
                                <span className="text-white">Flexible Billing </span>
                                <span style={{ color: currentTheme.primary }}>Options</span>
                            </h2>
                            <p className="text-gray-400 max-w-2xl mx-auto">
                                Choose the billing cycle that works best for your business needs.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {billingOptions.map((option, i) => (
                                <div key={i} className="rounded-xl p-8 text-center transition-all duration-300"
                                    style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}25` }}
                                    onMouseEnter={e => {
                                        (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}`;
                                        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 24px ${currentTheme.glow}`;
                                    }}
                                    onMouseLeave={e => {
                                        (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}25`;
                                        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                                    }}
                                >
                                    <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-6"
                                        style={{
                                            background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                            boxShadow: `0 4px 20px ${currentTheme.glow}`,
                                        }}>
                                        <i className={`${option.icon} text-white text-2xl`} />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">{option.title}</h3>
                                    <p className="text-gray-400 text-sm mb-6">{option.description}</p>
                                    <ul className="space-y-3">
                                        {option.features.map((feature, idx) => (
                                            <li key={idx} className="flex items-center justify-center gap-2 text-sm">
                                                <i className="fas fa-check-circle" style={{ color: currentTheme.accent }} />
                                                <span className="text-gray-300">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ── FAQ ── */}
            {activeTab === 'faq' && (
                <section className="py-20" style={{ background: '#0a0a0a' }}>
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold mb-3">
                                <span className="text-white">Frequently Asked </span>
                                <span style={{ color: currentTheme.primary }}>Questions</span>
                            </h2>
                            <p className="text-gray-400">Common questions about payments and billing</p>
                        </div>

                        <div className="space-y-4">
                            {faqs.map((faq, i) => (
                                <div key={i} className="rounded-xl p-6 transition-all duration-300"
                                    style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}25` }}
                                    onMouseEnter={e => {
                                        (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}60`;
                                    }}
                                    onMouseLeave={e => {
                                        (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}25`;
                                    }}
                                >
                                    <h3 className="text-base font-semibold text-white mb-3 flex items-start gap-3">
                                        <i className="fas fa-question-circle mt-0.5 flex-shrink-0"
                                            style={{ color: currentTheme.accent }} />
                                        {faq.question}
                                    </h3>
                                    <p className="text-gray-400 text-sm leading-relaxed ml-6">
                                        {faq.answer}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ── CTA ── */}
            <section className="py-20" style={{ background: '#0a0a0a' }}>
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="rounded-2xl p-12"
                        style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}30` }}>
                        <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-6"
                            style={{
                                background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                boxShadow: `0 0 28px ${currentTheme.glow}`,
                            }}>
                            <i className="fas fa-headset text-white text-2xl" />
                        </div>
                        <h2 className="text-3xl font-bold mb-4">
                            <span className="text-white">Questions About </span>
                            <span style={{ color: currentTheme.primary }}>Payments?</span>
                        </h2>
                        <p className="text-gray-400 mb-8 leading-relaxed">
                            Our billing team is available 24/7 to help with any payment-related questions or issues.
                        </p>
                        <a href="mailto:billing@novanodes.com"
                            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-white transition-all duration-300"
                            style={{
                                background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                boxShadow: `0 4px 20px ${currentTheme.glow}`,
                            }}
                            onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.opacity = '0.85'}
                            onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.opacity = '1'}
                        >
                            <i className="fas fa-envelope" />
                            Contact Billing Team
                        </a>
                    </div>
                </div>
            </section>

        </PageWrapper>
    );
};

export default PaymentPageContent;