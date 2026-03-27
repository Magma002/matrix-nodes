'use client';

import React, { useState } from 'react';
import { ServerConfig } from '@/types';
import { paymentManager, formatCurrency, calculateTax, calculateTotal } from '@/utils/payment';
import { pricingCalculator } from '@/utils/pricing';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { cn } from '@/utils/cn';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    config: ServerConfig;
    onSuccess: (serverId: string) => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
    isOpen,
    onClose,
    config,
    onSuccess
}) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [step, setStep] = useState<'review' | 'processing' | 'success'>('review');

    const pricing = pricingCalculator.getComponentBreakdown(config);
    const subtotal = pricing.total;
    const tax = calculateTax(subtotal);
    const total = calculateTotal(subtotal);

    const handlePayment = async () => {
        setIsProcessing(true);
        setError(null);
        setStep('processing');

        try {
            const result = await paymentManager.completePayment(config, total, 'purchase');

            if (result.success) {
                // Payment initiated via Razorpay
                // The success will be handled by the payment success page
                console.log('Payment initiated successfully');
            } else {
                throw new Error(result.error || 'Payment failed');
            }
        } catch (error) {
            console.error('Payment error:', error);
            setError(error instanceof Error ? error.message : 'Payment failed');
            setStep('review');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleClose = () => {
        if (!isProcessing) {
            setStep('review');
            setError(null);
            onClose();
        }
    };

    const getLocationName = (locationId?: string) => {
        const locations: Record<string, string> = {
            mumbai: '🇮🇳 Mumbai, India',
            noida: '🇮🇳 Noida, India',
            singapore: '🇸🇬 Singapore',
            canada: '🇨🇦 Toronto, Canada',
            london: '🇬🇧 London, UK',
            sydney: '🇦🇺 Sydney, Australia'
        };
        return locations[locationId || 'mumbai'] || '🇮🇳 Mumbai, India';
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Complete Your Order"
            size="lg"
        >
            <div className="space-y-6">
                {step === 'review' && (
                    <>
                        {/* Server Configuration Summary */}
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                <i className="fas fa-server text-primary-400" />
                                Server Configuration
                            </h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">RAM:</span>
                                        <span className="text-white font-medium">{config.ram}GB</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">CPU:</span>
                                        <span className="text-white font-medium">{config.cpu} Cores</span>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Storage:</span>
                                        <span className="text-white font-medium">{config.storage}GB NVMe</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Players:</span>
                                        <span className="text-white font-medium">{config.players}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-white/10">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Location:</span>
                                    <span className="text-white font-medium">{getLocationName(config.location)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Pricing Breakdown */}
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                <i className="fas fa-receipt text-green-400" />
                                Pricing Breakdown
                            </h3>

                            <div className="space-y-3">
                                <div className="flex justify-between text-gray-300">
                                    <span>Base Plan</span>
                                    <span>{formatCurrency(pricing.base)}</span>
                                </div>
                                <div className="flex justify-between text-gray-300">
                                    <span>Hardware Upgrades</span>
                                    <span>{formatCurrency(pricing.upgrades)}</span>
                                </div>
                                <div className="flex justify-between text-gray-300 pt-2 border-t border-white/10">
                                    <span>Subtotal</span>
                                    <span>{formatCurrency(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-gray-300">
                                    <span>GST (18%)</span>
                                    <span>{formatCurrency(tax)}</span>
                                </div>
                                <div className="flex justify-between text-xl font-bold text-white pt-3 border-t border-white/10">
                                    <span>Total Amount</span>
                                    <span className="text-primary-400">{formatCurrency(total)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Methods */}
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                <i className="fas fa-credit-card text-blue-400" />
                                Payment Methods
                            </h3>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div className="flex items-center justify-center p-3 bg-white/5 rounded-lg border border-white/10">
                                    <span className="text-sm text-gray-300">UPI</span>
                                </div>
                                <div className="flex items-center justify-center p-3 bg-white/5 rounded-lg border border-white/10">
                                    <span className="text-sm text-gray-300">Cards</span>
                                </div>
                                <div className="flex items-center justify-center p-3 bg-white/5 rounded-lg border border-white/10">
                                    <span className="text-sm text-gray-300">Net Banking</span>
                                </div>
                                <div className="flex items-center justify-center p-3 bg-white/5 rounded-lg border border-white/10">
                                    <span className="text-sm text-gray-300">Wallets</span>
                                </div>
                            </div>
                        </div>

                        {/* Error Display */}
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                                <div className="flex items-center gap-3">
                                    <i className="fas fa-exclamation-triangle text-red-400" />
                                    <div>
                                        <h4 className="font-semibold text-red-400">Payment Error</h4>
                                        <p className="text-red-300 text-sm mt-1">{error}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-4">
                            <Button
                                variant="outline"
                                onClick={handleClose}
                                disabled={isProcessing}
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                onClick={handlePayment}
                                loading={isProcessing}
                                className="flex-1"
                            >
                                <i className="fas fa-lock mr-2" />
                                Pay {formatCurrency(total)}
                            </Button>
                        </div>
                    </>
                )}

                {step === 'processing' && (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                            <i className="fas fa-credit-card text-white text-xl" />
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">Processing Payment</h3>
                        <p className="text-gray-400 mb-6">
                            Please complete your payment in the Razorpay checkout window.
                        </p>
                        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default PaymentModal;