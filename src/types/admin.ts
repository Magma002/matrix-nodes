export interface PlanType {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Location {
  id: string;
  name: string;
  countryCode: string;
  flag: string;
  createdAt: number;
  updatedAt: number;
}

export interface NodeConfiguration {
  id: string;
  planTypeId: string;
  locationId: string;
  nodeId: number;
  nodeName: string;
  createdAt: number;
  updatedAt: number;
}

export interface PterodactylNode {
  id: number;
  name: string;
  description?: string;
  locationId: number;
  fqdn: string;
  scheme: string;
  behind_proxy: boolean;
  maintenance_mode: boolean;
  memory: number;
  memory_overallocate: number;
  disk: number;
  disk_overallocate: number;
  upload_size: number;
  daemon_listen: number;
  daemon_sftp: number;
  daemon_base: string;
  created_at: string;
  updated_at: string;
}

export interface AdminConfiguration {
  planTypes: PlanType[];
  locations: Location[];
  nodeConfigurations: NodeConfiguration[];
}