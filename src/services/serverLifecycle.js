/**
 * Server Lifecycle Management System
 * 
 * Handles automated server lifecycle for Minecraft and Bot servers:
 * - 30-day paid lifecycle
 * - Automatic suspension after expiration
 * - Automatic deletion after 7 days of suspension
 * - Renewal logic for extending lifecycle
 * 
 * States: ACTIVE → SUSPENDED → DELETED
 */

const path = require('path');
const fsSync = require('fs');

// Constants
const LIFECYCLE_DAYS = 30;
const SUSPENSION_GRACE_DAYS = 7;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Data file path
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const MANAGED_SERVERS_FILE = path.join(DATA_DIR, 'managedServers.json');

// Server status enum
const ServerStatus = {
    ACTIVE: 'active',
    SUSPENDED: 'suspended',
    DELETED: 'deleted'
};

// Server type enum
const ServerType = {
    MINECRAFT: 'minecraft',
    BOT: 'bot'
};

/**
 * Initialize the managed servers data file
 */
function initializeDataFile() {
    try {
        if (!fsSync.existsSync(DATA_DIR)) {
            fsSync.mkdirSync(DATA_DIR, { recursive: true });
        }
        if (!fsSync.existsSync(MANAGED_SERVERS_FILE)) {
            fsSync.writeFileSync(MANAGED_SERVERS_FILE, '{}', 'utf8');
            console.log('[Lifecycle] Initialized managed servers data file');
        }
    } catch (error) {
        console.error('[Lifecycle] Failed to initialize data file:', error.message);
    }
}

/**
 * Read managed servers from file
 */
async function readManagedServers() {
    try {
        const data = fsSync.readFileSync(MANAGED_SERVERS_FILE, 'utf8');
        return JSON.parse(data || '{}');
    } catch (error) {
        console.error('[Lifecycle] Error reading managed servers:', error.message);
        return {};
    }
}

/**
 * Write managed servers to file
 */
async function writeManagedServers(servers) {
    try {
        fsSync.writeFileSync(MANAGED_SERVERS_FILE, JSON.stringify(servers, null, 2), 'utf8');
    } catch (error) {
        console.error('[Lifecycle] Error writing managed servers:', error.message);
        throw error;
    }
}

/**
 * Get current UTC timestamp
 */
function nowUTC() {
    return Date.now();
}

/**
 * Calculate expiration date (30 days from now)
 */
function calculateExpiresAt(fromDate = null) {
    const baseDate = fromDate || nowUTC();
    return baseDate + (LIFECYCLE_DAYS * MS_PER_DAY);
}

/**
 * Calculate deletion date (7 days from suspension)
 */
function calculateDeleteAt(suspendedAt) {
    return suspendedAt + (SUSPENSION_GRACE_DAYS * MS_PER_DAY);
}

/**
 * Create a new managed server record
 * Called when a server is successfully provisioned
 */
async function createManagedServer(params) {
    const {
        serverId,
        pterodactylServerId,
        userId,
        userEmail,
        serverType,
        serverName,
        planId,
        planName,
        nodeId,
        ip,
        port,
        resources,
        metadata = {}
    } = params;

    if (!serverId || !userId || !serverType) {
        throw new Error('Missing required parameters: serverId, userId, or serverType');
    }

    if (!Object.values(ServerType).includes(serverType)) {
        throw new Error(`Invalid serverType: ${serverType}. Must be 'minecraft' or 'bot'`);
    }

    const servers = await readManagedServers();
    const now = nowUTC();

    const serverRecord = {
        serverId,
        pterodactylServerId: pterodactylServerId || serverId,
        userId,
        userEmail,
        serverType,
        serverName: serverName || `${serverType}-${serverId}`,
        planId,
        planName,
        nodeId,
        ip,
        port,
        resources: resources || {},
        monthlyPrice: params.monthlyPrice || params.amount || 0, // Store the monthly price

        // Lifecycle fields
        status: ServerStatus.ACTIVE,
        createdAt: now,
        expiresAt: calculateExpiresAt(now),
        suspendedAt: null,
        deleteAt: null,
        lastRenewedAt: null,
        deletedAt: null,

        // Tracking
        renewalCount: 0,
        totalDaysActive: 0,

        // Metadata
        metadata: {
            ...metadata,
            createdBy: 'system',
            lastModifiedAt: now
        }
    };

    servers[serverId] = serverRecord;
    await writeManagedServers(servers);

    console.log(`[Lifecycle] Created managed server: ${serverId} for user ${userEmail}`);
    console.log(`[Lifecycle] Server expires at: ${new Date(serverRecord.expiresAt).toISOString()}`);

    return serverRecord;
}

/**
 * Get a managed server by ID
 */
async function getManagedServer(serverId) {
    const servers = await readManagedServers();
    return servers[serverId] || null;
}

/**
 * Get all servers for a user
 */
async function getUserServers(userId) {
    const servers = await readManagedServers();
    return Object.values(servers).filter(s => s.userId === userId || s.userEmail === userId);
}

/**
 * Get servers by status
 */
async function getServersByStatus(status) {
    const servers = await readManagedServers();
    return Object.values(servers).filter(s => s.status === status);
}

/**
 * Calculate days remaining before expiration
 */
function getDaysRemaining(server) {
    if (server.status === ServerStatus.DELETED) return 0;

    const now = nowUTC();

    if (server.status === ServerStatus.SUSPENDED) {
        // Return days until deletion
        const msRemaining = server.deleteAt - now;
        return Math.max(0, Math.ceil(msRemaining / MS_PER_DAY));
    }

    // Return days until expiration
    const msRemaining = server.expiresAt - now;
    return Math.max(0, Math.ceil(msRemaining / MS_PER_DAY));
}

/**
 * Check if server is expired
 */
function isExpired(server) {
    if (server.status !== ServerStatus.ACTIVE) return false;
    return nowUTC() > server.expiresAt;
}

/**
 * Check if server should be deleted
 */
function shouldDelete(server) {
    if (server.status !== ServerStatus.SUSPENDED) return false;
    return nowUTC() > server.deleteAt;
}

/**
 * Renew a server - extends lifecycle by 30 days
 * Works for both ACTIVE and SUSPENDED servers
 * Logs all renewal details for audit trail
 */
async function renewServer(serverId, renewedBy = 'user', paymentDetails = {}) {
    const servers = await readManagedServers();
    const server = servers[serverId];

    if (!server) {
        throw new Error(`Server not found: ${serverId}`);
    }

    if (server.status === ServerStatus.DELETED) {
        throw new Error(`Cannot renew deleted server: ${serverId}`);
    }

    const now = nowUTC();
    const previousStatus = server.status;
    const oldExpiry = server.expiresAt;

    // Calculate new expiry - always from current date if expired/suspended
    let newExpiry;
    if (server.status === ServerStatus.SUSPENDED || now > server.expiresAt) {
        // If suspended or expired, renew from current date
        newExpiry = calculateExpiresAt(now);
    } else {
        // If still active, extend from current expiry
        newExpiry = calculateExpiresAt(server.expiresAt);
    }

    // Create renewal log entry
    const renewalLog = {
        renewedAt: now,
        renewedAtISO: new Date(now).toISOString(),
        oldExpiry: oldExpiry,
        oldExpiryISO: new Date(oldExpiry).toISOString(),
        newExpiry: newExpiry,
        newExpiryISO: new Date(newExpiry).toISOString(),
        previousStatus: previousStatus,
        renewedBy: renewedBy,
        paymentReferenceId: paymentDetails.orderId || paymentDetails.paymentId || null,
        paymentAmount: paymentDetails.amount || null,
        extensionDays: LIFECYCLE_DAYS
    };

    // Update server record
    if (server.status === ServerStatus.SUSPENDED) {
        // Restore from suspension
        server.status = ServerStatus.ACTIVE;
        server.suspendedAt = null;
        server.deleteAt = null;

        console.log(`[Lifecycle] Server ${serverId} restored from suspension`);
    }

    server.expiresAt = newExpiry;
    server.lastRenewedAt = now;
    server.renewalCount = (server.renewalCount || 0) + 1;
    server.metadata.lastModifiedAt = now;
    server.metadata.lastModifiedBy = renewedBy;

    // Store renewal history
    if (!server.renewalHistory) {
        server.renewalHistory = [];
    }
    server.renewalHistory.push(renewalLog);

    // Keep only last 50 renewal logs
    if (server.renewalHistory.length > 50) {
        server.renewalHistory = server.renewalHistory.slice(-50);
    }

    servers[serverId] = server;
    await writeManagedServers(servers);

    console.log(`[Lifecycle] Server ${serverId} renewed successfully`);
    console.log(`[Lifecycle]   - Previous status: ${previousStatus}`);
    console.log(`[Lifecycle]   - Old expiry: ${new Date(oldExpiry).toISOString()}`);
    console.log(`[Lifecycle]   - New expiry: ${new Date(newExpiry).toISOString()}`);
    console.log(`[Lifecycle]   - Payment ref: ${renewalLog.paymentReferenceId || 'N/A'}`);
    console.log(`[Lifecycle]   - Renewal count: ${server.renewalCount}`);

    return {
        success: true,
        serverId,
        previousStatus,
        newStatus: server.status,
        oldExpiry,
        newExpiry,
        expiresAt: newExpiry,
        daysRemaining: getDaysRemaining(server),
        renewalCount: server.renewalCount,
        renewalLog
    };
}

/**
 * Suspend a server - called when server expires
 */
async function suspendServer(serverId, reason = 'expired') {
    const servers = await readManagedServers();
    const server = servers[serverId];

    if (!server) {
        throw new Error(`Server not found: ${serverId}`);
    }

    if (server.status !== ServerStatus.ACTIVE) {
        console.log(`[Lifecycle] Server ${serverId} is not active, skipping suspension`);
        return { success: false, reason: 'Server is not active' };
    }

    const now = nowUTC();

    server.status = ServerStatus.SUSPENDED;
    server.suspendedAt = now;
    server.deleteAt = calculateDeleteAt(now);
    server.metadata.lastModifiedAt = now;
    server.metadata.suspensionReason = reason;

    // Calculate total days active
    const daysActive = Math.floor((now - server.createdAt) / MS_PER_DAY);
    server.totalDaysActive = daysActive;

    servers[serverId] = server;
    await writeManagedServers(servers);

    console.log(`[Lifecycle] Server ${serverId} SUSPENDED. Will be deleted at: ${new Date(server.deleteAt).toISOString()}`);

    return {
        success: true,
        serverId,
        status: ServerStatus.SUSPENDED,
        suspendedAt: server.suspendedAt,
        deleteAt: server.deleteAt,
        daysUntilDeletion: SUSPENSION_GRACE_DAYS
    };
}

/**
 * Mark server as deleted - called after permanent deletion
 */
async function markServerDeleted(serverId, deletionDetails = {}) {
    const servers = await readManagedServers();
    const server = servers[serverId];

    if (!server) {
        throw new Error(`Server not found: ${serverId}`);
    }

    const now = nowUTC();

    server.status = ServerStatus.DELETED;
    server.deletedAt = now;
    server.metadata.lastModifiedAt = now;
    server.metadata.deletionDetails = deletionDetails;

    servers[serverId] = server;
    await writeManagedServers(servers);

    console.log(`[Lifecycle] Server ${serverId} marked as DELETED`);

    return {
        success: true,
        serverId,
        status: ServerStatus.DELETED,
        deletedAt: server.deletedAt
    };
}

/**
 * Archive and remove deleted server record (optional cleanup)
 */
async function archiveDeletedServer(serverId) {
    const servers = await readManagedServers();
    const server = servers[serverId];

    if (!server) {
        return { success: false, reason: 'Server not found' };
    }

    if (server.status !== ServerStatus.DELETED) {
        return { success: false, reason: 'Server is not deleted' };
    }

    // Archive to separate file
    const archiveFile = path.join(DATA_DIR, 'archivedServers.json');
    let archived = {};

    try {
        if (fsSync.existsSync(archiveFile)) {
            archived = JSON.parse(fsSync.readFileSync(archiveFile, 'utf8') || '{}');
        }
    } catch (e) {
        archived = {};
    }

    archived[serverId] = {
        ...server,
        archivedAt: nowUTC()
    };

    fsSync.writeFileSync(archiveFile, JSON.stringify(archived, null, 2), 'utf8');

    // Remove from active servers
    delete servers[serverId];
    await writeManagedServers(servers);

    console.log(`[Lifecycle] Server ${serverId} archived and removed from active records`);

    return { success: true, serverId, archived: true };
}

/**
 * Get servers that need suspension (expired active servers)
 */
async function getServersToSuspend() {
    const servers = await readManagedServers();
    const now = nowUTC();

    return Object.values(servers).filter(server =>
        server.status === ServerStatus.ACTIVE && now > server.expiresAt
    );
}

/**
 * Get servers that need deletion (expired suspended servers)
 */
async function getServersToDelete() {
    const servers = await readManagedServers();
    const now = nowUTC();

    return Object.values(servers).filter(server =>
        server.status === ServerStatus.SUSPENDED && now > server.deleteAt
    );
}

/**
 * Get lifecycle summary for a server
 */
async function getServerLifecycleSummary(serverId) {
    const server = await getManagedServer(serverId);

    if (!server) {
        return null;
    }

    const now = nowUTC();
    const daysRemaining = getDaysRemaining(server);

    return {
        serverId: server.serverId,
        serverName: server.serverName,
        serverType: server.serverType,
        status: server.status,

        // Dates
        createdAt: server.createdAt,
        expiresAt: server.expiresAt,
        suspendedAt: server.suspendedAt,
        deleteAt: server.deleteAt,
        lastRenewedAt: server.lastRenewedAt,

        // Computed
        daysRemaining,
        isExpired: server.status === ServerStatus.ACTIVE && now > server.expiresAt,
        canRenew: server.status !== ServerStatus.DELETED,

        // Stats
        renewalCount: server.renewalCount || 0,
        totalDaysActive: server.totalDaysActive || Math.floor((now - server.createdAt) / MS_PER_DAY)
    };
}

/**
 * Get all lifecycle statistics
 */
async function getLifecycleStats() {
    const servers = await readManagedServers();
    const serverList = Object.values(servers);

    const stats = {
        total: serverList.length,
        byStatus: {
            active: 0,
            suspended: 0,
            deleted: 0
        },
        byType: {
            minecraft: 0,
            bot: 0
        },
        expiringIn7Days: 0,
        expiringIn3Days: 0,
        expiringToday: 0
    };

    const now = nowUTC();
    const day7 = 7 * MS_PER_DAY;
    const day3 = 3 * MS_PER_DAY;
    const day1 = MS_PER_DAY;

    for (const server of serverList) {
        // Count by status
        stats.byStatus[server.status] = (stats.byStatus[server.status] || 0) + 1;

        // Count by type
        stats.byType[server.serverType] = (stats.byType[server.serverType] || 0) + 1;

        // Count expiring servers
        if (server.status === ServerStatus.ACTIVE) {
            const timeUntilExpiry = server.expiresAt - now;
            if (timeUntilExpiry <= day1) stats.expiringToday++;
            else if (timeUntilExpiry <= day3) stats.expiringIn3Days++;
            else if (timeUntilExpiry <= day7) stats.expiringIn7Days++;
        }
    }

    return stats;
}

// Initialize on module load
initializeDataFile();

module.exports = {
    // Constants
    ServerStatus,
    ServerType,
    LIFECYCLE_DAYS,
    SUSPENSION_GRACE_DAYS,

    // Core functions
    createManagedServer,
    getManagedServer,
    getUserServers,
    getServersByStatus,

    // Lifecycle operations
    renewServer,
    suspendServer,
    markServerDeleted,
    archiveDeletedServer,

    // Query functions
    getServersToSuspend,
    getServersToDelete,
    getDaysRemaining,
    isExpired,
    shouldDelete,

    // Summary and stats
    getServerLifecycleSummary,
    getLifecycleStats,

    // Utilities
    nowUTC,
    calculateExpiresAt,
    calculateDeleteAt,
    readManagedServers,
    writeManagedServers
};
