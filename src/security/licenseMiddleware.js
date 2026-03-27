/**
 * License Enforcement Middleware
 * Protects all server creation and management endpoints
 */

const { isLicenseValid, preFlightCheck } = require('./licenseValidator');

/**
 * Middleware to check license validity
 */
async function requireValidLicense(req, res, next) {
    try {
        // Check if license is currently valid
        if (!isLicenseValid()) {
            return res.status(403).json({
                error: 'Service unavailable',
                code: 'LICENSE_INVALID'
            });
        }

        next();
    } catch (error) {
        return res.status(500).json({
            error: 'Service error',
            code: 'LICENSE_CHECK_FAILED'
        });
    }
}

/**
 * Middleware for critical operations (server creation)
 */
async function requirePreFlightCheck(req, res, next) {
    try {
        const isValid = await preFlightCheck();

        if (!isValid) {
            return res.status(403).json({
                error: 'Operation not permitted',
                code: 'PREFLIGHT_FAILED'
            });
        }

        next();
    } catch (error) {
        return res.status(500).json({
            error: 'Service error',
            code: 'PREFLIGHT_ERROR'
        });
    }
}

module.exports = {
    requireValidLicense,
    requirePreFlightCheck
};
