'use client';

import React, { useState, useEffect } from 'react';
import { Server } from '@/types';
import { apiClient } from '@/utils/api';
import ServerCard from './ServerCard';
import Button from '@/components/ui/Button';

interface LifecycleInfo {
    serverId: string;
    expiresAt: number;
    status: 'active' | 'suspended' | 'deleted';
    daysRemaining: number;
    suspendedAt?: number;
    deleteAt?: number;
}

interface ServerListProps {
    // No props needed - servers are shown after purchase only
}

const ServerList: React.FC<ServerListProps> = () => {
    const [servers, setServers] = useState<Record<string, Server>>({});
    const [lifecycleData, setLifecycleData] = useState<Record<string, LifecycleInfo>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchServers = async () => {
        try {
            setIsLoading(true);
            const response = await apiClient.getUserServers();

            if (response.success && response.data) {
                setServers(response.data.servers);
                setError(null);
            } else {
                setError('Failed to fetch servers');
            }
        } catch (err) {
            setError('Failed to fetch servers');
            console.error('Error fetching servers:', err);
        } finally {
            // Minimum loading time of 500ms for better UX
            setTimeout(() => setIsLoading(false), 500);
        }
    };

    const fetchLifecycleData = async () => {
        try {
            const token = apiClient.getToken();
            if (!token) return;

            const response = await fetch('/api/lifecycle/servers', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success && data.servers) {
                    const lifecycleMap: Record<string, LifecycleInfo> = {};
                    data.servers.forEach((server: any) => {
                        lifecycleMap[server.serverId] = {
                            serverId: server.serverId,
                            expiresAt: server.expiresAt,
                            status: server.status,
                            daysRemaining: server.daysRemaining,
                            suspendedAt: server.suspendedAt,
                            deleteAt: server.deleteAt
                        };
                    });
                    setLifecycleData(lifecycleMap);
                }
            }
        } catch (err) {
            console.error('Error fetching lifecycle data:', err);
        }
    };

    const handleRenew = async (serverId: string) => {
        try {
            const token = apiClient.getToken();
            console.log('[Renewal] Token check:', token ? 'Token found' : 'No token');
            console.log('[Renewal] Token value:', token ? token.substring(0, 20) + '...' : 'null');
            console.log('[Renewal] Is authenticated:', apiClient.isAuthenticated());

            // Check cookies and localStorage directly
            console.log('[Renewal] All cookies:', document.cookie);
            console.log('[Renewal] localStorage authToken:', localStorage.getItem('authToken') ? 'exists' : 'missing');

            if (!token || !apiClient.isAuthenticated()) {
                console.error('[Renewal] Authentication failed - redirecting to login');
                alert('Please log in to renew your server');
                window.location.href = '/login';
                return;
            }

            // Get the server to find its price
            const server = servers[serverId];
            const lifecycle = lifecycleData[serverId];
            let renewalAmount = 299; // Default fallback

            // First check if server has stored monthly price (most accurate)
            if (server?.monthlyPrice && server.monthlyPrice > 0) {
                renewalAmount = server.monthlyPrice;
                console.log('[Renewal] Using stored monthlyPrice:', renewalAmount);
            } else if (server?.price && server.price > 0) {
                renewalAmount = server.price;
                console.log('[Renewal] Using stored price:', renewalAmount);
            } else if (server?.config) {
                // Calculate from config using the same formula as pricing.ts
                // This matches the frontend pricing calculator
                const { ram = 4, cpu = 2, storage = 50, backup = 3, allocation = 1 } = server.config;

                // Get node-based RAM pricing (default to node 1 pricing)
                const nodeId = server.node?.id?.toString() || '1';
                const ramPricePerGB = nodeId === '3' ? 70 : nodeId === '2' ? 60 : 50; // Singapore=70, Mumbai2=60, Mumbai1=50

                // Calculate using the same formula as pricing.ts
                const ramCost = ram * ramPricePerGB;
                const cpuCost = cpu * 60; // ₹60 per core
                const storageCost = storage * 20; // ₹20 per GB
                const backupCost = backup * 10; // ₹10 per slot
                const allocationCost = allocation * 20; // ₹20 per allocation

                renewalAmount = ramCost + cpuCost + storageCost + backupCost + allocationCost;
                console.log('[Renewal] Calculated from config:', { ram, cpu, storage, backup, allocation, nodeId, renewalAmount });
            }

            console.log('[Renewal] Final renewal amount for server', serverId, ':', renewalAmount);
            console.log('[Renewal] Sending request with token:', token.substring(0, 20) + '...');

            // Create renewal order
            const orderResponse = await fetch('/api/create-renewal-order', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    serverId,
                    amount: renewalAmount
                })
            });

            console.log('[Renewal] Response status:', orderResponse.status);
            const orderData = await orderResponse.json();
            console.log('[Renewal] Response data:', orderData);

            if (!orderResponse.ok) {
                console.error('[Renewal] Request failed:', orderData);
                alert(`Renewal Failed: ${orderData.error || 'Unknown error'}`);
                return;
            }

            if (orderData.success && orderData.razorpay_order_id) {
                // Load Razorpay SDK if not already loaded
                if (typeof (window as any).Razorpay === 'undefined') {
                    await new Promise<void>((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                        script.onload = () => resolve();
                        script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
                        document.head.appendChild(script);
                    });
                }

                // Get user email from token
                let userEmail = 'customer@example.com';
                try {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    userEmail = payload.email || userEmail;
                } catch (e) {
                    console.warn('Could not parse token for email');
                }

                // Initialize Razorpay payment
                const options = {
                    key: orderData.razorpay_key_id,
                    amount: orderData.amount,
                    currency: orderData.currency || 'INR',
                    name: 'Nova Nodes',
                    description: 'Server Renewal',
                    order_id: orderData.razorpay_order_id,
                    prefill: {
                        email: userEmail
                    },
                    theme: {
                        color: '#6366f1'
                    },
                    handler: async (response: any) => {
                        // Verify and redirect
                        try {
                            await fetch('/api/verify-payment', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({
                                    razorpay_order_id: response.razorpay_order_id,
                                    razorpay_payment_id: response.razorpay_payment_id,
                                    razorpay_signature: response.razorpay_signature,
                                    orderId: orderData.orderId
                                })
                            });
                        } catch (e) {
                            console.warn('Payment verification call failed');
                        }
                        window.location.href = `/payment-success?orderId=${orderData.orderId}&type=renewal`;
                    }
                };

                const razorpay = new (window as any).Razorpay(options);
                razorpay.open();
            } else {
                alert(orderData.error || 'Failed to create renewal order');
            }
        } catch (err) {
            console.error('Error renewing server:', err);
            alert('Failed to process renewal. Please try again.');
        }
    };

    useEffect(() => {
        fetchServers();
        fetchLifecycleData();

        // Refresh lifecycle data every minute
        const interval = setInterval(fetchLifecycleData, 60000);
        return () => clearInterval(interval);
    }, []);

    const serverList = Object.values(servers);

    if (isLoading) {
        return (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-white">Your Servers</h2>
                </div>

                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-gray-400">Loading servers...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-white">Your Servers</h2>
                </div>

                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-red-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-exclamation-triangle text-red-400 text-2xl" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">Error Loading Servers</h3>
                    <p className="text-gray-400 mb-6">{error}</p>
                    <Button variant="secondary" onClick={fetchServers}>
                        <i className="fas fa-redo" />
                        Try Again
                    </Button>
                </div>
            </div>
        );
    }

    // Count servers by lifecycle status
    const expiringCount = serverList.filter(s => {
        const lifecycle = lifecycleData[s.id];
        if (lifecycle) {
            return lifecycle.status === 'active' && lifecycle.daysRemaining <= 5;
        }
        // Fallback to server.expiry
        if (s.expiry || s.expiresAt) {
            const expiryDate = s.expiry || s.expiresAt || 0;
            const daysRemaining = Math.ceil((expiryDate - Date.now()) / (24 * 60 * 60 * 1000));
            return daysRemaining > 0 && daysRemaining <= 5;
        }
        return false;
    }).length;

    const suspendedCount = serverList.filter(s => {
        const lifecycle = lifecycleData[s.id];
        if (lifecycle) {
            return lifecycle.status === 'suspended';
        }
        // Fallback to server.lifecycleStatus
        return s.lifecycleStatus === 'suspended';
    }).length;

    return (
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">
                    Your Servers {serverList.length > 0 && (
                        <span className="text-sm text-gray-400 font-normal">
                            ({serverList.length})
                        </span>
                    )}
                </h2>
                <Button variant="secondary" size="sm" onClick={() => { fetchServers(); fetchLifecycleData(); }}>
                    <i className="fas fa-sync-alt" />
                    Refresh
                </Button>
            </div>

            {/* Lifecycle Warnings */}
            {(expiringCount > 0 || suspendedCount > 0) && (
                <div className="mb-6 space-y-3">
                    {suspendedCount > 0 && (
                        <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                                <i className="fas fa-pause-circle text-orange-400 text-xl" />
                                <div>
                                    <p className="text-orange-400 font-medium">
                                        {suspendedCount} server(s) suspended
                                    </p>
                                    <p className="text-orange-400/70 text-sm">
                                        Renew now to restore access before permanent deletion
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                    {expiringCount > 0 && (
                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                                <i className="fas fa-clock text-yellow-400 text-xl" />
                                <div>
                                    <p className="text-yellow-400 font-medium">
                                        {expiringCount} server(s) expiring soon
                                    </p>
                                    <p className="text-yellow-400/70 text-sm">
                                        Renew within 5 days to avoid service interruption
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {serverList.length === 0 ? (
                /* Empty State */
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-server text-gray-400 text-2xl" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">No servers yet</h3>
                    <p className="text-gray-400 mb-6">Your servers will appear here once you purchase them</p>
                </div>
            ) : (
                /* Server Grid */
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {serverList.map((server) => {
                        // Build lifecycle info from server object if not in lifecycleData
                        let serverLifecycleInfo = lifecycleData[server.id];
                        if (!serverLifecycleInfo && (server.expiry || server.expiresAt)) {
                            const expiryDate = server.expiry || server.expiresAt || 0;
                            const now = Date.now();
                            const daysRemaining = Math.ceil((expiryDate - now) / (24 * 60 * 60 * 1000));
                            serverLifecycleInfo = {
                                serverId: server.id,
                                expiresAt: expiryDate,
                                status: (server.lifecycleStatus as 'active' | 'suspended' | 'deleted') || (daysRemaining <= 0 ? 'suspended' : 'active'),
                                daysRemaining: Math.max(0, daysRemaining),
                                suspendedAt: server.suspendedAt,
                                deleteAt: server.deleteAt
                            };
                        }
                        return (
                            <ServerCard
                                key={server.id}
                                server={server}
                                onUpdate={() => { fetchServers(); fetchLifecycleData(); }}
                                lifecycleInfo={serverLifecycleInfo}
                                onRenew={handleRenew}
                            />
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ServerList;