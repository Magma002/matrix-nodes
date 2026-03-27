import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const NODES_FILE = path.join(process.cwd(), 'data', 'nodes.json');

// Pterodactyl API configuration
const PTERO_URL = process.env.PTERO_URL;
const PTERO_APP_KEY = process.env.PTERO_APP_KEY;
const PTERO_CLIENT_KEY = process.env.PTERO_CLIENT_KEY;

// Pterodactyl Application API helper (for admin operations)
const pterodactylAppAPI = async (endpoint: string, options: RequestInit = {}) => {
    const url = `${PTERO_URL}/api/application${endpoint}`;
    
    const response = await fetch(url, {
        ...options,
        headers: {
            'Authorization': `Bearer ${PTERO_APP_KEY}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...options.headers,
        },
    });

    if (!response.ok) {
        throw new Error(`Pterodactyl API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
};

// Pterodactyl Client API helper (for server power actions)
const pterodactylClientAPI = async (endpoint: string, options: RequestInit = {}) => {
    const url = `${PTERO_URL}/api/client${endpoint}`;
    
    const response = await fetch(url, {
        ...options,
        headers: {
            'Authorization': `Bearer ${PTERO_CLIENT_KEY}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...options.headers,
        },
    });

    if (!response.ok) {
        throw new Error(`Pterodactyl Client API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
};

// Ensure data directory exists
const ensureDataDir = () => {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
};

// Load nodes from cache
const loadNodes = () => {
    ensureDataDir();
    try {
        if (fs.existsSync(NODES_FILE)) {
            const data = fs.readFileSync(NODES_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error loading nodes:', error);
    }
    return { nodes: [] };
};

// Save nodes to cache
const saveNodes = (data: any) => {
    ensureDataDir();
    try {
        fs.writeFileSync(NODES_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving nodes:', error);
        return false;
    }
};

// POST - Perform node actions (start, stop, restart, maintenance)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { nodeId, action, maintenanceData } = body;

        if (!nodeId || !action) {
            return NextResponse.json({
                success: false,
                error: 'Node ID and action are required'
            }, { status: 400 });
        }

        console.log(`🔄 Performing action "${action}" on node ${nodeId}`);

        // Load current node data
        const data = loadNodes();
        const nodeIndex = data.nodes.findIndex((n: any) => n.id === nodeId);

        if (nodeIndex === -1) {
            return NextResponse.json({
                success: false,
                error: 'Node not found'
            }, { status: 404 });
        }

        const node = data.nodes[nodeIndex];
        let newStatus = node.status;
        let message = '';
        let updates: any = {
            lastPing: Date.now()
        };

        try {
            switch (action) {
                case 'start':
                    if (node.status === 'offline' || node.status === 'maintenance') {
                        // Try to fetch real node status from Pterodactyl
                        try {
                            const pteroNode = await pterodactylAppAPI(`/nodes/${nodeId}`);
                            if (pteroNode.attributes) {
                                newStatus = pteroNode.attributes.maintenance_mode ? 'maintenance' : 'online';
                                message = `Node ${node.name} status updated from Pterodactyl`;
                            }
                        } catch (pteroError) {
                            console.warn('Could not fetch from Pterodactyl, using local simulation:', pteroError);
                            newStatus = 'online';
                            message = `Node ${node.name} started (simulated)`;
                        }
                        
                        updates.cpu = Math.floor(Math.random() * 30) + 20;
                        updates.ram = Math.floor(Math.random() * 40) + 30;
                    } else {
                        return NextResponse.json({
                            success: false,
                            error: 'Node is already running'
                        }, { status: 400 });
                    }
                    break;

                case 'stop':
                    if (node.status === 'online' || node.status === 'overloaded') {
                        if (node.currentServers > 0) {
                            return NextResponse.json({
                                success: false,
                                error: 'Cannot stop node with active servers'
                            }, { status: 400 });
                        }
                        
                        // Try to set maintenance mode in Pterodactyl
                        try {
                            await pterodactylAppAPI(`/nodes/${nodeId}`, {
                                method: 'PATCH',
                                body: JSON.stringify({
                                    maintenance_mode: true
                                })
                            });
                            message = `Node ${node.name} set to maintenance mode in Pterodactyl`;
                        } catch (pteroError) {
                            console.warn('Could not update Pterodactyl, using local simulation:', pteroError);
                            message = `Node ${node.name} stopped (simulated)`;
                        }
                        
                        newStatus = 'offline';
                        updates.cpu = 0;
                        updates.ram = 0;
                        updates.currentServers = 0;
                    } else {
                        return NextResponse.json({
                            success: false,
                            error: 'Node is not running'
                        }, { status: 400 });
                    }
                    break;

                case 'restart':
                    if (node.status === 'online' || node.status === 'overloaded') {
                        newStatus = 'maintenance';
                        updates.cpu = 0;
                        updates.ram = 0;
                        message = `Node ${node.name} is restarting...`;
                        
                        // Simulate restart process
                        setTimeout(async () => {
                            try {
                                const currentData = loadNodes();
                                const currentNodeIndex = currentData.nodes.findIndex((n: any) => n.id === nodeId);
                                if (currentNodeIndex !== -1) {
                                    // Try to check real status after restart
                                    try {
                                        const pteroNode = await pterodactylAppAPI(`/nodes/${nodeId}`);
                                        currentData.nodes[currentNodeIndex].status = pteroNode.attributes.maintenance_mode ? 'maintenance' : 'online';
                                    } catch {
                                        currentData.nodes[currentNodeIndex].status = 'online';
                                    }
                                    
                                    currentData.nodes[currentNodeIndex].cpu = Math.floor(Math.random() * 30) + 20;
                                    currentData.nodes[currentNodeIndex].ram = Math.floor(Math.random() * 40) + 30;
                                    currentData.nodes[currentNodeIndex].lastPing = Date.now();
                                    saveNodes(currentData);
                                }
                            } catch (error) {
                                console.error('Error completing restart:', error);
                            }
                        }, 10000);
                    } else {
                        return NextResponse.json({
                            success: false,
                            error: 'Node must be online to restart'
                        }, { status: 400 });
                    }
                    break;

                case 'maintenance':
                    if (!maintenanceData) {
                        return NextResponse.json({
                            success: false,
                            error: 'Maintenance data is required'
                        }, { status: 400 });
                    }
                    
                    // Try to set maintenance mode in Pterodactyl
                    try {
                        await pterodactylAppAPI(`/nodes/${nodeId}`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                                maintenance_mode: true
                            })
                        });
                        message = `Maintenance mode enabled in Pterodactyl for ${node.name}`;
                    } catch (pteroError) {
                        console.warn('Could not update Pterodactyl, using local simulation:', pteroError);
                        message = `Maintenance scheduled for ${node.name} (simulated)`;
                    }
                    
                    newStatus = 'maintenance';
                    updates.maintenance = {
                        scheduled: true,
                        startTime: maintenanceData.startTime,
                        endTime: maintenanceData.endTime,
                        reason: maintenanceData.reason
                    };
                    updates.cpu = 0;
                    updates.ram = 0;
                    updates.currentServers = 0;
                    break;

                case 'end_maintenance':
                    if (node.status === 'maintenance') {
                        // Try to disable maintenance mode in Pterodactyl
                        try {
                            await pterodactylAppAPI(`/nodes/${nodeId}`, {
                                method: 'PATCH',
                                body: JSON.stringify({
                                    maintenance_mode: false
                                })
                            });
                            message = `Maintenance mode disabled in Pterodactyl for ${node.name}`;
                        } catch (pteroError) {
                            console.warn('Could not update Pterodactyl, using local simulation:', pteroError);
                            message = `Maintenance ended for ${node.name} (simulated)`;
                        }
                        
                        newStatus = 'online';
                        updates.maintenance = {
                            scheduled: false
                        };
                        updates.cpu = Math.floor(Math.random() * 30) + 20;
                        updates.ram = Math.floor(Math.random() * 40) + 30;
                    } else {
                        return NextResponse.json({
                            success: false,
                            error: 'Node is not in maintenance mode'
                        }, { status: 400 });
                    }
                    break;

                case 'force_stop':
                    // Emergency stop - can stop even with active servers
                    try {
                        await pterodactylAppAPI(`/nodes/${nodeId}`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                                maintenance_mode: true
                            })
                        });
                        message = `Node ${node.name} force stopped and set to maintenance in Pterodactyl`;
                    } catch (pteroError) {
                        console.warn('Could not update Pterodactyl, using local simulation:', pteroError);
                        message = `Node ${node.name} force stopped (simulated)`;
                    }
                    
                    newStatus = 'offline';
                    updates.cpu = 0;
                    updates.ram = 0;
                    updates.currentServers = 0;
                    break;

                default:
                    return NextResponse.json({
                        success: false,
                        error: 'Invalid action'
                    }, { status: 400 });
            }

            // Update node in cache
            data.nodes[nodeIndex] = {
                ...node,
                ...updates,
                status: newStatus
            };

            if (saveNodes(data)) {
                console.log(`✅ Action "${action}" completed for node ${nodeId}`);
                return NextResponse.json({
                    success: true,
                    node: data.nodes[nodeIndex],
                    message
                });
            } else {
                throw new Error('Failed to save node updates');
            }
        } catch (apiError) {
            console.error('Error during node action:', apiError);
            return NextResponse.json({
                success: false,
                error: `Failed to perform ${action}: ${apiError instanceof Error ? apiError.message : 'Unknown error'}`
            }, { status: 500 });
        }
    } catch (error) {
        console.error('Error performing node action:', error);
        return NextResponse.json({
            success: false,
            error: 'Failed to perform node action'
        }, { status: 500 });
    }
}

// GET - Get node status and metrics from Pterodactyl
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const nodeId = searchParams.get('nodeId');

        if (!nodeId) {
            return NextResponse.json({
                success: false,
                error: 'Node ID is required'
            }, { status: 400 });
        }

        console.log(`🔄 Fetching real-time status for node ${nodeId}`);

        // Load cached node data
        const data = loadNodes();
        const node = data.nodes.find((n: any) => n.id === nodeId);

        if (!node) {
            return NextResponse.json({
                success: false,
                error: 'Node not found'
            }, { status: 404 });
        }

        try {
            // Try to fetch real-time data from Pterodactyl
            const pteroNode = await pterodactylAppAPI(`/nodes/${nodeId}`);
            
            if (pteroNode.attributes) {
                const allocated = pteroNode.attributes.allocated_resources || {};
                const limits = pteroNode.attributes.limits || {};
                
                // Update node with real Pterodactyl data
                const updatedNode = {
                    ...node,
                    status: pteroNode.attributes.maintenance_mode ? 'maintenance' : 'online',
                    cpu: Math.round((allocated.cpu || 0) / (limits.cpu || 100) * 100),
                    ram: Math.round((allocated.memory || 0) / (limits.memory || 1024) * 100),
                    storage: Math.round((allocated.disk || 0) / (limits.disk || 10240) * 100),
                    currentServers: allocated.servers || 0,
                    maxServers: limits.servers || node.maxServers,
                    lastPing: Date.now(),
                    source: 'pterodactyl'
                };

                // Update cache with real data
                const nodeIndex = data.nodes.findIndex((n: any) => n.id === nodeId);
                if (nodeIndex !== -1) {
                    data.nodes[nodeIndex] = updatedNode;
                    saveNodes(data);
                }

                console.log(`✅ Real-time data fetched for node ${nodeId} from Pterodactyl`);
                
                return NextResponse.json({
                    success: true,
                    node: updatedNode,
                    source: 'pterodactyl'
                });
            }
        } catch (pteroError) {
            console.warn(`⚠️ Could not fetch real-time data from Pterodactyl for node ${nodeId}:`, pteroError);
            
            // Fallback to cached data with simulated updates
            const now = Date.now();
            const timeDiff = now - node.lastPing;
            
            // Update metrics if it's been more than 30 seconds (simulation)
            if (timeDiff > 30000 && node.status === 'online') {
                // Simulate resource usage changes
                node.cpu = Math.max(0, Math.min(100, node.cpu + (Math.random() - 0.5) * 10));
                node.ram = Math.max(0, Math.min(100, node.ram + (Math.random() - 0.5) * 8));
                node.storage = Math.max(0, Math.min(100, node.storage + (Math.random() - 0.5) * 2));
                node.lastPing = now;
                node.source = 'simulated';

                // Check for overload conditions
                if (node.cpu > node.limits.maxCpuUsage || node.ram > node.limits.maxRamUsage) {
                    if (node.limits.autoMaintenance && node.status !== 'overloaded') {
                        node.status = 'overloaded';
                    }
                }

                // Save updated metrics
                const nodeIndex = data.nodes.findIndex((n: any) => n.id === nodeId);
                if (nodeIndex !== -1) {
                    data.nodes[nodeIndex] = node;
                    saveNodes(data);
                }
            }

            return NextResponse.json({
                success: true,
                node: {
                    ...node,
                    source: 'cached'
                },
                warning: 'Using cached data - Pterodactyl API unavailable'
            });
        }
    } catch (error) {
        console.error('Error fetching node status:', error);
        return NextResponse.json({
            success: false,
            error: 'Failed to fetch node status'
        }, { status: 500 });
    }
}