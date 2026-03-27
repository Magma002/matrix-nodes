'use client';

import React from 'react';
import LoadingSpinner from './LoadingSpinner';
import LoadingText from './LoadingText';
import { cn } from '@/utils/cn';

interface LoadingOverlayProps {
    isVisible: boolean;
    message?: string;
    className?: string;
    blur?: boolean;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
    isVisible,
    message = 'Loading',
    className,
    blur = true
}) => {
    if (!isVisible) return null;

    return (
        <div className={cn(
            'absolute inset-0 z-50 flex items-center justify-center',
            blur ? 'backdrop-blur-sm bg-slate-900/50' : 'bg-slate-900/80',
            className
        )}>
            <div className="text-center space-y-4 p-6 rounded-xl bg-slate-800/90 border border-slate-700">
                <LoadingSpinner size="lg" color="primary" />
                <LoadingText text={message} className="text-white font-medium" />
            </div>
        </div>
    );
};

export default LoadingOverlay;