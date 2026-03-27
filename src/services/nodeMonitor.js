/**
 * Node Monitoring Service
 * 
 * Fetches real node data from Pterodactyl panel:
 * - Real latency from API response time
 * - Real coordinates for map positioning
 * - Auto-refresh every 5 minutes
 */

const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Data file path
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const NODES_FILE = path.join(DATA_DIR, 'nodeStatus.json');

// Pterodactyl config
const PTERO_URL = process.env.PTERODACTYL_URL || process.env.PTERO_URL;
const PTERO_APP_KEY = process.env.PTERODACTYL_APP_KEY || process.env.PTERO_APP_KEY;

// Node configuration - all active nodes
const NODE_CONFIG = {
    '1': {
        pterodactyl_id: 1,
        node_id: 'india-mumbai-1',
        name: 'India-Mumbai-1',
        city: 'Mumbai',
        country: 'India',
        lat: 19.0760,
        lng: 72.8777,
        processor: 'Intel Xeon E-2386G'
    },
    '2': {
        pterodactyl_id: 2,
        node_id: 'india-mumbai-2',
        name: 'India-Mumbai-2',
        city: 'Mumbai',
        country: 'India',
        lat: 19.0896,
        lng: 72.8656,
        processor: 'AMD EPYC 7763'
    },
    '3': {
        pterodactyl_id: 3,
        node_id: 'singapore-1',
        name: 'Singapore',
        city: 'Singapore',
        country: 'Singapore',
        lat: 1.3521,
        lng: 103.8198,
        processor: 'Intel i7-7700K'
    }
};

// Status tracking
let nodeStatuses = {};
let lastFullUpdate = 0;
let schedulerInterval = null;

/**
 * Initialize the data file
 */
function initializeDataFile() {
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }

        // Always initialize with current config
        for (const [nodeId, config] of Object.entries(NODE_CONFIG)) {
            nodeStatuses[nodeId] = {
                node_id: config.node_id,
                name: config.name,
                city: config.city,
                country: config.country,
                lat: config.lat,
                lng: config.lng,
                processor: config.processor,
                latency_ms: 0,
                status: 'online',
                last_ping: new Date().toISOString(),
                cpu_load: 0,
                active_users: 0,
                uptime_seconds: 0
            };
        }

        // Try to load existing data
        if (fs.existsSync(NODES_FILE)) {
            try {
                const data = fs.readFileSync(NODES_FILE, 'utf8');
                const savedData = JSON.parse(data || '{}');
                // Merge saved data with config (config takes precedence for coordinates)
                for (const [nodeId, saved] of Object.entries(savedData)) {
                    if (nodeStatuses[nodeId]) {
                        nodeStatuses[nodeId].latency_ms = saved.latency_ms || 0;
                        nodeStatuses[nodeId].status = saved.status || 'online';
                        nodeStatuses[nodeId].cpu_load = saved.cpu_load || 0;
                        nodeStatuses[nodeId].active_users = saved.active_users || 0;
                        nodeStatuses[nodeId].uptime_seconds = saved.uptime_seconds || 0;
                    }
                }
                console.log('[NodeMonitor] Loaded existing node status data');
            } catch (e) {
                console.log('[NodeMonitor] Could not parse existing data, using defaults');
            }
        }

        saveNodeStatuses();
        console.log('[NodeMonitor] Node data initialized');
    } catch (error) {
        console.error('[NodeMonitor] Failed to initialize data file:', error.message);
    }
}

/**
 * Save node statuses to file
 */
function saveNodeStatuses() {
    try {
        fs.writeFileSync(NODES_FILE, JSON.stringify(nodeStatuses, null, 2), 'utf8');
    } catch (error) {
        console.error('[NodeMonitor] Failed to save node statuses:', error.message);
    }
}

/**
 * Make Pterodactyl API request
 */
async function pteroRequest(method, endpoint) {
    if (!PTERO_URL || !PTERO_APP_KEY) {
        throw new Error('Pterodactyl credentials not configured');
    }

    const url = `${PTERO_URL}${endpoint}`;
    const headers = {
        'Authorization': `Bearer ${PTERO_APP_KEY}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
    };

    const response = await axios({
        method,
        url,
        headers,
        timeout: 10000
    });

    return response.data;
}

/**
 * Fetch node data from Pterodactyl panel
 */
async function fetchNodeFromPanel(nodeId) {
    const config = NODE_CONFIG[nodeId];
    if (!config) return null;

    try {
        const startTime = Date.now();
        const response = await pteroRequest('get', `/api/application/nodes/${config.pterodactyl_id}`);
        const latency = Date.now() - startTime;

        const nodeData = response.attributes;

        // Calculate resource usage
        const memoryUsed = nodeData.allocated_resources?.memory || 0;
        const memoryTotal = nodeData.memory || 16384;
        const cpuLoad = memoryTotal > 0 ? Math.round((memoryUsed / memoryTotal) * 100) : 0;

        // Get server count as active users
        const activeUsers = nodeData.allocated_resources?.servers || 0;

        return {
            latency_ms: latency,
            status: 'online',
            cpu_load: cpuLoad,
            active_users: activeUsers,
            uptime_seconds: nodeData.updated_at
                ? Math.floor((Date.now() - new Date(nodeData.updated_at).getTime()) / 1000)
                : 86400
        };
    } catch (error) {
        console.error(`[NodeMonitor] Failed to fetch node ${nodeId}:`, error.message);
        return null;
    }
}

/**
 * Update status for a single node
 */
async function updateNodeStatus(nodeId) {
    const config = NODE_CONFIG[nodeId];
    if (!config) return null;

    const now = new Date();

    // Fetch from Pterodactyl panel
    const panelData = await fetchNodeFromPanel(nodeId);

    if (panelData) {
        nodeStatuses[nodeId] = {
            node_id: config.node_id,
            name: config.name,
            city: config.city,
            country: config.country,
            lat: config.lat,
            lng: config.lng,
            processor: config.processor,
            latency_ms: panelData.latency_ms,
            status: panelData.status,
            last_ping: now.toISOString(),
            cpu_load: panelData.cpu_load,
            active_users: panelData.active_users,
            uptime_seconds: panelData.uptime_seconds
        };
    } else {
        // Keep existing data but mark last ping
        if (nodeStatuses[nodeId]) {
            nodeStatuses[nodeId].last_ping = now.toISOString();
            // Don't mark offline immediately - keep previous status
        }
    }

    return nodeStatuses[nodeId];
}

/**
 * Update all nodes
 */
async function updateAllNodes() {
    console.log('[NodeMonitor] Updating node statuses from Pterodactyl panel...');

    for (const nodeId of Object.keys(NODE_CONFIG)) {
        await updateNodeStatus(nodeId);
    }

    lastFullUpdate = Date.now();
    saveNodeStatuses();

    const onlineCount = Object.values(nodeStatuses).filter(n => n.status === 'online').length;
    console.log(`[NodeMonitor] Update complete: ${onlineCount}/${Object.keys(NODE_CONFIG).length} nodes online`);

    return nodeStatuses;
}

/**
 * Get all node statuses
 */
function getAllNodeStatuses() {
    return nodeStatuses;
}

/**
 * Get single node status
 */
function getNodeStatus(nodeId) {
    return nodeStatuses[nodeId] || null;
}

/**
 * Start the monitoring scheduler
 */
function startScheduler(intervalMs = 300000) { // 5 minutes default
    if (schedulerInterval) {
        console.log('[NodeMonitor] Scheduler already running');
        return;
    }

    console.log(`[NodeMonitor] Starting scheduler (interval: ${intervalMs / 1000}s)`);

    // Run immediately
    updateAllNodes();

    // Then run every interval
    schedulerInterval = setInterval(() => {
        updateAllNodes();
    }, intervalMs);
}

/**
 * Stop the monitoring scheduler
 */
function stopScheduler() {
    if (schedulerInterval) {
        clearInterval(schedulerInterval);
        schedulerInterval = null;
        console.log('[NodeMonitor] Scheduler stopped');
    }
}

/**
 * Get scheduler status
 */
function getSchedulerStatus() {
    return {
        running: schedulerInterval !== null,
        lastUpdate: lastFullUpdate,
        lastUpdateISO: lastFullUpdate ? new Date(lastFullUpdate).toISOString() : null,
        nodeCount: Object.keys(NODE_CONFIG).length,
        refreshIntervalMs: 300000
    };
}

/**
 * Format node data for API response
 */
function formatForApi() {
    const nodes = {};

    for (const [nodeId, status] of Object.entries(nodeStatuses)) {
        nodes[nodeId] = {
            id: nodeId,
            node_id: status.node_id,
            name: status.name,
            city: status.city,
            country: status.country,
            location: `${status.city}, ${status.country}`,
            lat: status.lat,
            lng: status.lng,
            processor: status.processor,
            status: status.status,
            ping: status.latency_ms,
            latency_ms: status.latency_ms,
            cpu_load: status.cpu_load,
            active_users: status.active_users,
            uptime: status.uptime_seconds,
            uptime_seconds: status.uptime_seconds,
            last_ping: status.last_ping,
            lastCheck: new Date(status.last_ping).getTime()
        };
    }

    return nodes;
}

// Initialize on module load
initializeDataFile();

module.exports = {
    NODE_CONFIG,
    initializeDataFile,
    fetchNodeFromPanel,
    updateNodeStatus,
    updateAllNodes,
    getAllNodeStatuses,
    getNodeStatus,
    startScheduler,
    stopScheduler,
    getSchedulerStatus,
    formatForApi,
    saveNodeStatuses
};
