import {
    ApiResponse,
    AuthResponse,
    Server,
    ServerCreationRequest,
    ServerCreationResponse,
    PowerAction,
    WebSocketData,
    PaymentSession
} from '@/types';

class ApiClient {
    private baseUrl: string;
    private token: string | null = null;

    constructor(baseUrl: string = '/api') {
        this.baseUrl = baseUrl;
        // Try to get token from cookie instead of localStorage
        this.token = typeof window !== 'undefined' ? this.getTokenFromCookie() : null;
    }

    private getTokenFromCookie(): string | null {
        if (typeof document === 'undefined') return null;

        // First try to get from cookie
        const cookies = document.cookie.split(';');
        for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'authToken') {
                return decodeURIComponent(value);
            }
        }

        // Fallback to localStorage if cookie not found
        if (typeof window !== 'undefined') {
            const localToken = localStorage.getItem('authToken');
            if (localToken) {
                return localToken;
            }
        }

        return null;
    }

    private setTokenCookie(token: string, days: number = 30): void {
        if (typeof document === 'undefined') return;

        const expires = new Date();
        expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
        document.cookie = `authToken=${encodeURIComponent(token)}; expires=${expires.toUTCString()}; path=/; SameSite=Strict`;

        // Also store in localStorage as backup
        if (typeof window !== 'undefined') {
            localStorage.setItem('authToken', token);
        }
    }

    private removeTokenCookie(): void {
        if (typeof document === 'undefined') return;

        document.cookie = 'authToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Strict';

        // Also remove from localStorage
        if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
        }
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        if (options.headers) {
            Object.assign(headers, options.headers);
        }

        // Always get fresh token from cookie
        const currentToken = this.getToken();
        if (currentToken) {
            headers['Authorization'] = `Bearer ${currentToken}`;
        }

        try {
            console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);

            const response = await fetch(url, {
                ...options,
                headers,
            });

            console.log(`📡 API Response: ${response.status} ${response.statusText}`);

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.error || data.message || `HTTP ${response.status}: ${response.statusText}`;
                console.error(`❌ API Error [${endpoint}]:`, errorMessage, data);

                // For login endpoint, show the actual error message
                if (endpoint === '/login' && response.status === 401) {
                    throw new Error(errorMessage);
                }

                // Handle specific error cases
                if (response.status === 401) {
                    throw new Error('Authentication failed. Please login again.');
                } else if (response.status === 403) {
                    throw new Error('Access denied. Please check your permissions.');
                } else if (response.status === 404) {
                    throw new Error('Service not found. Please check if the server is running.');
                } else {
                    throw new Error(errorMessage);
                }
            }

            console.log(`✅ API Success [${endpoint}]:`, data);
            return data;
        } catch (error) {
            console.error(`💥 API Exception [${endpoint}]:`, error);

            // Re-throw with more context
            if (error instanceof Error) {
                throw new Error(`API call failed: ${error.message}`);
            }
            throw error;
        }
    }

    // Authentication
    async login(email: string, password: string): Promise<AuthResponse> {
        const response = await this.request<AuthResponse>('/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
            credentials: 'include', // Include cookies in request
        });

        if (response.success && response.token) {
            this.token = response.token;
            if (typeof window !== 'undefined') {
                this.setTokenCookie(this.token);
            }
        }

        return response;
    }

    async register(email: string, password: string, fullName: string): Promise<AuthResponse> {
        const response = await this.request<AuthResponse>('/register', {
            method: 'POST',
            body: JSON.stringify({ email, password, fullName }),
            credentials: 'include', // Include cookies in request
        });

        if (response.success && response.token) {
            this.token = response.token;
            if (typeof window !== 'undefined') {
                this.setTokenCookie(this.token);
            }
        }

        return response;
    }

    logout(): void {
        this.token = null;
        if (typeof window !== 'undefined') {
            this.removeTokenCookie();
        }
    }

    // User Management
    async getUserServers(): Promise<ApiResponse<{ servers: Record<string, Server> }>> {
        return this.request('/user-servers');
    }

    async getPanelLogin(): Promise<ApiResponse<{
        panelUrl: string;
        email: string;
        hasAccount: boolean;
        pterodactylUserId?: number;
    }>> {
        return this.request('/panel-login');
    }

    // Server Management
    async createServer(serverData: ServerCreationRequest): Promise<ServerCreationResponse> {
        const response = await this.request<ServerCreationResponse>('/servers/create', {
            method: 'POST',
            body: JSON.stringify(serverData),
        });

        return response;
    }

    async serverPowerAction(action: PowerAction): Promise<ApiResponse> {
        return this.request('/server-power', {
            method: 'POST',
            body: JSON.stringify(action),
        });
    }

    async getServerWebSocket(serverId: string): Promise<ApiResponse<WebSocketData>> {
        return this.request(`/server-websocket/${serverId}`);
    }

    // Payment & Orders
    async createOrder(
        planId: string,
        amount: number,
        type: string = 'purchase',
        targetServerId?: string,
        botType?: string,
        serverType?: string,
        nodeId?: string,
        customPlan?: any
    ): Promise<{
        success: boolean;
        orderId: string;
        razorpay_order_id: string;
        razorpay_key_id: string;
        amount: number;
        currency: string;
        return_url: string;
        error?: string;
    }> {
        const requestBody: any = { planId, amount, type };
        if (targetServerId) requestBody.targetServerId = targetServerId;
        if (botType) requestBody.botType = botType;
        if (serverType) requestBody.serverType = serverType;
        if (nodeId) requestBody.nodeId = nodeId;
        if (customPlan) requestBody.customPlan = customPlan;

        return this.request('/create-order', {
            method: 'POST',
            body: JSON.stringify(requestBody),
        });
    }

    // Generic HTTP methods
    async get<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint, { method: 'GET' });
    }

    async post<T>(endpoint: string, data?: any): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'POST',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    async put<T>(endpoint: string, data?: any): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'PUT',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    async delete<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint, { method: 'DELETE' });
    }

    async confirmPayment(orderId: string): Promise<{
        success: boolean;
        status?: string;
        serverId?: string;
        error?: string;
    }> {
        return this.request(`/confirm-payment?orderId=${orderId}`);
    }

    // Health Check
    async healthCheck(): Promise<ApiResponse<{
        status: string;
        timestamp: string;
        pterodactyl: string;
        pterodactylAppKey: string;
        pterodactylClientKey: string;
        razorpay: string;
        plans: number;
    }>> {
        return this.request('/health');
    }

    // Node Status
    async getNodeStatus(): Promise<{
        success: boolean;
        nodes: Record<string, any>;
        timestamp: number;
        error?: string;
    }> {
        return this.request('/minecraft-nodes-status');
    }

    // Utility Methods
    isAuthenticated(): boolean {
        // Always get fresh token from cookie
        const currentToken = this.getToken();
        return !!currentToken && this.isValidToken(currentToken);
    }

    private isValidToken(token: string): boolean {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.exp > Date.now() / 1000;
        } catch {
            return false;
        }
    }

    getToken(): string | null {
        // Always read from cookie to get the latest token
        if (typeof window !== 'undefined') {
            this.token = this.getTokenFromCookie();
        }
        return this.token;
    }

    setToken(token: string): void {
        this.token = token;
        if (typeof window !== 'undefined') {
            this.setTokenCookie(token);
        }
    }

    // Add methods to fetch dynamic data
    async getDynamicPricing(): Promise<{
        success: boolean;
        pricing: any;
    }> {
        return this.request('/dynamic-pricing');
    }

    async getMinecraftNodes(): Promise<{
        success: boolean;
        nodes: any;
    }> {
        return this.request('/minecraft-nodes');
    }

    async getBotNodes(): Promise<{
        success: boolean;
        nodes: any;
    }> {
        return this.request('/bot-nodes');
    }

    // Game Plans API methods
    async getGamePlans(filters?: { cpu?: string; location?: string; game?: string }): Promise<{
        success: boolean;
        plans: any[];
        count: number;
    }> {
        const params = new URLSearchParams();
        if (filters?.cpu) params.append('cpu', filters.cpu);
        if (filters?.location) params.append('location', filters.location);
        if (filters?.game) params.append('game', filters.game);
        
        const query = params.toString();
        return this.request(`/game-plans${query ? `?${query}` : ''}`);
    }

    async createGamePlan(plan: any): Promise<{
        success: boolean;
        plan: any;
    }> {
        return this.request('/game-plans', {
            method: 'POST',
            body: JSON.stringify({ plan }),
        });
    }

    async updateGamePlan(planId: string, updates: any): Promise<{
        success: boolean;
        plan: any;
    }> {
        return this.request('/game-plans', {
            method: 'PUT',
            body: JSON.stringify({ planId, updates }),
        });
    }

    async deleteGamePlan(planId: string): Promise<{
        success: boolean;
        message: string;
    }> {
        return this.request(`/game-plans?planId=${planId}`, {
            method: 'DELETE',
        });
    }

    async createGameServer(data: {
        userEmail: string;
        userName?: string;
        userFirstName?: string;
        userLastName?: string;
        planId: string;
        serverName: string;
        description?: string;
    }): Promise<{
        success: boolean;
        server: any;
        user: any;
        message: string;
    }> {
        return this.request('/game-servers/create', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // Pterodactyl API methods
    async getPterodactylEggs(): Promise<{
        success: boolean;
        nests: any[];
        totalNests: number;
        totalEggs: number;
    }> {
        return this.request('/pterodactyl/eggs');
    }

    // Custom Games API methods
    async getCustomGames(): Promise<{
        success: boolean;
        games: any[];
        count: number;
    }> {
        return this.request('/custom-games');
    }

    async createCustomGame(game: any): Promise<{
        success: boolean;
        game: any;
    }> {
        return this.request('/custom-games', {
            method: 'POST',
            body: JSON.stringify({ game }),
        });
    }

    async updateCustomGame(gameId: string, updates: any): Promise<{
        success: boolean;
        game: any;
    }> {
        return this.request('/custom-games', {
            method: 'PUT',
            body: JSON.stringify({ gameId, updates }),
        });
    }

    async deleteCustomGame(gameId: string): Promise<{
        success: boolean;
        message: string;
    }> {
        return this.request(`/custom-games?gameId=${gameId}`, {
            method: 'DELETE',
        });
    }
}

// Create singleton instance
export const apiClient = new ApiClient();

// Export individual methods for convenience
export const {
    login,
    register,
    logout,
    getUserServers,
    getPanelLogin,
    createServer,
    serverPowerAction,
    getServerWebSocket,
    createOrder,
    confirmPayment,
    healthCheck,
    getNodeStatus,
    isAuthenticated,
    getToken,
    setToken,
    get,
    post,
    put,
    delete: deleteRequest,
    getDynamicPricing,
    getMinecraftNodes,
    getBotNodes,
    getGamePlans,
    createGamePlan,
    updateGamePlan,
    deleteGamePlan,
    createGameServer,
    getPterodactylEggs,
    getCustomGames,
    createCustomGame,
    updateCustomGame,
    deleteCustomGame,
} = apiClient;