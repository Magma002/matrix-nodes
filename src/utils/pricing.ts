import { ServerConfig, PricingConfig } from '@/types';

// Node interface for pricing
interface NodePricing {
    id: string;
    name: string;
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
}

// Cache for node pricing data
let cachedNodePricing: { [nodeId: string]: NodePricing } = {};
let lastFetch = 0;
const CACHE_DURATION = 30000; // 30 seconds

// Fetch node pricing data from dynamic pricing API
// NOTE: This API call is disabled during build to prevent SSR errors
// It will only work at runtime when the backend server is running
const fetchNodePricing = async (): Promise<{ [nodeId: string]: NodePricing }> => {
    // Skip API call during build/SSR
    if (typeof window === 'undefined') {
        return getFallbackPricing();
    }

    try {
        const response = await fetch('/api/dynamic-pricing');
        const data = await response.json();

        if (data.success && data.pricing) {
            const nodePricing: { [nodeId: string]: NodePricing } = {};

            // Convert pricing data to NodePricing format
            Object.keys(data.pricing).forEach((nodeId: string) => {
                const pricing = data.pricing[nodeId];
                nodePricing[nodeId] = {
                    id: nodeId,
                    name: pricing.name || `Node ${nodeId}`,
                    specs: {
                        processor: pricing.processor || 'Unknown Processor',
                        ramTotal: pricing.available?.memory || 0,
                        storageTotal: pricing.available?.disk || 0,
                        bandwidth: 'Unlimited'
                    },
                    pricing: {
                        ramPerGB: pricing.ramPrice || 50,
                        cpuPerCore: pricing.cpuPrice || 100,
                        storagePerGB: pricing.storagePrice || 5
                    }
                };
            });

            cachedNodePricing = nodePricing;
            lastFetch = Date.now();
            return nodePricing;
        }
    } catch (error) {
        console.error('Error fetching node pricing:', error);
    }

    // Return cached or fallback pricing
    return Object.keys(cachedNodePricing).length > 0 ? cachedNodePricing : getFallbackPricing();
};

// Fallback pricing when API is unavailable
const getFallbackPricing = (): { [nodeId: string]: NodePricing } => {
    const fallback: { [nodeId: string]: NodePricing } = {};

    Object.keys(NODE_RAM_PRICING).forEach(nodeId => {
        fallback[nodeId] = {
            id: nodeId,
            name: `Node ${nodeId}`,
            specs: {
                processor: NODE_RAM_PRICING[nodeId].processor,
                ramTotal: 0,
                storageTotal: 0,
                bandwidth: 'Unlimited'
            },
            pricing: {
                ramPerGB: NODE_RAM_PRICING[nodeId].price,
                cpuPerCore: COMPONENT_PRICING.cpuPerCore,
                storagePerGB: COMPONENT_PRICING.storagePerGB
            }
        };
    });

    return fallback;
};

// Get cached or fetch node pricing
const getNodePricing = async (): Promise<{ [nodeId: string]: NodePricing }> => {
    if (Date.now() - lastFetch > CACHE_DURATION || Object.keys(cachedNodePricing).length === 0) {
        return await fetchNodePricing();
    }
    return cachedNodePricing;
};

// Fallback pricing for backward compatibility (All 5 Minecraft nodes)
export const NODE_RAM_PRICING: { [nodeId: string]: { price: number; processor: string } } = {
    '1': { price: 50, processor: 'Intel Xeon E-2386G' },
    '2': { price: 70, processor: 'Intel i7-7700K' },
    '4': { price: 60, processor: 'AMD EPYC 7763' },
    '5': { price: 55, processor: 'AMD Ryzen 9' },
    '6': { price: 65, processor: 'Intel Xeon E5-2699 v4' },
};

// Default component pricing (fallback)
export const COMPONENT_PRICING = {
    cpuPerCore: 30,          // Default CPU price per core
    storagePerGB: 2,         // Default storage price per GB
    backupPerSlot: 10,       // ₹10 per backup slot
    allocationPerSlot: 20,   // ₹20 per allocation
    databasePerGB: 20,       // ₹20 per 1GB database
};

export const DEFAULT_PRICING: PricingConfig = {
    basePrice: 0,
    ramPrice: 50,
    cpuPrice: 30,
    storagePrice: 2,
    backupPrice: 10,
    allocationPrice: 20,
};

export class PricingCalculator {
    private config: PricingConfig;
    private selectedNodeId: string = '1';
    private nodePricing: { [nodeId: string]: NodePricing } = {};

    constructor(config: PricingConfig = DEFAULT_PRICING) {
        this.config = config;
        this.initializeNodePricing();
    }

    private async initializeNodePricing() {
        this.nodePricing = await getNodePricing();
    }

    async refreshNodePricing() {
        this.nodePricing = await fetchNodePricing();
    }

    setSelectedNode(nodeId: string) {
        this.selectedNodeId = nodeId;
    }

    getSelectedNode(): string {
        return this.selectedNodeId;
    }

    private getNodePricingData(nodeId?: string): NodePricing | null {
        const node = nodeId || this.selectedNodeId;
        return this.nodePricing[node] || null;
    }

    getRamPriceForNode(nodeId?: string): number {
        const node = nodeId || this.selectedNodeId;
        const nodePricing = this.getNodePricingData(node);

        if (nodePricing?.pricing?.ramPerGB) {
            return nodePricing.pricing.ramPerGB;
        }

        // Fallback to static pricing
        return NODE_RAM_PRICING[node]?.price || 50;
    }

    getCpuPriceForNode(nodeId?: string): number {
        const node = nodeId || this.selectedNodeId;
        const nodePricing = this.getNodePricingData(node);

        if (nodePricing?.pricing?.cpuPerCore) {
            return nodePricing.pricing.cpuPerCore;
        }

        // Fallback to default pricing
        return COMPONENT_PRICING.cpuPerCore;
    }

    getStoragePriceForNode(nodeId?: string): number {
        const node = nodeId || this.selectedNodeId;
        const nodePricing = this.getNodePricingData(node);

        if (nodePricing?.pricing?.storagePerGB) {
            return nodePricing.pricing.storagePerGB;
        }

        // Fallback to default pricing
        return COMPONENT_PRICING.storagePerGB;
    }

    getProcessorForNode(nodeId?: string): string {
        const node = nodeId || this.selectedNodeId;
        const nodePricing = this.getNodePricingData(node);

        if (nodePricing?.specs?.processor) {
            return nodePricing.specs.processor;
        }

        // Fallback to static data
        return NODE_RAM_PRICING[node]?.processor || 'Unknown Processor';
    }

    calculateComponentCost(type: keyof ServerConfig, value: number, nodeId?: string): number {
        switch (type) {
            case 'ram':
                // RAM pricing based on node's dynamic pricing
                const ramPrice = this.getRamPriceForNode(nodeId);
                return Math.max(0, value * ramPrice);
            case 'cpu':
                // CPU pricing based on node's dynamic pricing
                const cpuPrice = this.getCpuPriceForNode(nodeId);
                // value is in cores (1-16)
                return Math.max(0, value * cpuPrice);
            case 'storage':
                // Storage pricing based on node's dynamic pricing
                const storagePrice = this.getStoragePriceForNode(nodeId);
                return Math.max(0, value * storagePrice);
            case 'backup':
                // Backup: static pricing (not node-specific)
                return Math.max(0, value * COMPONENT_PRICING.backupPerSlot);
            case 'allocation':
                // Allocation: static pricing (not node-specific)
                return Math.max(0, value * COMPONENT_PRICING.allocationPerSlot);
            default:
                return 0;
        }
    }

    calculateTotalUpgrades(serverConfig: ServerConfig, nodeId?: string): number {
        const ramCost = this.calculateComponentCost('ram', serverConfig.ram, nodeId);
        const cpuCost = this.calculateComponentCost('cpu', serverConfig.cpu, nodeId);
        const storageCost = this.calculateComponentCost('storage', serverConfig.storage, nodeId);
        const backupCost = this.calculateComponentCost('backup', serverConfig.backup || 1, nodeId);
        const allocationCost = this.calculateComponentCost('allocation', serverConfig.allocation || 1, nodeId);

        return ramCost + cpuCost + storageCost + backupCost + allocationCost;
    }

    calculateTotalPrice(serverConfig: ServerConfig, nodeId?: string): number {
        return this.calculateTotalUpgrades(serverConfig, nodeId);
    }

    calculatePowerLevel(serverConfig: ServerConfig): number {
        const ramScore = Math.min(serverConfig.ram / 32, 1) * 2.5;
        const cpuCores = serverConfig.cpu > 100 ? serverConfig.cpu / 100 : serverConfig.cpu;
        const cpuScore = Math.min(cpuCores / 16, 1) * 2.5;
        const storageScore = Math.min(serverConfig.storage / 1000, 1) * 2.5;
        const backupScore = Math.min((serverConfig.backup || 1) / 10, 1) * 1.25;
        const allocationScore = Math.min((serverConfig.allocation || 1) / 5, 1) * 1.25;

        return Math.ceil(ramScore + cpuScore + storageScore + backupScore + allocationScore);
    }

    getComponentBreakdown(serverConfig: ServerConfig, nodeId?: string) {
        const node = nodeId || this.selectedNodeId;
        return {
            base: 0,
            ram: this.calculateComponentCost('ram', serverConfig.ram, node),
            cpu: this.calculateComponentCost('cpu', serverConfig.cpu, node),
            storage: this.calculateComponentCost('storage', serverConfig.storage, node),
            backup: this.calculateComponentCost('backup', serverConfig.backup || 1, node),
            allocation: this.calculateComponentCost('allocation', serverConfig.allocation || 1, node),
            upgrades: this.calculateTotalUpgrades(serverConfig, node),
            total: this.calculateTotalPrice(serverConfig, node),
            powerLevel: this.calculatePowerLevel(serverConfig),
            nodeId: node,
            ramPricePerGB: this.getRamPriceForNode(node),
            cpuPricePerCore: this.getCpuPriceForNode(node),
            storagePricePerGB: this.getStoragePriceForNode(node),
        };
    }

    formatPrice(amount: number, currency: string = '₹'): string {
        return `${currency}${amount.toLocaleString()}`;
    }

    comparePlans(config1: ServerConfig, config2: ServerConfig, nodeId?: string) {
        const price1 = this.calculateTotalPrice(config1, nodeId);
        const price2 = this.calculateTotalPrice(config2, nodeId);
        const power1 = this.calculatePowerLevel(config1);
        const power2 = this.calculatePowerLevel(config2);

        return {
            priceDifference: price2 - price1,
            powerDifference: power2 - power1,
            betterValue: price1 / power1 < price2 / power2 ? 'config1' : 'config2',
        };
    }

    getRecommendedConfigs() {
        return {
            starter: {
                ram: 2,
                cpu: 1,
                storage: 10,
                backup: 1,
                allocation: 1,
            },
            basic: {
                ram: 4,
                cpu: 2,
                storage: 25,
                backup: 2,
                allocation: 1,
            },
            popular: {
                ram: 6,
                cpu: 3,
                storage: 50,
                backup: 3,
                allocation: 2,
            },
            professional: {
                ram: 8,
                cpu: 4,
                storage: 100,
                backup: 5,
                allocation: 3,
            },
            enterprise: {
                ram: 16,
                cpu: 8,
                storage: 250,
                backup: 7,
                allocation: 5,
            },
        };
    }

    validateConfig(config: ServerConfig): { valid: boolean; errors: string[] } {
        const errors: string[] = [];

        if (config.ram < 1 || config.ram > 32) {
            errors.push('RAM must be between 1GB and 32GB');
        }

        if (config.cpu < 1 || config.cpu > 16) {
            errors.push('CPU cores must be between 1 and 16');
        }

        if (config.storage < 0.25 || config.storage > 100) {
            errors.push('Storage must be between 256MB and 100GB');
        }

        if (config.backup && (config.backup < 1 || config.backup > 10)) {
            errors.push('Backup slots must be between 1 and 10');
        }

        if (config.allocation && (config.allocation < 1 || config.allocation > 5)) {
            errors.push('Allocations must be between 1 and 5');
        }

        return {
            valid: errors.length === 0,
            errors,
        };
    }

    // Get pricing info for display
    getPricingInfo(nodeId?: string) {
        const node = nodeId || this.selectedNodeId;

        return {
            ramPerGB: this.getRamPriceForNode(node),
            processor: this.getProcessorForNode(node),
            cpuPerCore: this.getCpuPriceForNode(node),
            storagePerGB: this.getStoragePriceForNode(node),
            backupPerSlot: COMPONENT_PRICING.backupPerSlot,
            allocationPerSlot: COMPONENT_PRICING.allocationPerSlot,
            databasePerGB: COMPONENT_PRICING.databasePerGB,
        };
    }
}

// Create singleton instance
export const pricingCalculator = new PricingCalculator();

// Export convenience functions
export const {
    calculateComponentCost,
    calculateTotalUpgrades,
    calculateTotalPrice,
    calculatePowerLevel,
    getComponentBreakdown,
    formatPrice,
    comparePlans,
    getRecommendedConfigs,
    validateConfig,
    setSelectedNode,
    getSelectedNode,
    getRamPriceForNode,
    getCpuPriceForNode,
    getStoragePriceForNode,
    getProcessorForNode,
    getPricingInfo,
    refreshNodePricing,
} = pricingCalculator;
