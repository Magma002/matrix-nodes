'use client';

import React, { useState } from 'react';
import { ServerConfig } from '@/types';
import { apiClient } from '@/utils/api';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

declare global {
    interface Window {
        Razorpay: any;
    }
}

interface BotPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    config: ServerConfig;
    selectedNode: string;
    selectedBotType: 'nodejs' | 'python';
    onSuccess: (serverId: string) => void;
}

const BotPaymentModal: React.FC<BotPaymentModalProps> = ({
    isOpen,
    onClose,
    config,
    selectedNode,
    selectedBotType,
    onSuccess,
}) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string>('');

    // Calculate bot pricing
    const basePrice = 150;
    const ramPrice = config.ram * 200;
    const cpuPrice = config.cpu * 2;
    const storagePrice = config.storage * 10;
    const totalPrice = Math.round(basePrice + ramPrice + cpuPrice + storagePrice);

    const handlePayment = async () => {
        setLoading(true);
        setError('');

        try {
            // Create a custom plan based on the bot configuration
            const customPlan = {
                name: 'custom-bot',
                displayName: `Custom ${selectedBotType === 'nodejs' ? 'Node.js' : 'Python'} Bot`,
                type: 'bot',
                resources: {
                    ram: { amount: config.ram },
                    cpu: { percentage: config.cpu },
                    storage: { amount: config.storage },
                    databases: 1,
                    backups: { retention: 3 }
                }
            };

            console.log('Creating bot order with custom plan:', {
                planId: 'custom-bot',
                amount: totalPrice,
                botType: selectedBotType,
                nodeId: selectedNode,
                customPlan: customPlan
            });

            const response = await apiClient.createOrder(
                'custom-bot', // planId
                totalPrice, // amount
                'purchase', // type
                undefined, // targetServerId
                selectedBotType, // botType
                undefined, // serverType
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
                        console.error('Failed to parse token:', e);
                    }
                }

                // Initialize Razorpay payment
                const options = {
                    key: response.razorpay_key_id,
                    amount: response.amount,
                    currency: response.currency || 'INR',
                    name: 'Nova Nodes',
                    description: `${selectedBotType === 'nodejs' ? 'Node.js' : 'Python'} Bot Hosting`,
                    order_id: response.razorpay_order_id,
                    prefill: {
                        email: userEmail
                    },
                    theme: {
                        color: '#f97316' // Orange color for bot hosting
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
        } catch (error) {
            console.error('Payment error:', error);
            setError(error instanceof Error ? error.message : 'Payment failed. Please try again.');
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Complete Your Bot Purchase">
            <div className="space-y-6">
                {/* Bot Configuration Summary */}
                <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-4">Bot Configuration</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Bot Type:</span>
                            <span className="text-white font-medium">
                                {selectedBotType === 'nodejs' ? 'Node.js' : 'Python'}
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">RAM:</span>
                            <span className="text-white font-medium">{config.ram}GB</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">CPU:</span>
                            <span className="text-white font-medium">{config.cpu}%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Storage:</span>
                            <span className="text-white font-medium">
                                {config.storage < 1 ? `${Math.round(config.storage * 1024)}MB` : `${config.storage}GB`}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Pricing Breakdown */}
                <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-4">Pricing Breakdown</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Base Price:</span>
                            <span className="text-white">₹{basePrice}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">RAM ({config.ram}GB × ₹200):</span>
                            <span className="text-white">₹{ramPrice}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">CPU ({config.cpu}% × ₹2):</span>
                            <span className="text-white">₹{cpuPrice}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Storage ({config.storage < 1 ? `${Math.round(config.storage * 1024)}MB` : `${config.storage}GB`} × ₹10):</span>
                            <span className="text-white">₹{Math.round(storagePrice)}</span>
                        </div>
                        <div className="border-t border-white/10 pt-3 mt-3">
                            <div className="flex justify-between text-lg font-bold">
                                <span className="text-white">Total Monthly:</span>
                                <span className="text-orange-400">₹{totalPrice}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features */}
                <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-4">What's Included</h3>
                    <ul className="space-y-2">
                        <li className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>24/7 Uptime & Monitoring</span>
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>Auto-restart on Crash</span>
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>DDoS Protection</span>
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>Full FTP Access</span>
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fas fa-check text-green-400" />
                            <span>Database Support</span>
                        </li>
                    </ul>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                        <p className="text-red-400 text-sm">{error}</p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={loading}
                        className="flex-1"
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handlePayment}
                        loading={loading}
                        className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500"
                    >
                        {loading ? 'Processing...' : `Pay ₹${totalPrice}`}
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

export default BotPaymentModal;
