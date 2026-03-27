'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/utils/api';
import { AuthResponse, User } from '@/types';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export const useAuth = () => {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
    });

    useEffect(() => {
        // Check if user is already authenticated
        const token = apiClient.getToken();
        if (token && apiClient.isAuthenticated()) {
            // Try to get user info from token or make API call
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                console.log('🔍 JWT Token Payload:', payload);
                
                setAuthState({
                    user: { 
                        id: payload.id || payload.sub || '1',
                        name: payload.fullName || payload.name || payload.email,
                        email: payload.email, 
                        fullName: payload.fullName || payload.email,
                        createdAt: Date.now(),
                        servers: {},
                        role: payload.role || 'user',
                        isAdmin: payload.isAdmin || false,
                        permissions: payload.permissions || []
                    },
                    isAuthenticated: true,
                    isLoading: false,
                });
            } catch {
                // Invalid token
                apiClient.logout();
                setAuthState({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
            }
        } else {
            setAuthState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    }, []);

    const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
        try {
            const response = await apiClient.login(email, password);

            if (response.success) {
                const user: User = response.user ? {
                    id: (response.user as any).id || (response.user as any).pterodactylUserId?.toString() || '1',
                    name: (response.user as any).fullName || (response.user as any).name || email,
                    email: (response.user as any).email || email,
                    fullName: (response.user as any).fullName || email,
                    createdAt: (response.user as any).createdAt || Date.now(),
                    servers: (response.user as any).servers || {},
                    pterodactylUserId: (response.user as any).pterodactylUserId,
                    role: (response.user as any).role || 'user',
                    isAdmin: (response.user as any).isAdmin || false,
                    permissions: (response.user as any).permissions || []
                } : { 
                    id: '1',
                    name: email,
                    email, 
                    fullName: email,
                    createdAt: Date.now(),
                    servers: {},
                    role: 'user' as const,
                    isAdmin: false,
                    permissions: []
                };

                setAuthState({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                });
                return { success: true };
            } else {
                return { success: false, error: response.error || 'Login failed' };
            }
        } catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Login failed'
            };
        }
    };

    const register = async (
        email: string,
        password: string,
        fullName: string
    ): Promise<{ success: boolean; error?: string }> => {
        try {
            const response = await apiClient.register(email, password, fullName);

            if (response.success) {
                const user: User = response.user ? {
                    id: (response.user as any).id || (response.user as any).pterodactylUserId?.toString() || '1',
                    name: (response.user as any).fullName || (response.user as any).name || fullName,
                    email: (response.user as any).email || email,
                    fullName: (response.user as any).fullName || fullName,
                    createdAt: (response.user as any).createdAt || Date.now(),
                    servers: (response.user as any).servers || {},
                    pterodactylUserId: (response.user as any).pterodactylUserId,
                    role: (response.user as any).role || 'user',
                    isAdmin: (response.user as any).isAdmin || false,
                    permissions: (response.user as any).permissions || []
                } : { 
                    id: '1',
                    name: fullName,
                    email, 
                    fullName,
                    createdAt: Date.now(),
                    servers: {},
                    role: 'user' as const,
                    isAdmin: false,
                    permissions: []
                };

                setAuthState({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                });
                return { success: true };
            } else {
                return { success: false, error: response.error || 'Registration failed' };
            }
        } catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Registration failed'
            };
        }
    };

    const logout = () => {
        apiClient.logout();
        setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
        });
    };

    return {
        ...authState,
        login,
        register,
        logout,
    };
};