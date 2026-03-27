/**
 * Server Lifecycle Scheduler
 * 
 * Automated background jobs for server lifecycle management:
 * - Hourly check for expired servers → suspend
 * - Hourly check for suspended servers past grace period → delete
 * 
 * This scheduler runs autonomously and requires no manual intervention.
 */

const lifecycle = require('./serverLifecycle');

// Scheduler configuration
const CHECK_INTERVAL_MS = 60 * 60 * 1000; // 1 hour
const RETRY_DELAY_MS = 5 * 60 * 1000; // 5 minutes for retries
const MAX_RETRIES = 3;

// Track processed servers to prevent double-processing
const processedServers = new Map();
const PROCESSED_EXPIRY_MS = 30 * 60 * 1000; // 30 minutes

// Pterodactyl integration (will be injected)
let pterodactylClient = null;

/**
 * Set the Pterodactyl client for infrastructure operations
 */
function setPterodactylClient(client) {
    pterodactylClient = client;
    console.log('[Scheduler] Pterodactyl client configured');
}

/**
 * Check if a server was recently processed (prevents double-processing)
 */
function wasRecentlyProcessed(serverId, action) {
    const key = `${serverId}:${action}`;
    const lastProcessed = processedServers.get(key);

    if (lastProcessed && (Date.now() - lastProcessed) < PROCESSED_EXPIRY_MS) {
        return true;
    }

    return false;
}

/**
 * Mark a server as processed
 */
function markAsProcessed(serverId, action) {
    const key = `${serverId}:${action}`;
    processedServers.set(key, Date.now());

    // Cleanup old entries
    for (const [k, v] of processedServers.entries()) {
        if (Date.now() - v > PROCESSED_EXPIRY_MS) {
            processedServers.delete(k);
        }
    }
}

/**
 * Stop a server in Pterodactyl (for suspension)
 */
async function stopServerInfrastructure(server) {
    if (!pterodactylClient) {
        console.warn('[Scheduler] No Pterodactyl client configured, skipping infrastructure stop');
        return { success: true, skipped: true };
    }

    try {
        const serverId = server.pterodactylServerId || server.serverId;

        console.log(`[Scheduler] Stopping server infrastructure: ${serverId}`);

        // Send stop signal via Client API
        await pterodactylClient.sendPowerAction(serverId, 'stop');

        // Wait for server to stop
        await new Promise(resolve => setTimeout(resolve, 5000));

        console.log(`[Scheduler] Server ${serverId} stopped successfully`);
        return { success: true };

    } catch (error) {
        console.error(`[Scheduler] Failed to stop server ${server.serverId}:`, error.message);
        return { success: false, error: error.message };
    }
}

/**
 * Delete server infrastructure in Pterodactyl (permanent deletion)
 */
async function deleteServerInfrastructure(server) {
    if (!pterodactylClient) {
        console.warn('[Scheduler] No Pterodactyl client configured, skipping infrastructure deletion');
        return { success: true, skipped: true };
    }

    try {
        const serverId = server.pterodactylServerId || server.serverId;

        console.log(`[Scheduler] Deleting server infrastructure: ${serverId}`);

        // Delete server via Application API
        await pterodactylClient.deleteServer(serverId);

        console.log(`[Scheduler] Server ${serverId} deleted from Pterodactyl`);
        return { success: true };

    } catch (error) {
        console.error(`[Scheduler] Failed to delete server ${server.serverId}:`, error.message);
        return { success: false, error: error.message };
    }
}

/**
 * Process expired servers - suspend them
 */
async function processExpiredServers() {
    console.log('[Scheduler] Checking for expired servers...');

    const results = {
        checked: 0,
        suspended: 0,
        failed: 0,
        skipped: 0,
        errors: []
    };

    try {
        const expiredServers = await lifecycle.getServersToSuspend();
        results.checked = expiredServers.length;

        if (expiredServers.length === 0) {
            console.log('[Scheduler] No expired servers found');
            return results;
        }

        console.log(`[Scheduler] Found ${expiredServers.length} expired server(s) to suspend`);

        for (const server of expiredServers) {
            // Check for double-processing
            if (wasRecentlyProcessed(server.serverId, 'suspend')) {
                console.log(`[Scheduler] Server ${server.serverId} was recently processed, skipping`);
                results.skipped++;
                continue;
            }

            try {
                console.log(`[Scheduler] Processing expired server: ${server.serverId} (${server.serverType})`);

                // Step 1: Stop the server infrastructure
                const stopResult = await stopServerInfrastructure(server);

                if (!stopResult.success && !stopResult.skipped) {
                    throw new Error(`Failed to stop infrastructure: ${stopResult.error}`);
                }

                // Step 2: Update database status to suspended
                const suspendResult = await lifecycle.suspendServer(server.serverId, 'expired');

                if (suspendResult.success) {
                    markAsProcessed(server.serverId, 'suspend');
                    results.suspended++;

                    console.log(`[Scheduler] ✓ Server ${server.serverId} suspended successfully`);
                    console.log(`[Scheduler]   - User: ${server.userEmail}`);
                    console.log(`[Scheduler]   - Type: ${server.serverType}`);
                    console.log(`[Scheduler]   - Will be deleted at: ${new Date(suspendResult.deleteAt).toISOString()}`);
                } else {
                    results.failed++;
                    results.errors.push({
                        serverId: server.serverId,
                        error: suspendResult.reason || 'Unknown error'
                    });
                }

            } catch (error) {
                console.error(`[Scheduler] Error suspending server ${server.serverId}:`, error.message);
                results.failed++;
                results.errors.push({
                    serverId: server.serverId,
                    error: error.message
                });
            }
        }

    } catch (error) {
        console.error('[Scheduler] Error in processExpiredServers:', error.message);
        results.errors.push({ general: error.message });
    }

    console.log(`[Scheduler] Suspension job complete: ${results.suspended} suspended, ${results.failed} failed, ${results.skipped} skipped`);
    return results;
}

/**
 * Process suspended servers past grace period - delete them
 */
async function processServersToDelete() {
    console.log('[Scheduler] Checking for servers to delete...');

    const results = {
        checked: 0,
        deleted: 0,
        failed: 0,
        skipped: 0,
        errors: []
    };

    try {
        const serversToDelete = await lifecycle.getServersToDelete();
        results.checked = serversToDelete.length;

        if (serversToDelete.length === 0) {
            console.log('[Scheduler] No servers pending deletion');
            return results;
        }

        console.log(`[Scheduler] Found ${serversToDelete.length} server(s) to delete`);

        for (const server of serversToDelete) {
            // Check for double-processing
            if (wasRecentlyProcessed(server.serverId, 'delete')) {
                console.log(`[Scheduler] Server ${server.serverId} was recently processed, skipping`);
                results.skipped++;
                continue;
            }

            try {
                console.log(`[Scheduler] Processing server for deletion: ${server.serverId} (${server.serverType})`);

                // Step 1: Delete server infrastructure (files, containers, etc.)
                const deleteResult = await deleteServerInfrastructure(server);

                // Step 2: Mark as deleted in database (even if infrastructure deletion failed)
                const markResult = await lifecycle.markServerDeleted(server.serverId, {
                    infrastructureDeleted: deleteResult.success,
                    infrastructureError: deleteResult.error,
                    deletedAt: lifecycle.nowUTC()
                });

                if (markResult.success) {
                    markAsProcessed(server.serverId, 'delete');
                    results.deleted++;

                    console.log(`[Scheduler] ✓ Server ${server.serverId} PERMANENTLY DELETED`);
                    console.log(`[Scheduler]   - User: ${server.userEmail}`);
                    console.log(`[Scheduler]   - Type: ${server.serverType}`);
                    console.log(`[Scheduler]   - Infrastructure deleted: ${deleteResult.success}`);

                    // Optionally archive the record
                    try {
                        await lifecycle.archiveDeletedServer(server.serverId);
                        console.log(`[Scheduler]   - Record archived`);
                    } catch (archiveError) {
                        console.warn(`[Scheduler]   - Archive failed: ${archiveError.message}`);
                    }
                } else {
                    results.failed++;
                    results.errors.push({
                        serverId: server.serverId,
                        error: 'Failed to mark as deleted'
                    });
                }

            } catch (error) {
                console.error(`[Scheduler] Error deleting server ${server.serverId}:`, error.message);
                results.failed++;
                results.errors.push({
                    serverId: server.serverId,
                    error: error.message
                });
            }
        }

    } catch (error) {
        console.error('[Scheduler] Error in processServersToDelete:', error.message);
        results.errors.push({ general: error.message });
    }

    console.log(`[Scheduler] Deletion job complete: ${results.deleted} deleted, ${results.failed} failed, ${results.skipped} skipped`);
    return results;
}

/**
 * Run all lifecycle checks
 */
async function runLifecycleChecks() {
    const startTime = Date.now();
    console.log('\n========================================');
    console.log('[Scheduler] Starting lifecycle checks...');
    console.log(`[Scheduler] Time: ${new Date().toISOString()}`);
    console.log('========================================\n');

    const results = {
        timestamp: startTime,
        suspension: null,
        deletion: null,
        duration: 0
    };

    try {
        // Process expired servers (suspend)
        results.suspension = await processExpiredServers();

        // Process suspended servers past grace period (delete)
        results.deletion = await processServersToDelete();

    } catch (error) {
        console.error('[Scheduler] Critical error in lifecycle checks:', error.message);
        results.error = error.message;
    }

    results.duration = Date.now() - startTime;

    console.log('\n========================================');
    console.log('[Scheduler] Lifecycle checks complete');
    console.log(`[Scheduler] Duration: ${results.duration}ms`);
    console.log('========================================\n');

    return results;
}

// Scheduler state
let schedulerInterval = null;
let isRunning = false;

/**
 * Start the lifecycle scheduler
 */
function startScheduler(intervalMs = CHECK_INTERVAL_MS) {
    if (schedulerInterval) {
        console.log('[Scheduler] Scheduler already running');
        return;
    }

    console.log(`[Scheduler] Starting lifecycle scheduler (interval: ${intervalMs / 1000 / 60} minutes)`);

    // Run immediately on start
    runLifecycleChecks().catch(err => {
        console.error('[Scheduler] Initial check failed:', err.message);
    });

    // Schedule recurring checks
    schedulerInterval = setInterval(async () => {
        if (isRunning) {
            console.log('[Scheduler] Previous check still running, skipping...');
            return;
        }

        isRunning = true;
        try {
            await runLifecycleChecks();
        } catch (error) {
            console.error('[Scheduler] Scheduled check failed:', error.message);
        } finally {
            isRunning = false;
        }
    }, intervalMs);

    console.log('[Scheduler] Scheduler started successfully');
}

/**
 * Stop the lifecycle scheduler
 */
function stopScheduler() {
    if (schedulerInterval) {
        clearInterval(schedulerInterval);
        schedulerInterval = null;
        console.log('[Scheduler] Scheduler stopped');
    }
}

/**
 * Get scheduler status
 */
function getSchedulerStatus() {
    return {
        running: schedulerInterval !== null,
        isProcessing: isRunning,
        checkIntervalMs: CHECK_INTERVAL_MS,
        checkIntervalMinutes: CHECK_INTERVAL_MS / 1000 / 60
    };
}

/**
 * Manually trigger lifecycle checks (for admin use)
 */
async function triggerManualCheck() {
    if (isRunning) {
        return { success: false, reason: 'Check already in progress' };
    }

    isRunning = true;
    try {
        const results = await runLifecycleChecks();
        return { success: true, results };
    } finally {
        isRunning = false;
    }
}

module.exports = {
    // Scheduler control
    startScheduler,
    stopScheduler,
    getSchedulerStatus,
    triggerManualCheck,

    // Pterodactyl integration
    setPterodactylClient,

    // Individual job functions (for testing)
    processExpiredServers,
    processServersToDelete,
    runLifecycleChecks,

    // Constants
    CHECK_INTERVAL_MS,
    RETRY_DELAY_MS,
    MAX_RETRIES
};
