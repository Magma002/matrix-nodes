export interface GamePlan {
  id: string;
  name: string;
  gameType: string;
  planTypeId: string; // Changed from cpuType to reference plan type
  locationId: string; // Changed from location to reference location
  nodeId: number; // Changed from string to number
  ram: number;
  disk: number;
  cpu: number;
  backups: number;
  databases: number;
  allocations: number;
  nestId: number;
  eggId: number;
  priceMonthly: number;
  priceQuarterly?: number;
  priceYearly?: number;
  features: string[];
  createdAt: number;
  updatedAt: number;
}

export interface GameEgg {
  id: string;
  name: string;
  description?: string;
  nestId?: number;
  eggId: number;
  dockerImage?: string;
  startup?: string;
}

export interface GameConfig {
  id: string;
  name: string;
  description?: string;
  category?: string;
  eggs: GameEgg[];
}

export interface CustomGame {
  id: string;
  name: string;
  description: string;
  nestId: number;
  eggId: number;
  dockerImage: string;
  startup: string;
  environment: Record<string, string>;
  icon?: string;
  category: string;
  createdAt: number;
  updatedAt: number;
}

export interface PterodactylNest {
  id: number;
  uuid: string;
  name: string;
  description: string;
  author: string;
  eggs: PterodactylEgg[];
  createdAt: string;
  updatedAt: string;
}

export interface PterodactylEgg {
  id: number;
  uuid: string;
  name: string;
  description: string;
  dockerImage: string;
  startup: string;
  script: {
    privileged: boolean;
    install: string;
    entry: string;
    container: string;
  };
  config: {
    files: Record<string, any>;
    startup: Record<string, any>;
    stop: string;
    logs: Record<string, any>;
  };
  createdAt: string;
  updatedAt: string;
}

export interface GamePlanFilters {
  planTypeId?: string; // Changed from cpu to planTypeId
  locationId?: string; // Changed from location to locationId
  game?: string;
}

// Legacy support - will be replaced by dynamic data from admin configuration
export const CPU_TYPES = [
  { id: 'budget', name: 'Budget Ryzen' },
  { id: 'premium', name: 'Premium Ryzen 9' },
] as const;

export const LOCATIONS = [
  { id: 'de', name: 'Germany', flag: '🇩🇪' },
  { id: 'sg', name: 'Singapore', flag: '🇸🇬' },
  { id: 'us', name: 'USA', flag: '🇺🇸' },
  { id: 'in', name: 'India', flag: '🇮🇳' },
] as const;
export interface BotPlan {
  id: string;
  name: string;
  softwareType: string;
  planTypeId: string;
  locationId: string;
  nodeId: number;
  ram: number;
  disk: number;
  cpu: number;
  backups: number;
  databases: number;
  allocations: number;
  eggId: number;
  priceMonthly: number;
  priceQuarterly?: number;
  priceYearly?: number;
  features: string[];
  createdAt: number;
  updatedAt: number;
}

export interface SoftwareConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  enabled: boolean;
  createdAt?: number;
  updatedAt?: number;
}