#!/usr/bin/env node
/**
 * EMERGENCY LICENSE MANAGEMENT TOOL
 * 
 * ⚠️  SECURITY WARNING: DELETE THIS FILE AFTER USE!
 * 
 * This tool provides emergency access to:
 * - Generate hardware fingerprint
 * - Create new licenses
 * - List all licenses
 * - Revoke licenses
 * - View security events
 * 
 * Usage:
 *   node emergency-license-tool.js
 * 
 * After fixing any license issues, DELETE this file immediately:
 *   rm emergency-license-tool.js (Linux/Mac)
 *   del emergency-license-tool.js (Windows)
 */

require('dotenv').config();
const crypto = require('crypto');
const os = require('os');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const readline = require('readline');
const admin = require('firebase-admin');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

// Initialize Firebase
let db = null;
function initFirebase() {
    if (!admin.apps.length) {
        try {
            const serviceAccount = require('./firebase-service-account.json');
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                databaseURL: process.env.FIREBASE_DATABASE_URL
            });
            db = admin.firestore();
            return true;
        } catch (error) {
            console.error('❌ Firebase initialization failed:', error.message);
            return false;
        }
    }
    db = admin.firestore();
    return true;
}

// Hardware Fingerprint Generation
async function getCPUId() {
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
        return os.cpus()[0].model;
    }
}

async function getDiskUUID() {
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
        return os.hostname();
    }
}

async function getMACAddress() {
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

async function generateFingerprint() {
    const cpuId = await getCPUId();
    const diskUuid = await getDiskUUID();
    const macAddress = await getMACAddress();
    const combined = `${cpuId}|${diskUuid}|${macAddress}`;
    return crypto.createHash('sha256').update(combined).digest('hex');
}

// License Management
function generateLicenseKey() {
    const segments = [];
    for (let i = 0; i < 4; i++) {
        const segment = crypto.randomBytes(4).toString('hex').toUpperCase().substring(0, 4);
        segments.push(segment);
    }
    return `LIC-${segments.join('-')}`;
}

async function createLicense(fingerprint, ownerEmail, expiryDate, plan) {
    if (!initFirebase()) return;

    const licenseKey = generateLicenseKey();
    const licenseData = {
        status: 'active',
        allowed: true,
        fingerprint: fingerprint,
        expiresAt: expiryDate,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        lastSeen: null,
        metadata: {
            owner: ownerEmail,
            plan: plan,
            maxServers: plan === 'enterprise' ? 100 : plan === 'pro' ? 50 : 10
        }
    };

    await db.collection('licenses').doc(licenseKey).set(licenseData);

    console.log('\n✅ License created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`License Key: ${licenseKey}`);
    console.log(`Fingerprint: ${fingerprint}`);
    console.log(`Owner: ${ownerEmail}`);
    console.log(`Plan: ${plan}`);
    console.log(`Expires: ${expiryDate || 'Never'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n⚠️  Add this to .env file:');
    console.log(`LICENSE_KEY=${licenseKey}\n`);

    return licenseKey;
}

async function listLicenses() {
    if (!initFirebase()) return;

    const snapshot = await db.collection('licenses').get();

    console.log('\n📋 All Licenses:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    snapshot.forEach(doc => {
        const data = doc.data();
        console.log(`\nLicense: ${doc.id}`);
        console.log(`  Status: ${data.status}`);
        console.log(`  Allowed: ${data.allowed}`);
        console.log(`  Owner: ${data.metadata?.owner || 'N/A'}`);
        console.log(`  Plan: ${data.metadata?.plan || 'N/A'}`);
        console.log(`  Last Seen: ${data.lastSeen ? data.lastSeen.toDate() : 'Never'}`);
        console.log(`  Expires: ${data.expiresAt || 'Never'}`);
    });

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

async function revokeLicense(licenseKey) {
    if (!initFirebase()) return;

    await db.collection('licenses').doc(licenseKey).update({
        status: 'revoked',
        allowed: false,
        revokedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    console.log(`\n✅ License ${licenseKey} has been revoked`);
    console.log('The client will be shut down within 5 minutes.\n');
}

async function getSecurityEvents(limit = 50) {
    if (!initFirebase()) return;

    const snapshot = await db.collection('security_events')
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .get();

    console.log('\n🔒 Recent Security Events:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    snapshot.forEach(doc => {
        const data = doc.data();
        console.log(`\n[${data.timestamp?.toDate() || 'N/A'}]`);
        console.log(`  License: ${data.licenseKey}`);
        console.log(`  Reason: ${data.reason}`);
        console.log(`  Fingerprint: ${data.fingerprint?.substring(0, 16)}...`);
    });

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

// Interactive Menu
function showMenu() {
    console.clear();
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   🚨 EMERGENCY LICENSE MANAGEMENT TOOL');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n⚠️  WARNING: DELETE THIS FILE AFTER USE!\n');
    console.log('1. 🔍 Get Hardware Fingerprint');
    console.log('2. ➕ Create New License');
    console.log('3. ⚡ Quick Setup (Get Fingerprint + Create License)');
    console.log('4. 📋 List All Licenses');
    console.log('5. ❌ Revoke License');
    console.log('6. 🔒 View Security Events');
    console.log('7. 🚪 Exit\n');
}

async function main() {
    while (true) {
        showMenu();
        const choice = await question('Select option (1-7): ');

        try {
            switch (choice) {
                case '1':
                    console.log('\n🔍 Generating Hardware Fingerprint...\n');
                    const cpuId = await getCPUId();
                    const diskUuid = await getDiskUUID();
                    const macAddress = await getMACAddress();
                    const fingerprint = await generateFingerprint();

                    console.log(`CPU ID: ${cpuId}`);
                    console.log(`Disk UUID: ${diskUuid}`);
                    console.log(`MAC Address: ${macAddress}`);
                    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                    console.log('✅ Hardware Fingerprint:');
                    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                    console.log(`\n${fingerprint}\n`);
                    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                    console.log('\nSystem Info:');
                    console.log(`  Platform: ${os.platform()}`);
                    console.log(`  Hostname: ${os.hostname()}`);
                    console.log(`  CPUs: ${os.cpus().length} cores`);
                    console.log(`  Memory: ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB\n`);
                    break;

                case '2':
                    console.log('\n➕ Create New License\n');
                    const fp = await question('Hardware Fingerprint: ');
                    if (!fp) {
                        console.log('❌ Fingerprint required');
                        break;
                    }
                    const email = await question('Owner Email: ');
                    if (!email) {
                        console.log('❌ Email required');
                        break;
                    }
                    const expiry = await question('Expiry (YYYY-MM-DDTHH:MM:SSZ) or Enter for 1 year: ');
                    const expiryDate = expiry || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
                    const plan = await question('Plan (standard/pro/enterprise) [enterprise]: ') || 'enterprise';

                    await createLicense(fp, email, expiryDate, plan);
                    break;

                case '3':
                    console.log('\n⚡ Quick Setup - Generating Fingerprint and Creating License...\n');

                    // Generate fingerprint
                    const quickCpuId = await getCPUId();
                    const quickDiskUuid = await getDiskUUID();
                    const quickMacAddress = await getMACAddress();
                    const quickFingerprint = await generateFingerprint();

                    console.log('📊 System Information:');
                    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                    console.log(`  Platform: ${os.platform()}`);
                    console.log(`  Hostname: ${os.hostname()}`);
                    console.log(`  CPUs: ${os.cpus().length} cores`);
                    console.log(`  Memory: ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB`);
                    console.log(`  CPU ID: ${quickCpuId}`);
                    console.log(`  Disk UUID: ${quickDiskUuid}`);
                    console.log(`  MAC Address: ${quickMacAddress}`);
                    console.log('\n🔐 Hardware Fingerprint:');
                    console.log(`  ${quickFingerprint}\n`);

                    // Get license details
                    const quickEmail = await question('Owner Email: ');
                    if (!quickEmail) {
                        console.log('❌ Email required');
                        break;
                    }

                    const quickExpiry = await question('Expiry (YYYY-MM-DDTHH:MM:SSZ) or Enter for 1 year: ');
                    const quickExpiryDate = quickExpiry || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

                    const quickPlan = await question('Plan (standard/pro/enterprise) [enterprise]: ') || 'enterprise';

                    // Create license
                    console.log('\n🔄 Creating license...\n');
                    await createLicense(quickFingerprint, quickEmail, quickExpiryDate, quickPlan);

                    console.log('\n✨ Quick Setup Complete!');
                    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                    console.log('Next Steps:');
                    console.log('1. Copy the LICENSE_KEY above');
                    console.log('2. Add it to your .env file');
                    console.log('3. Start your server: npm run start:backend');
                    console.log('4. DELETE this tool: rm emergency-license-tool.js');
                    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
                    break;

                case '4':
                    await listLicenses();
                    break;

                case '5':
                    console.log('\n❌ Revoke License\n');
                    const licenseKey = await question('License Key: ');
                    if (!licenseKey) {
                        console.log('❌ License key required');
                        break;
                    }
                    const confirm = await question(`Revoke ${licenseKey}? (yes/no): `);
                    if (confirm.toLowerCase() === 'yes') {
                        await revokeLicense(licenseKey);
                    } else {
                        console.log('❌ Cancelled');
                    }
                    break;

                case '6':
                    const limit = await question('Number of events [50]: ') || '50';
                    await getSecurityEvents(parseInt(limit));
                    break;

                case '7':
                    console.log('\n⚠️  REMEMBER TO DELETE THIS FILE!');
                    console.log('Run: rm emergency-license-tool.js (Linux/Mac)');
                    console.log('Or:  del emergency-license-tool.js (Windows)\n');
                    console.log('👋 Goodbye!\n');
                    rl.close();
                    process.exit(0);

                default:
                    console.log('\n❌ Invalid option');
            }

            await question('\nPress Enter to continue...');

        } catch (error) {
            console.error('\n❌ Error:', error.message);
            await question('\nPress Enter to continue...');
        }
    }
}

// Handle Ctrl+C
process.on('SIGINT', () => {
    console.log('\n\n⚠️  REMEMBER TO DELETE THIS FILE!');
    console.log('Run: rm emergency-license-tool.js\n');
    rl.close();
    process.exit(0);
});

// Start
console.log('\n🚨 EMERGENCY LICENSE TOOL');
console.log('⚠️  This tool should only be used in emergencies');
console.log('⚠️  DELETE this file after use for security!\n');

main().catch(error => {
    console.error('❌ Fatal error:', error);
    rl.close();
    process.exit(1);
});
