/**
 * Server Lifecycle API Routes
 * 
 * REST API endpoints for server lifecycle management:
 * - Get server lifecycle status
 * - Renew servers
 * - Admin endpoints for manual operations
 * - Scheduler status and control
 */

const express = require('express');
const lifecycle = require('./serverLifecycle');
const scheduler = require('./lifecycleScheduler');

/**
 * Create lifecycle routes
 * @param {Function} authMiddleware - Authentication middleware
 * @param {Function} adminMiddleware - Admin authentication middleware
 */
function createLifecycleRoutes(authMiddleware, adminMiddleware) {
    const router = express.Router();

    // ============================================
    // USER ENDPOINTS
    // ============================================

    /**
     * GET /api/lifecycle/servers
     * Get all servers for the authenticated user with lifecycle info
     */
    router.get('/servers', authMiddleware, async (req, res) => {
        try {
            const userEmail = req.auth.email;
            const servers = await lifecycle.getUserServers(userEmail);

            const serversWithLifecycle = servers.map(server => ({
                ...server,
                daysRemaining: lifecycle.getDaysRemaining(server),
                isExpired: lifecycle.isExpired(server),
                canRenew: server.status !== lifecycle.ServerStatus.DELETED
            }));

            res.json({
                success: true,
                servers: serversWithLifecycle,
                count: serversWithLifecycle.length
            });
        } catch (error) {
            console.error('[Lifecycle API] Error getting user servers:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * GET /api/lifecycle/servers/:serverId
     * Get lifecycle details for a specific server
     */
    router.get('/servers/:serverId', authMiddleware, async (req, res) => {
        try {
            const { serverId } = req.params;
            const userEmail = req.auth.email;

            const server = await lifecycle.getManagedServer(serverId);

            if (!server) {
                return res.status(404).json({ success: false, error: 'Server not found' });
            }

            // Verify ownership
            if (server.userEmail !== userEmail && !req.auth.isAdmin) {
                return res.status(403).json({ success: false, error: 'Access denied' });
            }

            const summary = await lifecycle.getServerLifecycleSummary(serverId);

            res.json({
                success: true,
                server: summary
            });
        } catch (error) {
            console.error('[Lifecycle API] Error getting server:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * POST /api/lifecycle/servers/:serverId/renew
     * Renew a server (extend by 30 days)
     */
    router.post('/servers/:serverId/renew', authMiddleware, async (req, res) => {
        try {
            const { serverId } = req.params;
            const userEmail = req.auth.email;

            const server = await lifecycle.getManagedServer(serverId);

            if (!server) {
                return res.status(404).json({ success: false, error: 'Server not found' });
            }

            // Verify ownership
            if (server.userEmail !== userEmail && !req.auth.isAdmin) {
                return res.status(403).json({ success: false, error: 'Access denied' });
            }

            // Check if server can be renewed
            if (server.status === lifecycle.ServerStatus.DELETED) {
                return res.status(400).json({
                    success: false,
                    error: 'Cannot renew deleted server. Deleted servers cannot be recovered.'
                });
            }

            // Perform renewal
            const result = await lifecycle.renewServer(serverId, userEmail);

            // If server was suspended, unsuspend in Pterodactyl
            if (result.previousStatus === lifecycle.ServerStatus.SUSPENDED) {
                try {
                    const { createClientFromEnv } = require('./pterodactylLifecycleClient');
                    const pteroClient = createClientFromEnv();
                    await pteroClient.unsuspendServerApi(server.pterodactylServerId || serverId);
                    console.log(`[Lifecycle API] Server ${serverId} unsuspended in Pterodactyl`);
                } catch (pteroError) {
                    console.warn(`[Lifecycle API] Could not unsuspend in Pterodactyl:`, pteroError.message);
                    // Continue anyway - database is updated
                }
            }

            res.json({
                success: true,
                message: result.previousStatus === lifecycle.ServerStatus.SUSPENDED
                    ? 'Server restored and renewed successfully'
                    : 'Server renewed successfully',
                renewal: {
                    serverId: result.serverId,
                    previousStatus: result.previousStatus,
                    newStatus: result.newStatus,
                    expiresAt: result.expiresAt,
                    expiresAtFormatted: new Date(result.expiresAt).toISOString(),
                    daysRemaining: result.daysRemaining,
                    renewalCount: result.renewalCount
                }
            });
        } catch (error) {
            console.error('[Lifecycle API] Error renewing server:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * GET /api/lifecycle/servers/:serverId/countdown
     * Get countdown information for a server
     */
    router.get('/servers/:serverId/countdown', authMiddleware, async (req, res) => {
        try {
            const { serverId } = req.params;
            const userEmail = req.auth.email;

            const server = await lifecycle.getManagedServer(serverId);

            if (!server) {
                return res.status(404).json({ success: false, error: 'Server not found' });
            }

            // Verify ownership
            if (server.userEmail !== userEmail && !req.auth.isAdmin) {
                return res.status(403).json({ success: false, error: 'Access denied' });
            }

            const daysRemaining = lifecycle.getDaysRemaining(server);
            const now = lifecycle.nowUTC();

            let countdown = {
                serverId,
                status: server.status,
                daysRemaining,
                canRenew: server.status !== lifecycle.ServerStatus.DELETED
            };

            if (server.status === lifecycle.ServerStatus.ACTIVE) {
                countdown.type = 'expiration';
                countdown.targetDate = server.expiresAt;
                countdown.targetDateFormatted = new Date(server.expiresAt).toISOString();
                countdown.msRemaining = Math.max(0, server.expiresAt - now);
                countdown.message = daysRemaining <= 0
                    ? 'Server has expired and will be suspended soon'
                    : daysRemaining <= 3
                        ? `Server expires in ${daysRemaining} day(s) - renew soon!`
                        : `Server expires in ${daysRemaining} days`;
            } else if (server.status === lifecycle.ServerStatus.SUSPENDED) {
                countdown.type = 'deletion';
                countdown.targetDate = server.deleteAt;
                countdown.targetDateFormatted = new Date(server.deleteAt).toISOString();
                countdown.msRemaining = Math.max(0, server.deleteAt - now);
                countdown.message = daysRemaining <= 0
                    ? 'Server will be permanently deleted soon'
                    : `Server will be deleted in ${daysRemaining} day(s) - renew to restore!`;
                countdown.urgent = true;
            } else {
                countdown.type = 'deleted';
                countdown.message = 'Server has been permanently deleted and cannot be recovered';
                countdown.deletedAt = server.deletedAt;
            }

            res.json({
                success: true,
                countdown
            });
        } catch (error) {
            console.error('[Lifecycle API] Error getting countdown:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    // ============================================
    // ADMIN ENDPOINTS
    // ============================================

    /**
     * GET /api/lifecycle/admin/stats
     * Get lifecycle statistics (admin only)
     */
    router.get('/admin/stats', adminMiddleware, async (req, res) => {
        try {
            const stats = await lifecycle.getLifecycleStats();
            const schedulerStatus = scheduler.getSchedulerStatus();

            res.json({
                success: true,
                stats,
                scheduler: schedulerStatus
            });
        } catch (error) {
            console.error('[Lifecycle API] Error getting stats:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * GET /api/lifecycle/admin/servers
     * Get all managed servers (admin only)
     */
    router.get('/admin/servers', adminMiddleware, async (req, res) => {
        try {
            const { status, type, page = 1, limit = 50 } = req.query;

            let servers = await lifecycle.readManagedServers();
            let serverList = Object.values(servers);

            // Filter by status
            if (status) {
                serverList = serverList.filter(s => s.status === status);
            }

            // Filter by type
            if (type) {
                serverList = serverList.filter(s => s.serverType === type);
            }

            // Sort by expiration date
            serverList.sort((a, b) => (a.expiresAt || 0) - (b.expiresAt || 0));

            // Paginate
            const startIndex = (page - 1) * limit;
            const paginatedServers = serverList.slice(startIndex, startIndex + parseInt(limit));

            res.json({
                success: true,
                servers: paginatedServers.map(s => ({
                    ...s,
                    daysRemaining: lifecycle.getDaysRemaining(s)
                })),
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: serverList.length,
                    totalPages: Math.ceil(serverList.length / limit)
                }
            });
        } catch (error) {
            console.error('[Lifecycle API] Error getting all servers:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * GET /api/lifecycle/admin/expiring
     * Get servers expiring soon (admin only)
     */
    router.get('/admin/expiring', adminMiddleware, async (req, res) => {
        try {
            const { days = 7 } = req.query;
            const daysMs = parseInt(days) * 24 * 60 * 60 * 1000;
            const now = lifecycle.nowUTC();

            const servers = await lifecycle.readManagedServers();
            const expiringServers = Object.values(servers)
                .filter(s =>
                    s.status === lifecycle.ServerStatus.ACTIVE &&
                    (s.expiresAt - now) <= daysMs
                )
                .sort((a, b) => a.expiresAt - b.expiresAt)
                .map(s => ({
                    ...s,
                    daysRemaining: lifecycle.getDaysRemaining(s)
                }));

            res.json({
                success: true,
                servers: expiringServers,
                count: expiringServers.length,
                withinDays: parseInt(days)
            });
        } catch (error) {
            console.error('[Lifecycle API] Error getting expiring servers:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * GET /api/lifecycle/admin/pending-deletion
     * Get servers pending deletion (admin only)
     */
    router.get('/admin/pending-deletion', adminMiddleware, async (req, res) => {
        try {
            const servers = await lifecycle.getServersByStatus(lifecycle.ServerStatus.SUSPENDED);

            const pendingDeletion = servers
                .sort((a, b) => a.deleteAt - b.deleteAt)
                .map(s => ({
                    ...s,
                    daysUntilDeletion: lifecycle.getDaysRemaining(s)
                }));

            res.json({
                success: true,
                servers: pendingDeletion,
                count: pendingDeletion.length
            });
        } catch (error) {
            console.error('[Lifecycle API] Error getting pending deletion:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * POST /api/lifecycle/admin/trigger-check
     * Manually trigger lifecycle checks (admin only)
     */
    router.post('/admin/trigger-check', adminMiddleware, async (req, res) => {
        try {
            console.log('[Lifecycle API] Admin triggered manual lifecycle check');

            const result = await scheduler.triggerManualCheck();

            if (!result.success) {
                return res.status(409).json({
                    success: false,
                    error: result.reason
                });
            }

            res.json({
                success: true,
                message: 'Lifecycle check completed',
                results: result.results
            });
        } catch (error) {
            console.error('[Lifecycle API] Error triggering check:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * POST /api/lifecycle/admin/servers/:serverId/suspend
     * Manually suspend a server (admin only)
     */
    router.post('/admin/servers/:serverId/suspend', adminMiddleware, async (req, res) => {
        try {
            const { serverId } = req.params;
            const { reason = 'admin_action' } = req.body;

            const server = await lifecycle.getManagedServer(serverId);
            if (!server) {
                return res.status(404).json({ success: false, error: 'Server not found' });
            }

            // Stop in Pterodactyl
            try {
                const { createClientFromEnv } = require('./pterodactylLifecycleClient');
                const pteroClient = createClientFromEnv();
                await pteroClient.stopServer(server.pterodactylServerId || serverId);
                await pteroClient.suspendServerApi(server.pterodactylServerId || serverId);
            } catch (pteroError) {
                console.warn('[Lifecycle API] Pterodactyl operation failed:', pteroError.message);
            }

            const result = await lifecycle.suspendServer(serverId, reason);

            res.json({
                success: true,
                message: 'Server suspended',
                result
            });
        } catch (error) {
            console.error('[Lifecycle API] Error suspending server:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * POST /api/lifecycle/admin/servers/:serverId/extend
     * Extend server expiration without payment (admin only)
     */
    router.post('/admin/servers/:serverId/extend', adminMiddleware, async (req, res) => {
        try {
            const { serverId } = req.params;
            const { days = 30 } = req.body;

            const server = await lifecycle.getManagedServer(serverId);
            if (!server) {
                return res.status(404).json({ success: false, error: 'Server not found' });
            }

            if (server.status === lifecycle.ServerStatus.DELETED) {
                return res.status(400).json({ success: false, error: 'Cannot extend deleted server' });
            }

            // Custom extension
            const servers = await lifecycle.readManagedServers();
            const now = lifecycle.nowUTC();
            const extensionMs = parseInt(days) * 24 * 60 * 60 * 1000;

            servers[serverId].expiresAt = (server.expiresAt || now) + extensionMs;
            servers[serverId].metadata.lastModifiedAt = now;
            servers[serverId].metadata.adminExtension = {
                days: parseInt(days),
                extendedAt: now,
                extendedBy: req.auth.email
            };

            await lifecycle.writeManagedServers(servers);

            res.json({
                success: true,
                message: `Server extended by ${days} days`,
                newExpiresAt: servers[serverId].expiresAt,
                newExpiresAtFormatted: new Date(servers[serverId].expiresAt).toISOString()
            });
        } catch (error) {
            console.error('[Lifecycle API] Error extending server:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * DELETE /api/lifecycle/admin/servers/:serverId
     * Force delete a server (admin only)
     */
    router.delete('/admin/servers/:serverId', adminMiddleware, async (req, res) => {
        try {
            const { serverId } = req.params;
            const { force = false } = req.query;

            const server = await lifecycle.getManagedServer(serverId);
            if (!server) {
                return res.status(404).json({ success: false, error: 'Server not found' });
            }

            // Delete from Pterodactyl
            try {
                const { createClientFromEnv } = require('./pterodactylLifecycleClient');
                const pteroClient = createClientFromEnv();
                await pteroClient.deleteServer(server.pterodactylServerId || serverId, force === 'true');
            } catch (pteroError) {
                console.warn('[Lifecycle API] Pterodactyl deletion failed:', pteroError.message);
                if (force !== 'true') {
                    return res.status(500).json({
                        success: false,
                        error: 'Pterodactyl deletion failed. Use force=true to delete anyway.',
                        details: pteroError.message
                    });
                }
            }

            // Mark as deleted
            await lifecycle.markServerDeleted(serverId, {
                deletedBy: req.auth.email,
                reason: 'admin_force_delete',
                forced: force === 'true'
            });

            // Archive
            await lifecycle.archiveDeletedServer(serverId);

            res.json({
                success: true,
                message: 'Server permanently deleted',
                serverId
            });
        } catch (error) {
            console.error('[Lifecycle API] Error deleting server:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * GET /api/lifecycle/admin/scheduler
     * Get scheduler status (admin only)
     */
    router.get('/admin/scheduler', adminMiddleware, async (req, res) => {
        try {
            const status = scheduler.getSchedulerStatus();
            res.json({
                success: true,
                scheduler: status
            });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * POST /api/lifecycle/admin/scheduler/start
     * Start the scheduler (admin only)
     */
    router.post('/admin/scheduler/start', adminMiddleware, async (req, res) => {
        try {
            const { intervalMinutes = 60 } = req.body;
            scheduler.startScheduler(intervalMinutes * 60 * 1000);

            res.json({
                success: true,
                message: 'Scheduler started',
                intervalMinutes
            });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    });

    /**
     * POST /api/lifecycle/admin/scheduler/stop
     * Stop the scheduler (admin only)
     */
    router.post('/admin/scheduler/stop', adminMiddleware, async (req, res) => {
        try {
            scheduler.stopScheduler();

            res.json({
                success: true,
                message: 'Scheduler stopped'
            });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    });

    return router;
}

module.exports = { createLifecycleRoutes };
