import { useState, useEffect } from 'react';

interface ResourceDetail {
    used: number;
    total: number;
    usage: number;
}

type NodeStatusType = 'online' | 'offline' | 'maintenance' | 'overloaded' | 'warning';

interface Node {
    id: string;
    name: string;
    location: string;
    status: NodeStatusType;
    currentServers: number;
    maxServers: number;
    enabled?: boolean;
    specs?: {
        processor: string;
        ramTotal: number;
        storageTotal: number;
        bandwidth?: string;
    };
    usage?: {
        cpu: number;
        ram: number;
        disk: number;
    };
    resources?: {
        cpu: ResourceDetail;
        memory: ResourceDetail;
        disk: ResourceDetail;
    };
    metadata?: {
        ping?: number;
        uptime?: number;
        lastCheck?: number;
    };
}

const normalizeResource = (resource?: Partial<ResourceDetail>): ResourceDetail => {
    return {
        used: resource?.used ?? 0,
        total: resource?.total ?? 0,
        usage: resource?.usage ?? 0
    };
};

export const useNodeStatus = () => {
    const [nodes, setNodes] = useState<Node[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lastFetched, setLastFetched] = useState<number>(Date.now());

    const transformNode = (nodeId: string, data: any): Node => {
        const memory = normalizeResource(data?.resources?.memory);
        const disk = normalizeResource(data?.resources?.disk);
        const cpu = normalizeResource(data?.resources?.cpu);
        const currentServers = data?.resources?.servers ?? data?.servers ?? 0;
        const baseMaxServers = data?.maxServers ?? 100;
        const maxServers = Math.max(baseMaxServers, currentServers || 1);

        return {
            id: data?.id?.toString() || nodeId,
            name: data?.name || `Node ${nodeId}`,
            location: data?.location || data?.city || 'Unknown Location',
            status: (data?.status as NodeStatusType) || 'offline',
            currentServers,
            maxServers,
            enabled: data?.status === 'online',
            specs: {
                processor: data?.processor || 'Unknown Processor',
                ramTotal: memory.total,
                storageTotal: disk.total,
                bandwidth: data?.bandwidth || '1Gbps'
            },
            usage: {
                cpu: Math.min(100, Math.max(0, cpu.usage)),
                ram: Math.min(100, Math.max(0, memory.usage)),
                disk: Math.min(100, Math.max(0, disk.usage))
            },
            resources: {
                cpu,
                memory,
                disk
            },
            metadata: {
                ping: data?.ping,
                uptime: data?.uptime,
                lastCheck: data?.lastCheck
            }
        };
    };

    const fetchNodes = async () => {
        try {
            const response = await fetch('/api/minecraft-nodes-status');
            const payload = await response.json();

            if (!response.ok || !payload.success) {
                throw new Error(payload?.error || 'Unable to load node data');
            }

            const nodeList: Node[] = Object.entries(payload.nodes || {}).map(
                ([key, value]) => transformNode(key, value)
            );

            setNodes(nodeList);
            setError(null);
            setLastFetched(Date.now());
        } catch (err) {
            console.error('Error fetching nodes:', err);
            setError(err instanceof Error ? err.message : 'Failed to fetch nodes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNodes();

        const interval = setInterval(fetchNodes, 30000);
        return () => clearInterval(interval);
    }, []);

    const isNodeAvailable = (nodeId: string): boolean => {
        const node = nodes.find(n => n.id === nodeId);
        if (!node) return false;

        return node.enabled !== false && node.status === 'online' && node.currentServers < node.maxServers;
    };

    const getAllNodes = (): Node[] => nodes;

    const getAvailableNodes = (): Node[] => nodes.filter(node => isNodeAvailable(node.id));

    const getNodeStatusMessage = (nodeId: string): string => {
        const node = nodes.find(n => n.id === nodeId);
        if (!node) return 'Node not found';

        if (node.enabled === false) {
            return 'Node is currently disabled';
        }

        switch (node.status) {
            case 'offline':
                return 'Node is currently offline';
            case 'maintenance':
                return 'Node is under maintenance';
            case 'overloaded':
                return 'Node is overloaded';
            case 'online':
                if (node.currentServers >= node.maxServers) {
                    return 'Node is at full capacity';
                }
                return 'Node is available';
            default:
                return 'Unknown status';
        }
    };

    return {
        nodes,
        loading,
        error,
        isNodeAvailable,
        getAllNodes,
        getAvailableNodes,
        getNodeStatusMessage,
        lastFetched,
        refetch: fetchNodes
    };
};
