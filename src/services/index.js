/**
 * Services Index
 * 
 * Central export point for all server lifecycle services.
 */

const lifecycle = require('./serverLifecycle');
const scheduler = require('./lifecycleScheduler');
const { PterodactylLifecycleClient, createClientFromEnv } = require('./pterodactylLifecycleClient');
const { createLifecycleRoutes } = require('./lifecycleRoutes');
const integration = require('./lifecycleIntegration');

module.exports = {
    // Core lifecycle
    lifecycle,
    ServerStatus: lifecycle.ServerStatus,
    ServerType: lifecycle.ServerType,

    // Scheduler
    scheduler,

    // Pterodactyl client
    PterodactylLifecycleClient,
    createClientFromEnv,

    // Routes
    createLifecycleRoutes,

    // Integration (main entry point)
    ...integration
};
