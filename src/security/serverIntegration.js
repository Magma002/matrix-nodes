/**
 * License System Integration for Server.js
 * This file provides easy integration of the license system
 */

const { initializeLicenseSystem, isLicenseValid, preFlightCheck } = require('./licenseValidator');
const { requireValidLicense, requirePreFlightCheck } = require('./licenseMiddleware');

/**
 * Initialize license system on server startup
 * Call this before starting your Express server
 */
async function initializeLicense() {
    try {
        const licenseKey = process.env.LICENSE_KEY;

        if (!licenseKey) {
            console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.error('❌ LICENSE_KEY not found in environment variables');
            console.error('Please add LICENSE_KEY to your .env file');
            console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            return false;
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('🔐 Initializing License System...');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        const isValid = await initializeLicenseSystem(licenseKey);

        if (!isValid) {
            console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.error('❌ License Validation Failed');
            console.error('Please contact support for assistance');
            console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            return false;
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ License Validated Successfully');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        return true;

    } catch (error) {
        console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.error('❌ License System Error:', error.message);
        console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        return false;
    }
}

/**
 * Check if license is currently valid
 */
function checkLicense() {
    return isLicenseValid();
}

/**
 * Perform pre-flight check before critical operations
 */
async function performPreFlightCheck() {
    return await preFlightCheck();
}

module.exports = {
    initializeLicense,
    checkLicense,
    performPreFlightCheck,
    requireValidLicense,
    requirePreFlightCheck
};
