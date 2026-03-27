'use client';

import React from 'react';
import { ButtonProps } from '@/types';
import { cn } from '@/utils/cn';
import LoadingSpinner from './LoadingSpinner';

const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    children,
    onClick,
    className,
    type = 'button',
    style,
    ...props
}) => {
    const baseClasses = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-950 disabled:opacity-50 disabled:cursor-not-allowed';

    const variantClasses = {
        primary: 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white hover:from-primary-600 hover:to-secondary-600 hover:shadow-glow hover:-translate-y-0.5 focus:ring-primary-500',
        secondary: 'bg-white/5 text-white border border-white/10 backdrop-blur-sm hover:bg-white/10 hover:border-primary-500/30 hover:-translate-y-0.5 focus:ring-primary-500',
        outline: 'border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-white hover:-translate-y-0.5 focus:ring-primary-500',
        ghost: 'text-gray-300 hover:text-white hover:bg-white/5 focus:ring-gray-500',
    };

    const sizeClasses = {
        sm: 'px-4 py-2 text-sm',
        md: 'px-6 py-3 text-base',
        lg: 'px-8 py-4 text-lg',
    };

    const isDisabled = disabled || loading;

    return (
        <button
            type={type}
            className={cn(
                baseClasses,
                variantClasses[variant],
                sizeClasses[size],
                isDisabled && 'transform-none hover:transform-none',
                className
            )}
            style={style}
            disabled={isDisabled}
            onClick={onClick}
            {...props}
        >
            {loading && (
                <LoadingSpinner size="sm" color="white" className="mr-2" />
            )}
            {children}
        </button>
    );
};

export default Button;