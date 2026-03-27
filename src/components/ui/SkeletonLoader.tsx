'use client';

import React from 'react';
import { cn } from '@/utils/cn';

interface SkeletonLoaderProps {
    className?: string;
    variant?: 'text' | 'rectangular' | 'circular' | 'card';
    width?: string | number;
    height?: string | number;
    lines?: number;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
    className,
    variant = 'rectangular',
    width,
    height,
    lines = 1
}) => {
    const baseClasses = 'animate-pulse bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 bg-[length:200%_100%] animate-shimmer';

    const variantClasses = {
        text: 'h-4 rounded',
        rectangular: 'rounded-lg',
        circular: 'rounded-full',
        card: 'rounded-xl'
    };

    const style = {
        width: width || (variant === 'text' ? '100%' : undefined),
        height: height || (variant === 'text' ? '1rem' : variant === 'circular' ? width : undefined)
    };

    if (variant === 'text' && lines > 1) {
        return (
            <div className="space-y-2">
                {Array.from({ length: lines }).map((_, index) => (
                    <div
                        key={index}
                        className={cn(
                            baseClasses,
                            variantClasses[variant],
                            index === lines - 1 ? 'w-3/4' : 'w-full',
                            className
                        )}
                        style={style}
                    />
                ))}
            </div>
        );
    }

    return (
        <div
            className={cn(baseClasses, variantClasses[variant], className)}
            style={style}
        />
    );
};

export default SkeletonLoader;