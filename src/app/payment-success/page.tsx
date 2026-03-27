'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Button from '@/components/ui/Button';
import PageWrapper from '@/components/ui/PageWrapper';
import { apiClient } from '@/utils/api';

function PaymentSuccessContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get('orderId');
    const orderType = searchParams.get('type'); // 'renewal' or undefined for new server

    const [status, setStatus] = useState<'checking' | 'success' | 'failed' | 'processing'>('checking');
    const [serverInfo, setServerInfo] = useState<any>(null);
    const [renewalInfo, setRenewalInfo] = useState<any>(null);
    const [error, setError] = useState<string>('');
    const [checkCount, setCheckCount] = useState(0);

    const maxChecks = 30; // Check for 5 minutes
    const isRenewal = orderType === 'renewal';

    const checkPaymentStatus = async () => {
        if (!orderId) {
            setError('No order ID found');
            setStatus('failed');
            return;
        }

        try {
            // Use different endpoint for renewal orders
            const endpoint = isRenewal
                ? `/api/confirm-renewal?orderId=${orderId}`
                : `/api/confirm-payment?orderId=${orderId}`;

            const token = apiClient.getToken();
            console.log('[Payment Success] Token check:', token ? 'Token found' : 'No token');
            console.log('[Payment Success] Endpoint:', endpoint);

            const response = await fetch(endpoint, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            const data = await response.json();

            console.log('[Payment Success] Response:', data);

            if (isRenewal) {
                // Handle renewal response
                if (data.success) {
                    setStatus('success');
                    setRenewalInfo(data.renewal || data);
                } else {
                    setStatus('failed');
                    setError(data.error || 'Renewal verification failed');
                }
            } else {
                // Handle new server response
                if (data.success && data.serverId) {
                    setStatus('success');
                    setServerInfo({
                        serverId: data.serverId,
                        orderId: orderId
                    });
                } else if (data.status === 'processing') {
                    setStatus('processing');

                    if (checkCount < maxChecks) {
                        setTimeout(() => {
                            setCheckCount(prev => prev + 1);
                            checkPaymentStatus();
                        }, 10000);
                    }
                } else if (data.status === 'payment_confirmed_server_failed') {
                    setStatus('failed');
                    setError('Payment confirmed, but server creation failed. Please contact support.');
                } else {
                    setStatus('failed');
                    setError(data.error || 'Unknown error occurred');
                }
            }
        } catch (error) {
            console.error('Error checking payment status:', error);
            setError('Error checking status. Please try again.');
            setStatus('failed');
        }
    };

    useEffect(() => {
        if (orderId) {
            // Start checking after 2 seconds
            setTimeout(checkPaymentStatus, 2000);

            // Auto-refresh every 15 seconds for the first few minutes
            const interval = setInterval(() => {
                if (checkCount < 20 && status === 'checking') {
                    checkPaymentStatus();
                }
            }, 15000);

            return () => clearInterval(interval);
        } else {
            setError('No order ID provided');
            setStatus('failed');
        }
    }, [orderId]);

    const getStatusIcon = () => {
        switch (status) {
            case 'success':
                return <i className="fas fa-check text-green-600 text-4xl" />;
            case 'failed':
                return <i className="fas fa-exclamation-triangle text-red-600 text-4xl" />;
            case 'processing':
                return <i className="fas fa-cog fa-spin text-blue-600 text-4xl" />;
            default:
                return <i className="fas fa-spinner fa-spin text-blue-600 text-4xl" />;
        }
    };

    const getStatusMessage = () => {
        switch (status) {
            case 'success':
                return isRenewal ? {
                    title: 'Renewal Successful!',
                    message: 'Your server has been renewed for another 30 days.',
                    color: 'text-green-600'
                } : {
                    title: 'Payment Successful!',
                    message: 'Your bot hosting server has been created successfully.',
                    color: 'text-green-600'
                };
            case 'failed':
                return {
                    title: isRenewal ? 'Renewal Failed' : 'Server Creation Failed',
                    message: error || 'There was an issue processing your request.',
                    color: 'text-red-600'
                };
            case 'processing':
                return {
                    title: isRenewal ? 'Processing Renewal...' : 'Creating Your Server...',
                    message: isRenewal ? 'Please wait while we process your renewal.' : 'Payment confirmed. Your bot server is being created.',
                    color: 'text-blue-600'
                };
            default:
                return {
                    title: 'Processing Payment...',
                    message: 'Please wait while we confirm your payment.',
                    color: 'text-blue-600'
                };
        }
    };

    const statusInfo = getStatusMessage();

    const heroGradient = 'bg-gradient-to-br from-[#0f172a] via-[#020617] to-[#020617]';
    const vibeCard = 'bg-white/5 border border-white/10 backdrop-blur-xl';
    const statusBadgeColor = status === 'success' ? 'from-emerald-400 to-green-600' : status === 'failed' ? 'from-rose-400 to-red-600' : 'from-sky-500 to-blue-700';

    const timelineSteps = [
        {
            title: 'Payment confirmed',
            detail: 'Charged via Razorpay',
            state: 'success'
        },
        {
            title: 'Server provisioning',
            detail: status === 'success' ? 'Provisioned on Pterodactyl' : 'Building resources',
            state: status === 'success' ? 'success' : status === 'processing' || status === 'checking' ? 'active' : 'pending'
        },
        {
            title: 'Ready to game',
            detail: status === 'success' ? 'Access is live' : 'Awaiting provision',
            state: status === 'success' ? 'success' : 'pending'
        }
    ];

    const renderTimeline = () => (
        <div className="space-y-4">
            {timelineSteps.map((step, index) => (
                <div key={step.title} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                        <span className={`h-10 w-10 rounded-full flex items-center justify-center bg-gradient-to-br ${step.state === 'success' ? 'from-emerald-500 to-green-600' : step.state === 'active' ? 'from-sky-500 to-blue-600' : 'from-slate-600 to-slate-700'}`}>
                            <i className={`fas ${step.state === 'success' ? 'fa-check' : step.state === 'active' ? 'fa-cog fa-spin' : 'fa-circle'}`} />
                        </span>
                        {index < timelineSteps.length - 1 && (
                            <div className="flex-1 w-px bg-white/20 mt-3" />
                        )}
                    </div>
                    <div className="flex-1">
                        <p className="text-sm uppercase tracking-[0.3em] text-gray-400">{step.state}</p>
                        <p className="text-lg font-semibold text-white">{step.title}</p>
                        <p className="text-sm text-gray-300">{step.detail}</p>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <PageWrapper currentPage="payment-success" showNavigation={false}>
            <div className={`relative min-h-screen overflow-hidden ${heroGradient}`}>
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-32 left-1/2 w-[500px] h-[500px] rounded-full bg-fuchsia-500/20 blur-[120px] transform -translate-x-1/2" />
                    <div className="absolute bottom-[-120px] right-[-60px] w-[420px] h-[420px] rounded-full bg-cyan-500/10 blur-[100px]" />
                </div>
                <div className="relative z-10 max-w-6xl mx-auto px-6 pb-16 pt-12">
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2 rounded-3xl p-8 shadow-2xl" style={{ background: 'linear-gradient(135deg, rgba(15,23,42,0.9), rgba(2,6,23,0.85))', border: '1px solid rgba(255,255,255,0.06)' }}>
                            <div className="flex items-center justify-between gap-3 mb-2">
                                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${statusBadgeColor} shadow-lg shadow-indigo-500/20 flex items-center justify-center text-white text-xl`}>
                                    <i className={`fas ${status === 'success' ? 'fa-rocket' : status === 'failed' ? 'fa-times' : 'fa-spinner fa-spin'}`} />
                                </div>
                                <div className="text-xs font-semibold tracking-wider text-white/70 uppercase">{status}</div>
                            </div>
                            <h1 className="text-4xl font-bold text-white leading-tight mb-4 font-display">
                                {statusInfo.title}
                            </h1>
                            <p className="text-gray-300 text-lg mb-6">{statusInfo.message}</p>

                            <div className="grid gap-4 md:grid-cols-3">
                                <div className={`${vibeCard} rounded-2xl p-4`}>
                                    <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Order</p>
                                    <p className="text-lg font-semibold text-white mt-2">{orderId || 'Pending'}</p>
                                </div>
                                <div className={`${vibeCard} rounded-2xl p-4`}>
                                    <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Server</p>
                                    <p className="text-lg font-semibold text-white mt-2">{serverInfo?.serverId || renewalInfo?.serverId || 'Assigning...'}</p>
                                </div>
                                <div className={`${vibeCard} rounded-2xl p-4`}>
                                    <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Next step</p>
                                    <p className="text-lg font-semibold text-white mt-2">{status === 'success' ? 'Ready' : status === 'processing' ? 'Provisioning' : 'Review'}</p>
                                </div>
                            </div>

                            <div className="mt-8 space-y-6">
                                <div className={`${vibeCard} rounded-2xl p-6`}>
                                    {renderTimeline()}
                                </div>
                                {(status === 'processing' || status === 'checking') && (
                                    <div className={`${vibeCard} rounded-2xl p-4 border-dashed border border-white/20`}>
                                        <p className="text-sm text-gray-300 mb-2">Still waiting?</p>
                                        <p className="text-xs text-gray-400">We re-check every 15 seconds while you wait for provisioning.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className={`${vibeCard} rounded-3xl p-6`}>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-indigo-300">
                                        <i className="fas fa-heartbeat" />
                                    </div>
                                    <div>
                                        <p className="text-sm uppercase tracking-[0.3em] text-gray-400">Status</p>
                                        <p className="text-2xl font-semibold text-white">{statusInfo.title}</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <p className="text-sm text-gray-400">{statusInfo.message}</p>
                                    {orderId && (
                                        <div className="text-xs text-gray-500">
                                            <div>Order ID: <span className="font-mono text-white">{orderId}</span></div>
                                            {renewalInfo?.expiresAt && (
                                                <div>New expiry: {new Date(renewalInfo.expiresAt).toLocaleDateString()}</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className={`${vibeCard} rounded-3xl p-6`}>
                                <h3 className="text-lg font-semibold text-white mb-3">Actions</h3>
                                <div className="space-y-3">
                                    {(status === 'checking' || status === 'processing') && (
                                        <Button variant="secondary" size="lg" className="w-full" onClick={checkPaymentStatus}>
                                            <i className="fas fa-sync-alt mr-2" />
                                            Refresh Status
                                        </Button>
                                    )}
                                    {status === 'success' && (
                                        <>
                                            <Button variant="primary" size="lg" className="w-full" onClick={() => window.open('https://portal.novanodes.space', '_blank')}>
                                                <i className="fas fa-server mr-2" />
                                                Open Control Panel
                                            </Button>
                                            <Button variant="secondary" size="lg" className="w-full" onClick={() => window.location.href = '/client'}>
                                                <i className="fas fa-tachometer-alt mr-2" />
                                                Client Area
                                            </Button>
                                        </>
                                    )}
                                    {status !== 'success' && (
                                        <Button variant="ghost" size="lg" className="w-full" onClick={() => window.location.href = '/support'}>
                                            <i className="fas fa-life-ring mr-2" />
                                            Contact Support
                                        </Button>
                                    )}
                                </div>
                            </div>

                            <div className={`${vibeCard} rounded-3xl p-6`}>
                                <h3 className="text-lg font-semibold text-white mb-3">Help & Tips</h3>
                                <ul className="space-y-2 text-sm text-gray-300">
                                    <li>⚡ Log into Pterodactyl with your Nova Nodes email.</li>
                                    <li>🛡️ Check the firewall ports if you have trouble connecting.</li>
                                    <li>📧 We send the server details to your registered email.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </PageWrapper>
    );
}

const PaymentSuccessPage = () => {
    return (
        <Suspense fallback={
            <PageWrapper currentPage="payment-success" showNavigation={false}>
                <div className="min-h-screen flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
                </div>
            </PageWrapper>
        }>
            <PaymentSuccessContent />
        </Suspense>
    );
};

export default PaymentSuccessPage;
