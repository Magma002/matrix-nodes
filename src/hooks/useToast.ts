'use client';

import { useState, useCallback } from 'react';

interface ToastMessage {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration?: number;
}

export const useToast = () => {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
        const id = Math.random().toString(36).substring(2, 9);
        const newToast = { ...toast, id };

        setToasts(prev => [...prev, newToast]);

        // Auto remove after duration
        setTimeout(() => {
            removeToast(id);
        }, toast.duration || 5000);

        return id;
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    const success = useCallback((message: string, duration?: number) => {
        return addToast({ type: 'success', message, duration });
    }, [addToast]);

    const error = useCallback((message: string, duration?: number) => {
        return addToast({ type: 'error', message, duration });
    }, [addToast]);

    const warning = useCallback((message: string, duration?: number) => {
        return addToast({ type: 'warning', message, duration });
    }, [addToast]);

    const info = useCallback((message: string, duration?: number) => {
        return addToast({ type: 'info', message, duration });
    }, [addToast]);

    return {
        toasts,
        addToast,
        removeToast,
        success,
        error,
        warning,
        info,
    };
};