/**
 * Pterodactyl Lifecycle Client
 * 
 * Handles Pterodactyl API interactions for server lifecycle management:
 * - Stop servers (suspension)
 * - Delete servers (permanent removal)
 * - Get server status
 * 
 * Supports both Minecraft and Bot servers.
 */

const axios = require('axios');

class PterodactylLifecycleClient {
    constructor(config) {
        this.baseUrl = (config.url || '').replace(/\/$/, '');
        this.appKey = config.appKey;
        this.clientKey = config.clientKey;
        this.timeout = config.timeout || 20000;

        if (!this.baseUrl) {
            throw new Error('Pterodactyl URL is required');
        }

        console.log('[PteroClient] Initialized with URL:', this.baseUrl);
    }

    /**
     * Make an API request to Pterodactyl
     */
    async request(method, endpoint, data = {}, useClientApi = false) {
        const apiKey = useClientApi ? this.clientKey : this.appKey;

        if (!apiKey) {
            const keyType = useClientApi ? 'Client' : 'Application';
            throw new Error(`Pterodactyl ${keyType} API key not configured`);
        }

        const url = `${this.baseUrl}${endpoint}`;
        const headers = {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };

        try {
            const response = await axios({
                method,
                url,
                headers,
                data: Object.keys(data).length > 0 ? data : undefined,
                timeout: this.timeout
            });
            return response.data;
        } catch (error) {
            const errorMsg = error.response?.data?.errors?.[0]?.detail || error.message;
            console.error(`[PteroClient] ${method} ${endpoint} failed:`, errorMsg);
            throw new Error(errorMsg);
        }
    }

    /**
     * Get server details from Application API
     */
    async getServerDetails(serverId) {
        try {
            // Try with server identifier first (alphanumeric)
            const response = await this.request('get', `/api/application/servers/external/${serverId}`, {}, false);
            return response.attributes;
        } catch (error) {
            // Try with numeric ID
            try {
                const response = await this.request('get', `/api/application/servers/${serverId}`, {}, false);
                return response.attributes;
            } catch (innerError) {
                console.error(`[PteroClient] Could not find server ${serverId}`);
                throw new Error(`Server not found: ${serverId}`);
            }
        }
    }

    /**
     * Get server status from Client API
     */
    async getServerStatus(serverIdentifier) {
        try {
            const response = await this.request('get', `/api/client/servers/${serverIdentifier}/resources`, {}, true);
            return {
                state: response.attributes.current_state,
                resources: response.attributes.resources,
                isSuspended: response.attributes.is_suspended
            };
        } catch (error) {
            console.error(`[PteroClient] Could not get status for ${serverIdentifier}:`, error.message);
            return { state: 'unknown', error: error.message };
        }
    }

    /**
     * Send power action to server (start, stop, restart, kill)
     */
    async sendPowerAction(serverIdentifier, action) {
        const validActions = ['start', 'stop', 'restart', 'kill'];

        if (!validActions.includes(action)) {
            throw new Error(`Invalid power action: ${action}. Must be one of: ${validActions.join(', ')}`);
        }

        console.log(`[PteroClient] Sending ${action} to server ${serverIdentifier}`);

        try {
            await this.request('post', `/api/client/servers/${serverIdentifier}/power`, { signal: action }, true);
            console.log(`[PteroClient] Power action ${action} sent successfully`);
            return { success: true, action };
        } catch (error) {
            console.error(`[PteroClient] Power action failed:`, error.message);
            throw error;
        }
    }

    /**
     * Stop a server cleanly
     */
    async stopServer(serverIdentifier) {
        console.log(`[PteroClient] Stopping server: ${serverIdentifier}`);

        try {
            // First check current status
            const status = await this.getServerStatus(serverIdentifier);

            if (status.state === 'offline' || status.state === 'stopped') {
                console.log(`[PteroClient] Server ${serverIdentifier} is already stopped`);
                return { success: true, alreadyStopped: true };
            }

            // Send stop signal
            await this.sendPowerAction(serverIdentifier, 'stop');

            // Wait for server to stop (with timeout)
            const maxWaitTime = 60000; // 60 seconds
            const checkInterval = 5000; // 5 seconds
            let waited = 0;

            while (waited < maxWaitTime) {
                await new Promise(resolve => setTimeout(resolve, checkInterval));
                waited += checkInterval;

                const currentStatus = await this.getServerStatus(serverIdentifier);
                if (currentStatus.state === 'offline' || currentStatus.state === 'stopped') {
                    console.log(`[PteroClient] Server ${serverIdentifier} stopped successfully`);
                    return { success: true };
                }
            }

            // Force kill if still running
            console.log(`[PteroClient] Server ${serverIdentifier} did not stop gracefully, forcing kill`);
            await this.sendPowerAction(serverIdentifier, 'kill');

            return { success: true, forcedKill: true };

        } catch (error) {
            console.error(`[PteroClient] Failed to stop server ${serverIdentifier}:`, error.message);
            throw error;
        }
    }

    /**
     * Suspend a server via Application API
     */
    async suspendServerApi(serverId) {
        console.log(`[PteroClient] Suspending server via API: ${serverId}`);

        try {
            // Get server details first to get internal ID
            const serverDetails = await this.getServerDetails(serverId);
            const internalId = serverDetails.id;

            await this.request('post', `/api/application/servers/${internalId}/suspend`, {}, false);
            console.log(`[PteroClient] Server ${serverId} suspended via API`);
            return { success: true };
        } catch (error) {
            console.error(`[PteroClient] Failed to suspend server ${serverId}:`, error.message);
            throw error;
        }
    }

    /**
     * Unsuspend a server via Application API
     */
    async unsuspendServerApi(serverId) {
        console.log(`[PteroClient] Unsuspending server via API: ${serverId}`);

        try {
            const serverDetails = await this.getServerDetails(serverId);
            const internalId = serverDetails.id;

            await this.request('post', `/api/application/servers/${internalId}/unsuspend`, {}, false);
            console.log(`[PteroClient] Server ${serverId} unsuspended via API`);
            return { success: true };
        } catch (error) {
            console.error(`[PteroClient] Failed to unsuspend server ${serverId}:`, error.message);
            throw error;
        }
    }

    /**
     * Delete a server permanently
     */
    async deleteServer(serverId, force = false) {
        console.log(`[PteroClient] Deleting server: ${serverId} (force: ${force})`);

        try {
            // Get server details first
            const serverDetails = await this.getServerDetails(serverId);
            const internalId = serverDetails.id;

            // Stop the server first if it's running
            try {
                const status = await this.getServerStatus(serverDetails.identifier);
                if (status.state !== 'offline' && status.state !== 'stopped') {
                    console.log(`[PteroClient] Stopping server before deletion...`);
                    await this.stopServer(serverDetails.identifier);
                }
            } catch (stopError) {
                console.warn(`[PteroClient] Could not stop server before deletion:`, stopError.message);
            }

            // Delete the server
            const endpoint = force
                ? `/api/application/servers/${internalId}/force`
                : `/api/application/servers/${internalId}`;

            await this.request('delete', endpoint, {}, false);

            console.log(`[PteroClient] Server ${serverId} deleted successfully`);
            return { success: true, deleted: true };

        } catch (error) {
            // If normal delete fails, try force delete
            if (!force && error.message.includes('running')) {
                console.log(`[PteroClient] Normal delete failed, attempting force delete...`);
                return this.deleteServer(serverId, true);
            }

            console.error(`[PteroClient] Failed to delete server ${serverId}:`, error.message);
            throw error;
        }
    }

    /**
     * Get all servers for a user
     */
    async getUserServers(pterodactylUserId) {
        try {
            const response = await this.request('get', `/api/application/users/${pterodactylUserId}?include=servers`, {}, false);
            const servers = response.attributes.relationships?.servers?.data || [];

            return servers.map(s => ({
                id: s.attributes.id,
                identifier: s.attributes.identifier,
                name: s.attributes.name,
                status: s.attributes.status,
                suspended: s.attributes.suspended
            }));
        } catch (error) {
            console.error(`[PteroClient] Failed to get servers for user ${pterodactylUserId}:`, error.message);
            return [];
        }
    }

    /**
     * Batch stop multiple servers
     */
    async batchStopServers(serverIdentifiers) {
        const results = {
            success: [],
            failed: []
        };

        for (const identifier of serverIdentifiers) {
            try {
                await this.stopServer(identifier);
                results.success.push(identifier);
            } catch (error) {
                results.failed.push({ identifier, error: error.message });
            }
        }

        return results;
    }

    /**
     * Batch delete multiple servers
     */
    async batchDeleteServers(serverIds) {
        const results = {
            success: [],
            failed: []
        };

        for (const serverId of serverIds) {
            try {
                await this.deleteServer(serverId);
                results.success.push(serverId);
            } catch (error) {
                results.failed.push({ serverId, error: error.message });
            }
        }

        return results;
    }

    /**
     * Health check for Pterodactyl connection
     */
    async healthCheck() {
        try {
            // Test Application API
            await this.request('get', '/api/application', {}, false);

            // Test Client API
            await this.request('get', '/api/client', {}, true);

            return {
                healthy: true,
                applicationApi: true,
                clientApi: true
            };
        } catch (error) {
            return {
                healthy: false,
                error: error.message
            };
        }
    }
}

/**
 * Create a Pterodactyl client from environment variables
 */
function createClientFromEnv() {
    return new PterodactylLifecycleClient({
        url: process.env.PTERO_URL,
        appKey: process.env.PTERO_APP_KEY || process.env.PTERO_API_KEY,
        clientKey: process.env.PTERO_CLIENT_KEY,
        timeout: parseInt(process.env.REQUEST_TIMEOUT) || 20000
    });
}

module.exports = {
    PterodactylLifecycleClient,
    createClientFromEnv
};
