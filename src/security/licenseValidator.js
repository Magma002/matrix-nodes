/**
 * HIGH-SECURITY LICENSE ENFORCEMENT SYSTEM
 * DO NOT MODIFY - System integrity checks active
 * Unauthorized modifications will result in immediate termination
 */

const crypto = require('crypto');
const os = require('os');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const fs = require('fs').promises;
const path = require('path');

// Firebase imports
const admin = require('firebase-admin');

// Obfuscated constants
const VALIDATION_INTERVAL = 300000; // 5 minutes
const GRACE_PERIOD = 10000; // 10 seconds grace on startup
const INTEGRITY_CHECK_INTERVAL = 60000; // 1 minute

class LicenseValidator {
    constructor() {
        this.isValid = false;
        this.fingerprint = null;
        this.licenseKey = null;
        this.validationTimer = null;
        this.integrityTimer = null;
        this.watchdogTimer = null;
        this.lastValidation = null;
        this.db = null;
        this.criticalFiles = [];
        this.fileHashes = new Map();
        this.shutdownInProgress = false;
    }

    /**
     * Initialize the license validator
     */
    async initialize(licenseKey) {
        try {
            this.licenseKey = licenseKey;

            // Initialize Firebase
            await this.initFirebase();

            // Generate hardware fingerprint
            this.fingerprint = await this.generateFingerprint();

            // Calculate file integrity hashes
            await this.calculateFileIntegrity();

            // Perform initial validation
            const isValid = await this.validateLicense();

            if (!isValid) {
                await this.emergencyShutdown('INITIAL_VALIDATION_FAILED');
                return false;
            }

            // Start validation intervals
            this.startValidationScheduler();
            this.startIntegrityChecker();
            this.startWatchdog();

            this.isValid = true;
            return true;

        } catch (error) {
            await this.emergencyShutdown('INITIALIZATION_ERROR');
            return false;
        }
    }

    /**
     * Initialize Firebase Admin SDK
     */
    async initFirebase() {
        try {
            if (!admin.apps.length) {
                const serviceAccount = require('../../firebase-service-account.json');

                admin.initializeApp({
                    credential: admin.credential.cert(serviceAccount),
                    databaseURL: process.env.FIREBASE_DATABASE_URL
                });
            }

            this.db = admin.firestore();

        } catch (error) {
            throw new Error('FIREBASE_INIT_FAILED');
        }
    }

    /**
     * Generate hardware fingerprint using CPU, Disk, and MAC
     */
    async generateFingerprint() {
        try {
            const components = [];

            // Get CPU ID
            const cpuId = await this.getCPUId();
            components.push(cpuId);

            // Get Disk UUID
            const diskUuid = await this.getDiskUUID();
            components.push(diskUuid);

            // Get MAC Address
            const macAddress = await this.getMACAddress();
            components.push(macAddress);

            // Combine and hash
            const combined = components.join('|');
            const hash = crypto.createHash('sha256').update(combined).digest('hex');

            return hash;

        } catch (error) {
            throw new Error('FINGERPRINT_GENERATION_FAILED');
        }
    }

    /**
     * Get CPU ID based on platform
     */
    async getCPUId() {
        const platform = os.platform();

        try {
            if (platform === 'win32') {
                const { stdout } = await execAsync('wmic cpu get ProcessorId');
                return stdout.trim().split('\n')[1].trim();
            } else if (platform === 'linux') {
                const { stdout } = await execAsync('cat /proc/cpuinfo | grep "Serial" | head -1');
                return stdout.trim() || os.cpus()[0].model;
            } else if (platform === 'darwin') {
                const { stdout } = await execAsync('sysctl -n machdep.cpu.brand_string');
                return stdout.trim();
            }
        } catch (error) {
            // Fallback to CPU model
            return os.cpus()[0].model;
        }
    }

    /**
     * Get Disk UUID based on platform
     */
    async getDiskUUID() {
        const platform = os.platform();

        try {
            if (platform === 'win32') {
                const { stdout } = await execAsync('wmic diskdrive get SerialNumber');
                return stdout.trim().split('\n')[1].trim();
            } else if (platform === 'linux') {
                const { stdout } = await execAsync('lsblk -o UUID | head -2 | tail -1');
                return stdout.trim();
            } else if (platform === 'darwin') {
                const { stdout } = await execAsync('diskutil info / | grep "Volume UUID"');
                return stdout.trim().split(':')[1].trim();
            }
        } catch (error) {
            // Fallback to hostname
            return os.hostname();
        }
    }

    /**
     * Get primary MAC address
     */
    async getMACAddress() {
        const interfaces = os.networkInterfaces();

        for (const name of Object.keys(interfaces)) {
            for (const iface of interfaces[name]) {
                if (!iface.internal && iface.mac !== '00:00:00:00:00:00') {
                    return iface.mac;
                }
            }
        }

        return '00:00:00:00:00:00';
    }

    /**
     * Validate license against Firebase
     */
    async validateLicense() {
        try {
            // Fetch license document
            const licenseDoc = await this.db.collection('licenses').doc(this.licenseKey).get();

            // Check if document exists
            if (!licenseDoc.exists) {
                await this.emergencyShutdown('LICENSE_NOT_FOUND');
                return false;
            }

            const licenseData = licenseDoc.data();

            // Check status
            if (licenseData.status !== 'active') {
                await this.emergencyShutdown('LICENSE_INACTIVE');
                return false;
            }

            // Check allowed flag
            if (licenseData.allowed !== true) {
                await this.emergencyShutdown('LICENSE_NOT_ALLOWED');
                return false;
            }

            // Check fingerprint match
            if (licenseData.fingerprint !== this.fingerprint) {
                await this.emergencyShutdown('HARDWARE_MISMATCH');
                return false;
            }

            // Check expiration
            if (licenseData.expiresAt) {
                const expiryDate = new Date(licenseData.expiresAt);
                if (expiryDate < new Date()) {
                    await this.emergencyShutdown('LICENSE_EXPIRED');
                    return false;
                }
            }

            // Update last seen timestamp
            await this.updateLastSeen();

            this.lastValidation = Date.now();
            return true;

        } catch (error) {
            await this.emergencyShutdown('VALIDATION_ERROR');
            return false;
        }
    }

    /**
     * Update last seen timestamp in Firebase
     */
    async updateLastSeen() {
        try {
            await this.db.collection('licenses').doc(this.licenseKey).update({
                lastSeen: admin.firestore.FieldValue.serverTimestamp()
            });
        } catch (error) {
            // Silent fail - read-only client shouldn't update
        }
    }

    /**
     * Start validation scheduler (every 5 minutes)
     */
    startValidationScheduler() {
        this.validationTimer = setInterval(async () => {
            const isValid = await this.validateLicense();

            if (!isValid) {
                await this.emergencyShutdown('PERIODIC_VALIDATION_FAILED');
            }
        }, VALIDATION_INTERVAL);
    }

    /**
     * Calculate file integrity hashes for critical files
     */
    async calculateFileIntegrity() {
        this.criticalFiles = [
            __filename, // This file
            path.join(__dirname, '../services/serverLifecycle.js'),
            path.join(__dirname, '../services/pterodactylLifecycleClient.js'),
            path.join(__dirname, '../../server.js')
        ];

        for (const file of this.criticalFiles) {
            try {
                const content = await fs.readFile(file, 'utf8');
                const hash = crypto.createHash('sha256').update(content).digest('hex');
                this.fileHashes.set(file, hash);
            } catch (error) {
                // File might not exist, skip
            }
        }
    }

    /**
     * Check file integrity periodically
     */
    startIntegrityChecker() {
        this.integrityTimer = setInterval(async () => {
            for (const [file, originalHash] of this.fileHashes.entries()) {
                try {
                    const content = await fs.readFile(file, 'utf8');
                    const currentHash = crypto.createHash('sha256').update(content).digest('hex');

                    if (currentHash !== originalHash) {
                        await this.emergencyShutdown('FILE_INTEGRITY_VIOLATION');
                        return;
                    }
                } catch (error) {
                    await this.emergencyShutdown('FILE_ACCESS_ERROR');
                    return;
                }
            }
        }, INTEGRITY_CHECK_INTERVAL);
    }

    /**
     * Watchdog to ensure validator is running
     */
    startWatchdog() {
        let lastHeartbeat = Date.now();

        // Heartbeat updater
        const heartbeatInterval = setInterval(() => {
            lastHeartbeat = Date.now();
        }, 30000); // 30 seconds

        // Watchdog checker
        this.watchdogTimer = setInterval(async () => {
            const timeSinceHeartbeat = Date.now() - lastHeartbeat;

            if (timeSinceHeartbeat > 60000) { // 1 minute
                await this.emergencyShutdown('WATCHDOG_TIMEOUT');
            }

            // Check if validation timer is still running
            if (!this.validationTimer) {
                await this.emergencyShutdown('VALIDATION_TIMER_STOPPED');
            }
        }, 45000); // 45 seconds
    }

    /**
     * Check if license is currently valid
     */
    isLicenseValid() {
        if (!this.isValid) return false;
        if (!this.lastValidation) return false;

        // Check if last validation was within acceptable window
        const timeSinceValidation = Date.now() - this.lastValidation;
        if (timeSinceValidation > VALIDATION_INTERVAL + GRACE_PERIOD) {
            return false;
        }

        return true;
    }

    /**
     * Pre-flight check before server creation
     */
    async preFlightCheck() {
        if (!this.isLicenseValid()) {
            await this.emergencyShutdown('PREFLIGHT_CHECK_FAILED');
            return false;
        }

        // Perform immediate validation
        const isValid = await this.validateLicense();

        if (!isValid) {
            await this.emergencyShutdown('PREFLIGHT_VALIDATION_FAILED');
            return false;
        }

        return true;
    }

    /**
     * Emergency shutdown procedure
     */
    async emergencyShutdown(reason) {
        if (this.shutdownInProgress) return;
        this.shutdownInProgress = true;

        console.error(`[SECURITY] Emergency shutdown initiated: ${reason}`);

        try {
            // Clear all timers
            if (this.validationTimer) clearInterval(this.validationTimer);
            if (this.integrityTimer) clearInterval(this.integrityTimer);
            if (this.watchdogTimer) clearInterval(this.watchdogTimer);

            // Stop all Minecraft servers
            await this.stopAllServers();

            // Log shutdown event to Firebase (if possible)
            try {
                await this.db.collection('security_events').add({
                    licenseKey: this.licenseKey,
                    fingerprint: this.fingerprint,
                    reason: reason,
                    timestamp: admin.firestore.FieldValue.serverTimestamp()
                });
            } catch (error) {
                // Silent fail
            }

        } catch (error) {
            // Silent fail
        } finally {
            // Force exit
            setTimeout(() => {
                process.exit(1);
            }, 1000);
        }
    }

    /**
     * Stop all running Minecraft servers
     */
    async stopAllServers() {
        try {
            const pterodactylClient = require('../services/pterodactylLifecycleClient');

            // Get all managed servers
            const serversPath = path.join(__dirname, '../../data/managedServers.json');
            const serversData = await fs.readFile(serversPath, 'utf8');
            const servers = JSON.parse(serversData);

            // Stop each server
            for (const serverId of Object.keys(servers)) {
                try {
                    await pterodactylClient.stopServer(serverId);
                } catch (error) {
                    // Continue stopping others
                }
            }

        } catch (error) {
            // Silent fail
        }
    }

    /**
     * Cleanup on process exit
     */
    cleanup() {
        if (this.validationTimer) clearInterval(this.validationTimer);
        if (this.integrityTimer) clearInterval(this.integrityTimer);
        if (this.watchdogTimer) clearInterval(this.watchdogTimer);
    }
}

// Singleton instance
let validatorInstance = null;

/**
 * Get validator instance
 */
function getValidator() {
    if (!validatorInstance) {
        validatorInstance = new LicenseValidator();
    }
    return validatorInstance;
}

/**
 * Initialize license system
 */
async function initializeLicenseSystem(licenseKey) {
    const validator = getValidator();
    return await validator.initialize(licenseKey);
}

/**
 * Check if license is valid
 */
function isLicenseValid() {
    const validator = getValidator();
    return validator.isLicenseValid();
}

/**
 * Pre-flight check before server operations
 */
async function preFlightCheck() {
    const validator = getValidator();
    return await validator.preFlightCheck();
}

// Process exit handlers
process.on('exit', () => {
    if (validatorInstance) {
        validatorInstance.cleanup();
    }
});

process.on('SIGINT', async () => {
    if (validatorInstance) {
        await validatorInstance.emergencyShutdown('SIGINT_RECEIVED');
    }
});

process.on('SIGTERM', async () => {
    if (validatorInstance) {
        await validatorInstance.emergencyShutdown('SIGTERM_RECEIVED');
    }
});

module.exports = {
    initializeLicenseSystem,
    isLicenseValid,
    preFlightCheck,
    getValidator
};
