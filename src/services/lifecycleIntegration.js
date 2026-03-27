/**
 * Server Lifecycle Integration
 * 
 * Integrates the lifecycle management system with the existing
 * server creation flow and Express application.
 * 
 * This module:
 * - Hooks into server creation to register managed servers
 * - Sets up the lifecycle scheduler
 * - Configures the Pterodactyl client
 * - Mounts API routes
 */

const lifecycle = require('./serverLifecycle');
const scheduler = require('./lifecycleScheduler');
const { createClientFromEnv, PterodactylLifecycleClient } = require('./pterodactylLifecycleClient');
const { createLifecycleRoutes } = require('./lifecycleRoutes');

let isInitialized = false;
let pteroClient = null;

/**
 * Initialize the lifecycle management system
 * Call this during server startup
 */
async function initializeLifecycleSystem(app, authMiddleware, adminMiddleware, options = {}) {
    if (isInitialized) {
        console.log('[Lifecycle Integration] Already initialized');
        return;
    }

    console.log('[Lifecycle Integration] Initializing server lifecycle management system...');

    try {
        // 1. Create Pterodactyl client
        try {
            pteroClient = createClientFromEnv();

            // Test connection
            const health = await pteroClient.healthCheck();
            if (health.healthy) {
                console.log('[Lifecycle Integration] ✓ Pterodactyl connection verified');
            } else {
                console.warn('[Lifecycle Integration] ⚠ Pterodactyl connection issue:', health.error);
            }
        } catch (pteroError) {
            console.warn('[Lifecycle Integration] ⚠ Could not initialize Pterodactyl client:', pteroError.message);
            console.warn('[Lifecycle Integration] Lifecycle management will work but infrastructure operations may fail');
        }

        // 2. Configure scheduler with Pterodactyl client
        if (pteroClient) {
            scheduler.setPterodactylClient(pteroClient);
        }

        // 3. Mount API routes
        const lifecycleRoutes = createLifecycleRoutes(authMiddleware, adminMiddleware);
        app.use('/api/lifecycle', lifecycleRoutes);
        console.log('[Lifecycle Integration] ✓ API routes mounted at /api/lifecycle');

        // 4. Start scheduler if enabled
        const autoStart = options.autoStartScheduler !== false;
        const intervalMinutes = options.schedulerIntervalMinutes || 60;

        if (autoStart) {
            scheduler.startScheduler(intervalMinutes * 60 * 1000);
            console.log(`[Lifecycle Integration] ✓ Scheduler started (interval: ${intervalMinutes} minutes)`);
        } else {
            console.log('[Lifecycle Integration] Scheduler not auto-started (manual start required)');
        }

        // 5. Log initial stats
        const stats = await lifecycle.getLifecycleStats();
        console.log('[Lifecycle Integration] Current server stats:', {
            total: stats.total,
            active: stats.byStatus.active,
            suspended: stats.byStatus.suspended,
            deleted: stats.byStatus.deleted
        });

        isInitialized = true;
        console.log('[Lifecycle Integration] ✓ Lifecycle system initialized successfully');

        return {
            success: true,
            pteroClient,
            scheduler,
            lifecycle
        };

    } catch (error) {
        console.error('[Lifecycle Integration] Failed to initialize:', error.message);
        throw error;
    }
}

/**
 * Register a newly created server with the lifecycle system
 * Call this after successful server creation
 */
async function registerNewServer(params) {
    const {
        serverId,
        pterodactylServerId,
        userId,
        userEmail,
        serverType, // 'minecraft' or 'bot'
        serverName,
        planId,
        planName,
        nodeId,
        ip,
        port,
        resources,
        monthlyPrice,
        metadata
    } = params;

    console.log(`[Lifecycle Integration] Registering new ${serverType} server: ${serverId}`);

    try {
        const managedServer = await lifecycle.createManagedServer({
            serverId,
            pterodactylServerId: pterodactylServerId || serverId,
            userId: userId || userEmail,
            userEmail,
            serverType,
            serverName,
            planId,
            planName,
            nodeId,
            ip,
            port,
            resources,
            monthlyPrice: monthlyPrice || 0,
            metadata: {
                ...metadata,
                registeredAt: lifecycle.nowUTC()
            }
        });

        console.log(`[Lifecycle Integration] ✓ Server ${serverId} registered`);
        console.log(`[Lifecycle Integration]   - Expires: ${new Date(managedServer.expiresAt).toISOString()}`);
        console.log(`[Lifecycle Integration]   - Days remaining: ${lifecycle.getDaysRemaining(managedServer)}`);

        return managedServer;

    } catch (error) {
        console.error(`[Lifecycle Integration] Failed to register server ${serverId}:`, error.message);
        throw error;
    }
}

/**
 * Handle server renewal after payment
 * Call this after successful renewal payment
 */
async function handleServerRenewal(serverId, paymentDetails = {}) {
    console.log(`[Lifecycle Integration] Processing renewal for server: ${serverId}`);

    try {
        const server = await lifecycle.getManagedServer(serverId);

        if (!server) {
            throw new Error(`Server not found: ${serverId}`);
        }

        const previousStatus = server.status;

        // Perform renewal in lifecycle system with payment details for logging
        const renewalResult = await lifecycle.renewServer(
            serverId,
            paymentDetails.userId || 'payment_system',
            paymentDetails
        );

        // If server was suspended, unsuspend in Pterodactyl
        if (previousStatus === lifecycle.ServerStatus.SUSPENDED && pteroClient) {
            try {
                await pteroClient.unsuspendServerApi(server.pterodactylServerId || serverId);
                console.log(`[Lifecycle Integration] Server ${serverId} unsuspended in Pterodactyl`);
            } catch (pteroError) {
                console.warn(`[Lifecycle Integration] Could not unsuspend in Pterodactyl:`, pteroError.message);
                // Continue - database is updated
            }
        }

        console.log(`[Lifecycle Integration] ✓ Server ${serverId} renewed successfully`);
        console.log(`[Lifecycle Integration]   - Previous status: ${previousStatus}`);
        console.log(`[Lifecycle Integration]   - Old expiry: ${new Date(renewalResult.oldExpiry).toISOString()}`);
        console.log(`[Lifecycle Integration]   - New expiry: ${new Date(renewalResult.newExpiry).toISOString()}`);
        console.log(`[Lifecycle Integration]   - Payment ref: ${paymentDetails.orderId || 'N/A'}`);

        return {
            success: true,
            serverId,
            previousStatus,
            newStatus: renewalResult.newStatus,
            oldExpiry: renewalResult.oldExpiry,
            newExpiry: renewalResult.newExpiry,
            expiresAt: renewalResult.expiresAt,
            daysRemaining: renewalResult.daysRemaining,
            renewalCount: renewalResult.renewalCount,
            renewalLog: renewalResult.renewalLog,
            paymentDetails
        };

    } catch (error) {
        console.error(`[Lifecycle Integration] Renewal failed for ${serverId}:`, error.message);
        throw error;
    }
}

/**
 * Get lifecycle info for a server
 */
async function getServerLifecycleInfo(serverId) {
    return lifecycle.getServerLifecycleSummary(serverId);
}

/**
 * Check if a server can be accessed (not suspended or deleted)
 */
async function canAccessServer(serverId) {
    const server = await lifecycle.getManagedServer(serverId);

    if (!server) {
        return { canAccess: true, reason: 'not_managed' }; // Not in lifecycle system
    }

    if (server.status === lifecycle.ServerStatus.ACTIVE) {
        return { canAccess: true, status: 'active' };
    }

    if (server.status === lifecycle.ServerStatus.SUSPENDED) {
        return {
            canAccess: false,
            status: 'suspended',
            reason: 'Server is suspended due to expiration. Please renew to restore access.',
            daysUntilDeletion: lifecycle.getDaysRemaining(server),
            deleteAt: server.deleteAt
        };
    }

    if (server.status === lifecycle.ServerStatus.DELETED) {
        return {
            canAccess: false,
            status: 'deleted',
            reason: 'Server has been permanently deleted and cannot be recovered.'
        };
    }

    return { canAccess: false, reason: 'unknown_status' };
}

/**
 * Middleware to check server access
 */
function serverAccessMiddleware(getServerIdFromRequest) {
    return async (req, res, next) => {
        try {
            const serverId = getServerIdFromRequest(req);

            if (!serverId) {
                return next();
            }

            const accessCheck = await canAccessServer(serverId);

            if (!accessCheck.canAccess && accessCheck.status !== 'not_managed') {
                return res.status(403).json({
                    success: false,
                    error: 'Server access denied',
                    reason: accessCheck.reason,
                    status: accessCheck.status,
                    daysUntilDeletion: accessCheck.daysUntilDeletion,
                    canRenew: accessCheck.status === 'suspended'
                });
            }

            // Attach lifecycle info to request
            req.serverLifecycle = accessCheck;
            next();

        } catch (error) {
            console.error('[Lifecycle Middleware] Error:', error.message);
            next(); // Continue on error
        }
    };
}

/**
 * Get the Pterodactyl client instance
 */
function getPterodactylClient() {
    return pteroClient;
}

/**
 * Get lifecycle system status
 */
async function getSystemStatus() {
    const stats = await lifecycle.getLifecycleStats();
    const schedulerStatus = scheduler.getSchedulerStatus();

    return {
        initialized: isInitialized,
        pterodactylConnected: pteroClient !== null,
        scheduler: schedulerStatus,
        stats
    };
}

/**
 * Shutdown the lifecycle system gracefully
 */
function shutdown() {
    console.log('[Lifecycle Integration] Shutting down...');
    scheduler.stopScheduler();
    isInitialized = false;
    console.log('[Lifecycle Integration] Shutdown complete');
}

module.exports = {
    // Initialization
    initializeLifecycleSystem,

    // Server registration
    registerNewServer,

    // Renewal handling
    handleServerRenewal,

    // Access control
    canAccessServer,
    serverAccessMiddleware,

    // Info retrieval
    getServerLifecycleInfo,
    getSystemStatus,

    // Client access
    getPterodactylClient,

    // Shutdown
    shutdown,

    // Re-export core modules
    lifecycle,
    scheduler
};
