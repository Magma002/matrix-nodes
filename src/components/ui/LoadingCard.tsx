'use client';

import React from 'react';
import SkeletonLoader from './SkeletonLoader';
import { cn } from '@/utils/cn';

interface LoadingCardProps {
    className?: string;
    variant?: 'plan' | 'node' | 'service' | 'feature';
}

const LoadingCard: React.FC<LoadingCardProps> = ({
    className,
    variant = 'plan'
}) => {
    const renderPlanCard = () => (
        <div className={cn('bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6', className)}>
            <div className="space-y-4">
                {/* Header */}
                <div className="space-y-2">
                    <SkeletonLoader variant="text" width="60%" height="1.5rem" />
                    <SkeletonLoader variant="text" width="80%" height="1rem" />
                </div>
                
                {/* Price */}
                <div className="space-y-2">
                    <SkeletonLoader variant="text" width="40%" height="2rem" />
                    <SkeletonLoader variant="text" width="30%" height="0.875rem" />
                </div>
                
                {/* Features */}
                <div className="space-y-2">
                    <SkeletonLoader variant="text" lines={4} />
                </div>
                
                {/* Button */}
                <SkeletonLoader variant="rectangular" height="2.5rem" className="rounded-lg" />
            </div>
        </div>
    );

    const renderNodeCard = () => (
        <div className={cn('bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4', className)}>
            <div className="space-y-3">
                {/* Node info */}
                <div className="flex items-center gap-3">
                    <SkeletonLoader variant="circular" width="0.75rem" height="0.75rem" />
                    <div className="flex-1 space-y-1">
                        <SkeletonLoader variant="text" width="70%" height="1rem" />
                        <SkeletonLoader variant="text" width="50%" height="0.75rem" />
                    </div>
                </div>
                
                {/* Status */}
                <div className="ml-6 space-y-1">
                    <SkeletonLoader variant="text" width="40%" height="0.75rem" />
                    <SkeletonLoader variant="text" width="60%" height="0.75rem" />
                </div>
                
                {/* Specs */}
                <div className="ml-6 space-y-1">
                    <SkeletonLoader variant="text" width="80%" height="0.75rem" />
                    <SkeletonLoader variant="text" width="50%" height="0.75rem" />
                </div>
            </div>
        </div>
    );

    const renderServiceCard = () => (
        <div className={cn('bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6', className)}>
            <div className="space-y-4">
                {/* Icon and title */}
                <div className="flex items-center gap-4">
                    <SkeletonLoader variant="rectangular" width="3rem" height="3rem" className="rounded-lg" />
                    <div className="flex-1 space-y-2">
                        <SkeletonLoader variant="text" width="60%" height="1.25rem" />
                        <SkeletonLoader variant="text" width="80%" height="0.875rem" />
                    </div>
                </div>
                
                {/* Features */}
                <SkeletonLoader variant="text" lines={3} />
                
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <SkeletonLoader variant="text" width="60%" height="1rem" />
                        <SkeletonLoader variant="text" width="40%" height="0.75rem" />
                    </div>
                    <div className="space-y-1">
                        <SkeletonLoader variant="text" width="60%" height="1rem" />
                        <SkeletonLoader variant="text" width="40%" height="0.75rem" />
                    </div>
                </div>
            </div>
        </div>
    );

    const renderFeatureCard = () => (
        <div className={cn('bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6', className)}>
            <div className="space-y-4">
                {/* Icon */}
                <SkeletonLoader variant="circular" width="3rem" height="3rem" />
                
                {/* Title */}
                <SkeletonLoader variant="text" width="70%" height="1.25rem" />
                
                {/* Description */}
                <SkeletonLoader variant="text" lines={2} />
            </div>
        </div>
    );

    switch (variant) {
        case 'plan':
            return renderPlanCard();
        case 'node':
            return renderNodeCard();
        case 'service':
            return renderServiceCard();
        case 'feature':
            return renderFeatureCard();
        default:
            return renderPlanCard();
    }
};

export default LoadingCard;