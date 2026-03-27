'use client';

import React from 'react';
import Button from './Button';
import LoadingSpinner from './LoadingSpinner';
import { ButtonProps } from '@/types';

interface LoadingButtonProps extends Omit<ButtonProps, 'loading'> {
    loading?: boolean;
    loadingText?: string;
}

const LoadingButton: React.FC<LoadingButtonProps> = ({
    loading = false,
    loadingText = 'Loading',
    children,
    disabled,
    ...props
}) => {
    return (
        <Button
            {...props}
            disabled={disabled || loading}
        >
            {loading ? (
                <>
                    <LoadingSpinner size="sm" color="white" className="mr-2" />
                    {loadingText}
                </>
            ) : (
                children
            )}
        </Button>
    );
};

export default LoadingButton;