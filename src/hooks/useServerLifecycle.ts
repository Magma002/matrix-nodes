'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    ManagedServer,
    ServerLifecycleSummary,
    ServerCountdown,
    LifecycleStats,
    RenewalResult,
    ServerLifecycleStatus,
    LifecycleServersResponse,
    LifecycleServerResponse,
    LifecycleRenewalResponse,
    LifecycleCountdownResponse,
    LifecycleStatsResponse,
} from '@/types/serverLifecycle';

import { apiClient } from '@/utils/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:25589';

interface UseServerLifecycleOptions {
    autoRefresh?: boolean;
    refreshInterval?: number; // in milliseconds
}

interface UseServerLifecycleReturn {
    // Data
    servers: (ManagedServer & { daysRemaining: number; isExpired: boolean; canRenew: boolean })[];
    loading: boolean;
    error: string | null;

    // Actions
    fetchServers: () => Promise<void>;
    getServerDetails: (serverId: string) => Promise<ServerLifecycleSummary | null>;
    getCountdown: (serverId: string) => Promise<ServerCountdown | null>;
    renewServer: (serverId: string) => Promise<RenewalResult | null>;

    // Helpers
    getServerById: (serverId: string) => (ManagedServer & { daysRemaining: number }) | undefined;
    getExpiringServers: (withinDays?: number) => (ManagedServer & { daysRemaining: number })[];
    getSuspendedServers: () => (ManagedServer & { daysRemaining: number })[];
}

/**
 * Hook for managing server lifecycle in the frontend
 */
export function useServerLifecycle(options: UseServerLifecycleOptions = {}): UseServerLifecycleReturn {
    const { autoRefresh = false, refreshInterval = 60000 } = options;

    const [servers, setServers] = useState<(ManagedServer & { daysRemaining: number; isExpired: boolean; canRenew: boolean })[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const getAuthHeaders = useCallback(() => {
        const token = apiClient.getToken();
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
        };
    }, []);

    const fetchServers = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`${API_BASE}/api/lifecycle/servers`, {
                headers: getAuthHeaders(),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch servers');
            }

            const data: LifecycleServersResponse = await response.json();

            if (data.success) {
                setServers(data.servers);
            } else {
                throw new Error('Failed to fetch servers');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, [getAuthHeaders]);

    const getServerDetails = useCallback(async (serverId: string): Promise<ServerLifecycleSummary | null> => {
        try {
            const response = await fetch(`${API_BASE}/api/lifecycle/servers/${serverId}`, {
                headers: getAuthHeaders(),
            });

            if (!response.ok) {
                return null;
            }

            const data: LifecycleServerResponse = await response.json();
            return data.success ? data.server : null;
        } catch (err) {
            console.error('Error fetching server details:', err);
            return null;
        }
    }, [getAuthHeaders]);

    const getCountdown = useCallback(async (serverId: string): Promise<ServerCountdown | null> => {
        try {
            const response = await fetch(`${API_BASE}/api/lifecycle/servers/${serverId}/countdown`, {
                headers: getAuthHeaders(),
            });

            if (!response.ok) {
                return null;
            }

            const data: LifecycleCountdownResponse = await response.json();
            return data.success ? data.countdown : null;
        } catch (err) {
            console.error('Error fetching countdown:', err);
            return null;
        }
    }, [getAuthHeaders]);

    const renewServer = useCallback(async (serverId: string): Promise<RenewalResult | null> => {
        try {
            const response = await fetch(`${API_BASE}/api/lifecycle/servers/${serverId}/renew`, {
                method: 'POST',
                headers: getAuthHeaders(),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Renewal failed');
            }

            const data: LifecycleRenewalResponse = await response.json();

            if (data.success) {
                // Refresh servers list after renewal
                await fetchServers();
                return data.renewal;
            }

            return null;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Renewal failed');
            return null;
        }
    }, [getAuthHeaders, fetchServers]);

    const getServerById = useCallback((serverId: string) => {
        return servers.find(s => s.serverId === serverId);
    }, [servers]);

    const getExpiringServers = useCallback((withinDays: number = 7) => {
        return servers.filter(s =>
            s.status === 'active' &&
            s.daysRemaining <= withinDays &&
            s.daysRemaining > 0
        );
    }, [servers]);

    const getSuspendedServers = useCallback(() => {
        return servers.filter(s => s.status === 'suspended');
    }, [servers]);

    // Auto-refresh effect
    useEffect(() => {
        if (autoRefresh) {
            fetchServers();
            const interval = setInterval(fetchServers, refreshInterval);
            return () => clearInterval(interval);
        }
    }, [autoRefresh, refreshInterval, fetchServers]);

    return {
        servers,
        loading,
        error,
        fetchServers,
        getServerDetails,
        getCountdown,
        renewServer,
        getServerById,
        getExpiringServers,
        getSuspendedServers,
    };
}

/**
 * Hook for admin lifecycle management
 */
export function useAdminLifecycle() {
    const [stats, setStats] = useState<LifecycleStats | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const getAuthHeaders = useCallback(() => {
        const token = apiClient.getToken();
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
        };
    }, []);

    const fetchStats = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE}/api/lifecycle/admin/stats`, {
                headers: getAuthHeaders(),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch stats');
            }

            const data: LifecycleStatsResponse = await response.json();
            if (data.success) {
                setStats(data.stats);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, [getAuthHeaders]);

    const triggerLifecycleCheck = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE}/api/lifecycle/admin/trigger-check`, {
                method: 'POST',
                headers: getAuthHeaders(),
            });

            const data = await response.json();
            return data;
        } catch (err) {
            console.error('Error triggering lifecycle check:', err);
            return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
        }
    }, [getAuthHeaders]);

    const suspendServer = useCallback(async (serverId: string, reason?: string) => {
        try {
            const response = await fetch(`${API_BASE}/api/lifecycle/admin/servers/${serverId}/suspend`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ reason }),
            });

            return await response.json();
        } catch (err) {
            return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
        }
    }, [getAuthHeaders]);

    const extendServer = useCallback(async (serverId: string, days: number) => {
        try {
            const response = await fetch(`${API_BASE}/api/lifecycle/admin/servers/${serverId}/extend`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ days }),
            });

            return await response.json();
        } catch (err) {
            return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
        }
    }, [getAuthHeaders]);

    const deleteServer = useCallback(async (serverId: string, force: boolean = false) => {
        try {
            const response = await fetch(`${API_BASE}/api/lifecycle/admin/servers/${serverId}?force=${force}`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            });

            return await response.json();
        } catch (err) {
            return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
        }
    }, [getAuthHeaders]);

    return {
        stats,
        loading,
        error,
        fetchStats,
        triggerLifecycleCheck,
        suspendServer,
        extendServer,
        deleteServer,
    };
}

export default useServerLifecycle;
