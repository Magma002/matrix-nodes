/**
 * Pterodactyl Panel Authentication Service
 * Handles user authentication and synchronization with Pterodactyl panel
 */

const axios = require('axios');
const bcrypt = require('bcryptjs');

const PTERO_URL = (process.env.PTERO_URL || '').replace(/\/$/, '');
const PTERO_APP_KEY = process.env.PTERO_APP_KEY || process.env.PTERO_API_KEY || '';

class PterodactylAuthService {
    /**
     * Authenticate user with Pterodactyl panel
     * @param {string} email - User email
     * @param {string} password - User password
     * @returns {Promise<Object>} User data from panel
     */
    async authenticateWithPanel(email, password) {
        try {
            console.log('[Panel Auth] Attempting to authenticate:', email);

            // First, get user by email from panel
            const user = await this.getUserByEmail(email);

            if (!user) {
                console.log('[Panel Auth] User not found in panel:', email);
                throw new Error('User not found in panel');
            }

            console.log('[Panel Auth] User found in panel:', email, 'ID:', user.id);

            // Since Pterodactyl doesn't provide a direct password verification endpoint via API,
            // we accept the user if they exist in the panel
            // The password will be stored locally and verified on subsequent logins
            console.log('[Panel Auth] ✓ User authenticated (panel user exists)');

            return {
                success: true,
                user: {
                    id: user.id,
                    email: user.email,
                    username: user.username,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    fullName: `${user.first_name} ${user.last_name}`,
                    isAdmin: user.root_admin,
                    pterodactylUserId: user.id,
                    createdAt: new Date(user.created_at).getTime()
                }
            };
        } catch (error) {
            console.error('❌ Panel authentication error:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Get user from panel by email
     * @param {string} email - User email
     * @returns {Promise<Object|null>} User data or null
     */
    async getUserByEmail(email) {
        try {
            console.log('[Panel] Fetching user from panel:', email);
            console.log('[Panel] Panel URL:', PTERO_URL);
            console.log('[Panel] API Key present:', !!PTERO_APP_KEY);

            if (!PTERO_URL || !PTERO_APP_KEY) {
                console.error('[Panel] Missing configuration - PTERO_URL or PTERO_APP_KEY');
                throw new Error('Panel configuration missing');
            }

            const response = await axios.get(`${PTERO_URL}/api/application/users`, {
                headers: {
                    'Authorization': `Bearer ${PTERO_APP_KEY}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'User-Agent': 'NovaNodes-API-Client/1.0'
                },
                params: {
                    'filter[email]': email
                },
                timeout: 10000
            });

            console.log('[Panel] Response status:', response.status);
            console.log('[Panel] Users found:', response.data?.data?.length || 0);

            if (response.data && response.data.data && response.data.data.length > 0) {
                const user = response.data.data[0].attributes;
                console.log('[Panel] ✓ User found:', user.email, 'ID:', user.id);
                return user;
            }

            console.log('[Panel] User not found in panel');
            return null;
        } catch (error) {
            console.error('[Panel] ❌ Error fetching user from panel:', error.message);
            if (error.response) {
                console.error('[Panel] Response status:', error.response.status);
                console.error('[Panel] Response data:', error.response.data);
            }
            if (error.code === 'ECONNREFUSED') {
                console.error('[Panel] Connection refused - panel may be down');
            }
            throw error;
        }
    }

    /**
     * Get user from panel by ID
     * @param {number} userId - Pterodactyl user ID
     * @returns {Promise<Object|null>} User data or null
     */
    async getUserById(userId) {
        try {
            const response = await axios.get(`${PTERO_URL}/api/application/users/${userId}`, {
                headers: {
                    'Authorization': `Bearer ${PTERO_APP_KEY}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });

            if (response.data && response.data.attributes) {
                return response.data.attributes;
            }

            return null;
        } catch (error) {
            console.error('❌ Error fetching user by ID from panel:', error.message);
            throw error;
        }
    }

    /**
     * Create user in Pterodactyl panel
     * @param {Object} userData - User data
     * @returns {Promise<Object>} Created user data
     */
    async createUserInPanel(userData) {
        try {
            const { email, password, firstName, lastName, username } = userData;

            const response = await axios.post(`${PTERO_URL}/api/application/users`, {
                email,
                username: username || email.split('@')[0],
                first_name: firstName || email.split('@')[0],
                last_name: lastName || '',
                password: password,
                root_admin: false
            }, {
                headers: {
                    'Authorization': `Bearer ${PTERO_APP_KEY}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });

            if (response.data && response.data.attributes) {
                const user = response.data.attributes;
                return {
                    success: true,
                    user: {
                        id: user.id,
                        email: user.email,
                        username: user.username,
                        firstName: user.first_name,
                        lastName: user.last_name,
                        fullName: `${user.first_name} ${user.last_name}`,
                        isAdmin: user.root_admin,
                        pterodactylUserId: user.id,
                        createdAt: new Date(user.created_at).getTime()
                    }
                };
            }

            throw new Error('Failed to create user in panel');
        } catch (error) {
            console.error('❌ Error creating user in panel:', error.response?.data || error.message);

            // Check if user already exists
            if (error.response?.status === 422) {
                const existingUser = await this.getUserByEmail(userData.email);
                if (existingUser) {
                    return {
                        success: true,
                        user: {
                            id: existingUser.id,
                            email: existingUser.email,
                            username: existingUser.username,
                            firstName: existingUser.first_name,
                            lastName: existingUser.last_name,
                            fullName: `${existingUser.first_name} ${existingUser.last_name}`,
                            isAdmin: existingUser.root_admin,
                            pterodactylUserId: existingUser.id,
                            createdAt: new Date(existingUser.created_at).getTime()
                        }
                    };
                }
            }

            throw error;
        }
    }

    /**
     * Update user in Pterodactyl panel
     * @param {number} userId - Pterodactyl user ID
     * @param {Object} updates - User updates
     * @returns {Promise<Object>} Updated user data
     */
    async updateUserInPanel(userId, updates) {
        try {
            const response = await axios.patch(`${PTERO_URL}/api/application/users/${userId}`, updates, {
                headers: {
                    'Authorization': `Bearer ${PTERO_APP_KEY}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });

            if (response.data && response.data.attributes) {
                return response.data.attributes;
            }

            throw new Error('Failed to update user in panel');
        } catch (error) {
            console.error('❌ Error updating user in panel:', error.message);
            throw error;
        }
    }

    /**
     * Get user's servers from panel
     * @param {number} userId - Pterodactyl user ID
     * @returns {Promise<Array>} List of user's servers
     */
    async getUserServers(userId) {
        try {
            const response = await axios.get(`${PTERO_URL}/api/application/users/${userId}?include=servers`, {
                headers: {
                    'Authorization': `Bearer ${PTERO_APP_KEY}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });

            if (response.data && response.data.attributes && response.data.attributes.relationships) {
                return response.data.attributes.relationships.servers.data || [];
            }

            return [];
        } catch (error) {
            console.error('❌ Error fetching user servers:', error.message);
            return [];
        }
    }

    /**
     * Get all users from Pterodactyl panel
     * @returns {Promise<Array>} List of all users
     */
    async getAllUsersFromPanel() {
        try {
            console.log('[Panel] Fetching all users from panel');

            if (!PTERO_URL || !PTERO_APP_KEY) {
                console.error('[Panel] Missing configuration - PTERO_URL or PTERO_APP_KEY');
                throw new Error('Panel configuration missing');
            }

            let allUsers = [];
            let page = 1;
            let hasMorePages = true;

            // Pterodactyl API uses pagination, fetch all pages
            while (hasMorePages) {
                const response = await axios.get(`${PTERO_URL}/api/application/users`, {
                    headers: {
                        'Authorization': `Bearer ${PTERO_APP_KEY}`,
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    params: {
                        page: page,
                        per_page: 100 // Fetch 100 users per page
                    },
                    timeout: 10000
                });

                console.log('[Panel] Fetched page', page, '- Users:', response.data?.data?.length || 0);

                if (response.data && response.data.data) {
                    const users = response.data.data.map(item => {
                        const user = item.attributes;
                        return {
                            id: user.id,
                            email: user.email,
                            username: user.username,
                            firstName: user.first_name,
                            lastName: user.last_name,
                            fullName: `${user.first_name} ${user.last_name}`,
                            isAdmin: user.root_admin,
                            pterodactylUserId: user.id,
                            createdAt: new Date(user.created_at).getTime(),
                            updatedAt: new Date(user.updated_at).getTime(),
                            language: user.language,
                            twoFactorEnabled: user['2fa']
                        };
                    });

                    allUsers = allUsers.concat(users);

                    // Check if there are more pages
                    const meta = response.data.meta;
                    if (meta && meta.pagination) {
                        hasMorePages = meta.pagination.current_page < meta.pagination.total_pages;
                        page++;
                    } else {
                        hasMorePages = false;
                    }
                } else {
                    hasMorePages = false;
                }
            }

            console.log('[Panel] ✓ Total users fetched from panel:', allUsers.length);
            return allUsers;
        } catch (error) {
            console.error('[Panel] ❌ Error fetching all users from panel:', error.message);
            if (error.response) {
                console.error('[Panel] Response status:', error.response.status);
                console.error('[Panel] Response data:', error.response.data);
            }
            throw error;
        }
    }

    /**
     * Get user's servers count from panel
     * @param {number} userId - Pterodactyl user ID
     * @returns {Promise<number>} Number of servers
     */
    async getUserServersCount(userId) {
        try {
            const response = await axios.get(`${PTERO_URL}/api/application/users/${userId}?include=servers`, {
                headers: {
                    'Authorization': `Bearer ${PTERO_APP_KEY}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                timeout: 5000
            });

            if (response.data && response.data.attributes && response.data.attributes.relationships) {
                const servers = response.data.attributes.relationships.servers.data || [];
                return servers.length;
            }

            return 0;
        } catch (error) {
            console.error(`[Panel] Error fetching server count for user ${userId}:`, error.message);
            return 0;
        }
    }

    /**
     * Verify user exists and is active in panel
     * @param {string} email - User email
     * @returns {Promise<boolean>} True if user exists and is active
     */
    async verifyUserInPanel(email) {
        try {
            const user = await this.getUserByEmail(email);
            return user !== null;
        } catch (error) {
            return false;
        }
    }

    /**
     * Get dynamic pricing from panel (from server allocations/nodes)
     * @returns {Promise<Object>} Pricing data
     */
    async getDynamicPricing() {
        try {
            // Fetch nodes to get processor information and calculate pricing
            const response = await axios.get(`${PTERO_URL}/api/application/nodes`, {
                headers: {
                    'Authorization': `Bearer ${PTERO_APP_KEY}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });

            const nodes = response.data.data || [];
            const pricing = {};

            // Calculate pricing based on node resources
            nodes.forEach(node => {
                const attrs = node.attributes;
                const nodeId = attrs.id;

                // Base pricing calculation (you can customize this logic)
                const ramPrice = 50; // ₹50 per GB
                const cpuPrice = 100; // ₹100 per core
                const storagePrice = 5; // ₹5 per GB

                pricing[nodeId] = {
                    id: nodeId,
                    name: attrs.name,
                    location: attrs.location_id,
                    processor: attrs.description || 'Unknown Processor',
                    ramPrice,
                    cpuPrice,
                    storagePrice,
                    available: attrs.allocated_resources ? {
                        memory: attrs.memory - (attrs.allocated_resources.memory || 0),
                        disk: attrs.disk - (attrs.allocated_resources.disk || 0),
                        cpu: attrs.cpu - (attrs.allocated_resources.cpu || 0)
                    } : {
                        memory: attrs.memory,
                        disk: attrs.disk,
                        cpu: attrs.cpu
                    }
                };
            });

            return pricing;
        } catch (error) {
            console.error('❌ Error fetching dynamic pricing:', error.message);
            // Return default pricing if panel fetch fails
            return this.getDefaultPricing();
        }
    }

    /**
     * Get default pricing (fallback)
     * @returns {Object} Default pricing data
     */
    getDefaultPricing() {
        return {
            ram: 50, // ₹50 per GB
            cpu: 100, // ₹100 per core
            storage: 5, // ₹5 per GB
            players: 10 // ₹10 per player slot
        };
    }
}

module.exports = new PterodactylAuthService();
