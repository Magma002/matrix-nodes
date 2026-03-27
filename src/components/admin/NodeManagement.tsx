'use client';

import React, { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { useToastContext } from '@/contexts/ToastContext';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import LoadingText from '@/components/ui/LoadingText';
import SkeletonLoader from '@/components/ui/SkeletonLoader';

interface Node {
    id: string;
    name: string;
    location: string;
    status: 'online' | 'offline' | 'maintenance' | 'overloaded';
    currentServers?: number;
    maxServers?: number;
    specs?: {
        processor: string;
        ramTotal: number;
        storageTotal: number;
        bandwidth: string;
    };
    pricing?: {
        ramPerGB: number;
        cpuPerCore: number;
        storagePerGB: number;
    };
    limits?: {
        maxCpuUsage: number;
        maxRamUsage: number;
        maxServers: number;
        autoMaintenance: boolean;
    };
}

const NodeManagement: React.FC = () => {
    const [nodes, setNodes] = useState<Node[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const [showConfigModal, setShowConfigModal] = useState(false);
    const { success: showSuccess, error: showError } = useToastContext();

    // Load nodes data
    useEffect(() => {
        loadNodes();
    }, []);

    const loadNodes = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/admin/nodes');
            const data = await response.json();
            
            if (data.success) {
                setNodes(data.nodes);
            } else {
                throw new Error(data.error || 'Failed to load nodes');
            }
        } catch (error) {
            console.error('Error loading nodes:', error);
            showError('Failed to load nodes');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'online': return 'text-green-400 bg-green-500/20';
            case 'offline': return 'text-red-400 bg-red-500/20';
            case 'maintenance': return 'text-yellow-400 bg-yellow-500/20';
            case 'overloaded': return 'text-orange-400 bg-orange-500/20';
            default: return 'text-gray-400 bg-gray-500/20';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'online': return 'fas fa-check-circle';
            case 'offline': return 'fas fa-times-circle';
            case 'maintenance': return 'fas fa-tools';
            case 'overloaded': return 'fas fa-exclamation-triangle';
            default: return 'fas fa-question-circle';
        }
    };

    const handleNodeAction = async (nodeId: string, action: string) => {
        try {
            const node = nodes.find(n => n.id === nodeId);
            if (!node) return;

            setActionLoading(nodeId);

            const response = await fetch('/api/admin/nodes/actions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ nodeId, action })
            });

            const data = await response.json();

            if (data.success) {
                // Update local state with the updated node
                setNodes(prev => prev.map(n => 
                    n.id === nodeId ? data.node : n
                ));
                showSuccess(data.message);
            } else {
                showError(data.error || 'Failed to perform action');
            }
        } catch (error) {
            console.error('Error performing node action:', error);
            showError('Failed to perform action');
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                {/* Header Skeleton */}
                <div className="flex items-center justify-between">
                    <div className="space-y-2">
                        <SkeletonLoader variant="text" width="200px" height="2rem" />
                        <SkeletonLoader variant="text" width="300px" height="1rem" />
                    </div>
                    <SkeletonLoader variant="rectangular" width="120px" height="2.5rem" className="rounded-lg" />
                </div>

                {/* Table Skeleton */}
                <div className="glass rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-800/50">
                                <tr>
                                    <th className="px-6 py-4 text-left">
                                        <SkeletonLoader variant="text" width="80px" height="1rem" />
                                    </th>
                                    <th className="px-6 py-4 text-left">
                                        <SkeletonLoader variant="text" width="60px" height="1rem" />
                                    </th>
                                    <th className="px-6 py-4 text-left">
                                        <SkeletonLoader variant="text" width="80px" height="1rem" />
                                    </th>
                                    <th className="px-6 py-4 text-left">
                                        <SkeletonLoader variant="text" width="60px" height="1rem" />
                                    </th>
                                    <th className="px-6 py-4 text-center">
                                        <SkeletonLoader variant="text" width="70px" height="1rem" />
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700">
                                {[...Array(5)].map((_, index) => (
                                    <tr key={index} className="animate-pulse">
                                        <td className="px-6 py-4">
                                            <SkeletonLoader variant="text" width="60px" height="1rem" />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <SkeletonLoader variant="rectangular" width="2rem" height="2rem" className="rounded-lg" />
                                                <SkeletonLoader variant="text" width="120px" height="1rem" />
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <SkeletonLoader variant="text" width="100px" height="1rem" />
                                        </td>
                                        <td className="px-6 py-4">
                                            <SkeletonLoader variant="rectangular" width="80px" height="1.5rem" className="rounded-full" />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <SkeletonLoader variant="rectangular" width="60px" height="2rem" className="rounded" />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white">Server Nodes</h2>
                    <p className="text-gray-400">Manage your server nodes</p>
                </div>
                <Button
                    variant="secondary"
                    onClick={loadNodes}
                    className="flex items-center gap-2"
                    disabled={loading}
                >
                    <i className={`fas fa-sync-alt ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Nodes Table */}
            <div className="glass rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-800/50">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Node ID</th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Name</th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Location</th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Status</th>
                                <th className="px-6 py-4 text-center text-sm font-medium text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {nodes.map((node, index) => (
                                <tr 
                                    key={node.id} 
                                    className="hover:bg-slate-800/30 transition-colors cursor-pointer animate-fade-in-up animate-delay-${index * 100}"
                                    onClick={() => {
                                        setSelectedNode(node);
                                        setShowConfigModal(true);
                                    }}
                                >
                                    <td className="px-6 py-4">
                                        <span className="text-sm font-mono text-blue-400">#{node.id}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                                <i className="fas fa-server text-blue-400 text-sm" />
                                            </div>
                                            <span className="text-sm font-medium text-white">{node.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-gray-300">{node.location}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(node.status)}`}>
                                            <i className={getStatusIcon(node.status)} />
                                            {node.status.charAt(0).toUpperCase() + node.status.slice(1)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            {(node.status === 'offline' || node.status === 'maintenance') && (
                                                <Button
                                                    size="sm"
                                                    variant="primary"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleNodeAction(node.id, 'start');
                                                    }}
                                                    className="text-xs"
                                                    disabled={actionLoading === node.id}
                                                >
                                                    {actionLoading === node.id ? (
                                                        <i className="fas fa-spinner fa-spin mr-1" />
                                                    ) : (
                                                        <i className="fas fa-play mr-1" />
                                                    )}
                                                    Live
                                                </Button>
                                            )}
                                            
                                            {node.status === 'online' && (
                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleNodeAction(node.id, 'stop');
                                                    }}
                                                    className="text-xs"
                                                    disabled={actionLoading === node.id}
                                                >
                                                    {actionLoading === node.id ? (
                                                        <i className="fas fa-spinner fa-spin mr-1" />
                                                    ) : (
                                                        <i className="fas fa-stop mr-1" />
                                                    )}
                                                    Stop
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {nodes.length === 0 && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-server text-gray-400 text-2xl" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">No Nodes Found</h3>
                    <p className="text-gray-400">No nodes are currently configured in your Pterodactyl panel.</p>
                </div>
            )}

            {/* Node Configuration Modal */}
            {selectedNode && (
                <Modal
                    isOpen={showConfigModal}
                    onClose={() => {
                        setShowConfigModal(false);
                        setSelectedNode(null);
                    }}
                    title={`Configure ${selectedNode.name}`}
                    size="lg"
                >
                    <NodeConfigModal
                        node={selectedNode}
                        onSave={async (updatedNode) => {
                            try {
                                const response = await fetch('/api/admin/nodes', {
                                    method: 'PUT',
                                    headers: {
                                        'Content-Type': 'application/json',
                                    },
                                    body: JSON.stringify({
                                        nodeId: updatedNode.id,
                                        updates: {
                                            specs: updatedNode.specs,
                                            pricing: updatedNode.pricing,
                                            limits: updatedNode.limits
                                        }
                                    })
                                });

                                const data = await response.json();

                                if (data.success) {
                                    setNodes(prev => prev.map(n => 
                                        n.id === updatedNode.id ? { ...n, ...data.node } : n
                                    ));
                                    setShowConfigModal(false);
                                    setSelectedNode(null);
                                    showSuccess('Node configuration updated successfully');
                                } else {
                                    showError(data.error || 'Failed to update node configuration');
                                }
                            } catch (error) {
                                console.error('Error updating node:', error);
                                showError('Failed to update node configuration');
                            }
                        }}
                        onCancel={() => {
                            setShowConfigModal(false);
                            setSelectedNode(null);
                        }}
                    />
                </Modal>
            )}
        </div>
    );
};

// Node Configuration Modal Component
const NodeConfigModal: React.FC<{
    node: Node;
    onSave: (node: Node) => void;
    onCancel: () => void;
}> = ({ node, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        specs: {
            processor: node.specs?.processor || '',
            ramTotal: node.specs?.ramTotal || 0,
            storageTotal: node.specs?.storageTotal || 0,
            bandwidth: node.specs?.bandwidth || ''
        },
        pricing: {
            ramPerGB: node.pricing?.ramPerGB || 50,
            cpuPerCore: node.pricing?.cpuPerCore || 30,
            storagePerGB: node.pricing?.storagePerGB || 2
        },
        limits: {
            maxCpuUsage: node.limits?.maxCpuUsage || 80,
            maxRamUsage: node.limits?.maxRamUsage || 85,
            maxServers: node.limits?.maxServers || 50,
            autoMaintenance: node.limits?.autoMaintenance ?? true
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...node,
            specs: formData.specs,
            pricing: formData.pricing,
            limits: formData.limits
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Node Info */}
            <div className="bg-slate-800/50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-2">Node Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span className="text-gray-400">ID:</span>
                        <span className="text-white ml-2">#{node.id}</span>
                    </div>
                    <div>
                        <span className="text-gray-400">Status:</span>
                        <span className={`ml-2 ${
                            node.status === 'online' ? 'text-green-400' : 
                            node.status === 'offline' ? 'text-red-400' : 'text-yellow-400'
                        }`}>
                            {node.status.charAt(0).toUpperCase() + node.status.slice(1)}
                        </span>
                    </div>
                    <div>
                        <span className="text-gray-400">Location:</span>
                        <span className="text-white ml-2">{node.location}</span>
                    </div>
                    <div>
                        <span className="text-gray-400">Servers:</span>
                        <span className="text-white ml-2">{node.currentServers || 0}/{node.maxServers || 0}</span>
                    </div>
                </div>
            </div>

            {/* Server Specifications */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Server Specifications</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Processor
                        </label>
                        <input
                            type="text"
                            value={formData.specs.processor}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                specs: { ...prev.specs, processor: e.target.value }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            placeholder="e.g., Intel Xeon E-2386G"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Total RAM (GB)
                        </label>
                        <input
                            type="number"
                            value={formData.specs.ramTotal}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                specs: { ...prev.specs, ramTotal: parseInt(e.target.value) || 0 }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            min="1"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Total Storage (GB)
                        </label>
                        <input
                            type="number"
                            value={formData.specs.storageTotal}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                specs: { ...prev.specs, storageTotal: parseInt(e.target.value) || 0 }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            min="1"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Bandwidth
                        </label>
                        <input
                            type="text"
                            value={formData.specs.bandwidth}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                specs: { ...prev.specs, bandwidth: e.target.value }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            placeholder="e.g., 1 Gbps"
                        />
                    </div>
                </div>
            </div>

            {/* Pricing Configuration */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Pricing Configuration</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            RAM Price (₹/GB)
                        </label>
                        <input
                            type="number"
                            value={formData.pricing.ramPerGB}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                pricing: { ...prev.pricing, ramPerGB: parseInt(e.target.value) || 0 }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            min="1"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            CPU Price (₹/Core)
                        </label>
                        <input
                            type="number"
                            value={formData.pricing.cpuPerCore}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                pricing: { ...prev.pricing, cpuPerCore: parseInt(e.target.value) || 0 }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            min="1"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Storage Price (₹/GB)
                        </label>
                        <input
                            type="number"
                            value={formData.pricing.storagePerGB}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                pricing: { ...prev.pricing, storagePerGB: parseInt(e.target.value) || 0 }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            min="1"
                        />
                    </div>
                </div>
            </div>

            {/* Resource Limits */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Resource Limits</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Max CPU Usage (%)
                        </label>
                        <input
                            type="number"
                            value={formData.limits.maxCpuUsage}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                limits: { ...prev.limits, maxCpuUsage: parseInt(e.target.value) || 0 }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            min="1"
                            max="100"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Max RAM Usage (%)
                        </label>
                        <input
                            type="number"
                            value={formData.limits.maxRamUsage}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                limits: { ...prev.limits, maxRamUsage: parseInt(e.target.value) || 0 }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            min="1"
                            max="100"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Max Servers
                        </label>
                        <input
                            type="number"
                            value={formData.limits.maxServers}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                limits: { ...prev.limits, maxServers: parseInt(e.target.value) || 0 }
                            }))}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            min="1"
                        />
                    </div>
                </div>

                <div className="mt-4">
                    <label className="flex items-center">
                        <input
                            type="checkbox"
                            checked={formData.limits.autoMaintenance}
                            onChange={(e) => setFormData(prev => ({
                                ...prev,
                                limits: { ...prev.limits, autoMaintenance: e.target.checked }
                            }))}
                            className="mr-2 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-300">Enable automatic maintenance mode when limits are exceeded</span>
                    </label>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-600">
                <Button type="button" variant="ghost" onClick={onCancel}>
                    Cancel
                </Button>
                <Button type="submit" variant="primary">
                    Save Configuration
                </Button>
            </div>
        </form>
    );
};

export default NodeManagement;