export interface User {
  id: string;
  email: string;
  name: string;
  isAdmin?: boolean;
  role?: string;
  permissions?: string[];
  pterodactylUserId?: number;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  username?: string;
  createdAt?: number;
  lastLogin?: string;
  servers?: any;
}

export interface ConfigSliderProps {
  label: string;
  icon: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  price: number;
  onChange: (value: number) => void;
  marks?: string[];
}

export interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: (e?: any) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  onClose?: () => void;
}

export interface RobotProps {
  theme?: 'default' | 'minecraft' | 'vps' | 'web' | 'bot';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  config?: any;
  interactive?: boolean;
  showStats?: boolean;
}

export interface RobotConfig {
  theme: string;
  size: string;
  animated: boolean;
  ram?: number;
  cpu?: number;
  storage?: number;
  players?: number;
  location?: string;
}

export interface RobotAnimationState {
  isAnimating: boolean;
  currentFrame: number;
  direction: 'forward' | 'backward';
  powerLevel?: number;
  locationEffect?: any;
  coreGlow?: number;
  overallGlow?: number;
  backpackScale?: number;
  armEnhancement?: number;
  antennaSegments?: number;
}

export interface ParticleConfig {
  count: number;
  speed: any;
  size: any;
  color: string;
  opacity?: any;
}

export interface AnimationConfig {
  duration: number;
  easing: string;
  delay: number;
  repeat?: boolean;
}

export interface PricingConfig {
  basePrice: number;
  ramPrice: number;
  cpuPrice: number;
  storagePrice: number;
  backupPrice: number;
  allocationPrice?: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ServerCreationRequest {
  name: string;
  gameType: string;
  planId: string;
  nodeId?: number;
  config?: ServerConfig;
}

export interface ServerCreationResponse {
  success: boolean;
  server?: Server;
  error?: string;
}

export interface PowerAction {
  action: 'start' | 'stop' | 'restart' | 'kill';
  serverId: string;
}

export interface WebSocketData {
  type: string;
  data: any;
  timestamp: number;
}

export interface PaymentSession {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

export interface ServerConfig {
  ram?: number;
  cpu?: number;
  storage?: number;
  players?: number;
  backup?: number;
  allocation?: number;
  nodes?: number;
  [key: string]: any;
}

export interface Server {
  id: string;
  name: string;
  status: string;
  node?: {
    id?: number;
    name?: string;
    location?: string;
  };
  memory?: number;
  disk?: number;
  cpu?: number;
  createdAt?: string | number;
  updatedAt?: string | number;
  config?: ServerConfig;
  monthlyPrice?: number;
  price?: number;
  expiry?: number;
  expiresAt?: number;
  lifecycleStatus?: string;
  suspendedAt?: number;
  deleteAt?: number;
  ip?: string;
  port?: number;
  [key: string]: any;
}

export interface AuthResponse {
  success: boolean;
  user: User;
  token: string;
  idToken?: string;
  error?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
