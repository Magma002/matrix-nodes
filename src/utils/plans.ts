import { ServerConfig } from '@/types';

export interface PlanDefinition {
    id: string;
    name: string;
    displayName: string;
    price: number;
    resources: {
        ram: { amount: number };
        cpu: { percentage: number };
        storage: { amount: number };
        databases?: number;
        backups?: { retention: number };
    };
}

export const AVAILABLE_PLANS: PlanDefinition[] = [
    {
        id: 'starter',
        name: 'starter',
        displayName: 'Starter',
        price: 299,
        resources: {
            ram: { amount: 2 },
            cpu: { percentage: 100 }, // 1 core
            storage: { amount: 25 },
            databases: 1,
            backups: { retention: 3 }
        }
    },
    {
        id: 'basic',
        name: 'basic',
        displayName: 'Basic',
        price: 599,
        resources: {
            ram: { amount: 4 },
            cpu: { percentage: 200 }, // 2 cores
            storage: { amount: 50 },
            databases: 2,
            backups: { retention: 5 }
        }
    },
    {
        id: 'pro',
        name: 'pro',
        displayName: 'Pro',
        price: 999,
        resources: {
            ram: { amount: 8 },
            cpu: { percentage: 300 }, // 3 cores
            storage: { amount: 100 },
            databases: 3,
            backups: { retention: 7 }
        }
    },
    {
        id: 'enterprise',
        name: 'enterprise',
        displayName: 'Enterprise',
        price: 1999,
        resources: {
            ram: { amount: 16 },
            cpu: { percentage: 400 }, // 4 cores
            storage: { amount: 250 },
            databases: 5,
            backups: { retention: 14 }
        }
    }
];

export class PlanMatcher {
    /**
     * Find the best matching plan for a given server configuration
     */
    static findBestPlan(config: ServerConfig): PlanDefinition {
        // Calculate a score for each plan based on how well it matches the config
        const planScores = AVAILABLE_PLANS.map(plan => {
            let score = 0;

            // RAM score (higher weight)
            if (config.ram <= plan.resources.ram.amount) {
                score += 100;
            } else {
                score -= (config.ram - plan.resources.ram.amount) * 10;
            }

            // CPU score (convert percentage to cores: 100% = 1 core)
            const planCpuCores = Math.ceil(plan.resources.cpu.percentage / 100);
            if (config.cpu <= planCpuCores) {
                score += 80;
            } else {
                score -= (config.cpu - planCpuCores) * 8;
            }

            // Storage score
            if (config.storage <= plan.resources.storage.amount) {
                score += 60;
            } else {
                score -= (config.storage - plan.resources.storage.amount) * 2;
            }

            return { plan, score };
        });

        // Sort by score (highest first) and return the best match
        planScores.sort((a, b) => b.score - a.score);
        return planScores[0].plan;
    }

    /**
     * Get plan by ID
     */
    static getPlanById(planId: string): PlanDefinition | null {
        return AVAILABLE_PLANS.find(plan => plan.id === planId) || null;
    }

    /**
     * Check if a configuration exceeds a plan's limits
     */
    static checkPlanLimits(config: ServerConfig, planId: string): {
        withinLimits: boolean;
        exceededLimits: string[];
    } {
        const plan = this.getPlanById(planId);
        if (!plan) {
            return { withinLimits: false, exceededLimits: ['Plan not found'] };
        }

        const exceededLimits: string[] = [];

        if (config.ram > plan.resources.ram.amount) {
            exceededLimits.push(`RAM: ${config.ram}GB > ${plan.resources.ram.amount}GB`);
        }

        const planCpuCores = Math.ceil(plan.resources.cpu.percentage / 100);
        if (config.cpu > planCpuCores) {
            exceededLimits.push(`CPU: ${config.cpu} cores > ${planCpuCores} cores`);
        }

        if (config.storage > plan.resources.storage.amount) {
            exceededLimits.push(`Storage: ${config.storage}GB > ${plan.resources.storage.amount}GB`);
        }

        return {
            withinLimits: exceededLimits.length === 0,
            exceededLimits
        };
    }

    /**
     * Get upgrade recommendations
     */
    static getUpgradeRecommendations(config: ServerConfig): {
        currentPlan: PlanDefinition;
        recommendedPlan: PlanDefinition | null;
        reasons: string[];
    } {
        const currentPlan = this.findBestPlan(config);
        const limits = this.checkPlanLimits(config, currentPlan.id);

        if (limits.withinLimits) {
            return {
                currentPlan,
                recommendedPlan: null,
                reasons: ['Current configuration fits within the selected plan']
            };
        }

        // Find the next higher plan that can accommodate the config
        const currentIndex = AVAILABLE_PLANS.findIndex(p => p.id === currentPlan.id);
        for (let i = currentIndex + 1; i < AVAILABLE_PLANS.length; i++) {
            const higherPlan = AVAILABLE_PLANS[i];
            const higherLimits = this.checkPlanLimits(config, higherPlan.id);

            if (higherLimits.withinLimits) {
                return {
                    currentPlan,
                    recommendedPlan: higherPlan,
                    reasons: limits.exceededLimits
                };
            }
        }

        return {
            currentPlan,
            recommendedPlan: AVAILABLE_PLANS[AVAILABLE_PLANS.length - 1], // Highest plan
            reasons: ['Configuration exceeds all standard plans - Enterprise plan recommended']
        };
    }
}

// Export convenience functions
export const {
    findBestPlan,
    getPlanById,
    checkPlanLimits,
    getUpgradeRecommendations
} = PlanMatcher;