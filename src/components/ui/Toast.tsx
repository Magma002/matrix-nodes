'use client';

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ToastProps } from '@/types';
import { cn } from '@/utils/cn';

const Toast: React.FC<ToastProps> = ({
    type,
    message,
    duration = 5000,
    onClose,
}) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose?.();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const getTypeStyles = () => {
        switch (type) {
            case 'success':
                return 'bg-green-500/90 border-green-400/50 text-white';
            case 'error':
                return 'bg-red-500/90 border-red-400/50 text-white';
            case 'warning':
                return 'bg-yellow-500/90 border-yellow-400/50 text-white';
            case 'info':
                return 'bg-blue-500/90 border-blue-400/50 text-white';
            default:
                return 'bg-gray-500/90 border-gray-400/50 text-white';
        }
    };

    const getIcon = () => {
        switch (type) {
            case 'success':
                return 'fas fa-check-circle';
            case 'error':
                return 'fas fa-exclamation-triangle';
            case 'warning':
                return 'fas fa-exclamation-circle';
            case 'info':
                return 'fas fa-info-circle';
            default:
                return 'fas fa-bell';
        }
    };

    const toastContent = (
        <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
            <div
                className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-sm shadow-lg max-w-md',
                    getTypeStyles()
                )}
            >
                <i className={getIcon()} />
                <span className="flex-1 text-sm font-medium">{message}</span>
                <button
                    onClick={onClose}
                    className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                >
                    <i className="fas fa-times text-xs" />
                </button>
            </div>
        </div>
    );

    return createPortal(toastContent, document.body);
};

export default Toast;