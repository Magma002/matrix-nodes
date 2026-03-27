/**
 * Server Lifecycle Types
 * 
 * TypeScript definitions for the server lifecycle management system.
 */

// Server status enum
export type ServerLifecycleStatus = 'active' | 'suspended' | 'deleted';

// Server type enum
export type ManagedServerType = 'minecraft' | 'bot';

// Managed server record
export interface ManagedServer {
    serverId: string;
    pterodactylServerId: string;
    userId: string;
    userEmail: string;
    serverType: ManagedServerType;
    serverName: string;
    planId: string;
    planName: string;
    nodeId?: string;
    ip?: string;
    port?: number;
    resources: ServerResources;

    // Lifecycle fields
    status: ServerLifecycleStatus;
    createdAt: number;
    expiresAt: number;
    suspendedAt: number | null;
    deleteAt: number | null;
    lastRenewedAt: number | null;
    deletedAt: number | null;

    // Tracking
    renewalCount: number;
    totalDaysActive: number;
    renewalHistory?: RenewalLogEntry[];

    // Metadata
    metadata: ServerMetadata;
}

export interface ServerResources {
    ram?: number;
    cpu?: number;
    storage?: number;
    databases?: number;
    backups?: number;
    allocations?: number;
}

export interface ServerMetadata {
    createdBy?: string;
    lastModifiedAt?: number;
    lastModifiedBy?: string;
    suspensionReason?: string;
    deletionDetails?: DeletionDetails;
    adminExtension?: AdminExtension;
    [key: string]: any;
}

export interface RenewalLogEntry {
    renewedAt: number;
    renewedAtISO: string;
    oldExpiry: number;
    oldExpiryISO: string;
    newExpiry: number;
    newExpiryISO: string;
    previousStatus: ServerLifecycleStatus;
    renewedBy: string;
    paymentReferenceId: string | null;
    paymentAmount: number | null;
    extensionDays: number;
}

export interface DeletionDetails {
    infrastructureDeleted: boolean;
    infrastructureError?: string;
    deletedAt: number;
    deletedBy?: string;
    reason?: string;
    forced?: boolean;
}

export interface AdminExtension {
    days: number;
    extendedAt: number;
    extendedBy: string;
}

// Lifecycle summary for display
export interface ServerLifecycleSummary {
    serverId: string;
    serverName: string;
    serverType: ManagedServerType;
    status: ServerLifecycleStatus;

    // Dates
    createdAt: number;
    expiresAt: number;
    suspendedAt: number | null;
    deleteAt: number | null;
    lastRenewedAt: number | null;

    // Computed
    daysRemaining: number;
    isExpired: boolean;
    canRenew: boolean;

    // Stats
    renewalCount: number;
    totalDaysActive: number;
}

// Countdown information
export interface ServerCountdown {
    serverId: string;
    status: ServerLifecycleStatus;
    daysRemaining: number;
    canRenew: boolean;
    type: 'expiration' | 'deletion' | 'deleted';
    targetDate?: number;
    targetDateFormatted?: string;
    msRemaining?: number;
    message: string;
    urgent?: boolean;
    deletedAt?: number;
}

// Renewal result
export interface RenewalResult {
    success: boolean;
    serverId: string;
    previousStatus: ServerLifecycleStatus;
    newStatus: ServerLifecycleStatus;
    expiresAt: number;
    expiresAtFormatted: string;
    daysRemaining: number;
    renewalCount: number;
}

// Lifecycle statistics
export interface LifecycleStats {
    total: number;
    byStatus: {
        active: number;
        suspended: number;
        deleted: number;
    };
    byType: {
        minecraft: number;
        bot: number;
    };
    expiringIn7Days: number;
    expiringIn3Days: number;
    expiringToday: number;
}

// Scheduler status
export interface SchedulerStatus {
    running: boolean;
    isProcessing: boolean;
    checkIntervalMs: number;
    checkIntervalMinutes: number;
}

// API Response types
export interface LifecycleServersResponse {
    success: boolean;
    servers: (ManagedServer & { daysRemaining: number; isExpired: boolean; canRenew: boolean })[];
    count: number;
}

export interface LifecycleServerResponse {
    success: boolean;
    server: ServerLifecycleSummary;
}

export interface LifecycleRenewalResponse {
    success: boolean;
    message: string;
    renewal: RenewalResult;
}

export interface LifecycleCountdownResponse {
    success: boolean;
    countdown: ServerCountdown;
}

export interface LifecycleStatsResponse {
    success: boolean;
    stats: LifecycleStats;
    scheduler: SchedulerStatus;
}

export interface LifecycleAdminServersResponse {
    success: boolean;
    servers: (ManagedServer & { daysRemaining: number })[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

// Access check result
export interface ServerAccessCheck {
    canAccess: boolean;
    status?: ServerLifecycleStatus | 'not_managed';
    reason?: string;
    daysUntilDeletion?: number;
    deleteAt?: number;
}

// Server registration params
export interface ServerRegistrationParams {
    serverId: string;
    pterodactylServerId?: string;
    userId: string;
    userEmail: string;
    serverType: ManagedServerType;
    serverName?: string;
    planId: string;
    planName?: string;
    nodeId?: string;
    ip?: string;
    port?: number;
    resources?: ServerResources;
    metadata?: Record<string, any>;
}

// Constants
export const LIFECYCLE_DAYS = 30;
export const SUSPENSION_GRACE_DAYS = 7;

// Helper functions for frontend
export function formatExpirationDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function getStatusColor(status: ServerLifecycleStatus): string {
    switch (status) {
        case 'active':
            return 'green';
        case 'suspended':
            return 'yellow';
        case 'deleted':
            return 'red';
        default:
            return 'gray';
    }
}

export function getStatusLabel(status: ServerLifecycleStatus): string {
    switch (status) {
        case 'active':
            return 'Active';
        case 'suspended':
            return 'Suspended';
        case 'deleted':
            return 'Deleted';
        default:
            return 'Unknown';
    }
}

export function getDaysRemainingColor(days: number, status: ServerLifecycleStatus): string {
    if (status === 'deleted') return 'red';
    if (status === 'suspended') return 'yellow';
    if (days <= 0) return 'red';
    if (days <= 3) return 'orange';
    if (days <= 7) return 'yellow';
    return 'green';
}

export function getUrgencyLevel(server: ManagedServer): 'critical' | 'warning' | 'normal' {
    if (server.status === 'deleted') return 'critical';
    if (server.status === 'suspended') return 'critical';

    const now = Date.now();
    const msRemaining = server.expiresAt - now;
    const daysRemaining = msRemaining / (24 * 60 * 60 * 1000);

    if (daysRemaining <= 0) return 'critical';
    if (daysRemaining <= 3) return 'warning';
    return 'normal';
}
