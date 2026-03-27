'use client';

import React, { useState, useMemo } from 'react';
import { ServerConfig } from '@/types';
import { pricingCalculator, COMPONENT_PRICING } from '@/utils/pricing';
import { apiClient } from '@/utils/api';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

declare global {
    interface Window {
        Razorpay: any;
    }
}

interface MinecraftPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    config: ServerConfig;
    selectedNode: string;
    selectedServerType: string;
    onSuccess: (serverId: string) => void;
}

const MinecraftPaymentModal: React.FC<MinecraftPaymentModalProps> = ({
    isOpen,
    onClose,
    config,
    selectedNode,
    selectedServerType,
    onSuccess,
}) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string>('');

    // Calculate pricing based on selected node
    const pricing = useMemo(() => {
        return pricingCalculator.getComponentBreakdown(config, selectedNode);
    }, [config, selectedNode]);

    const pricingInfo = useMemo(() => {
        return pricingCalculator.getPricingInfo(selectedNode);
    }, [selectedNode]);

    const handlePayment = async () => {
        setLoading(true);
        setError('');

        try {
            // Create a custom plan based on the hardware configuration
            const customPlan = {
                name: 'custom-minecraft',
                displayName: 'Custom Minecraft',
                type: 'minecraft',
                resources: {
                    ram: { amount: config.ram },
                    cpu: { percentage: config.cpu * 100 }, // Convert cores to percentage (100% per core)
                    storage: { amount: config.storage },
                    databases: Math.max(1, Math.floor(config.ram / 4)), // 1 database per 4GB RAM
                    backups: { retention: config.backup }, // Use configured backup slots
                    allocations: config.allocation // Use configured allocations
                }
            };

            console.log('Creating Minecraft order with custom plan:', {
                planId: 'custom-minecraft',
                amount: pricing.total,
                serverType: selectedServerType,
                nodeId: selectedNode,
                customPlan: customPlan
            });

            const response = await apiClient.createOrder(
                'custom-minecraft', // planId
                pricing.total, // amount
                'purchase', // type
                undefined, // targetServerId
                undefined, // botType
                selectedServerType, // serverType
                selectedNode, // nodeId
                customPlan // customPlan
            );

            if (response.success) {
                // Load Razorpay SDK if not already loaded
                if (typeof window.Razorpay === 'undefined') {
                    await new Promise<void>((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                        script.onload = () => resolve();
                        script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
                        document.head.appendChild(script);
                    });
                }

                // Get user email from token
                const token = apiClient.getToken();
                let userEmail = 'customer@example.com';
                if (token) {
                    try {
                        const payload = JSON.parse(atob(token.split('.')[1]));
                        userEmail = payload.email || userEmail;
                    } catch (e) {
                        console.warn('Could not parse token for email');
                    }
                }

                // Initialize Razorpay payment
                const options = {
                    key: response.razorpay_key_id,
                    amount: response.amount,
                    currency: response.currency || 'INR',
                    name: 'Nova Nodes',
                    description: 'Minecraft Server Hosting',
                    order_id: response.razorpay_order_id,
                    prefill: {
                        email: userEmail
                    },
                    theme: {
                        color: '#22c55e' // Green theme for Minecraft
                    },
                    handler: async (paymentResponse: any) => {
                        console.log('Payment successful:', paymentResponse);

                        // Verify payment
                        try {
                            await fetch('/api/verify-payment', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({
                                    razorpay_order_id: paymentResponse.razorpay_order_id,
                                    razorpay_payment_id: paymentResponse.razorpay_payment_id,
                                    razorpay_signature: paymentResponse.razorpay_signature,
                                    orderId: response.orderId
                                })
                            });
                        } catch (e) {
                            console.warn('Payment verification call failed, continuing anyway');
                        }

                        // Redirect to success page
                        window.location.href = `/payment-success?orderId=${response.orderId}`;
                    },
                    modal: {
                        ondismiss: () => {
                            setLoading(false);
                            setError('Payment cancelled');
                        }
                    }
                };

                const razorpay = new window.Razorpay(options);
                razorpay.on('payment.failed', (response: any) => {
                    setError(response.error.description || 'Payment failed');
                    setLoading(false);
                });
                razorpay.open();
            } else {
                throw new Error(response.error || 'Failed to create order');
            }
        } catch (error: any) {
            console.error('Payment error:', error);
            setError(error.message || 'Payment failed. Please try again.');
            setLoading(false);
        }
    };

    const getNodeName = (nodeId: string) => {
        const nodeInfo: { [key: string]: { name: string; processor: string } } = {
            '1': { name: 'India-Mumbai-1', processor: 'Intel Xeon E-2386G' },
            '2': { name: 'India-Mumbai-2', processor: 'AMD EPYC 7763' },
            '3': { name: 'Singapore', processor: 'Intel i7-7700K' }
        };
        return nodeInfo[nodeId] || { name: 'Unknown Node', processor: 'Unknown Processor' };
    };

    const getServerTypeName = (typeId: string) => {
        const typeNames: { [key: string]: string } = {
            'forge': 'Forge',
            'paper': 'Paper',
            'sponge': 'Sponge',
            'vanilla': 'Vanilla',
            'bungeecord': 'BungeeCord'
        };
        return typeNames[typeId] || 'Unknown Type';
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Complete Your Minecraft Server Order"
            size="lg"
        >
            <div className="space-y-6">
                {/* Server Configuration Summary */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Server Configuration</h3>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Server Type:</span>
                                <span className="text-white font-medium">{getServerTypeName(selectedServerType)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Location:</span>
                                <div className="text-right">
                                    <div className="text-white font-medium">{getNodeName(selectedNode).name}</div>
                                    <div className="text-xs text-gray-400 font-mono">{getNodeName(selectedNode).processor}</div>
                                </div>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">RAM:</span>
                                <span className="text-white font-medium">{config.ram}GB</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">CPU:</span>
                                <span className="text-white font-medium">{config.cpu} Cores</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Storage:</span>
                                <span className="text-white font-medium">{config.storage}GB NVMe</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Backup Slots:</span>
                                <span className="text-white font-medium">{config.backup}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Allocations:</span>
                                <span className="text-white font-medium">{config.allocation}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Setup Time:</span>
                                <span className="text-green-400 font-medium">~60 seconds</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Uptime SLA:</span>
                                <span className="text-green-400 font-medium">99.99%</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pricing Breakdown */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Pricing Breakdown</h3>

                    <div className="space-y-3">
                        <div className="flex justify-between text-sm text-gray-300">
                            <span>RAM ({config.ram}GB × ₹{pricingInfo.ramPerGB})</span>
                            <span>₹{pricing.ram}/mo</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-300">
                            <span>CPU ({config.cpu} cores × ₹{pricingInfo.cpuPerCore})</span>
                            <span>₹{pricing.cpu}/mo</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-300">
                            <span>Storage ({config.storage}GB × ₹{pricingInfo.storagePerGB})</span>
                            <span>₹{pricing.storage}/mo</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-300">
                            <span>Backups ({config.backup} × ₹{pricingInfo.backupPerSlot})</span>
                            <span>₹{pricing.backup}/mo</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-300">
                            <span>Allocations ({config.allocation} × ₹{pricingInfo.allocationPerSlot})</span>
                            <span>₹{pricing.allocation}/mo</span>
                        </div>
                        <div className="border-t border-white/10 pt-3">
                            <div className="flex justify-between text-xl font-bold text-white">
                                <span>Total Monthly</span>
                                <span className="text-green-400">₹{pricing.total}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features Included */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">What's Included</h3>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>Instant Setup</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>DDoS Protection</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>Full Control Panel</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>Automatic Backups</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>24/7 Support</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>Mod/Plugin Support</span>
                        </div>
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-red-400">
                            <i className="fas fa-exclamation-triangle" />
                            <span className="font-medium">Payment Error</span>
                        </div>
                        <p className="text-red-300 text-sm mt-1">{error}</p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                    <Button
                        variant="secondary"
                        size="lg"
                        onClick={onClose}
                        className="flex-1"
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        size="lg"
                        onClick={handlePayment}
                        loading={loading}
                        className="flex-1 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400"
                    >
                        <i className="fas fa-credit-card" />
                        Pay ₹{pricing.total}/mo
                    </Button>
                </div>

                {/* Security Notice */}
                <div className="text-center text-xs text-gray-500">
                    <i className="fas fa-lock mr-1" />
                    Secure payment powered by Razorpay. Your data is encrypted and protected.
                </div>
            </div>
        </Modal>
    );
};

export default MinecraftPaymentModal;
