'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/utils/cn';

interface LoadingTextProps {
    text?: string;
    dots?: boolean;
    className?: string;
    speed?: number;
}

const LoadingText: React.FC<LoadingTextProps> = ({
    text = 'Loading',
    dots = true,
    className,
    speed = 500
}) => {
    const [dotCount, setDotCount] = useState(0);

    useEffect(() => {
        if (!dots) return;

        const interval = setInterval(() => {
            setDotCount(prev => (prev + 1) % 4);
        }, speed);

        return () => clearInterval(interval);
    }, [dots, speed]);

    return (
        <span className={cn('text-gray-400', className)}>
            {text}
            {dots && '.'.repeat(dotCount)}
        </span>
    );
};

export default LoadingText;