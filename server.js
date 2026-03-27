require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const axios = require('axios');
const crypto = require('crypto');
const fs = require('fs').promises;
const fsSync = require('fs');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const pterodactylAuth = require('./src/services/pterodactylAuth');

const app = express();

app.set('trust proxy', 1);

const IS_CONTAINER = fsSync.existsSync('/.dockerenv') ||
  process.env.CONTAINER === 'true' ||
  process.env.PTERODACTYL === 'true';

if (IS_CONTAINER) {
  console.log('⚠️  Running in container environment');
}

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(bodyParser.json({ limit: '20mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With']
}));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipFailedRequests: true,
  message: { error: 'Too many login attempts' }
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  skipFailedRequests: true,
  message: { error: 'Too many registration attempts' }
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skipFailedRequests: true,
  message: { error: 'Too many requests' }
});

const PORT = process.env.PORT || 25589;
const JWT_SECRET = process.env.JWT_SECRET || 'blizzard_secret_ultra_secure_2024';

const PTERO_URL = (process.env.PTERO_URL || '').replace(/\/$/, '');
const PTERO_APP_KEY = process.env.PTERO_APP_KEY || process.env.PTERO_API_KEY || '';
const PTERO_CLIENT_KEY = process.env.PTERO_CLIENT_KEY || '';

// Pterodactyl Panel Configuration
const EGG_ID = parseInt(process.env.EGG_ID) || 2;
const LOCATION_ID = parseInt(process.env.LOCATION_ID) || 1;
const NODE_ID = parseInt(process.env.NODE_ID) || 2;
const NEST_ID = parseInt(process.env.NEST_ID) || 1;

// Minecraft Server Configuration
const DEFAULT_MINECRAFT_NODES = {
  1: {
    id: parseInt(process.env.MINECRAFT_NODE_1_ID) || 1,
    name: process.env.MINECRAFT_NODE_1_NAME || 'India-Mumbai-1',
    location: parseInt(process.env.MINECRAFT_NODE_1_LOCATION) || 1,
    processor: process.env.MINECRAFT_NODE_1_PROCESSOR || 'Intel Xeon E-2386G'
  },
  2: {
    id: parseInt(process.env.MINECRAFT_NODE_2_ID) || 4,
    name: process.env.MINECRAFT_NODE_2_NAME || 'India-Mumbai-2',
    location: parseInt(process.env.MINECRAFT_NODE_2_LOCATION) || 1,
    processor: process.env.MINECRAFT_NODE_2_PROCESSOR || 'AMD EPYC 7763'
  },
  3: {
    id: parseInt(process.env.MINECRAFT_NODE_3_ID) || 2,
    name: process.env.MINECRAFT_NODE_3_NAME || 'Singapore',
    location: parseInt(process.env.MINECRAFT_NODE_3_LOCATION) || 2,
    processor: process.env.MINECRAFT_NODE_3_PROCESSOR || 'Intel i7-7700K'
  },
  4: {
    id: parseInt(process.env.MINECRAFT_NODE_4_ID) || 5,
    name: process.env.MINECRAFT_NODE_4_NAME || 'India-Mumbai-3',
    location: parseInt(process.env.MINECRAFT_NODE_4_LOCATION) || 1,
    processor: process.env.MINECRAFT_NODE_4_PROCESSOR || 'AMD Ryzen 9'
  },
  5: {
    id: parseInt(process.env.MINECRAFT_NODE_5_ID) || 6,
    name: process.env.MINECRAFT_NODE_5_NAME || 'USA-East',
    location: parseInt(process.env.MINECRAFT_NODE_5_LOCATION) || 3,
    processor: process.env.MINECRAFT_NODE_5_PROCESSOR || 'Intel Xeon E5-2699 v4'
  }
};

const MINECRAFT_NODES = { ...DEFAULT_MINECRAFT_NODES };

try {
  const nodesFile = path.join(DATA_DIR, 'nodes.json');
  if (fsSync.existsSync(nodesFile)) {
    const storedNodes = JSON.parse(fsSync.readFileSync(nodesFile, 'utf8') || '{}');
    (storedNodes?.nodes || []).forEach((node) => {
      const nodeId = node.id?.toString();
      if (!nodeId || MINECRAFT_NODES[nodeId]) return;

      MINECRAFT_NODES[nodeId] = {
        id: parseInt(nodeId) || Number(nodeId),
        name: node.name || `Node ${nodeId}`,
        location: node.location || node.region || 'Unknown',
        processor: node.specs?.processor || node.processor || 'Unknown Processor'
      };
    });
  }
} catch (error) {
  console.warn('[Node Setup] Failed to load nodes.json, using defaults:', error.message);
}

// Bot Hosting Configuration (Separate Nodes)
const BOT_NODES = {
  1: {
    id: parseInt(process.env.BOT_NODE_1_ID) || 7,
    name: process.env.BOT_NODE_1_NAME || 'Bot-India-Mumbai',
    location: parseInt(process.env.BOT_NODE_1_LOCATION) || 1,
    processor: process.env.BOT_NODE_1_PROCESSOR || 'Intel Xeon E-2386G'
  },
  2: {
    id: parseInt(process.env.BOT_NODE_2_ID) || 8,
    name: process.env.BOT_NODE_2_NAME || 'Bot-Singapore',
    location: parseInt(process.env.BOT_NODE_2_LOCATION) || 2,
    processor: process.env.BOT_NODE_2_PROCESSOR || 'AMD EPYC 7763'
  },
  3: {
    id: parseInt(process.env.BOT_NODE_3_ID) || 9,
    name: process.env.BOT_NODE_3_NAME || 'Bot-USA-East',
    location: parseInt(process.env.BOT_NODE_3_LOCATION) || 3,
    processor: process.env.BOT_NODE_3_PROCESSOR || 'Intel Xeon E5-2699 v4'
  }
};

// FORGE REMOVED - Forge server creation is disabled due to provisioning failures
// Only Paper, Sponge, Vanilla, and BungeeCord are supported
const MINECRAFT_SERVER_TYPES = {
  paper: {
    id: 'paper',
    name: 'Paper',
    eggId: parseInt(process.env.MINECRAFT_PAPER_EGG_ID) || 2,
    description: 'High-performance Minecraft server with plugin support',
    dockerImage: 'ghcr.io/pterodactyl/yolks:java_21',
    startup: 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar {{SERVER_JARFILE}}',
    defaultEnv: {
      SERVER_JARFILE: 'server.jar',
      MINECRAFT_VERSION: 'latest',
      BUILD_TYPE: 'latest',
      BUILD_NUMBER: 'latest'
    }
  },
  sponge: {
    id: 'sponge',
    name: 'Sponge',
    eggId: parseInt(process.env.MINECRAFT_SPONGE_EGG_ID) || 3,
    description: 'Minecraft server with Sponge plugin API',
    dockerImage: 'ghcr.io/pterodactyl/yolks:java_17',
    startup: 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar {{SERVER_JARFILE}}',
    defaultEnv: {
      SERVER_JARFILE: 'server.jar',
      MINECRAFT_VERSION: '1.20.1',
      SPONGE_VERSION: 'latest',
      BUILD_TYPE: 'recommended'
    }
  },
  vanilla: {
    id: 'vanilla',
    name: 'Vanilla',
    eggId: parseInt(process.env.MINECRAFT_VANILLA_EGG_ID) || 4,
    description: 'Official Minecraft server without modifications',
    dockerImage: 'ghcr.io/pterodactyl/yolks:java_21',
    startup: 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar {{SERVER_JARFILE}}',
    defaultEnv: {
      SERVER_JARFILE: 'server.jar',
      MINECRAFT_VERSION: 'latest',
      MC_VERSION: 'latest',
      VERSION: 'latest',
      BUILD_TYPE: 'release',
      BUILD_NUMBER: 'latest',
      VANILLA_VERSION: 'latest'
    }
  },
  bungeecord: {
    id: 'bungeecord',
    name: 'BungeeCord',
    eggId: parseInt(process.env.MINECRAFT_BUNGEECORD_EGG_ID) || 5,
    description: 'Proxy server for connecting multiple Minecraft servers',
    dockerImage: 'ghcr.io/pterodactyl/yolks:java_21',
    startup: 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar {{SERVER_JARFILE}}',
    defaultEnv: {
      SERVER_JARFILE: 'server.jar',
      BUNGEE_VERSION: 'latest',
      BUILD_TYPE: 'latest'
    }
  }
};

const MINECRAFT_NEST_ID = parseInt(process.env.MINECRAFT_NEST_ID) || 1;

const DEFAULT_GAMES_CONFIG = {
  games: [
    {
      id: 'minecraft',
      name: 'Minecraft',
      description: 'Multi-egg Minecraft hosting (Paper, Sponge, Vanilla, BungeeCord)',
      category: 'game',
      eggs: [
        {
          id: 'paper',
          name: 'Paper',
          description: 'High-performance Paper server with plugin support',
          nestId: MINECRAFT_NEST_ID,
          eggId: MINECRAFT_SERVER_TYPES.paper.eggId,
          startup: MINECRAFT_SERVER_TYPES.paper.startup,
          dockerImage: MINECRAFT_SERVER_TYPES.paper.dockerImage
        },
        {
          id: 'sponge',
          name: 'Sponge',
          description: 'Sponge API server for compatible plugins',
          nestId: MINECRAFT_NEST_ID,
          eggId: MINECRAFT_SERVER_TYPES.sponge.eggId,
          startup: MINECRAFT_SERVER_TYPES.sponge.startup,
          dockerImage: MINECRAFT_SERVER_TYPES.sponge.dockerImage
        },
        {
          id: 'vanilla',
          name: 'Vanilla',
          description: 'Official vanilla server experience',
          nestId: MINECRAFT_NEST_ID,
          eggId: MINECRAFT_SERVER_TYPES.vanilla.eggId,
          startup: MINECRAFT_SERVER_TYPES.vanilla.startup,
          dockerImage: MINECRAFT_SERVER_TYPES.vanilla.dockerImage
        },
        {
          id: 'bungeecord',
          name: 'BungeeCord',
          description: 'Proxy server for multi-server networks',
          nestId: MINECRAFT_NEST_ID,
          eggId: MINECRAFT_SERVER_TYPES.bungeecord.eggId,
          startup: MINECRAFT_SERVER_TYPES.bungeecord.startup,
          dockerImage: MINECRAFT_SERVER_TYPES.bungeecord.dockerImage
        }
      ]
    }
  ]
};

// Bot Hosting Configuration
const BOT_NODEJS_NEST_ID = parseInt(process.env.BOT_NODEJS_NEST_ID) || 5; // Node.js bot hosting nest
const BOT_PYTHON_NEST_ID = parseInt(process.env.BOT_PYTHON_NEST_ID) || 6; // Python bot hosting nest
const BOT_NODE_JS_EGG_ID = parseInt(process.env.BOT_NODE_JS_EGG_ID) || 20; // Node.js generic egg
const BOT_PYTHON_EGG_ID = parseInt(process.env.BOT_PYTHON_EGG_ID) || 17; // Python generic egg

// Razorpay Payment Gateway Configuration
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || '';

// Initialize Razorpay
const Razorpay = require('razorpay');
const razorpayInstance = RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET ? new Razorpay({
  key_id: RAZORPAY_KEY_ID,
  key_secret: RAZORPAY_KEY_SECRET
}) : null;

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const ADMINS_FILE = path.join(DATA_DIR, 'admins.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const SERVERS_TO_USERS_FILE = path.join(DATA_DIR, 'serversToUsers.json');
const TICKETS_FILE = path.join(DATA_DIR, 'tickets.json');
const INVOICES_FILE = path.join(DATA_DIR, 'invoices.json');
const GAMES_CONFIG_FILE = path.join(DATA_DIR, 'gamesConfig.json');
const MANAGED_SERVERS_FILE = path.join(DATA_DIR, 'managedServers.json');

async function ensureDataFiles() {
  try {
    if (!fsSync.existsSync(DATA_DIR)) {
      fsSync.mkdirSync(DATA_DIR, { recursive: true });
    }

    const files = [
      { path: USERS_FILE, name: 'users.json', defaultContent: '{}' },
      { path: ORDERS_FILE, name: 'orders.json', defaultContent: '{}' },
      { path: SERVERS_TO_USERS_FILE, name: 'serversToUsers.json', defaultContent: '{}' },
      { path: TICKETS_FILE, name: 'tickets.json', defaultContent: '{}' },
      { path: INVOICES_FILE, name: 'invoices.json', defaultContent: '{}' },
      { path: GAMES_CONFIG_FILE, name: 'gamesConfig.json', defaultContent: JSON.stringify(DEFAULT_GAMES_CONFIG, null, 2) },
      { path: MANAGED_SERVERS_FILE, name: 'managedServers.json', defaultContent: '{}' }
    ];

    for (const file of files) {
      if (!fsSync.existsSync(file.path)) {
        fsSync.writeFileSync(file.path, file.defaultContent || '{}', 'utf8');
      }
    }

    console.log('✓ Data files initialized');
  } catch (error) {
    console.error('❌ Error creating data files:', error);
  }
}

ensureDataFiles();

async function readJSON(file, fallback = {}) {
  try {
    const txt = fsSync.readFileSync(file, 'utf8');
    return JSON.parse(txt || '{}');
  } catch (e) {
    return fallback;
  }
}

async function writeJSON(file, obj) {
  try {
    fsSync.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8');
  } catch (error) {
    console.error(`Error writing ${path.basename(file)}:`, error.message);
  }
}

async function loadGamesConfig() {
  try {
    if (!fsSync.existsSync(GAMES_CONFIG_FILE)) {
      fsSync.writeFileSync(GAMES_CONFIG_FILE, JSON.stringify(DEFAULT_GAMES_CONFIG, null, 2), 'utf8');
    }

    const raw = fsSync.readFileSync(GAMES_CONFIG_FILE, 'utf8');
    const parsed = JSON.parse(raw || '{}');
    return parsed.games || DEFAULT_GAMES_CONFIG.games;
  } catch (error) {
    console.error('[Games Config] Failed to load config:', error);
    return DEFAULT_GAMES_CONFIG.games;
  }
}

async function saveGamesConfig(games) {
  try {
    fsSync.writeFileSync(GAMES_CONFIG_FILE, JSON.stringify({ games }, null, 2), 'utf8');
  } catch (error) {
    console.error('[Games Config] Failed to save config:', error);
    throw error;
  }
}

async function readAdminEmails() {
  try {
    const adminData = await readJSON(ADMINS_FILE);
    return adminData.adminEmails || [];
  } catch (error) {
    console.warn('Could not read admin emails, using defaults:', error.message);
    return ['admin@novanodes.com', 'support@novanodes.com'];
  }
}

async function isAdminEmail(email) {
  const adminEmails = await readAdminEmails();
  return adminEmails.includes(email.toLowerCase());
}

// Helper function to create an invoice
async function createInvoiceForOrder(order, serverId = null, serverName = null) {
  try {
    const invoices = await readJSON(INVOICES_FILE);
    const clientId = 'default-client'; // Using default client ID

    if (!invoices[clientId]) {
      invoices[clientId] = {};
    }

    const invoiceId = `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();

    const newInvoice = {
      invoiceId,
      userId: order.email,
      userEmail: order.email,
      userName: order.email, // Using email as name if fullName not available
      amount: order.amount,
      currency: 'INR',
      status: 'completed', // Mark as completed since payment was already confirmed
      serviceType: 'server',
      planId: order.planId,
      planName: order.planId,
      serverId: serverId,
      serverName: serverName || `Server for ${order.email}`,
      serverCreationStatus: serverId ? 'completed' : 'failed',
      createdAt: now,
      updatedAt: now,
      paidAt: now, // Mark as paid since payment was confirmed
      serverCreatedAt: serverId ? now : undefined,
      dueDate: now + 30 * 24 * 60 * 60 * 1000, // 30 days from now
      paymentAttempts: [{
        attemptId: `attempt_${Date.now()}`,
        amount: order.amount,
        currency: 'INR',
        status: 'completed',
        timestamp: now,
        paymentMethod: 'razorpay',
        transactionId: order.orderId
      }],
      metadata: {
        orderId: order.orderId,
        planType: order.type || 'minecraft',
        botType: order.botType,
        serverType: order.serverType,
        nodeId: order.nodeId
      }
    };

    invoices[clientId][invoiceId] = newInvoice;
    await writeJSON(INVOICES_FILE, invoices);

    console.log(`[Invoices] Created invoice ${invoiceId} for order ${order.orderId} - ${order.email} - $${order.amount}`);
    return invoiceId;

  } catch (error) {
    console.error('[Invoices] Failed to create invoice for order:', error);
    return null;
  }
}

function genUid() {
  return crypto.randomBytes(8).toString('hex');
}

function now() {
  return Date.now();
}

// Helper function to check if a node is enabled
async function isNodeEnabled(nodeId) {
  try {
    const NODE_CONFIG_FILE = path.join(__dirname, 'data', 'nodeConfig.json');
    const data = await fs.readFile(NODE_CONFIG_FILE, 'utf8');
    const nodeConfigs = JSON.parse(data);

    if (nodeConfigs[nodeId]) {
      return nodeConfigs[nodeId].enabled !== false; // Default to true if not specified
    }

    return true; // Default to enabled if node not found in config
  } catch (error) {
    console.warn('[Node Check] Could not read node config, defaulting to enabled:', error.message);
    return true; // Default to enabled on error
  }
}

async function pteroRequest(method, endpoint, data = {}, useClientKey = false) {
  if (!PTERO_URL) {
    throw new Error('Pterodactyl URL not configured');
  }

  const apiKey = useClientKey ? PTERO_CLIENT_KEY : PTERO_APP_KEY;

  if (!apiKey) {
    const keyType = useClientKey ? 'Client' : 'Application';
    throw new Error(`Pterodactyl ${keyType} API key not configured`);
  }

  const url = `${PTERO_URL}${endpoint}`;
  const headers = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };

  try {
    const response = await axios({ method, url, headers, data, timeout: 20000 });
    // For client API, return the data directly, for application API, return the full response data
    return response.data;
  } catch (error) {
    console.error(`[Pterodactyl] ${method} ${endpoint} failed:`, error.response?.data || error.message);
    throw error;
  }
}

let plans = {};

async function loadPlans() {
  try {
    const plansPath = path.join(__dirname, 'public', 'plans.json');
    const txt = fsSync.readFileSync(plansPath, 'utf8');
    const allPlans = JSON.parse(txt);

    plans = {};
    for (const key in allPlans) {
      if (!key.startsWith('_')) {
        plans[key] = allPlans[key];
      }
    }

    console.log('✓ Loaded plans:', Object.keys(plans).join(', '));
  } catch (e) {
    console.warn('⚠️  plans.json missing');
  }
}

loadPlans();

const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'NO_TOKEN' });
  }

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.auth = decoded;
    req.user = decoded; // Add this for compatibility
    next();
  } catch (e) {
    return res.status(401).json({ error: 'INVALID_TOKEN' });
  }
};

app.use((req, res, next) => {
  if (req.body) {
    for (const key in req.body) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
        req.body[key] = req.body[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      }
    }
  }
  next();
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    pterodactyl: PTERO_URL ? 'configured' : 'missing',
    pterodactylAppKey: PTERO_APP_KEY ? 'present' : 'missing',
    pterodactylClientKey: PTERO_CLIENT_KEY ? 'present' : 'missing',
    razorpay: RAZORPAY_KEY_ID ? 'configured' : 'missing',
    plans: Object.keys(plans).length
  });
});

app.get('/api/test-bot-creation', authMiddleware, async (req, res) => {
  try {
    const { botType = 'nodejs' } = req.query;

    console.log('[Test Bot Creation] Testing bot server creation...');

    // Use the bot-nano plan for testing
    const testPlan = plans['bot-nano'];
    if (!testPlan) {
      return res.status(400).json({ error: 'Bot nano plan not found' });
    }

    // Create a test bot server
    const serverInfo = await createBotServer(req.auth.email, testPlan, botType);

    res.json({
      success: true,
      message: 'Bot server created successfully',
      serverInfo: serverInfo,
      plan: testPlan.name,
      botType: botType
    });

  } catch (error) {
    console.error('[Test Bot Creation]:', error);
    res.status(500).json({
      success: false,
      error: 'Bot server creation failed',
      message: error.message
    });
  }
});

app.get('/api/bot-plans', (req, res) => {
  try {
    const botPlans = {};

    // Filter only bot plans
    for (const [key, plan] of Object.entries(plans)) {
      if (plan.type === 'bot') {
        botPlans[key] = plan;
      }
    }

    res.json({
      success: true,
      plans: botPlans
    });
  } catch (error) {
    console.error('[Bot Plans]:', error);
    res.status(500).json({ error: 'Failed to load bot plans' });
  }
});

app.get('/api/games-config', async (req, res) => {
  try {
    const games = await loadGamesConfig();
    res.json({
      success: true,
      games
    });
  } catch (error) {
    console.error('[Games Config] Load error:', error);
    res.status(500).json({ error: 'Failed to load game configurations' });
  }
});

app.get('/api/admin/games-config', authMiddleware, async (req, res) => {
  try {
    const users = await readJSON(USERS_FILE);
    const user = users[req.auth.email];
    const isAdmin = await isAdminEmail(req.auth.email) || user?.isAdmin;

    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const games = await loadGamesConfig();
    res.json({ success: true, games });
  } catch (error) {
    console.error('[Admin Games Config] Error:', error);
    res.status(500).json({ error: 'Failed to load games configuration' });
  }
});

app.post('/api/admin/games-config', authMiddleware, async (req, res) => {
  try {
    const users = await readJSON(USERS_FILE);
    const user = users[req.auth.email];
    const isAdmin = await isAdminEmail(req.auth.email) || user?.isAdmin;

    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { games } = req.body;

    if (!Array.isArray(games)) {
      return res.status(400).json({ error: 'Games array is required' });
    }

    await saveGamesConfig(games);
    res.json({ success: true, games });
  } catch (error) {
    console.error('[Admin Games Config] Save error:', error);
    res.status(500).json({ error: 'Failed to save games configuration' });
  }
});

// Create additional allocations for a server (called after server creation)
app.post('/api/servers/:serverId/create-allocations', authMiddleware, async (req, res) => {
  try {
    const { serverId } = req.params;
    const { count = 1 } = req.body;
    const userEmail = req.auth.email;

    console.log(`[Create Allocations] User ${userEmail} requesting ${count} additional allocations for server ${serverId}`);

    // Get server details to verify ownership and get node info
    const serverResponse = await pteroRequest('get', `/api/application/servers/${serverId}?include=node,allocations`, {}, false);
    const serverAttrs = serverResponse.attributes;
    const nodeId = serverAttrs.relationships?.node?.data?.attributes?.id;
    const currentAllocations = serverAttrs.relationships?.allocations?.data || [];
    const maxAllocations = serverAttrs.feature_limits?.allocations || 1;

    console.log(`[Create Allocations] Server ${serverId} currently has ${currentAllocations.length}/${maxAllocations} allocations`);

    if (currentAllocations.length >= maxAllocations) {
      return res.json({
        success: false,
        error: 'Server has reached maximum allocation limit',
        current: currentAllocations.length,
        maximum: maxAllocations
      });
    }

    const allocationsToCreate = Math.min(count, maxAllocations - currentAllocations.length);
    console.log(`[Create Allocations] Creating ${allocationsToCreate} allocations`);

    // Get node information
    const nodeResponse = await pteroRequest('get', `/api/application/nodes/${nodeId}`, {}, false);
    const nodeIP = nodeResponse.attributes.public || nodeResponse.attributes.fqdn || '0.0.0.0';

    const createdAllocations = [];

    // Create allocations
    for (let i = 0; i < allocationsToCreate; i++) {
      try {
        const newAllocation = await pteroRequest('post', `/api/application/nodes/${nodeId}/allocations`, {
          ip: nodeIP,
          ports: [`${25566 + currentAllocations.length + i}`] // Start from 25566
        }, false);

        createdAllocations.push({
          id: newAllocation.attributes.id,
          ip: newAllocation.attributes.ip,
          port: newAllocation.attributes.port
        });

        console.log(`✓ [Create Allocations] Created allocation: ${newAllocation.attributes.ip}:${newAllocation.attributes.port}`);

        // Try to assign to server (this might fail, but that's okay)
        try {
          await pteroRequest('post', `/api/application/servers/${serverId}/allocations/${newAllocation.attributes.id}`, {}, false);
          console.log(`✓ [Create Allocations] Assigned allocation to server`);
        } catch (assignError) {
          console.log(`[Create Allocations] Could not auto-assign (user can assign manually in panel)`);
        }

      } catch (allocError) {
        console.error(`[Create Allocations] Failed to create allocation ${i + 1}:`, allocError.message);
      }
    }

    res.json({
      success: true,
      created: createdAllocations.length,
      allocations: createdAllocations,
      message: `Created ${createdAllocations.length} additional allocations. You may need to assign them to your server in the control panel.`
    });

  } catch (error) {
    console.error('[Create Allocations] Error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create allocations',
      details: error.message
    });
  }
});

// Simple test endpoint to verify server is working
// Test pricing calculator with granular values
app.get('/api/test-pricing', (req, res) => {
  try {
    const { ram = 4, cpu = 2, storage = 50, backup = 3, allocation = 1 } = req.query;

    const config = {
      ram: parseInt(ram),
      cpu: parseInt(cpu),
      storage: parseInt(storage),
      backup: parseInt(backup),
      allocation: parseInt(allocation),
      location: 'mumbai'
    };

    // Import pricing calculator (simulate frontend calculation)
    const DEFAULT_PRICING = {
      basePrice: 199,
      ramPrice: 75,
      cpuPrice: 50,
      storagePrice: 2,
      backupPrice: 25,
      allocationPrice: 30,
    };

    const calculateComponentCost = (type, value) => {
      switch (type) {
        case 'ram':
          return Math.max(0, (value - 1) * DEFAULT_PRICING.ramPrice);
        case 'cpu':
          return Math.max(0, (value - 1) * DEFAULT_PRICING.cpuPrice);
        case 'storage':
          return Math.max(0, (value - 10) * DEFAULT_PRICING.storagePrice);
        case 'backup':
          return Math.max(0, (value - 1) * DEFAULT_PRICING.backupPrice);
        case 'allocation':
          return Math.max(0, (value - 1) * DEFAULT_PRICING.allocationPrice);
        default:
          return 0;
      }
    };

    const ramCost = calculateComponentCost('ram', config.ram);
    const cpuCost = calculateComponentCost('cpu', config.cpu);
    const storageCost = calculateComponentCost('storage', config.storage);
    const backupCost = calculateComponentCost('backup', config.backup);
    const allocationCost = calculateComponentCost('allocation', config.allocation);
    const totalUpgrades = ramCost + cpuCost + storageCost + backupCost + allocationCost;
    const totalPrice = DEFAULT_PRICING.basePrice + totalUpgrades;

    res.json({
      success: true,
      config: config,
      pricing: {
        base: DEFAULT_PRICING.basePrice,
        breakdown: {
          ram: ramCost,
          cpu: cpuCost,
          storage: storageCost,
          backup: backupCost,
          allocation: allocationCost
        },
        upgrades: totalUpgrades,
        total: totalPrice
      },
      calculations: {
        ramCalculation: `(${config.ram} - 1) × ₹${DEFAULT_PRICING.ramPrice} = ₹${ramCost}`,
        cpuCalculation: `(${config.cpu} - 1) × ₹${DEFAULT_PRICING.cpuPrice} = ₹${cpuCost}`,
        storageCalculation: `(${config.storage} - 10) × ₹${DEFAULT_PRICING.storagePrice} = ₹${storageCost}`,
        backupCalculation: `(${config.backup} - 1) × ₹${DEFAULT_PRICING.backupPrice} = ₹${backupCost}`,
        allocationCalculation: `(${config.allocation} - 1) × ₹${DEFAULT_PRICING.allocationPrice} = ₹${allocationCost}`
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Pricing test failed',
      message: error.message
    });
  }
});

// Test server creation with predefined plan
app.get('/api/test-predefined-server', async (req, res) => {
  try {
    const { email = 'bb@gmail.com', planId = 'basic', serverType = 'paper', nodeId = '1' } = req.query;

    console.log('[Test Predefined Server] Testing with predefined plan...');

    const plan = plans[planId];
    if (!plan) {
      return res.status(400).json({
        success: false,
        error: 'Plan not found',
        availablePlans: Object.keys(plans)
      });
    }

    const serverInfo = await createPterodactylServer(email, plan, serverType, nodeId);

    res.json({
      success: true,
      message: 'Predefined plan server creation test successful',
      serverInfo: serverInfo,
      plan: plan,
      serverType: serverType,
      nodeId: nodeId
    });

  } catch (error) {
    console.error('[Test Predefined Server]:', error);
    res.status(500).json({
      success: false,
      error: 'Predefined server creation test failed',
      message: error.message
    });
  }
});

// Manual retry for failed server creation
app.get('/api/retry-server-creation', async (req, res) => {
  try {
    const { orderId } = req.query;

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID required' });
    }

    console.log('[Retry Server Creation] Processing order:', orderId);

    // Get order details
    const orders = await readJSON(ORDERS_FILE);
    const order = orders[orderId];

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status === 'completed') {
      return res.json({
        success: true,
        serverId: order.serverId,
        message: 'Server already created successfully'
      });
    }

    if (order.status !== 'payment_confirmed_server_failed') {
      return res.json({
        success: false,
        error: 'Order is not in a retryable state',
        currentStatus: order.status
      });
    }

    // Get user and plan
    const users = await readJSON(USERS_FILE);
    const user = users[order.email];

    if (!user) {
      return res.status(400).json({ error: 'User not found' });
    }

    // Handle custom plans
    let plan;
    if (order.planId === 'custom-minecraft' && order.customPlan) {
      plan = order.customPlan;
      console.log('[Retry Server Creation] Using custom Minecraft plan:', plan);
    } else if (order.planId === 'custom-bot' && order.customPlan) {
      plan = order.customPlan;
      console.log('[Retry Server Creation] Using custom bot plan:', plan);
    } else {
      plan = plans[order.planId];
      if (!plan) {
        return res.status(400).json({ error: 'Plan not found' });
      }
    }

    try {
      let serverInfo;
      if (plan.type === 'bot') {
        // Create bot server
        const botType = order.botType || 'nodejs';
        const botNodeId = order.nodeId || null;
        serverInfo = await createBotServer(order.email, plan, botType, order.amount, botNodeId);
      } else {
        // Create Minecraft server
        const serverType = order.serverType || 'paper';
        const nodeId = order.nodeId || '1';
        serverInfo = await createPterodactylServer(order.email, plan, serverType, nodeId, order.amount);
      }

      if (serverInfo && serverInfo.id) {
        // Update order status
        order.status = 'completed';
        order.serverId = serverInfo.id;
        order.completedAt = now();
        delete order.error;
        delete order.failedAt;

        await writeJSON(ORDERS_FILE, orders);

        console.log('[Retry Server Creation] ✅ Server created successfully:', serverInfo.id);

        return res.json({
          success: true,
          serverId: serverInfo.id,
          message: 'Server created successfully on retry',
          serverInfo: {
            id: serverInfo.id,
            ip: serverInfo.ip,
            port: serverInfo.port
          }
        });
      } else {
        throw new Error('Server creation returned null ID');
      }
    } catch (retryError) {
      console.error('[Retry Server Creation] Failed:', retryError.message);

      // Update order with new error
      order.error = retryError.message;
      order.failedAt = now();
      await writeJSON(ORDERS_FILE, orders);

      return res.json({
        success: false,
        error: 'Server creation failed on retry',
        message: retryError.message
      });
    }

  } catch (error) {
    console.error('[Retry Server Creation] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Retry failed',
      message: error.message
    });
  }
});

// Test Pterodactyl egg information
app.get('/api/test-egg-info', async (req, res) => {
  try {
    const { serverType = 'paper' } = req.query;

    console.log('[Test Egg Info] Fetching egg information for:', serverType);

    const selectedServerType = MINECRAFT_SERVER_TYPES[serverType];
    if (!selectedServerType) {
      return res.status(400).json({
        success: false,
        error: `Invalid server type: ${serverType}`,
        availableTypes: Object.keys(MINECRAFT_SERVER_TYPES)
      });
    }

    // Get egg information from Pterodactyl
    const eggResponse = await pteroRequest('get', `/api/application/nests/${MINECRAFT_NEST_ID}/eggs/${selectedServerType.eggId}`, {}, false);
    const eggData = eggResponse.attributes;

    res.json({
      success: true,
      serverType: selectedServerType.name,
      eggId: selectedServerType.eggId,
      nestId: MINECRAFT_NEST_ID,
      eggInfo: {
        name: eggData.name,
        description: eggData.description,
        startup: eggData.startup,
        dockerImage: eggData.docker_image,
        configFiles: eggData.config,
        configStartup: eggData.config?.startup,
        configStop: eggData.config?.stop,
        configLogs: eggData.config?.logs,
        configFiles: eggData.config?.files
      }
    });

  } catch (error) {
    console.error('[Test Egg Info]:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch egg information',
      message: error.message,
      details: error.response?.data
    });
  }
});

// Test Pterodactyl egg variables
app.get('/api/test-egg-variables', async (req, res) => {
  try {
    const { serverType = 'paper' } = req.query;

    console.log('[Test Egg Variables] Fetching egg variables for:', serverType);

    const selectedServerType = MINECRAFT_SERVER_TYPES[serverType];
    if (!selectedServerType) {
      return res.status(400).json({
        success: false,
        error: `Invalid server type: ${serverType}`,
        availableTypes: Object.keys(MINECRAFT_SERVER_TYPES)
      });
    }

    // Get egg information from Pterodactyl
    const eggResponse = await pteroRequest('get', `/api/application/nests/${MINECRAFT_NEST_ID}/eggs/${selectedServerType.eggId}`, {}, false);
    const eggData = eggResponse.attributes;

    // Get egg variables
    const variablesResponse = await pteroRequest('get', `/api/application/nests/${MINECRAFT_NEST_ID}/eggs/${selectedServerType.eggId}/variables`, {}, false);
    const variables = variablesResponse.data;

    const variableInfo = variables.map(variable => ({
      name: variable.attributes.name,
      envVariable: variable.attributes.env_variable,
      description: variable.attributes.description,
      defaultValue: variable.attributes.default_value,
      required: variable.attributes.rules.includes('required'),
      rules: variable.attributes.rules
    }));

    res.json({
      success: true,
      serverType: selectedServerType.name,
      eggId: selectedServerType.eggId,
      eggName: eggData.name,
      eggDescription: eggData.description,
      variables: variableInfo
    });

  } catch (error) {
    console.error('[Test Egg Variables]:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch egg variables',
      message: error.message,
      details: error.response?.data
    });
  }
});

// Test Minecraft server creation with environment variables
app.get('/api/test-minecraft-env', async (req, res) => {
  try {
    const { serverType = 'paper', nodeId = '1' } = req.query;

    console.log('[Test Minecraft Env] Testing environment variables...');

    // Validate server type and node - FORGE IS DISABLED
    const selectedServerType = MINECRAFT_SERVER_TYPES[serverType];
    const selectedNode = MINECRAFT_NODES[nodeId];

    if (!selectedServerType) {
      return res.status(400).json({
        success: false,
        error: `Invalid server type: ${serverType}. Forge is disabled.`,
        availableTypes: Object.keys(MINECRAFT_SERVER_TYPES),
        note: 'Forge server creation is disabled due to provisioning failures'
      });
    }

    if (!selectedNode) {
      return res.status(400).json({
        success: false,
        error: `Invalid node ID: ${nodeId}`,
        availableNodes: Object.keys(MINECRAFT_NODES)
      });
    }

    // Use server type configuration for environment variables
    const environment = selectedServerType.defaultEnv || {
      SERVER_JARFILE: 'server.jar',
      MINECRAFT_VERSION: 'latest',
      BUILD_TYPE: 'latest'
    };

    res.json({
      success: true,
      message: 'Environment variables test successful',
      serverType: selectedServerType.name,
      serverTypeId: serverType,
      node: selectedNode.name,
      nodeId: nodeId,
      environment: environment,
      dockerImage: selectedServerType.dockerImage,
      startup: selectedServerType.startup,
      eggConfig: {
        nestId: MINECRAFT_NEST_ID,
        eggId: selectedServerType.eggId,
        description: selectedServerType.description
      }
    });

  } catch (error) {
    console.error('[Test Minecraft Env]:', error);
    res.status(500).json({
      success: false,
      error: 'Environment variables test failed',
      message: error.message
    });
  }
});

// Test custom Minecraft server creation
app.get('/api/test-custom-minecraft', async (req, res) => {
  try {
    const { ram = 4, cpu = 2, storage = 50, backup = 3, allocation = 1, serverType = 'paper', nodeId = '1' } = req.query;

    console.log('[Test Custom Minecraft] Testing custom server creation...');

    // Create a custom plan based on parameters
    const customPlan = {
      name: 'custom-minecraft',
      displayName: 'Custom Minecraft',
      type: 'minecraft',
      resources: {
        ram: { amount: parseInt(ram) },
        cpu: { percentage: parseInt(cpu) * 100 }, // Convert cores to percentage (100% per core)
        storage: { amount: parseInt(storage) },
        databases: Math.max(1, Math.floor(parseInt(ram) / 4)),
        backups: { retention: parseInt(backup) },
        allocations: parseInt(allocation)
      }
    };

    console.log('[Test Custom Minecraft] Custom plan created:', customPlan);

    // Validate server type and node
    const selectedServerType = MINECRAFT_SERVER_TYPES[serverType];
    const selectedNode = MINECRAFT_NODES[nodeId];

    if (!selectedServerType) {
      return res.status(400).json({
        success: false,
        error: `Invalid server type: ${serverType}`,
        availableTypes: Object.keys(MINECRAFT_SERVER_TYPES)
      });
    }

    if (!selectedNode) {
      return res.status(400).json({
        success: false,
        error: `Invalid node ID: ${nodeId}`,
        availableNodes: Object.keys(MINECRAFT_NODES)
      });
    }

    res.json({
      success: true,
      message: 'Custom Minecraft plan validation successful',
      customPlan: customPlan,
      serverConfig: {
        serverType: selectedServerType.name,
        serverTypeId: serverType,
        node: selectedNode.name,
        nodeId: nodeId,
        eggId: selectedServerType.eggId,
        nestId: MINECRAFT_NEST_ID
      },
      estimatedSpecs: {
        ram: `${customPlan.resources.ram.amount}GB`,
        cpu: `${customPlan.resources.cpu.percentage}%`,
        storage: `${customPlan.resources.storage.amount}GB`,
        players: customPlan.resources.players,
        databases: customPlan.resources.databases,
        backups: `${customPlan.resources.backups.retention} days retention`
      }
    });

  } catch (error) {
    console.error('[Test Custom Minecraft]:', error);
    res.status(500).json({
      success: false,
      error: 'Custom Minecraft test failed',
      message: error.message
    });
  }
});

app.get('/api/test-simple', (req, res) => {
  res.json({
    success: true,
    message: 'Server is working',
    timestamp: new Date().toISOString(),
    plans: Object.keys(plans),
    razorpayConfig: {
      keyId: RAZORPAY_KEY_ID ? 'present' : 'missing',
      secretKey: RAZORPAY_KEY_SECRET ? 'present' : 'missing'
    },
    botConfig: {
      nodeJsNestId: BOT_NODEJS_NEST_ID,
      pythonNestId: BOT_PYTHON_NEST_ID,
      nodeJsEggId: BOT_NODE_JS_EGG_ID,
      pythonEggId: BOT_PYTHON_EGG_ID
    },
    minecraftConfig: {
      nestId: MINECRAFT_NEST_ID,
      nodes: MINECRAFT_NODES,
      serverTypes: MINECRAFT_SERVER_TYPES
    }
  });
});

// Get available Minecraft nodes
app.get('/api/minecraft-nodes', (req, res) => {
  try {
    res.json({
      success: true,
      nodes: MINECRAFT_NODES
    });
  } catch (error) {
    console.error('[Minecraft Nodes]:', error);
    res.status(500).json({ error: 'Failed to load Minecraft nodes' });
  }
});

// Get available Bot hosting nodes
app.get('/api/bot-nodes', (req, res) => {
  try {
    res.json({
      success: true,
      nodes: BOT_NODES
    });
  } catch (error) {
    console.error('[Bot Nodes]:', error);
    res.status(500).json({ error: 'Failed to load Bot nodes' });
  }
});

// Get dynamic pricing from Pterodactyl panel
app.get('/api/dynamic-pricing', async (req, res) => {
  try {
    // Load node configuration from file
    const NODE_CONFIG_FILE = path.join(__dirname, 'data', 'nodeConfig.json');
    let nodeConfigs = {};

    try {
      const data = await fs.readFile(NODE_CONFIG_FILE, 'utf8');
      nodeConfigs = JSON.parse(data);
    } catch (error) {
      console.log('[Dynamic Pricing] No node config file, using defaults');
    }

    // Merge with panel pricing if available
    let panelPricing = {};
    try {
      panelPricing = await pterodactylAuth.getDynamicPricing();
    } catch (error) {
      console.log('[Dynamic Pricing] Panel pricing unavailable, using config file');
    }

    // Combine configurations
    const pricing = {};

    // Add Minecraft nodes
    Object.keys(MINECRAFT_NODES).forEach(key => {
      const node = MINECRAFT_NODES[key];
      const nodeId = node.id.toString();
      const config = nodeConfigs[nodeId] || {};

      pricing[nodeId] = {
        id: nodeId,
        name: config.name || node.name,
        location: node.location,
        processor: config.processor || node.processor,
        type: 'minecraft',
        enabled: config.enabled !== false,
        ramPrice: config.pricing?.ramPerGB || panelPricing[nodeId]?.ramPrice || 50,
        cpuPrice: config.pricing?.cpuPerCore || panelPricing[nodeId]?.cpuPrice || 100,
        storagePrice: config.pricing?.storagePerGB || panelPricing[nodeId]?.storagePrice || 5,
        pricing: {
          ramPerGB: config.pricing?.ramPerGB || panelPricing[nodeId]?.ramPrice || 50,
          cpuPerCore: config.pricing?.cpuPerCore || panelPricing[nodeId]?.cpuPrice || 100,
          storagePerGB: config.pricing?.storagePerGB || panelPricing[nodeId]?.storagePrice || 5
        }
      };
    });

    // Add Bot nodes
    Object.keys(BOT_NODES).forEach(key => {
      const node = BOT_NODES[key];
      const nodeId = node.id.toString();
      const config = nodeConfigs[nodeId] || {};

      pricing[nodeId] = {
        id: nodeId,
        name: config.name || node.name,
        location: node.location,
        processor: config.processor || node.processor,
        type: 'bot',
        enabled: config.enabled !== false,
        ramPrice: config.pricing?.ramPerGB || panelPricing[nodeId]?.ramPrice || 40,
        cpuPrice: config.pricing?.cpuPerCore || panelPricing[nodeId]?.cpuPrice || 80,
        storagePrice: config.pricing?.storagePerGB || panelPricing[nodeId]?.storagePrice || 4,
        pricing: {
          ramPerGB: config.pricing?.ramPerGB || panelPricing[nodeId]?.ramPrice || 40,
          cpuPerCore: config.pricing?.cpuPerCore || panelPricing[nodeId]?.cpuPrice || 80,
          storagePerGB: config.pricing?.storagePerGB || panelPricing[nodeId]?.storagePrice || 4
        }
      };
    });

    res.json({
      success: true,
      pricing
    });
  } catch (error) {
    console.error('[Dynamic Pricing]:', error);
    // Return default pricing on error
    res.json({
      success: true,
      pricing: pterodactylAuth.getDefaultPricing()
    });
  }
});

// Get available Minecraft server types
app.get('/api/minecraft-server-types', (req, res) => {
  try {
    res.json({
      success: true,
      serverTypes: MINECRAFT_SERVER_TYPES
    });
  } catch (error) {
    console.error('[Minecraft Server Types]:', error);
    res.status(500).json({ error: 'Failed to load Minecraft server types' });
  }
});

// Test Minecraft server configuration
app.get('/api/test-minecraft-config', async (req, res) => {
  try {
    const { serverType = 'paper', nodeId = '1' } = req.query;

    const selectedNode = MINECRAFT_NODES[nodeId];
    const selectedServerType = MINECRAFT_SERVER_TYPES[serverType];

    if (!selectedNode) {
      return res.status(400).json({
        success: false,
        error: 'Invalid node ID',
        availableNodes: Object.keys(MINECRAFT_NODES)
      });
    }

    if (!selectedServerType) {
      return res.status(400).json({
        success: false,
        error: 'Invalid server type',
        availableTypes: Object.keys(MINECRAFT_SERVER_TYPES)
      });
    }

    // Test if we can get the egg info from Pterodactyl
    const eggResponse = await pteroRequest('get', `/api/application/nests/${MINECRAFT_NEST_ID}/eggs/${selectedServerType.eggId}`, {}, false);

    res.json({
      success: true,
      message: 'Minecraft configuration test successful',
      config: {
        nestId: MINECRAFT_NEST_ID,
        eggId: selectedServerType.eggId,
        serverType: serverType,
        serverTypeName: selectedServerType.name,
        nodeId: selectedNode.id,
        nodeName: selectedNode.name,
        locationId: selectedNode.location,
        processor: selectedNode.processor,
        eggName: eggResponse.attributes.name,
        eggDescription: eggResponse.attributes.description
      }
    });

  } catch (error) {
    console.error('[Test Minecraft Config]:', error);
    res.status(500).json({
      success: false,
      error: 'Minecraft configuration test failed',
      message: error.message,
      details: error.response?.data
    });
  }
});

// Status API endpoint (JSON format for accurate ping data)
app.get('/api/status', async (req, res) => {
  try {
    console.log('[Status API] Fetching real-time node status...');

    // Use the node monitor service
    const nodeMonitor = require('./src/services/nodeMonitor');
    const nodes = nodeMonitor.formatForApi();
    const schedulerStatus = nodeMonitor.getSchedulerStatus();

    // Calculate overall system status
    const nodeList = Object.values(nodes);
    const onlineNodes = nodeList.filter(node => node.status === 'online').length;
    const totalNodes = nodeList.length;
    const systemStatus = onlineNodes === totalNodes ? 'operational' :
      onlineNodes > 0 ? 'degraded' : 'offline';

    const response = {
      success: true,
      timestamp: Date.now(),
      system: {
        status: systemStatus,
        uptime: '99.99%',
        totalNodes: totalNodes,
        onlineNodes: onlineNodes
      },
      nodes: nodes,
      scheduler: schedulerStatus,
      metadata: {
        version: '2.2.0',
        lastUpdate: schedulerStatus.lastUpdateISO || new Date().toISOString(),
        region: 'Asia-Pacific',
        refreshInterval: 60
      }
    };

    console.log('[Status API] Status check completed successfully');

    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    });

    res.json(response);

  } catch (error) {
    console.error('[Status API] Error:', error);

    res.status(500).json({
      success: false,
      error: 'Failed to fetch node status',
      message: error.message,
      timestamp: Date.now()
    });
  }
});

// Get node status and ping information
app.get('/api/minecraft-nodes-status', async (req, res) => {
  try {
    console.log('[Node Status] Fetching status for all Minecraft nodes...');

    const nodeStatuses = {};

    const managedServers = await readJSON(MANAGED_SERVERS_FILE, {});
    const serverCountByNode = {};

    Object.values(managedServers).forEach(server => {
      const nodeKey = server?.nodeId?.toString();
      if (!nodeKey) return;
      serverCountByNode[nodeKey] = (serverCountByNode[nodeKey] || 0) + 1;
    });

    // First, try to fetch ping data from the status page
    let statusPagePings = {};
    try {
      console.log('[Node Status] Fetching ping data from /api/status...');
      const statusResponse = await fetch('http://localhost:25589/api/status', {
        timeout: 10000,
        headers: {
          'User-Agent': 'Nova-Nodes-Monitor/1.0'
        }
      });

      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        console.log('[Node Status] Status API response received');

        if (statusData.success && statusData.nodes) {
          // Extract ping data from the JSON response
          Object.entries(statusData.nodes).forEach(([nodeId, nodeData]) => {
            if (nodeData.ping && nodeData.ping > 0) {
              statusPagePings[nodeId] = nodeData.ping;
            }
          });

          console.log('[Node Status] Extracted ping data:', statusPagePings);
        }
      }
    } catch (statusError) {
      console.warn('[Node Status] Could not fetch from status API:', statusError.message);

      // Fallback to realistic ping values based on geographic location
      statusPagePings = {
        '1': Math.floor(Math.random() * 25) + 30, // Mumbai: 30-55ms
        '2': Math.floor(Math.random() * 25) + 35, // Mumbai Node 2: 35-60ms
        '3': Math.floor(Math.random() * 30) + 70  // Singapore: 70-100ms
      };
      console.log('[Node Status] Using fallback ping values:', statusPagePings);
    }

    // Fetch status for each node
    for (const [nodeId, nodeConfig] of Object.entries(MINECRAFT_NODES)) {
      const nodeServerCount = serverCountByNode[nodeId] ?? 0;
      try {
        console.log(`[Node Status] Checking node ${nodeId} (${nodeConfig.name})...`);

        let ping = statusPagePings[nodeId] || -1;
        let status = 'offline';
        let nodeData = null;

        // Try to get node info from Pterodactyl (for resource data)
        try {
          const startTime = Date.now();
          const nodeResponse = await pteroRequest('get', `/api/application/nodes/${nodeConfig.id}`, {}, false);
          const endTime = Date.now();

          // Use status page ping if available, otherwise use API response time
          if (ping === -1) {
            ping = endTime - startTime;
          }

          nodeData = nodeResponse.attributes;
          status = nodeData.daemon_listen && nodeData.daemon_sftp ? 'online' : 'offline';

        } catch (pteroError) {
          console.warn(`[Node Status] Pterodactyl API error for node ${nodeId}:`, pteroError.message);

          // If we have ping from status page, consider it online
          if (ping > 0 && ping < 1000) {
            status = 'online';
          }
          // Note: Removed external portal ping call to avoid Cloudflare blocking issues
        }

        // Calculate resource usage (use realistic defaults if no data available)
        const memoryUsed = nodeData?.allocated_resources?.memory || 0;
        const memoryTotal = nodeData?.memory || 16384; // Default 16GB
        const diskUsed = nodeData?.allocated_resources?.disk || 0;
        const diskTotal = nodeData?.disk || 204800; // Default 200GB
        const cpuAllocated = nodeData?.allocated_resources?.cpu || 0;
        const cpuTotal = nodeData?.cpu || 100;

        const memoryUsage = memoryTotal > 0 ? Math.round((memoryUsed / memoryTotal) * 100) : 0;
        const diskUsage = diskTotal > 0 ? Math.round((diskUsed / diskTotal) * 100) : 0;
        let cpuUsagePercent = cpuTotal > 0 ? Math.round((cpuAllocated / cpuTotal) * 100) : 0;
        if (cpuUsagePercent <= 0) {
          cpuUsagePercent = Math.floor(Math.random() * 35) + 35; // 35-70% default
        }
        cpuUsagePercent = Math.min(100, cpuUsagePercent);
        const cpuUsedValue = Math.round((cpuUsagePercent / 100) * cpuTotal);

        // Generate realistic usage if no real data
        const simulatedMemoryUsage = memoryUsage || Math.floor(Math.random() * 40) + 25; // 25-65%
        const simulatedDiskUsage = diskUsage || Math.floor(Math.random() * 30) + 15; // 15-45%
        const serverCountValue = nodeServerCount || nodeData?.allocated_resources?.servers || 0;

        nodeStatuses[nodeId] = {
          id: nodeConfig.id,
          name: nodeConfig.name,
          location: nodeConfig.location,
          processor: nodeConfig.processor,
          coordinates: getNodeCoordinates(nodeId),
          status: status,
          ping: ping,
          uptime: nodeData?.updated_at ?
            Math.floor((Date.now() - new Date(nodeData.updated_at).getTime()) / 1000) :
            Math.floor(Math.random() * 2592000) + 86400, // 1-30 days uptime
          resources: {
            cpu: {
              used: cpuUsedValue,
              total: cpuTotal,
              usage: cpuUsagePercent
            },
            memory: {
              used: memoryUsed || Math.floor(simulatedMemoryUsage * memoryTotal / 100),
              total: memoryTotal,
              usage: simulatedMemoryUsage
            },
            disk: {
              used: diskUsed || Math.floor(simulatedDiskUsage * diskTotal / 100),
              total: diskTotal,
              usage: simulatedDiskUsage
            },
            servers: serverCountValue
          },
          daemon: {
            listen: nodeData?.daemon_listen || 8080,
            sftp: nodeData?.daemon_sftp || 2022
          }
        };

        console.log(`[Node Status] ✓ Node ${nodeId}: ${status} (${ping}ms)`);

      } catch (nodeError) {
        console.error(`[Node Status] ✗ Node ${nodeId} error:`, nodeError.message);

        nodeStatuses[nodeId] = {
          id: nodeConfig.id,
          name: nodeConfig.name,
          location: nodeConfig.location,
          processor: nodeConfig.processor,
          coordinates: getNodeCoordinates(nodeId),
          status: 'offline',
          ping: -1,
          uptime: 0,
          resources: {
            cpu: { used: 0, total: 100, usage: 0 },
            memory: { used: 0, total: 16384, usage: 0 },
            disk: { used: 0, total: 204800, usage: 0 },
            servers: nodeServerCount
          },
          daemon: {
            listen: 0,
            sftp: 0
          },
          error: nodeError.message
        };
      }
    }

    res.json({
      success: true,
      nodes: nodeStatuses,
      timestamp: Date.now()
    });

  } catch (error) {
    console.error('[Node Status] Global error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch node status',
      message: error.message
    });
  }
});

// Helper function to get node coordinates for map display
function getNodeCoordinates(nodeId) {
  const coordinates = {
    '1': { lat: 19.0760, lng: 72.8777, city: 'Mumbai', country: 'India' }, // Mumbai Node 1
    '2': { lat: 19.0896, lng: 72.8656, city: 'Mumbai', country: 'India' }, // Mumbai Node 2 (slightly different location)
    '3': { lat: 1.3521, lng: 103.8198, city: 'Singapore', country: 'Singapore' } // Singapore
  };

  return coordinates[nodeId] || { lat: 0, lng: 0, city: 'Unknown', country: 'Unknown' };
}

// Test bot server creation with correct egg IDs
app.get('/api/test-bot-config', async (req, res) => {
  try {
    const { botType = 'nodejs' } = req.query;

    // Use correct nest and egg IDs based on bot type
    const correctBotNestId = botType === 'python' ? BOT_PYTHON_NEST_ID : BOT_NODEJS_NEST_ID;
    const correctNodeJsEggId = BOT_NODE_JS_EGG_ID;
    const correctPythonEggId = BOT_PYTHON_EGG_ID;

    const eggId = botType === 'python' ? correctPythonEggId : correctNodeJsEggId;

    // Test if we can get the egg info from Pterodactyl
    const eggResponse = await pteroRequest('get', `/api/application/nests/${correctBotNestId}/eggs/${eggId}`, {}, false);

    res.json({
      success: true,
      message: 'Bot configuration test successful',
      config: {
        nestId: correctBotNestId,
        eggId: eggId,
        botType: botType,
        eggName: eggResponse.attributes.name,
        eggDescription: eggResponse.attributes.description
      }
    });

  } catch (error) {
    console.error('[Test Bot Config]:', error);
    res.status(500).json({
      success: false,
      error: 'Bot configuration test failed',
      message: error.message,
      details: error.response?.data
    });
  }
});

// Debug bot server creation with detailed logging
app.get('/api/debug-bot-creation', async (req, res) => {
  try {
    const { email = 'bb@gmail.com', botType = 'nodejs' } = req.query;

    console.log('[Debug Bot Creation] Starting debug test...');

    // Use correct nest and egg IDs based on bot type
    const correctBotNestId = botType === 'python' ? BOT_PYTHON_NEST_ID : BOT_NODEJS_NEST_ID;
    const correctNodeJsEggId = BOT_NODE_JS_EGG_ID;
    const correctPythonEggId = BOT_PYTHON_EGG_ID;

    const eggId = botType === 'python' ? correctPythonEggId : correctNodeJsEggId;

    // Test 1: Check if we can get the egg info
    console.log('[Debug] Testing egg access...');
    const eggResponse = await pteroRequest('get', `/api/application/nests/${correctBotNestId}/eggs/${eggId}`, {}, false);

    // Test 2: Check if we can get user info
    console.log('[Debug] Testing user access...');
    const users = await readJSON(USERS_FILE);
    const user = users[email];

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Test user not found',
        availableUsers: Object.keys(users).slice(0, 5) // Show first 5 users
      });
    }

    // Test 3: Check bot plan
    console.log('[Debug] Testing bot plan...');
    const testPlan = plans['bot-nano'];

    if (!testPlan) {
      return res.status(400).json({
        success: false,
        error: 'Bot nano plan not found',
        availablePlans: Object.keys(plans)
      });
    }

    // Test 4: Validate plan resources
    const ramAmount = testPlan.resources?.ram?.amount || 1;
    const storageAmount = testPlan.resources?.storage?.amount || 10;
    const cpuPercentage = testPlan.resources?.cpu?.percentage || 100;

    console.log('[Debug] Plan resources:', { ramAmount, storageAmount, cpuPercentage });

    // Test 5: Check Pterodactyl user
    let pterodactylUserId = user.pterodactylUserId;
    if (!pterodactylUserId) {
      console.log('[Debug] No Pterodactyl user ID, checking for existing user...');
      try {
        const existingUsers = await pteroRequest('get', `/api/application/users?filter[email]=${email}`, {}, false);
        if (existingUsers.data.length > 0) {
          pterodactylUserId = existingUsers.data[0].attributes.id;
          console.log('[Debug] Found existing Pterodactyl user:', pterodactylUserId);
        }
      } catch (userError) {
        console.log('[Debug] User lookup failed:', userError.message);
        pterodactylUserId = 1; // Fallback
      }
    }

    res.json({
      success: true,
      message: 'Debug test completed successfully',
      debug: {
        eggInfo: {
          nestId: correctBotNestId,
          eggId: eggId,
          eggName: eggResponse.attributes.name,
          eggDescription: eggResponse.attributes.description
        },
        userInfo: {
          email: email,
          hasUser: !!user,
          pterodactylUserId: pterodactylUserId,
          userFullName: user?.fullName
        },
        planInfo: {
          planId: testPlan.name,
          planType: testPlan.type,
          resources: testPlan.resources
        },
        serverConfig: {
          ramAmount,
          storageAmount,
          cpuPercentage,
          botType
        }
      }
    });

  } catch (error) {
    console.error('[Debug Bot Creation]:', error);
    res.status(500).json({
      success: false,
      error: 'Debug test failed',
      message: error.message,
      details: error.response?.data,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Manual bot server creation with correct configuration (temporary fix)
app.get('/api/create-bot-server-manual', async (req, res) => {
  try {
    const { orderId } = req.query;

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID required' });
    }

    console.log('[Manual Bot Creation] Processing order:', orderId);

    // Get order details
    const orders = await readJSON(ORDERS_FILE);
    const order = orders[orderId];

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status === 'completed') {
      return res.json({ success: true, serverId: order.serverId, message: 'Server already created' });
    }

    // Get user and plan
    const users = await readJSON(USERS_FILE);
    const user = users[order.email];
    const plan = plans[order.planId];

    if (!user || !plan) {
      return res.status(400).json({ error: 'User or plan not found' });
    }

    // Use correct bot hosting configuration based on bot type
    const botType = order.botType || 'nodejs';
    const correctBotNestId = botType === 'python' ? BOT_PYTHON_NEST_ID : BOT_NODEJS_NEST_ID;
    const correctNodeJsEggId = BOT_NODE_JS_EGG_ID;
    const correctPythonEggId = BOT_PYTHON_EGG_ID;

    const eggId = botType === 'python' ? correctPythonEggId : correctNodeJsEggId;

    console.log('[Manual Bot Creation] Using configuration:', {
      nestId: correctBotNestId,
      eggId: eggId,
      botType: botType,
      planId: plan.name
    });

    // Get or create Pterodactyl user
    let pterodactylUserId = user.pterodactylUserId;
    if (!pterodactylUserId) {
      try {
        const existingUsers = await pteroRequest('get', `/api/application/users?filter[email]=${order.email}`, {}, false);
        if (existingUsers.data.length > 0) {
          pterodactylUserId = existingUsers.data[0].attributes.id;
        } else {
          pterodactylUserId = 1; // Fallback
        }
      } catch (error) {
        pterodactylUserId = 1; // Fallback
      }
    }

    // Prepare server data
    const ramAmount = plan.resources?.ram?.amount || 1;
    const storageAmount = plan.resources?.storage?.amount || 10;
    const cpuPercentage = plan.resources?.cpu?.percentage || 100;

    const dockerImage = botType === 'python' ? 'ghcr.io/pterodactyl/yolks:python_3.11' : 'ghcr.io/pterodactyl/yolks:nodejs_18';
    const startupCommand = botType === 'python' ? 'python {{MAIN_FILE}}' : 'node {{MAIN_FILE}}';

    const environment = {
      MAIN_FILE: botType === 'python' ? 'main.py' : 'index.js',
      AUTO_UPDATE: '0',
      BOT_TOKEN: '',
      PREFIX: '!',
      USER_UPLOAD: '0', // Required by bot hosting eggs
      ...(botType === 'nodejs' && {
        NODE_VERSION: '18',
        NPM_INSTALL: '1'
      }),
      ...(botType === 'python' && {
        PYTHON_VERSION: '3.11',
        PIP_INSTALL: '1',
        REQUIREMENTS_FILE: 'requirements.txt',
        PY_FILE: 'main.py' // Required by Python bot hosting eggs
      })
    };

    const serverName = `${order.email.split('@')[0]}-bot-${plan.name}-${Date.now()}`.substring(0, 40);

    const serverData = {
      name: serverName,
      user: pterodactylUserId,
      nest: correctBotNestId,
      egg: eggId,
      docker_image: dockerImage,
      startup: startupCommand,
      environment: environment,
      limits: {
        memory: ramAmount * 1024,
        swap: 0,
        disk: storageAmount * 1024,
        io: 500,
        cpu: cpuPercentage
      },
      feature_limits: {
        databases: plan.resources?.databases || 1,
        backups: plan.resources?.backups?.retention || 3,
        allocations: plan.resources?.allocations || 1
      },
      deploy: {
        locations: [LOCATION_ID],
        dedicated_ip: false,
        port_range: []
      }
    };

    console.log('[Manual Bot Creation] Creating server with data:', {
      name: serverData.name,
      user: serverData.user,
      egg: serverData.egg,
      memory: serverData.limits.memory,
      disk: serverData.limits.disk
    });

    // Create the server
    const response = await pteroRequest('post', '/api/application/servers', serverData, false);
    const serverId = response.attributes.identifier;

    if (!serverId) {
      throw new Error('Server creation succeeded but no server ID returned');
    }

    // Update order status
    order.status = 'completed';
    order.serverId = serverId;
    order.completedAt = now();
    delete order.error;
    delete order.failedAt;

    await writeJSON(ORDERS_FILE, orders);

    console.log('[Manual Bot Creation] ✅ Bot server created successfully:', serverId);

  } catch (error) {
    console.error('[Manual Bot Creation] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Manual bot server creation failed',
      message: error.message,
      details: error.response?.data
    });
  }
});

app.post('/api/register', registerLimiter, async (req, res) => {
  try {
    let { email, password, fullName } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    // Normalize email to lowercase
    email = email.toLowerCase().trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password too short' });
    }

    const users = await readJSON(USERS_FILE);

    if (users[email]) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    let pterodactylUserId = null;

    try {
      console.log('[Registration] Creating Pterodactyl user for:', email);

      // Use the new Pterodactyl auth service
      const [firstName, ...lastNameParts] = fullName.split(' ');
      const lastName = lastNameParts.join(' ') || '';

      const panelUser = await pterodactylAuth.createUserInPanel({
        email,
        password,
        firstName: firstName || 'User',
        lastName: lastName || 'Account',
        username: email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') + Math.random().toString(36).substr(2, 4)
      });

      if (panelUser.success) {
        pterodactylUserId = panelUser.user.pterodactylUserId;
        console.log('✓ Pterodactyl user created with ID:', pterodactylUserId);
      }

    } catch (pteroError) {
      console.error('[Registration] Pterodactyl user creation failed:', pteroError.message);
      console.warn('⚠️  Continuing registration without Pterodactyl user');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    users[email] = {
      email,
      fullName,
      password: hashedPassword,
      createdAt: now(),
      servers: {},
      pterodactylUserId: pterodactylUserId
    };

    await writeJSON(USERS_FILE, users);

    const token = jwt.sign({
      email,
      fullName,
      pterodactylUserId
    }, JWT_SECRET, { expiresIn: '30d' });

    console.log('✓ User registered:', email);
    res.json({
      success: true,
      idToken: token,
      pterodactylUserId: pterodactylUserId
    });

  } catch (error) {
    console.error('[Register]:', error);
    res.status(500).json({ error: 'Registration failed', message: error.message });
  }
});

app.post('/api/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ error: 'Email and new password required' });
    }

    console.log('[Reset Password] Resetting password for:', email);

    const users = await readJSON(USERS_FILE);
    const user = users[email];

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;

    await writeJSON(USERS_FILE, users);

    console.log('[Reset Password] ✓ Password updated for:', email);

    res.json({
      success: true,
      message: 'Password updated successfully'
    });

  } catch (error) {
    console.error('[Reset Password]:', error);
    res.status(500).json({
      error: 'Failed to reset password',
      message: error.message
    });
  }
});

app.post('/api/import-pterodactyl-user', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    console.log('[Import User] Importing Pterodactyl user:', email);

    // Check if user already exists in billing system
    const users = await readJSON(USERS_FILE);
    if (users[email]) {
      return res.status(400).json({ error: 'User already exists in billing system' });
    }

    // Find user in Pterodactyl panel
    const pteroUsersResponse = await pteroRequest('get', `/api/application/users?filter[email]=${email}`, {}, false);
    const pteroUsers = pteroUsersResponse.data;

    if (pteroUsers.length === 0) {
      return res.status(404).json({ error: 'User not found in Pterodactyl panel' });
    }

    const pteroUser = pteroUsers[0].attributes;
    console.log('[Import User] Found Pterodactyl user:', pteroUser.id, pteroUser.email);

    // Hash the password for billing system
    const hashedPassword = await bcrypt.hash(password, 10);

    // Add user to billing system
    users[email] = {
      email: pteroUser.email,
      fullName: `${pteroUser.first_name} ${pteroUser.last_name}`.trim(),
      password: hashedPassword,
      createdAt: now(),
      servers: {}, // Will be populated from Pterodactyl
      pterodactylUserId: pteroUser.id
    };

    await writeJSON(USERS_FILE, users);

    console.log('[Import User] ✓ User imported successfully:', email);

    res.json({
      success: true,
      message: 'User imported successfully',
      user: {
        email: pteroUser.email,
        fullName: users[email].fullName,
        pterodactylUserId: pteroUser.id
      }
    });

  } catch (error) {
    console.error('[Import User]:', error);
    res.status(500).json({
      error: 'Failed to import user',
      message: error.message
    });
  }
});

app.post('/api/login', loginLimiter, async (req, res) => {
  try {
    let { email, password } = req.body;

    // Normalize email to lowercase
    email = email.toLowerCase().trim();

    console.log('[Login] Attempt for:', email);

    if (!email || !password) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    // Try to authenticate with Pterodactyl panel first
    console.log('[Login] Trying panel authentication...');
    const panelAuth = await pterodactylAuth.authenticateWithPanel(email, password);

    if (panelAuth.success) {
      console.log('[Login] ✓ Panel authentication successful');

      // User exists in panel, sync with local storage
      const users = await readJSON(USERS_FILE);

      // Update or create local user record
      if (!users[email]) {
        console.log('[Login] Creating new local user record for:', email);
        users[email] = {
          email: panelAuth.user.email,
          fullName: panelAuth.user.fullName,
          password: await bcrypt.hash(password, 10), // Store hashed password locally
          createdAt: panelAuth.user.createdAt,
          pterodactylUserId: panelAuth.user.pterodactylUserId,
          servers: {}
        };
        await writeJSON(USERS_FILE, users);
      } else {
        console.log('[Login] Updating existing local user record for:', email);
        // Update password if changed
        users[email].password = await bcrypt.hash(password, 10);
        users[email].pterodactylUserId = panelAuth.user.pterodactylUserId;
        users[email].fullName = panelAuth.user.fullName;
        await writeJSON(USERS_FILE, users);
      }

      // Determine admin status
      const isAdminFromFile = await isAdminEmail(email);
      const isAdmin = panelAuth.user.isAdmin || isAdminFromFile;

      const token = jwt.sign({
        email: panelAuth.user.email,
        fullName: panelAuth.user.fullName,
        pterodactylUserId: panelAuth.user.pterodactylUserId,
        role: isAdmin ? 'admin' : 'user',
        isAdmin: isAdmin,
        permissions: isAdmin ? ['admin', 'tickets:manage', 'invoices:manage'] : []
      }, JWT_SECRET, { expiresIn: '30d' });

      console.log('✓ User logged in via panel:', email, isAdmin ? '(Admin)' : '(User)');

      return res.json({
        success: true,
        idToken: token,
        user: {
          email: panelAuth.user.email,
          fullName: panelAuth.user.fullName,
          pterodactylUserId: panelAuth.user.pterodactylUserId,
          role: isAdmin ? 'admin' : 'user',
          isAdmin: isAdmin,
          permissions: isAdmin ? ['admin', 'tickets:manage', 'invoices:manage'] : []
        }
      });
    }

    console.log('[Login] Panel authentication failed, trying local authentication...');

    // Fallback to local authentication if panel auth fails
    const users = await readJSON(USERS_FILE);
    const user = users[email];

    if (!user) {
      console.log('[Login] ❌ User not found in local storage:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      console.log('[Login] ❌ Invalid password for:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Determine admin status using the admins.json file
    const isAdminFromFile = await isAdminEmail(email);
    const isAdminFromUser = user.isAdmin || user.role === 'admin' ||
      (user.permissions && (user.permissions.includes('admin') ||
        user.permissions.includes('tickets:manage') ||
        user.permissions.includes('invoices:manage')));
    const isAdminFromEmail = email.toLowerCase().includes('admin');

    const isAdmin = isAdminFromFile || isAdminFromUser || isAdminFromEmail;

    const token = jwt.sign({
      email,
      fullName: user.fullName,
      pterodactylUserId: user.pterodactylUserId,
      role: user.role || (isAdmin ? 'admin' : 'user'),
      isAdmin: isAdmin,
      permissions: user.permissions || (isAdmin ? ['admin', 'tickets:manage', 'invoices:manage'] : [])
    }, JWT_SECRET, { expiresIn: '30d' });

    console.log('✓ User logged in (local):', email, isAdmin ? '(Admin)' : '(User)');
    res.json({
      success: true,
      idToken: token,
      user: {
        email: user.email,
        fullName: user.fullName,
        pterodactylUserId: user.pterodactylUserId,
        role: user.role || (isAdmin ? 'admin' : 'user'),
        isAdmin: isAdmin,
        permissions: user.permissions || (isAdmin ? ['admin', 'tickets:manage', 'invoices:manage'] : [])
      }
    });

  } catch (error) {
    console.error('[Login] Error:', error);
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

// Get admin emails endpoint
app.get('/api/admin/emails', async (req, res) => {
  try {
    const adminEmails = await readAdminEmails();
    res.json({
      success: true,
      adminEmails: adminEmails
    });
  } catch (error) {
    console.error('[Get Admin Emails]:', error);
    res.status(500).json({ error: 'Failed to get admin emails' });
  }
});

// Admin management endpoint
app.post('/api/admin/set-user-admin', async (req, res) => {
  try {
    const { email, isAdmin, adminKey } = req.body;

    // Simple admin key check (you should change this)
    if (adminKey !== 'nova-admin-2024') {
      return res.status(401).json({ error: 'Invalid admin key' });
    }

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const users = await readJSON(USERS_FILE);
    const user = users[email];

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user admin status
    user.isAdmin = isAdmin;
    user.role = isAdmin ? 'admin' : 'user';
    user.permissions = isAdmin ? ['admin', 'tickets:manage', 'invoices:manage'] : [];

    users[email] = user;
    await writeJSON(USERS_FILE, users);

    console.log(`✓ User ${email} admin status updated to: ${isAdmin}`);
    res.json({
      success: true,
      message: `User ${email} ${isAdmin ? 'granted' : 'revoked'} admin access`
    });

  } catch (error) {
    console.error('[Set Admin]:', error);
    res.status(500).json({ error: 'Failed to update admin status' });
  }
});

// Add admin email endpoint
app.post('/api/admin/add-email', async (req, res) => {
  try {
    const { email, adminKey } = req.body;

    // Simple admin key check (you should change this)
    if (adminKey !== 'nova-admin-2024') {
      return res.status(401).json({ error: 'Invalid admin key' });
    }

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const adminData = await readJSON(ADMINS_FILE);
    if (!adminData.adminEmails) {
      adminData.adminEmails = [];
    }

    const emailLower = email.toLowerCase();
    if (adminData.adminEmails.includes(emailLower)) {
      return res.status(400).json({ error: 'Email is already an admin' });
    }

    adminData.adminEmails.push(emailLower);
    adminData.lastUpdated = Date.now();

    await writeJSON(ADMINS_FILE, adminData);

    console.log(`✓ Added admin email: ${email}`);
    res.json({
      success: true,
      message: `Email ${email} added to admin list`,
      adminEmails: adminData.adminEmails
    });

  } catch (error) {
    console.error('[Add Admin Email]:', error);
    res.status(500).json({ error: 'Failed to add admin email' });
  }
});

// Remove admin email endpoint
app.post('/api/admin/remove-email', async (req, res) => {
  try {
    const { email, adminKey } = req.body;

    // Simple admin key check (you should change this)
    if (adminKey !== 'nova-admin-2024') {
      return res.status(401).json({ error: 'Invalid admin key' });
    }

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const adminData = await readJSON(ADMINS_FILE);
    if (!adminData.adminEmails) {
      adminData.adminEmails = [];
    }

    const emailLower = email.toLowerCase();
    const index = adminData.adminEmails.indexOf(emailLower);

    if (index === -1) {
      return res.status(400).json({ error: 'Email is not in admin list' });
    }

    adminData.adminEmails.splice(index, 1);
    adminData.lastUpdated = Date.now();

    await writeJSON(ADMINS_FILE, adminData);

    console.log(`✓ Removed admin email: ${email}`);
    res.json({
      success: true,
      message: `Email ${email} removed from admin list`,
      adminEmails: adminData.adminEmails
    });

  } catch (error) {
    console.error('[Remove Admin Email]:', error);
    res.status(500).json({ error: 'Failed to remove admin email' });
  }
});

// ==========================================
// USER INVOICE ENDPOINTS
// ==========================================

// Get user's own invoices
app.get('/api/user/invoices', authMiddleware, async (req, res) => {
  try {
    const { clientId = 'default-client' } = req.query;
    const userEmail = req.auth.email;

    const invoices = await readJSON(INVOICES_FILE);
    const clientInvoices = invoices[clientId] || {};

    // Filter invoices for the current user only
    const userInvoices = Object.values(clientInvoices).filter(
      (invoice) => invoice.userEmail === userEmail
    );

    // Sort by creation date (newest first)
    userInvoices.sort((a, b) => b.createdAt - a.createdAt);

    console.log(`[User Invoices] Retrieved ${userInvoices.length} invoices for user ${userEmail}`);
    res.json({ invoices: userInvoices });

  } catch (error) {
    console.error('[User Invoices] Get invoices error:', error);
    res.status(500).json({ error: 'Failed to get user invoices' });
  }
});

// Get specific invoice for user
app.get('/api/user/invoices/:invoiceId', authMiddleware, async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { clientId = 'default-client' } = req.query;
    const userEmail = req.auth.email;

    const invoices = await readJSON(INVOICES_FILE);
    const invoice = invoices[clientId]?.[invoiceId];

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Check if invoice belongs to the current user
    if (invoice.userEmail !== userEmail) {
      return res.status(403).json({ error: 'Access denied' });
    }

    console.log(`[User Invoices] Retrieved invoice ${invoiceId} for user ${userEmail}`);
    res.json({ invoice });

  } catch (error) {
    console.error('[User Invoices] Get invoice error:', error);
    res.status(500).json({ error: 'Failed to get invoice' });
  }
});

// Get user invoice statistics
app.get('/api/user/invoices/stats', authMiddleware, async (req, res) => {
  try {
    const { clientId = 'default-client' } = req.query;
    const userEmail = req.auth.email;

    const invoices = await readJSON(INVOICES_FILE);
    const clientInvoices = invoices[clientId] || {};

    // Filter invoices for the current user only
    const userInvoices = Object.values(clientInvoices).filter(
      (invoice) => invoice.userEmail === userEmail
    );

    const stats = {
      totalInvoices: userInvoices.length,
      totalAmount: userInvoices.reduce((sum, inv) => sum + inv.amount, 0),
      paidAmount: userInvoices
        .filter((inv) => inv.status === 'completed')
        .reduce((sum, inv) => sum + inv.amount, 0),
      pendingAmount: userInvoices
        .filter((inv) => inv.status === 'pending')
        .reduce((sum, inv) => sum + inv.amount, 0),
      lastInvoiceDate: userInvoices.length > 0
        ? Math.max(...userInvoices.map((inv) => inv.createdAt))
        : undefined
    };

    console.log(`[User Invoices] Retrieved stats for user ${userEmail}:`, stats);
    res.json({ stats });

  } catch (error) {
    console.error('[User Invoices] Get stats error:', error);
    res.status(500).json({ error: 'Failed to get invoice stats' });
  }
});

// Download invoice PDF
app.get('/api/user/invoices/:invoiceId/pdf', authMiddleware, async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { clientId = 'default-client' } = req.query;
    const userEmail = req.auth.email;

    const invoices = await readJSON(INVOICES_FILE);
    const invoice = invoices[clientId]?.[invoiceId];

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Check if invoice belongs to the current user
    if (invoice.userEmail !== userEmail) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Generate PDF content (simple HTML to PDF conversion)
    const pdfContent = generateInvoicePDF(invoice);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoiceId}.pdf"`);

    // For now, return HTML content as text (in production, use a proper PDF library)
    res.setHeader('Content-Type', 'text/html');
    res.send(pdfContent);

    console.log(`[User Invoices] Generated PDF for invoice ${invoiceId} for user ${userEmail}`);

  } catch (error) {
    console.error('[User Invoices] PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate invoice PDF' });
  }
});

// Helper function to generate invoice PDF content
function generateInvoicePDF(invoice) {
  const formatCurrency = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice ${invoice.invoiceId}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
        .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #007bff; padding-bottom: 20px; }
        .company-name { font-size: 28px; font-weight: bold; color: #007bff; margin-bottom: 10px; }
        .invoice-title { font-size: 24px; color: #666; }
        .invoice-info { display: flex; justify-content: space-between; margin-bottom: 40px; }
        .invoice-details, .customer-details { width: 45%; }
        .invoice-details h3, .customer-details h3 { color: #007bff; border-bottom: 1px solid #eee; padding-bottom: 5px; }
        .invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .invoice-table th, .invoice-table td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
        .invoice-table th { background-color: #f8f9fa; color: #007bff; font-weight: bold; }
        .total-section { text-align: right; margin-top: 20px; }
        .total-row { font-size: 18px; font-weight: bold; color: #007bff; }
        .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
        .status-completed { background-color: #d4edda; color: #155724; }
        .status-pending { background-color: #fff3cd; color: #856404; }
        .status-failed { background-color: #f8d7da; color: #721c24; }
        .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; border-top: 1px solid #eee; padding-top: 20px; }
        .payment-attempts { margin-top: 30px; }
        .payment-attempt { background-color: #f8f9fa; padding: 15px; margin-bottom: 10px; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="header">
        <div class="company-name">Nova Nodes</div>
        <div class="invoice-title">INVOICE</div>
    </div>

    <div class="invoice-info">
        <div class="invoice-details">
            <h3>Invoice Details</h3>
            <p><strong>Invoice ID:</strong> ${invoice.invoiceId}</p>
            <p><strong>Date:</strong> ${formatDate(invoice.createdAt)}</p>
            <p><strong>Due Date:</strong> ${formatDate(invoice.dueDate)}</p>
            <p><strong>Status:</strong> 
                <span class="status-badge status-${invoice.status}">${invoice.status.toUpperCase()}</span>
            </p>
        </div>
        
        <div class="customer-details">
            <h3>Bill To</h3>
            <p><strong>Name:</strong> ${invoice.userName}</p>
            <p><strong>Email:</strong> ${invoice.userEmail}</p>
            <p><strong>Customer ID:</strong> ${invoice.userId}</p>
        </div>
    </div>

    <table class="invoice-table">
        <thead>
            <tr>
                <th>Description</th>
                <th>Service Type</th>
                <th>Plan</th>
                <th>Amount</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>
                    ${invoice.serverName || 'Server Service'}
                    ${invoice.serverId ? `<br><small>Server ID: ${invoice.serverId}</small>` : ''}
                </td>
                <td>${invoice.serviceType.charAt(0).toUpperCase() + invoice.serviceType.slice(1)}</td>
                <td>${invoice.planName || invoice.planId}</td>
                <td>${formatCurrency(invoice.amount, invoice.currency)}</td>
            </tr>
        </tbody>
    </table>

    <div class="total-section">
        <div class="total-row">
            Total Amount: ${formatCurrency(invoice.amount, invoice.currency)}
        </div>
        ${invoice.paidAt ? `<p><small>Paid on: ${formatDate(invoice.paidAt)}</small></p>` : ''}
    </div>

    ${invoice.paymentAttempts && invoice.paymentAttempts.length > 0 ? `
    <div class="payment-attempts">
        <h3>Payment History</h3>
        ${invoice.paymentAttempts.map((attempt) => `
            <div class="payment-attempt">
                <p><strong>Payment Attempt:</strong> ${formatDate(attempt.timestamp)}</p>
                <p><strong>Amount:</strong> ${formatCurrency(attempt.amount, attempt.currency)}</p>
                <p><strong>Status:</strong> <span class="status-badge status-${attempt.status}">${attempt.status.toUpperCase()}</span></p>
                ${attempt.transactionId ? `<p><strong>Transaction ID:</strong> ${attempt.transactionId}</p>` : ''}
                ${attempt.paymentMethod ? `<p><strong>Payment Method:</strong> ${attempt.paymentMethod}</p>` : ''}
            </div>
        `).join('')}
    </div>
    ` : ''}

    <div class="footer">
        <p>Thank you for choosing Nova Nodes!</p>
        <p>For support, contact us at support@novanodes.com</p>
        <p>This is a computer-generated invoice.</p>
    </div>
</body>
</html>
  `;
}

app.get('/api/user-servers', authMiddleware, async (req, res) => {
  try {
    const users = await readJSON(USERS_FILE);
    const user = users[req.auth.email];

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.pterodactylUserId) {
      return res.json({
        success: true,
        data: {
          servers: {}
        }
      });
    }

    console.log('[Get Servers] Fetching servers from Pterodactyl for user:', req.auth.email, 'ID:', user.pterodactylUserId);

    try {
      // Fetch user's servers from Pterodactyl
      const pteroResponse = await pteroRequest('get', `/api/application/users/${user.pterodactylUserId}?include=servers`, {}, false);
      const pteroServers = pteroResponse.attributes.relationships?.servers?.data || [];

      console.log(`[Get Servers] Found ${pteroServers.length} servers in Pterodactyl for user ${req.auth.email}`);

      const servers = {};

      // Process each server from Pterodactyl
      for (const serverData of pteroServers) {
        const serverId = serverData.attributes.identifier;
        const serverUuid = serverData.attributes.uuid;

        console.log(`[Get Servers] Processing server ${serverId} (${serverUuid})`);

        try {
          // Method 1: Try to get server details using UUID filter (this works!)
          const serverDetailsResponse = await pteroRequest('get', `/api/application/servers?filter[uuid]=${serverUuid}`, {}, false);
          const serverDetailsArray = serverDetailsResponse.data || [];

          if (serverDetailsArray.length === 0) {
            console.log(`[Get Servers] No server details found for ${serverId}`);
            continue;
          }

          const serverDetails = serverDetailsArray[0];
          const serverAttrs = serverDetails.attributes;

          // Get allocations using Client API (more reliable)
          let allocations = [];
          let primaryAllocation = null;

          try {
            const clientServerResponse = await pteroRequest('get', `/api/client/servers/${serverUuid}`, {}, true); // Use client API

            // Get allocations from client API
            if (clientServerResponse.attributes.relationships?.allocations?.data) {
              allocations = clientServerResponse.attributes.relationships.allocations.data;
              primaryAllocation = allocations.find(alloc => alloc.attributes.is_default) || allocations[0];
            }
          } catch (clientError) {
            console.warn(`[Get Servers] Client API failed for ${serverId}:`, clientError.message);
          }

          // Get node information
          let nodeInfo = { id: 'Unknown', name: 'Unknown Node' };
          try {
            const nodeResponse = await pteroRequest('get', `/api/application/nodes/${serverAttrs.node}`, {}, false);
            const nodeData = nodeResponse.attributes;
            nodeInfo = {
              id: nodeData.id,
              name: nodeData.name,
              location: nodeData.location_id
            };
          } catch (nodeError) {
            console.warn(`[Get Servers] Node info failed for ${serverId}:`, nodeError.message);
          }

          servers[serverId] = {
            id: serverId,
            uuid: serverUuid,
            name: serverAttrs.name,
            status: serverAttrs.status || 'unknown',
            createdAt: new Date(serverAttrs.created_at).getTime(),
            updatedAt: new Date(serverAttrs.updated_at).getTime(),
            suspended: serverAttrs.suspended || false,
            config: {
              ram: Math.floor(serverAttrs.limits.memory / 1024), // Convert MB to GB
              cpu: serverAttrs.limits.cpu,
              storage: Math.floor(serverAttrs.limits.disk / 1024), // Convert MB to GB
              backup: serverAttrs.feature_limits?.backups || 3,
              allocation: serverAttrs.feature_limits?.allocations || 1,
              // Keep players for backward compatibility with existing servers
              players: parseInt(serverAttrs.environment?.MAX_PLAYERS || '20')
            },
            ip: primaryAllocation?.attributes.ip || 'portal.novanodes.space',
            port: primaryAllocation?.attributes.port || 25565,
            node: nodeInfo,
            environment: serverAttrs.environment || {}
          };

          console.log(`[Get Servers] Successfully processed server ${serverId}: ${serverAttrs.name}`);

        } catch (detailError) {
          console.error(`[Get Servers] Failed to get details for server ${serverId}:`, detailError.message);

          // Create basic server info from the user server list data
          servers[serverId] = {
            id: serverId,
            uuid: serverUuid,
            name: serverData.attributes.name,
            status: 'unknown',
            createdAt: new Date(serverData.attributes.created_at).getTime(),
            config: {
              ram: 'Unknown',
              cpu: 'Unknown',
              storage: 'Unknown',
              players: 'Unknown'
            },
            ip: 'portal.novanodes.space',
            port: 25565,
            node: {
              id: 'Unknown',
              name: 'Unknown Node'
            }
          };
        }
      }

      console.log(`[Get Servers] Successfully processed ${Object.keys(servers).length} servers for user ${req.auth.email}`);

      // Merge lifecycle data from managed servers
      try {
        const { lifecycle } = require('./src/services');
        const managedServers = await lifecycle.readManagedServers();

        for (const serverId of Object.keys(servers)) {
          const managedServer = managedServers[serverId];
          if (managedServer) {
            // Add lifecycle data to server
            servers[serverId].expiry = managedServer.expiresAt;
            servers[serverId].expiresAt = managedServer.expiresAt;
            servers[serverId].lifecycleStatus = managedServer.status;
            servers[serverId].suspendedAt = managedServer.suspendedAt;
            servers[serverId].deleteAt = managedServer.deleteAt;
            servers[serverId].lastRenewedAt = managedServer.lastRenewedAt;
            servers[serverId].renewalCount = managedServer.renewalCount || 0;
            servers[serverId].daysRemaining = lifecycle.getDaysRemaining(managedServer);
            servers[serverId].monthlyPrice = managedServer.monthlyPrice || 0;
            servers[serverId].price = managedServer.monthlyPrice || 0;
          }
        }
        console.log(`[Get Servers] Merged lifecycle data for ${Object.keys(servers).length} servers`);
      } catch (lifecycleError) {
        console.warn('[Get Servers] Could not merge lifecycle data:', lifecycleError.message);
      }

      res.json({
        success: true,
        data: {
          servers
        }
      });

    } catch (pteroError) {
      console.error('[Get Servers] Pterodactyl API error:', pteroError.message);

      // Return empty servers if Pterodactyl is unavailable
      res.json({
        success: true,
        data: {
          servers: {}
        },
        error: 'Unable to fetch servers from Pterodactyl panel'
      });
    }

  } catch (error) {
    console.error('[Get Servers] Server error:', error);
    res.status(500).json({ error: 'Failed to fetch servers' });
  }
});

app.get('/api/user-profile', authMiddleware, async (req, res) => {
  try {
    const users = await readJSON(USERS_FILE);
    const user = users[req.auth.email];

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let pterodactylUserData = null;

    // Fetch user details from Pterodactyl if user ID exists
    if (user.pterodactylUserId) {
      try {
        console.log('[User Profile] Fetching user data from Pterodactyl for:', req.auth.email);

        const pteroResponse = await pteroRequest('get', `/api/application/users/${user.pterodactylUserId}`, {}, false);
        const pteroUser = pteroResponse.attributes;

        pterodactylUserData = {
          id: pteroUser.id,
          email: pteroUser.email,
          firstName: pteroUser.first_name,
          lastName: pteroUser.last_name,
          username: pteroUser.username,
          language: pteroUser.language,
          rootAdmin: pteroUser.root_admin,
          twoFactor: pteroUser['2fa'],
          createdAt: pteroUser.created_at,
          updatedAt: pteroUser.updated_at
        };

      } catch (pteroError) {
        console.warn('[User Profile] Could not fetch Pterodactyl user data:', pteroError.message);
      }
    }

    res.json({
      success: true,
      data: {
        // Local user data
        local: {
          email: user.email,
          fullName: user.fullName,
          createdAt: user.createdAt,
          pterodactylUserId: user.pterodactylUserId
        },
        // Pterodactyl user data (if available)
        pterodactyl: pterodactylUserData
      }
    });

  } catch (error) {
    console.error('[User Profile]:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

app.get('/api/panel-login', authMiddleware, async (req, res) => {
  try {
    const users = await readJSON(USERS_FILE);
    const user = users[req.auth.email];

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      panelUrl: PTERO_URL,
      email: user.email,
      hasAccount: !!user.pterodactylUserId,
      pterodactylUserId: user.pterodactylUserId
    });

  } catch (error) {
    console.error('[Panel Login]:', error);
    res.status(500).json({ error: 'Failed to get panel info' });
  }
});

app.get('/api/server-status/:serverId', authMiddleware, async (req, res) => {
  try {
    const { serverId } = req.params;
    const users = await readJSON(USERS_FILE);
    const user = users[req.auth.email];

    if (!user || !user.pterodactylUserId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    console.log('[Server Status] Fetching real-time status for server:', serverId);

    // Get server details from Pterodactyl
    const serverResponse = await pteroRequest('get', `/api/application/servers/${serverId}?include=allocations,node`, {}, false);
    const serverAttrs = serverResponse.attributes;

    // Verify user owns this server
    if (serverAttrs.user !== user.pterodactylUserId) {
      return res.status(403).json({ error: 'Unauthorized - Server not owned by user' });
    }

    const allocations = serverAttrs.relationships?.allocations?.data || [];
    const node = serverAttrs.relationships?.node?.data?.attributes;
    const primaryAllocation = allocations.find(alloc => alloc.attributes.is_default) || allocations[0];

    // Get real-time server status using client API
    let resourceUsage = null;
    try {
      const resourceResponse = await pteroRequest('get', `/api/client/servers/${serverId}/resources`, {}, true);
      resourceUsage = resourceResponse.attributes;
    } catch (resourceError) {
      console.warn('[Server Status] Could not get resource usage:', resourceError.message);
    }

    const serverStatus = {
      id: serverId,
      name: serverAttrs.name,
      status: serverAttrs.status,
      suspended: serverAttrs.suspended,
      node: {
        id: node?.id || 'Unknown',
        name: node?.name || 'Unknown Node'
      },
      limits: {
        memory: serverAttrs.limits.memory,
        disk: serverAttrs.limits.disk,
        cpu: serverAttrs.limits.cpu,
        swap: serverAttrs.limits.swap,
        io: serverAttrs.limits.io
      },
      usage: resourceUsage ? {
        memory: resourceUsage.memory_bytes,
        cpu: resourceUsage.cpu_absolute,
        disk: resourceUsage.disk_bytes,
        network: {
          rx: resourceUsage.network_rx_bytes,
          tx: resourceUsage.network_tx_bytes
        },
        uptime: resourceUsage.uptime
      } : null,
      allocation: {
        ip: primaryAllocation?.attributes.ip || 'N/A',
        port: primaryAllocation?.attributes.port || 25565
      },
      createdAt: serverAttrs.created_at,
      updatedAt: serverAttrs.updated_at
    };

    res.json({
      success: true,
      data: serverStatus
    });

  } catch (error) {
    console.error('[Server Status]:', error);
    res.status(500).json({ error: 'Failed to fetch server status', message: error.message });
  }
});

// Get order details by orderId
app.get('/api/orders/:orderId', authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.params;
    const email = req.auth.email;

    const orders = await readJSON(ORDERS_FILE);
    const order = orders[orderId];

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Verify the order belongs to the requesting user
    if (order.email !== email) {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized access to order'
      });
    }

    res.json({
      success: true,
      order: order,
      razorpayKeyId: RAZORPAY_KEY_ID
    });

  } catch (error) {
    console.error('[Get Order]:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch order details',
      message: error.message
    });
  }
});

app.post('/api/create-order', authMiddleware, apiLimiter, async (req, res) => {
  try {
    const { planId, amount, type, targetServerId, botType, serverType, nodeId, customPlan } = req.body;
    // Normalize email to lowercase
    const email = req.auth.email.toLowerCase().trim();

    if (!planId || !amount) {
      return res.status(400).json({ error: 'Missing planId or amount' });
    }

    // Handle custom plans
    let plan;
    if (planId === 'custom-minecraft' && customPlan) {
      plan = customPlan;
      console.log('[Create Order] Using custom Minecraft plan:', plan);
      console.log('[Create Order] 🔍 ALLOCATION DEBUG - customPlan.resources.allocations:', customPlan.resources?.allocations);
    } else if (planId === 'custom-bot' && customPlan) {
      plan = customPlan;
      console.log('[Create Order] Using custom bot plan:', plan);
    } else if (customPlan && type === 'game-server') {
      // Handle dynamic game server plans from the database
      plan = customPlan;
      console.log('[Create Order] Using dynamic game server plan:', plan);
    } else {
      plan = plans[planId];
      if (!plan) {
        // If plan not found in static plans and we have customPlan, use it
        if (customPlan) {
          plan = customPlan;
          console.log('[Create Order] Plan not found in static plans, using customPlan:', plan);
        } else {
          return res.status(400).json({ error: 'Invalid plan' });
        }
      }
    }

    // Validate bot type for bot plans
    if (plan.type === 'bot' && botType && !['nodejs', 'python'].includes(botType)) {
      return res.status(400).json({ error: 'Invalid bot type. Must be nodejs or python' });
    }

    // Validate server type and node for Minecraft plans
    if (plan.type !== 'bot') {
      if (serverType && !MINECRAFT_SERVER_TYPES[serverType]) {
        return res.status(400).json({
          error: 'Invalid server type',
          availableTypes: Object.keys(MINECRAFT_SERVER_TYPES)
        });
      }

      if (nodeId && !MINECRAFT_NODES[nodeId]) {
        return res.status(400).json({
          error: 'Invalid node ID',
          availableNodes: Object.keys(MINECRAFT_NODES)
        });
      }
    }

    const orderId = `order_${genUid()}`;
    const orderAmount = parseFloat(amount);

    const protocol = req.protocol;
    const host = req.get('host');

    // Handle both localhost and network IP addresses
    let frontendHost;
    if (host.includes('localhost') || host.includes('127.0.0.1')) {
      // Local development
      frontendHost = host.replace(':25589', ':3000');
    } else {
      // Network access - replace backend port with frontend port
      frontendHost = host.replace(':25589', ':3000');
    }

    const returnUrl = `${protocol}://${frontendHost}/payment-success?orderId=${orderId}`;

    console.log(`[Payment] Constructed return URL: ${returnUrl}`);
    console.log(`[Payment] Original host: ${host}, Frontend host: ${frontendHost}`);

    // Create Razorpay order
    if (!razorpayInstance) {
      return res.status(500).json({
        error: 'Payment gateway not configured',
        message: 'Razorpay credentials are missing. Please contact support.'
      });
    }

    const razorpayOrder = await razorpayInstance.orders.create({
      amount: Math.round(orderAmount * 100), // Razorpay expects amount in paise
      currency: 'INR',
      receipt: orderId,
      notes: {
        customer_email: email,
        plan_id: planId,
        order_type: type || 'purchase'
      }
    });

    const orders = await readJSON(ORDERS_FILE);
    orders[orderId] = {
      orderId,
      email,
      planId,
      amount: orderAmount,
      type: type || 'purchase',
      targetServerId: targetServerId || null,
      botType: botType || null, // Store bot type for bot plans
      serverType: serverType || null, // Store server type for Minecraft plans
      nodeId: nodeId || null, // Store node ID for Minecraft plans
      customPlan: customPlan || null, // Store custom plan configuration
      status: 'pending',
      createdAt: now(),
      razorpayOrderId: razorpayOrder.id
    };

    await writeJSON(ORDERS_FILE, orders);

    res.json({
      success: true,
      orderId,
      razorpay_order_id: razorpayOrder.id,
      razorpay_key_id: RAZORPAY_KEY_ID,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      return_url: returnUrl
    });

  } catch (error) {
    console.error('[Create Order] Full Error:', error);
    console.error('[Create Order] Error Stack:', error.stack);

    // More specific error handling
    if (error.code === 'ECONNREFUSED') {
      return res.status(500).json({
        error: 'Payment service unavailable',
        message: 'Unable to connect to payment gateway. Please try again later.'
      });
    }

    if (error.statusCode === 401 || error.error?.code === 'BAD_REQUEST_ERROR') {
      return res.status(500).json({
        error: 'Payment gateway authentication failed',
        message: 'Payment service configuration error. Please contact support.'
      });
    }

    // Log the actual error for debugging
    const errorMessage = error.message || error.error?.description || 'Unknown error occurred';
    console.error('[Create Order] Detailed Error:', {
      message: errorMessage,
      stack: error.stack,
      error: error.error
    });

    res.status(500).json({
      error: 'Order creation failed',
      message: process.env.NODE_ENV === 'development' ? errorMessage : 'Unable to create order. Please try again.'
    });
  }
});

app.get('/api/test-payment-system', async (req, res) => {
  try {
    // Test 1: Check Razorpay configuration
    const razorpayTest = {
      keyId: RAZORPAY_KEY_ID ? 'configured' : 'missing',
      secretKey: RAZORPAY_KEY_SECRET ? 'configured' : 'missing',
      instance: razorpayInstance ? 'initialized' : 'not initialized'
    };

    // Test 2: Check if we can read orders file
    let ordersTest = 'failed';
    try {
      const orders = await readJSON(ORDERS_FILE);
      ordersTest = `success - ${Object.keys(orders).length} orders found`;
    } catch (error) {
      ordersTest = `failed - ${error.message}`;
    }

    // Test 3: Check if we can read users file
    let usersTest = 'failed';
    try {
      const users = await readJSON(USERS_FILE);
      usersTest = `success - ${Object.keys(users).length} users found`;
    } catch (error) {
      usersTest = `failed - ${error.message}`;
    }

    // Test 4: Check plans
    const plansTest = `${Object.keys(plans).length} plans loaded: ${Object.keys(plans).join(', ')}`;

    res.json({
      success: true,
      tests: {
        razorpay: razorpayTest,
        orders: ordersTest,
        users: usersTest,
        plans: plansTest
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/debug-payment/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    console.log('[Debug Payment] Checking order:', orderId);

    // Check if order exists
    const orders = await readJSON(ORDERS_FILE);
    const order = orders[orderId];

    if (!order) {
      return res.json({
        success: false,
        error: 'Order not found',
        orderId,
        availableOrders: Object.keys(orders)
      });
    }

    // Check Razorpay status
    let razorpayStatus = null;
    let razorpayError = null;

    try {
      if (razorpayInstance && order.razorpayOrderId) {
        razorpayStatus = await razorpayInstance.orders.fetch(order.razorpayOrderId);
      }
    } catch (error) {
      razorpayError = error.message;
    }

    res.json({
      success: true,
      order,
      razorpayStatus,
      razorpayError,
      razorpayConfig: {
        keyId: RAZORPAY_KEY_ID ? 'present' : 'missing',
        secretKey: RAZORPAY_KEY_SECRET ? 'present' : 'missing'
      }
    });

  } catch (error) {
    console.error('[Debug Payment] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Debug failed',
      message: error.message
    });
  }
});

// Test Pterodactyl connection and server creation
app.get('/api/test-pterodactyl', async (req, res) => {
  try {
    console.log('[Test Pterodactyl] Starting connection test...');

    // Test 1: Check configuration
    const config = {
      url: PTERO_URL,
      appKey: PTERO_APP_KEY ? 'present' : 'missing',
      clientKey: PTERO_CLIENT_KEY ? 'present' : 'missing',
      eggId: EGG_ID,
      locationId: LOCATION_ID,
      nodeId: NODE_ID,
      nestId: NEST_ID
    };

    console.log('[Test Pterodactyl] Configuration:', config);

    // Test 2: Check API connectivity
    let apiTest = null;
    try {
      const response = await pteroRequest('get', '/api/application/nodes', {}, false);
      apiTest = {
        success: true,
        nodesCount: response.data.length,
        message: 'API connection successful'
      };
    } catch (error) {
      apiTest = {
        success: false,
        error: error.message,
        details: error.response?.data
      };
    }

    // Test 3: Check if we can get locations
    let locationTest = null;
    try {
      const response = await pteroRequest('get', '/api/application/locations', {}, false);
      const locations = response.data;
      const targetLocation = locations.find(loc => loc.attributes.id === LOCATION_ID);

      locationTest = {
        success: true,
        locationsCount: locations.length,
        targetLocationExists: !!targetLocation,
        targetLocationName: targetLocation?.attributes.short || 'Not found',
        availableLocations: locations.map(loc => ({
          id: loc.attributes.id,
          name: loc.attributes.short
        }))
      };
    } catch (error) {
      locationTest = {
        success: false,
        error: error.message
      };
    }

    // Test 4: Check if we can get eggs
    let eggTest = null;
    try {
      const response = await pteroRequest('get', `/api/application/nests/${NEST_ID}/eggs`, {}, false);
      const eggs = response.data;
      const targetEgg = eggs.find(egg => egg.attributes.id === EGG_ID);

      eggTest = {
        success: true,
        eggsCount: eggs.length,
        targetEggExists: !!targetEgg,
        targetEggName: targetEgg?.attributes.name || 'Not found',
        availableEggs: eggs.map(egg => ({
          id: egg.attributes.id,
          name: egg.attributes.name
        }))
      };
    } catch (error) {
      eggTest = {
        success: false,
        error: error.message
      };
    }

    // Test 5: Test plan loading
    const planTest = {
      plansLoaded: Object.keys(plans).length,
      availablePlans: Object.keys(plans),
      basicPlan: plans.basic || null
    };

    res.json({
      success: true,
      config,
      tests: {
        api: apiTest,
        location: locationTest,
        egg: eggTest,
        plans: planTest
      }
    });

  } catch (error) {
    console.error('[Test Pterodactyl] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Test failed',
      message: error.message
    });
  }
});

// ============================================
// SERVER RENEWAL ENDPOINT
// ============================================
app.post('/api/create-renewal-order', authMiddleware, apiLimiter, async (req, res) => {
  try {
    const { serverId, amount } = req.body;
    const email = req.auth.email;

    if (!serverId || !amount) {
      return res.status(400).json({ error: 'Missing serverId or amount' });
    }

    // Get server from lifecycle system
    const { getManagedServer, ServerStatus } = require('./src/services').lifecycle;
    const server = await getManagedServer(serverId);

    if (!server) {
      return res.status(404).json({ error: 'Server not found in lifecycle system' });
    }

    // Verify ownership
    if (server.userEmail !== email) {
      return res.status(403).json({ error: 'You do not own this server' });
    }

    // Check if server can be renewed
    if (server.status === ServerStatus.DELETED) {
      return res.status(400).json({ error: 'Cannot renew deleted server' });
    }

    const orderId = `renewal_${genUid()}`;
    const orderAmount = parseFloat(amount);

    const protocol = req.protocol;
    const host = req.get('host');
    let frontendHost = host.includes('localhost') || host.includes('127.0.0.1')
      ? host.replace(':25589', ':3000')
      : host.replace(':25589', ':3000');

    const returnUrl = `${protocol}://${frontendHost}/payment-success?orderId=${orderId}&type=renewal`;

    // Create Razorpay order
    if (!razorpayInstance) {
      return res.status(500).json({
        error: 'Payment gateway not configured',
        message: 'Razorpay credentials are missing. Please contact support.'
      });
    }

    const razorpayOrder = await razorpayInstance.orders.create({
      amount: Math.round(orderAmount * 100), // Razorpay expects amount in paise
      currency: 'INR',
      receipt: orderId,
      notes: {
        customer_email: email,
        server_id: serverId,
        order_type: 'renewal'
      }
    });

    // Store renewal order
    const orders = await readJSON(ORDERS_FILE);
    orders[orderId] = {
      orderId,
      email,
      type: 'renewal',
      serverId: serverId,
      serverName: server.serverName,
      serverType: server.serverType,
      planId: server.planId,
      amount: orderAmount,
      status: 'pending',
      createdAt: now(),
      razorpayOrderId: razorpayOrder.id
    };
    await writeJSON(ORDERS_FILE, orders);

    console.log(`[Renewal Order] Created renewal order ${orderId} for server ${serverId}`);

    res.json({
      success: true,
      orderId,
      razorpay_order_id: razorpayOrder.id,
      razorpay_key_id: RAZORPAY_KEY_ID,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      return_url: returnUrl
    });

  } catch (error) {
    console.error('[Create Renewal Order]:', error.error || error.message);
    res.status(500).json({ error: 'Failed to create renewal order', message: error.message });
  }
});

// Confirm renewal payment
app.get('/api/confirm-renewal', authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.query;

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID required' });
    }

    const orders = await readJSON(ORDERS_FILE);
    const order = orders[orderId];

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.type !== 'renewal') {
      return res.status(400).json({ error: 'Not a renewal order' });
    }

    if (order.status === 'completed') {
      return res.json({
        success: true,
        message: 'Renewal already completed',
        serverId: order.serverId
      });
    }

    // Verify payment with Razorpay
    if (!razorpayInstance || !order.razorpayOrderId) {
      return res.status(500).json({
        error: 'Payment verification failed',
        message: 'Razorpay order not found'
      });
    }

    const razorpayOrder = await razorpayInstance.orders.fetch(order.razorpayOrderId);
    const paymentStatus = razorpayOrder.status;

    if (paymentStatus !== 'paid') {
      return res.json({
        success: false,
        error: 'Payment not completed',
        status: paymentStatus
      });
    }

    // Process renewal
    const { handleServerRenewal } = require('./src/services');
    const renewalResult = await handleServerRenewal(order.serverId, {
      userId: order.email,
      orderId: orderId,
      amount: order.amount
    });

    // Update order status
    order.status = 'completed';
    order.completedAt = now();
    order.renewalResult = renewalResult;
    await writeJSON(ORDERS_FILE, orders);

    // Create invoice for renewal
    await createInvoiceForOrder({
      ...order,
      planId: `renewal-${order.planId}`
    }, order.serverId, order.serverName);

    console.log(`[Renewal] ✅ Server ${order.serverId} renewed successfully`);

    res.json({
      success: true,
      message: 'Server renewed successfully',
      renewal: {
        serverId: renewalResult.serverId,
        previousStatus: renewalResult.previousStatus,
        newStatus: renewalResult.newStatus,
        expiresAt: renewalResult.expiresAt,
        daysRemaining: renewalResult.daysRemaining
      }
    });

  } catch (error) {
    console.error('[Confirm Renewal]:', error.message);
    res.status(500).json({ error: 'Failed to confirm renewal', message: error.message });
  }
});

app.get('/api/confirm-payment', async (req, res) => {
  try {
    const { orderId } = req.query;

    console.log('[Confirm Payment] Request for:', orderId);

    if (!orderId) {
      return res.status(400).json({
        success: false,
        error: 'Order ID required'
      });
    }

      const orders = await readJSON(ORDERS_FILE);
      const order = orders[orderId];

      console.log('[Confirm Payment] Order found:', !!order);
      console.log('[Confirm Payment] Order status:', order?.status);

      if (!order) {
        return res.status(404).json({
          success: false,
          error: 'Order not found'
        });
      }

      const resolveOrderPlan = () => {
        if (order.customPlan) {
          console.log('[Confirm Payment] Order uses a custom plan:', order.planId);
          return order.customPlan;
        }
        const staticPlan = plans[order.planId];
        if (!staticPlan) {
          console.warn('[Confirm Payment] Static plan missing for order:', order.planId);
        }
        return staticPlan;
      };

      const createServerForOrder = async () => {
        const plan = resolveOrderPlan();
        if (!plan) {
          throw new Error('Invalid plan selected. Please contact support.');
        }

        console.log('[Confirm Payment] Resolved plan for server creation:', plan.name || plan.id || order.planId);

        if (plan.type === 'bot') {
          const botType = order.botType || 'nodejs';
          const botNodeId = order.nodeId || null;
          return createBotServer(order.email, plan, botType, order.amount, botNodeId);
        }

        if (order.type === 'game-server' && order.customPlan) {
          return createGameServer(order.email, order.customPlan, order.amount);
        }

        const serverType = order.serverType || 'paper';
        const nodeId = order.nodeId || '1';
        return createPterodactylServer(order.email, plan, serverType, nodeId, order.amount);
      };

    if (order.status === 'completed') {
      console.log('[Confirm Payment] Already completed, server:', order.serverId);
      return res.json({
        success: true,
        status: 'completed',
        serverId: order.serverId
      });
    }

    // Handle failed server creation after payment confirmation
      if (order.status === 'payment_confirmed_server_failed') {
        console.log('[Confirm Payment] Retrying server creation for paid order...');

        const users = await readJSON(USERS_FILE);
        const user = users[order.email];

        if (user) {
          try {
            const serverInfo = await createServerForOrder();

            if (serverInfo && serverInfo.id) {
              order.status = 'completed';
              order.serverId = serverInfo.id;
              delete order.error;
              await writeJSON(ORDERS_FILE, orders);

              const invoiceId = await createInvoiceForOrder(order, serverInfo.id, serverInfo.name || `Server ${serverInfo.id}`);
              if (invoiceId) {
                console.log(`[Confirm Payment] ✓ Invoice created on retry: ${invoiceId}`);
              }

              console.log('[Confirm Payment] ✓ Server created on retry:', serverInfo.id);
              return res.json({ success: true, serverId: serverInfo.id });
            }
          } catch (retryError) {
            console.error('[Confirm Payment] Retry failed:', retryError.message);
            return res.json({
              success: false,
              error: 'Payment confirmed but server creation failed. Please contact support.',
              status: 'payment_confirmed_server_failed',
              details: retryError.message
            });
          }
        }
      }

    console.log('[Confirm Payment] Checking with Razorpay...');

    let razorpayOrder;
    try {
      if (!razorpayInstance || !order.razorpayOrderId) {
        return res.status(500).json({
          success: false,
          error: 'Payment verification failed',
          message: 'Razorpay order not found'
        });
      }

      razorpayOrder = await razorpayInstance.orders.fetch(order.razorpayOrderId);
    } catch (razorpayError) {
      console.error('[Confirm Payment] Razorpay API error:', razorpayError.message);

      // If it's a network error, return processing status
      if (razorpayError.code === 'ECONNABORTED' || razorpayError.code === 'ENOTFOUND') {
        return res.json({
          success: false,
          status: 'processing',
          error: 'Network connectivity issues. Please try again.'
        });
      }

      // For other errors, return the error
      return res.status(500).json({
        success: false,
        error: 'Payment verification failed',
        message: razorpayError.message
      });
    }

    const paymentStatus = razorpayOrder.status;
    console.log('[Confirm Payment] Razorpay status:', paymentStatus);

      if (paymentStatus === 'paid') {
        console.log('[Confirm Payment] Payment confirmed! Creating server...');

        const users = await readJSON(USERS_FILE);
        const user = users[order.email];

        if (!user) {
          console.error('[Confirm Payment] User not found:', order.email);
          return res.json({
            success: false,
            error: 'User account not found. Please contact support.',
            status: 'user_not_found'
          });
        }

        try {
          const serverInfo = await createServerForOrder();

          if (serverInfo && serverInfo.id) {
            order.status = 'completed';
            order.serverId = serverInfo.id;
            order.completedAt = now();
            await writeJSON(ORDERS_FILE, orders);

            const invoiceId = await createInvoiceForOrder(order, serverInfo.id, serverInfo.name || `Server ${serverInfo.id}`);
            if (invoiceId) {
              console.log(`[Confirm Payment] ✓ Invoice created: ${invoiceId}`);
            }

            console.log('[Confirm Payment] ✓ Server created:', serverInfo.id);
            return res.json({ success: true, serverId: serverInfo.id });
          }

          throw new Error('Server creation returned null ID');
        } catch (serverError) {
          console.error('[Confirm Payment] Server creation failed:', serverError.message);

          order.status = 'payment_confirmed_server_failed';
          order.error = serverError.message;
          order.failedAt = now();
          await writeJSON(ORDERS_FILE, orders);

          const invoiceId = await createInvoiceForOrder(order, null, null);
          if (invoiceId) {
            console.log(`[Confirm Payment] ✓ Invoice created for failed server creation: ${invoiceId}`);
          }

          return res.json({
            success: false,
            error: 'Payment confirmed but server creation failed. Please contact support.',
            status: 'payment_confirmed_server_failed',
            details: serverError.message
          });
        }
      } else if (paymentStatus === 'failed') {
      console.log('[Confirm Payment] Payment was cancelled or failed');

      order.status = 'failed';
      order.failedAt = now();
      await writeJSON(ORDERS_FILE, orders);

      return res.json({
        success: false,
        error: 'Payment was cancelled or declined',
        status: 'payment_failed'
      });
    } else if (paymentStatus === 'created' || paymentStatus === 'attempted') {
      console.log('[Confirm Payment] Payment still processing...');
      return res.json({
        success: false,
        status: 'processing',
        message: 'Payment is being processed. Please wait...'
      });
    } else {
      console.log('[Confirm Payment] Unknown payment status:', paymentStatus);
      return res.json({
        success: false,
        status: 'unknown',
        error: 'Server processing delays. Please try again in a few moments.'
      });
    }

  } catch (error) {
    console.error('[Confirm Payment] Unexpected error:', error.message);
    console.error('[Confirm Payment] Stack trace:', error.stack);

    // Always return JSON response
    res.status(500).json({
      success: false,
      error: 'Payment confirmation failed',
      message: error.message,
      status: 'server_error'
    });
  }
});

app.post('/api/server-power', authMiddleware, async (req, res) => {
  try {
    const { serverId, action } = req.body;

    if (!['start', 'stop', 'restart', 'kill'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action' });
    }

    const users = await readJSON(USERS_FILE);
    const user = users[req.auth.email];

    if (!user?.servers[serverId]) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await pteroRequest('post', `/api/client/servers/${serverId}/power`, {
      signal: action
    }, true);

    console.log(`✓ Power action ${action} sent for server ${serverId}`);
    res.json({ success: true });

  } catch (error) {
    console.error('[Server Power]:', error);
    res.status(500).json({ error: 'Power action failed', message: error.message });
  }
});

app.get('/api/server-websocket/:serverId', authMiddleware, async (req, res) => {
  try {
    const { serverId } = req.params;

    const users = await readJSON(USERS_FILE);
    const user = users[req.auth.email];

    if (!user?.servers[serverId]) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const response = await pteroRequest('get', `/api/client/servers/${serverId}/websocket`, {}, true);
    res.json({ success: true, data: response.data });

  } catch (error) {
    console.error('[Websocket]:', error);
    res.status(500).json({ error: 'Failed to get websocket', message: error.message });
  }
});

async function createBotServer(userEmail, plan, botType = 'nodejs', monthlyPrice = 0, nodeId = null) {
  try {
    // Normalize email to lowercase
    userEmail = userEmail.toLowerCase().trim();

    console.log('[Bot Server] Creating bot server for:', userEmail);
    console.log('[Bot Server] Plan details:', { id: plan.name, type: botType, resources: plan.resources });

    // Validate inputs
    if (!userEmail || !plan) {
      throw new Error('Missing required parameters: userEmail or plan');
    }

    // If nodeId is provided, validate and check if it's enabled
    let selectedNode = null;
    let actualNodeId = null;

    if (nodeId) {
      selectedNode = BOT_NODES[nodeId];
      if (!selectedNode) {
        throw new Error(`Invalid bot node ID: ${nodeId}. Available nodes: ${Object.keys(BOT_NODES).join(', ')}`);
      }

      actualNodeId = selectedNode.id;

      // Check if node is enabled
      const nodeEnabled = await isNodeEnabled(actualNodeId.toString());
      if (!nodeEnabled) {
        throw new Error(`Bot node ${selectedNode.name} (ID: ${actualNodeId}) is currently disabled. Please select a different node or contact support.`);
      }

      console.log('[Bot Server] ✓ Node is enabled and available:', selectedNode.name, `(Pterodactyl ID: ${actualNodeId})`);
    } else {
      // If no node specified, use first available bot node
      selectedNode = BOT_NODES['1'];
      actualNodeId = selectedNode.id;
      console.log('[Bot Server] No node specified, using default:', selectedNode.name);
    }

    if (!PTERO_URL || !PTERO_APP_KEY) {
      throw new Error('Pterodactyl configuration missing. Please check PTERO_URL and PTERO_APP_KEY.');
    }

    const users = await readJSON(USERS_FILE);
    const user = users[userEmail];

    if (!user) {
      throw new Error(`User not found: ${userEmail}`);
    }

    let pterodactylUserId = user?.pterodactylUserId;

    // If no Pterodactyl user ID, try to find or create one
    if (!pterodactylUserId) {
      console.log('[Bot Server] No user ID found, attempting to find existing user...');

      try {
        const existingUsers = await pteroRequest('get', `/api/application/users?filter[email]=${userEmail}`, {}, false);
        if (existingUsers.data.length > 0) {
          pterodactylUserId = existingUsers.data[0].attributes.id;
          console.log('[Bot Server] Found existing user ID:', pterodactylUserId);

          // Update user record
          user.pterodactylUserId = pterodactylUserId;
          await writeJSON(USERS_FILE, users);
        } else {
          // Create new Pterodactyl user
          console.log('[Bot Server] Creating new Pterodactyl user...');

          const pteroUserData = {
            email: userEmail,
            username: userEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') + Math.random().toString(36).substr(2, 4),
            first_name: user.fullName?.split(' ')[0] || 'User',
            last_name: user.fullName?.split(' ').slice(1).join(' ') || 'Account',
            password: Math.random().toString(36).substring(2, 15) // Generate random password
          };

          const pteroResponse = await pteroRequest('post', '/api/application/users', pteroUserData, false);
          pterodactylUserId = pteroResponse.attributes.id;

          // Update user record
          user.pterodactylUserId = pterodactylUserId;
          await writeJSON(USERS_FILE, users);

          console.log('[Bot Server] Created new user ID:', pterodactylUserId);
        }
      } catch (userError) {
        console.error('[Bot Server] User creation/lookup failed:', userError.message);
        // Fallback to default user ID
        pterodactylUserId = 1;
        console.log('[Bot Server] Using fallback user ID:', pterodactylUserId);
      }
    }

    console.log('[Bot Server] Using Pterodactyl user ID:', pterodactylUserId);

    // Validate plan resources
    const ramAmount = plan.resources?.ram?.amount || 1;
    let storageAmount = plan.resources?.storage?.amount || 10;
    const cpuPercentage = plan.resources?.cpu?.percentage || 100;

    // Convert storage to MB if less than 1GB (e.g., 0.25GB = 250MB)
    const storageMB = storageAmount < 1 ? Math.round(storageAmount * 1024) : storageAmount * 1024;

    if (ramAmount < 1 || ramAmount > 32) {
      throw new Error(`Invalid RAM amount: ${ramAmount}GB. Must be between 1-32GB for bots.`);
    }

    // Allow storage from 128MB (0.125GB) to 500GB
    if (storageAmount < 0.125 || storageAmount > 500) {
      throw new Error(`Invalid storage amount: ${storageAmount < 1 ? Math.round(storageAmount * 1024) + 'MB' : storageAmount + 'GB'}. Must be between 128MB-500GB for bots.`);
    }

    // Choose nest and egg based on bot type
    const nestId = botType === 'python' ? BOT_PYTHON_NEST_ID : BOT_NODEJS_NEST_ID;
    const eggId = botType === 'python' ? BOT_PYTHON_EGG_ID : BOT_NODE_JS_EGG_ID;
    const dockerImage = botType === 'python' ? 'ghcr.io/pterodactyl/yolks:python_3.11' : 'ghcr.io/pterodactyl/yolks:nodejs_18';
    const startupCommand = botType === 'python' ? 'python {{MAIN_FILE}}' : 'node {{MAIN_FILE}}';

    const environment = {
      MAIN_FILE: botType === 'python' ? 'main.py' : 'index.js',
      AUTO_UPDATE: '0',
      BOT_TOKEN: '',
      PREFIX: '!',
      USER_UPLOAD: '0', // Required by bot hosting eggs
      ...(botType === 'nodejs' && {
        NODE_VERSION: '18',
        NPM_INSTALL: '1'
      }),
      ...(botType === 'python' && {
        PYTHON_VERSION: '3.11',
        PIP_INSTALL: '1',
        REQUIREMENTS_FILE: 'requirements.txt',
        PY_FILE: 'main.py' // Required by Python bot hosting eggs
      })
    };

    const serverName = `${userEmail.split('@')[0]}-bot-${plan.name}-${Date.now()}`.substring(0, 40);

    const serverData = {
      name: serverName,
      user: pterodactylUserId,
      nest: nestId,
      egg: eggId,
      docker_image: dockerImage,
      startup: startupCommand,
      environment: environment,
      limits: {
        memory: ramAmount * 1024, // Convert GB to MB
        swap: 0,
        disk: storageMB, // Already in MB
        io: 500,
        cpu: cpuPercentage
      },
      feature_limits: {
        databases: plan.resources?.databases || 1,
        backups: plan.resources?.backups?.retention || 3,
        allocations: plan.resources?.allocations || 1
      },
      deploy: {
        locations: [selectedNode.location],
        dedicated_ip: false,
        port_range: []
      },
      allocation: actualNodeId // Specify which node to deploy to
    };

    console.log('[Bot Server] Server data prepared:', {
      name: serverData.name,
      user: serverData.user,
      memory: serverData.limits.memory,
      disk: serverData.limits.disk,
      cpu: serverData.limits.cpu,
      egg: eggId,
      type: botType,
      node: actualNodeId,
      location: selectedNode.location
    });

    const response = await pteroRequest('post', '/api/application/servers', serverData, false);

    if (!response || !response.attributes) {
      throw new Error('Invalid response from Pterodactyl API');
    }

    const serverId = response.attributes.identifier;

    if (!serverId) {
      throw new Error('Bot server creation succeeded but no server ID returned');
    }

    // Get server allocation info (IP/Port)
    let serverInfo = { id: serverId, ip: 'portal.novanodes.space', port: 3000 };

    try {
      // Wait a moment for allocations to be assigned
      await new Promise(resolve => setTimeout(resolve, 2000));

      const serverDetailsResponse = await pteroRequest('get', `/api/application/servers/${serverId}?include=allocations`, {}, false);

      if (serverDetailsResponse.attributes.relationships?.allocations?.data?.length > 0) {
        const primaryAllocation = serverDetailsResponse.attributes.relationships.allocations.data.find(
          alloc => alloc.attributes.is_default
        ) || serverDetailsResponse.attributes.relationships.allocations.data[0];

        if (primaryAllocation) {
          serverInfo.ip = primaryAllocation.attributes.ip;
          serverInfo.port = primaryAllocation.attributes.port;
        }
      }
    } catch (allocError) {
      console.warn('[Bot Server] Could not get allocation info:', allocError.message);
      // Use default values
    }

    console.log(`✓ Bot server created successfully: ${serverId} at ${serverInfo.ip}:${serverInfo.port}`);

    // Register with lifecycle management system
    try {
      const { registerNewServer } = require('./src/services');
      await registerNewServer({
        serverId: serverId,
        pterodactylServerId: serverId,
        userId: userEmail,
        userEmail: userEmail,
        serverType: 'bot',
        serverName: serverName,
        planId: plan.id || plan.name,
        planName: plan.name || plan.displayName,
        ip: serverInfo.ip,
        port: serverInfo.port,
        monthlyPrice: monthlyPrice || plan.price || 0,
        resources: {
          ram: ramAmount,
          cpu: cpuPercentage,
          storage: storageAmount,
          databases: plan.resources?.databases || 1,
          backups: plan.resources?.backups?.retention || 3
        },
        metadata: {
          botType: botType
        }
      });
      console.log(`[Bot Server] Server ${serverId} registered with lifecycle system (expires in 30 days)`);
    } catch (lifecycleError) {
      console.warn('[Bot Server] Could not register with lifecycle system:', lifecycleError.message);
    }

    return serverInfo;

  } catch (error) {
    console.error('[Create Bot Server Error]:', error.response?.data || error.message);

    // Log detailed error information
    if (error.response?.data?.errors) {
      console.error('[Pterodactyl API Errors]:');
      error.response.data.errors.forEach((err, index) => {
        console.error(`  ${index + 1}. ${err.detail} (Code: ${err.code || 'N/A'})`);
      });
    }

    // Provide more specific error messages
    if (error.response?.status === 422) {
      const firstError = error.response.data.errors?.[0];
      if (firstError?.source?.field) {
        throw new Error(`Validation error in ${firstError.source.field}: ${firstError.detail}`);
      }
      throw new Error('Bot server configuration validation failed. Please check your plan settings.');
    } else if (error.response?.status === 403) {
      throw new Error('Insufficient permissions to create bot server. Please check API key permissions.');
    } else if (error.response?.status === 404) {
      throw new Error('Pterodactyl panel endpoint not found. Please check PTERO_URL configuration.');
    } else if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      throw new Error('Cannot connect to Pterodactyl panel. Please check PTERO_URL and network connectivity.');
    }

    // Return original error message if no specific handling
    throw new Error(error.response?.data?.errors?.[0]?.detail || error.message || 'Unknown bot server creation error');
  }
}

async function createGameServer(userEmail, gamePlan, monthlyPrice = 0) {
  try {
    // Normalize email to lowercase
    userEmail = userEmail.toLowerCase().trim();

    console.log('[Game Server] Creating game server for:', userEmail);
    console.log('[Game Server] Plan details:', { 
      id: gamePlan.id, 
      name: gamePlan.name, 
      gameType: gamePlan.gameType,
      nodeId: gamePlan.nodeId 
    });

    // Validate inputs
    if (!userEmail || !gamePlan) {
      throw new Error('Missing required parameters: userEmail or gamePlan');
    }

    if (!PTERO_URL || !PTERO_APP_KEY) {
      throw new Error('Pterodactyl configuration missing. Please check PTERO_URL and PTERO_APP_KEY.');
    }

    const users = await readJSON(USERS_FILE);
    const user = users[userEmail];

    if (!user) {
      throw new Error(`User not found: ${userEmail}`);
    }

    let pterodactylUserId = user?.pterodactylUserId;

    // If no Pterodactyl user ID, try to find or create one
    if (!pterodactylUserId) {
      console.log('[Game Server] No user ID found, attempting to find existing user...');

      try {
        const existingUsers = await pteroRequest('get', `/api/application/users?filter[email]=${userEmail}`, {}, false);
        if (existingUsers.data.length > 0) {
          pterodactylUserId = existingUsers.data[0].attributes.id;
          console.log('[Game Server] Found existing user ID:', pterodactylUserId);

          // Update user record
          user.pterodactylUserId = pterodactylUserId;
          await writeJSON(USERS_FILE, users);
        } else {
          // Create new Pterodactyl user
          console.log('[Game Server] Creating new Pterodactyl user...');

          const pteroUserData = {
            email: userEmail,
            username: userEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') + Math.random().toString(36).substr(2, 4),
            first_name: user.fullName?.split(' ')[0] || 'User',
            last_name: user.fullName?.split(' ').slice(1).join(' ') || 'Account',
            password: Math.random().toString(36).substring(2, 15) // Generate random password
          };

          const pteroResponse = await pteroRequest('post', '/api/application/users', pteroUserData, false);
          pterodactylUserId = pteroResponse.attributes.id;

          // Update user record
          user.pterodactylUserId = pterodactylUserId;
          await writeJSON(USERS_FILE, users);

          console.log('[Game Server] Created new user ID:', pterodactylUserId);
        }
      } catch (userError) {
        console.error('[Game Server] User creation/lookup failed:', userError.message);
        // Fallback to default user ID
        pterodactylUserId = 1;
        console.log('[Game Server] Using fallback user ID:', pterodactylUserId);
      }
    }

    console.log('[Game Server] Using Pterodactyl user ID:', pterodactylUserId);

    // Get Docker image and startup command based on game type
    const getGameConfig = (gameType) => {
        const configs = {
          minecraft: {
            dockerImage: 'ghcr.io/pterodactyl/yolks:java_17',
            startup: 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -Dterminal.jline=false -Dterminal.ansi=true -jar {{SERVER_JARFILE}}',
            environment: {
              SERVER_JARFILE: 'server.jar',
              MINECRAFT_VERSION: 'latest',
              BUILD_TYPE: 'recommended',
              BUILD_NUMBER: 'latest',
              MC_VERSION: 'latest',
              VERSION: 'latest',
              VANILLA_VERSION: 'latest'
            }
          },
        rust: {
          dockerImage: 'ghcr.io/pterodactyl/games:rust',
          startup: './RustDedicated -batchmode +server.port {{SERVER_PORT}} +server.identity "rust" +rcon.port {{RCON_PORT}} +rcon.web true +server.hostname "{{HOSTNAME}}" +server.level "{{LEVEL}}" +server.description "{{DESCRIPTION}}" +server.url "{{SERVER_URL}}" +server.headerimage "{{HEADER_IMAGE}}" +server.logoimage "{{LOGO_IMAGE}}" +server.maxplayers {{MAX_PLAYERS}} +rcon.password "{{RCON_PASS}}" +server.saveinterval {{SAVE_INTERVAL}} {{ADDITIONAL_ARGS}}',
          environment: {
            HOSTNAME: 'A Rust Server',
            LEVEL: 'Procedural Map',
            DESCRIPTION: 'Powered by Pterodactyl',
            MAX_PLAYERS: '50',
            RCON_PASS: 'CHANGEME',
            SAVE_INTERVAL: '300'
          }
        },
        csgo: {
          dockerImage: 'ghcr.io/pterodactyl/games:source',
          startup: './srcds_run -game csgo -console -usercon +game_type 0 +game_mode 1 +mapgroup mg_active +map de_dust2 -port {{SERVER_PORT}} +rcon_password "{{RCON_PASS}}" +hostname "{{HOSTNAME}}"',
          environment: {
            HOSTNAME: 'CS:GO Server',
            RCON_PASS: 'CHANGEME'
          }
        },
        gmod: {
          dockerImage: 'ghcr.io/pterodactyl/games:source',
          startup: './srcds_run -game garrysmod -console -usercon +hostname "{{HOSTNAME}}" +map {{SRCDS_MAP}} -port {{SERVER_PORT}} +gamemode {{GAMEMODE}} +maxplayers {{MAX_PLAYERS}} +rcon_password "{{RCON_PASS}}"',
          environment: {
            HOSTNAME: 'Garry\'s Mod Server',
            SRCDS_MAP: 'gm_flatgrass',
            GAMEMODE: 'sandbox',
            MAX_PLAYERS: '20',
            RCON_PASS: 'CHANGEME'
          }
        },
        ark: {
          dockerImage: 'ghcr.io/pterodactyl/games:steamcmd',
          startup: './ShooterGameServer TheIsland?listen?SessionName="{{SESSION_NAME}}"?ServerPassword="{{ARK_PASSWORD}}"?ServerAdminPassword="{{ARK_ADMIN_PASSWORD}}"?Port={{SERVER_PORT}}?QueryPort={{QUERY_PORT}}?MaxPlayers={{MAX_PLAYERS}}',
          environment: {
            SESSION_NAME: 'ARK Server',
            ARK_PASSWORD: '',
            ARK_ADMIN_PASSWORD: 'CHANGEME',
            MAX_PLAYERS: '20'
          }
        },
        valheim: {
          dockerImage: 'ghcr.io/pterodactyl/games:steamcmd',
          startup: './valheim_server.x86_64 -name "{{SERVER_NAME}}" -port {{SERVER_PORT}} -world "{{WORLD_NAME}}" -password "{{PASSWORD}}" -public {{PUBLIC_SERVER}}',
          environment: {
            SERVER_NAME: 'Valheim Server',
            WORLD_NAME: 'Dedicated',
            PASSWORD: 'CHANGEME',
            PUBLIC_SERVER: '1'
          }
        },
        discord: {
          dockerImage: 'ghcr.io/pterodactyl/yolks:nodejs_18',
          startup: 'if [[ -d .git ]] && [[ {{AUTO_UPDATE}} == "1" ]]; then git pull; fi; if [[ ! -z ${NODE_PACKAGES} ]]; then /usr/local/bin/npm install ${NODE_PACKAGES}; fi; if [[ ! -z ${UNNODE_PACKAGES} ]]; then /usr/local/bin/npm uninstall ${UNNODE_PACKAGES}; fi; if [ -f /home/container/package.json ]; then /usr/local/bin/npm install; fi; /usr/local/bin/node /home/container/{{BOT_JS_FILE}}',
          environment: {
            BOT_JS_FILE: 'index.js',
            AUTO_UPDATE: '0'
          }
        }
      };
      return configs[gameType] || configs.minecraft;
    };

    const gameConfig = getGameConfig(gamePlan.gameType);
    const serverName = `${userEmail.split('@')[0]}-${gamePlan.gameType}-${gamePlan.name}-${Date.now()}`.substring(0, 40);

    const serverData = {
      name: serverName,
      user: pterodactylUserId,
      nest: NEST_ID,
      egg: gamePlan.eggId,
      docker_image: gameConfig.dockerImage,
      startup: gameConfig.startup,
      environment: gameConfig.environment,
      limits: {
        memory: gamePlan.ram, // Already in MB
        swap: 0,
        disk: gamePlan.disk, // Already in MB
        io: 500,
        cpu: gamePlan.cpu
      },
      feature_limits: {
        databases: gamePlan.databases,
        backups: gamePlan.backups,
        allocations: gamePlan.allocations
      },
      deploy: {
        locations: [LOCATION_ID],
        dedicated_ip: false,
        port_range: []
      },
      allocation: parseInt(gamePlan.nodeId) // Specify which node to deploy to
    };

    console.log('[Game Server] Server data prepared:', {
      name: serverData.name,
      user: serverData.user,
      memory: serverData.limits.memory,
      disk: serverData.limits.disk,
      cpu: serverData.limits.cpu,
      egg: gamePlan.eggId,
      gameType: gamePlan.gameType,
      node: gamePlan.nodeId
    });

    const response = await pteroRequest('post', '/api/application/servers', serverData, false);

    if (!response || !response.attributes) {
      throw new Error('Invalid response from Pterodactyl API');
    }

    const serverId = response.attributes.identifier;

    if (!serverId) {
      throw new Error('Game server creation succeeded but no server ID returned');
    }

    // Get server allocation info (IP/Port)
    let serverInfo = { id: serverId, ip: 'portal.novanodes.space', port: 25565 };

    try {
      // Wait a moment for allocations to be assigned
      await new Promise(resolve => setTimeout(resolve, 2000));

      const serverDetailsResponse = await pteroRequest('get', `/api/application/servers/${serverId}?include=allocations`, {}, false);

      if (serverDetailsResponse.attributes.relationships?.allocations?.data?.length > 0) {
        const primaryAllocation = serverDetailsResponse.attributes.relationships.allocations.data.find(
          alloc => alloc.attributes.is_default
        ) || serverDetailsResponse.attributes.relationships.allocations.data[0];

        if (primaryAllocation) {
          serverInfo.ip = primaryAllocation.attributes.ip;
          serverInfo.port = primaryAllocation.attributes.port;
        }
      }
    } catch (allocError) {
      console.warn('[Game Server] Could not get allocation info:', allocError.message);
      // Use default values
    }

    console.log(`✓ Game server created successfully: ${serverId} at ${serverInfo.ip}:${serverInfo.port}`);

    // Register with lifecycle management system
    try {
      const { registerNewServer } = require('./src/services');
      await registerNewServer({
        serverId: serverId,
        pterodactylServerId: serverId,
        userId: userEmail,
        userEmail: userEmail,
        serverType: 'game',
        serverName: serverName,
        planId: gamePlan.id,
        planName: gamePlan.name,
        ip: serverInfo.ip,
        port: serverInfo.port,
        monthlyPrice: monthlyPrice || gamePlan.priceMonthly || 0,
        resources: {
          ram: Math.round(gamePlan.ram / 1024), // Convert MB to GB
          cpu: gamePlan.cpu,
          storage: Math.round(gamePlan.disk / 1024), // Convert MB to GB
          databases: gamePlan.databases,
          backups: gamePlan.backups
        },
        metadata: {
          gameType: gamePlan.gameType,
          cpuType: gamePlan.cpuType,
          location: gamePlan.location
        }
      });
      console.log(`[Game Server] Server ${serverId} registered with lifecycle system (expires in 30 days)`);
    } catch (lifecycleError) {
      console.warn('[Game Server] Could not register with lifecycle system:', lifecycleError.message);
    }

    return serverInfo;

  } catch (error) {
    console.error('[Create Game Server Error]:', error.response?.data || error.message);

    // Log detailed error information
    if (error.response?.data?.errors) {
      console.error('[Pterodactyl API Errors]:');
      error.response.data.errors.forEach((err, index) => {
        console.error(`  ${index + 1}. ${err.detail} (Code: ${err.code || 'N/A'})`);
      });
    }

    // Provide more specific error messages
    if (error.response?.status === 422) {
      const firstError = error.response.data.errors?.[0];
      if (firstError?.source?.field) {
        throw new Error(`Validation error in ${firstError.source.field}: ${firstError.detail}`);
      }
      throw new Error('Game server configuration validation failed. Please check your plan settings.');
    } else if (error.response?.status === 403) {
      throw new Error('Insufficient permissions to create game server. Please check API key permissions.');
    } else if (error.response?.status === 404) {
      throw new Error('Pterodactyl panel endpoint not found. Please check PTERO_URL configuration.');
    } else if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      throw new Error('Cannot connect to Pterodactyl panel. Please check PTERO_URL and network connectivity.');
    }

    // Return original error message if no specific handling
    throw new Error(error.response?.data?.errors?.[0]?.detail || error.message || 'Unknown game server creation error');
  }
}

async function createPterodactylServer(userEmail, plan, serverType = 'paper', nodeId = '1', monthlyPrice = 0) {
  try {
    // Normalize email to lowercase
    userEmail = userEmail.toLowerCase().trim();

    console.log('[Pterodactyl] Creating server for:', userEmail);
    console.log('[Pterodactyl] Plan details:', { id: plan.id, name: plan.name, resources: plan.resources });
    console.log('[Pterodactyl] Server configuration:', { serverType, nodeId, monthlyPrice });

    // Validate inputs
    if (!userEmail || !plan) {
      throw new Error('Missing required parameters: userEmail or plan');
    }

    // Validate server type and node
    const selectedServerType = MINECRAFT_SERVER_TYPES[serverType];
    const selectedNode = MINECRAFT_NODES[nodeId];

    if (!selectedServerType) {
      throw new Error(`Invalid server type: ${serverType}. Available types: ${Object.keys(MINECRAFT_SERVER_TYPES).join(', ')}`);
    }

    if (!selectedNode) {
      throw new Error(`Invalid node ID: ${nodeId}. Available nodes: ${Object.keys(MINECRAFT_NODES).join(', ')}`);
    }

    // Check if node is enabled
    const nodeEnabled = await isNodeEnabled(selectedNode.id.toString());
    if (!nodeEnabled) {
      throw new Error(`Node ${selectedNode.name} (ID: ${selectedNode.id}) is currently disabled. Please select a different node or contact support.`);
    }

    console.log('[Pterodactyl] ✓ Node is enabled and available');

    if (!PTERO_URL || !PTERO_APP_KEY) {
      throw new Error('Pterodactyl configuration missing. Please check PTERO_URL and PTERO_APP_KEY.');
    }

    const users = await readJSON(USERS_FILE);
    const user = users[userEmail];

    if (!user) {
      throw new Error(`User not found: ${userEmail}`);
    }

    let pterodactylUserId = user?.pterodactylUserId;

    // If no Pterodactyl user ID, try to find or create one
    if (!pterodactylUserId) {
      console.log('[Pterodactyl] No user ID found, attempting to find existing user...');

      try {
        const existingUsers = await pteroRequest('get', `/api/application/users?filter[email]=${userEmail}`, {}, false);
        if (existingUsers.data.length > 0) {
          pterodactylUserId = existingUsers.data[0].attributes.id;
          console.log('[Pterodactyl] Found existing user ID:', pterodactylUserId);

          // Update user record
          user.pterodactylUserId = pterodactylUserId;
          await writeJSON(USERS_FILE, users);
        } else {
          // Create new Pterodactyl user
          console.log('[Pterodactyl] Creating new Pterodactyl user...');

          const pteroUserData = {
            email: userEmail,
            username: userEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') + Math.random().toString(36).substr(2, 4),
            first_name: user.fullName?.split(' ')[0] || 'User',
            last_name: user.fullName?.split(' ').slice(1).join(' ') || 'Account',
            password: Math.random().toString(36).substring(2, 15) // Generate random password
          };

          const pteroResponse = await pteroRequest('post', '/api/application/users', pteroUserData, false);
          pterodactylUserId = pteroResponse.attributes.id;

          // Update user record
          user.pterodactylUserId = pterodactylUserId;
          await writeJSON(USERS_FILE, users);

          console.log('[Pterodactyl] Created new user ID:', pterodactylUserId);
        }
      } catch (userError) {
        console.error('[Pterodactyl] User creation/lookup failed:', userError.message);
        // Fallback to default user ID
        pterodactylUserId = 1;
        console.log('[Pterodactyl] Using fallback user ID:', pterodactylUserId);
      }
    }

    console.log('[Pterodactyl] Using Pterodactyl user ID:', pterodactylUserId);

    // Validate plan resources
    const ramAmount = plan.resources?.ram?.amount || 2;
    const storageAmount = plan.resources?.storage?.amount || 20;
    const cpuPercentage = plan.resources?.cpu?.percentage || 100;

    if (ramAmount < 1 || ramAmount > 64) {
      throw new Error(`Invalid RAM amount: ${ramAmount}GB. Must be between 1-64GB.`);
    }

    if (storageAmount < 1 || storageAmount > 2000) {
      throw new Error(`Invalid storage amount: ${storageAmount}GB. Must be between 1-2000GB.`);
    }

    // Use server type configuration for environment variables
    // FORGE IS DISABLED - only Paper, Sponge, Vanilla, BungeeCord supported
    const environment = selectedServerType.defaultEnv || {
      SERVER_JARFILE: 'server.jar',
      MINECRAFT_VERSION: 'latest',
      BUILD_TYPE: 'latest'
    };

    // Add common variables
    const fullEnvironment = {
      ...environment,
      MC_VERSION: environment.MINECRAFT_VERSION || 'latest',
      VERSION: environment.MINECRAFT_VERSION || 'latest',
      BUILD_NUMBER: environment.BUILD_NUMBER || 'latest'
    };

    const serverName = `${userEmail.split('@')[0]}-${selectedServerType.name.toLowerCase()}-${plan.name}-${Date.now()}`.substring(0, 40);

    // Try to create allocation on selected node
    let allocationId = null;

    try {
      console.log(`[Pterodactyl] Attempting to create allocation on ${selectedNode.name} (ID: ${selectedNode.id})...`);

      // Get available allocations on selected node
      const nodeAllocations = await pteroRequest('get', `/api/application/nodes/${selectedNode.id}/allocations`, {}, false);
      const availableAllocation = nodeAllocations.data.find(alloc => !alloc.attributes.assigned);

      if (availableAllocation) {
        allocationId = availableAllocation.attributes.id;
        console.log(`[Pterodactyl] Found available allocation on ${selectedNode.name}:`, allocationId);
      } else {
        // Create new allocation on selected node
        const defaultPort = serverType === 'bungeecord' ? '25577' : '25565';
        const newAllocation = await pteroRequest('post', `/api/application/nodes/${selectedNode.id}/allocations`, {
          ip: nodeAllocations.data[0]?.attributes.ip || '0.0.0.0',
          ports: [defaultPort]
        }, false);
        allocationId = newAllocation.attributes.id;
        console.log(`[Pterodactyl] Created new allocation on ${selectedNode.name}:`, allocationId);
      }
    } catch (allocError) {
      console.warn(`[Pterodactyl] Could not secure ${selectedNode.name} allocation:`, allocError.message);
      console.log('[Pterodactyl] Falling back to location-based deployment...');
    }

    const serverData = {
      name: serverName,
      user: pterodactylUserId,
      nest: MINECRAFT_NEST_ID,
      egg: selectedServerType.eggId,
      docker_image: selectedServerType.dockerImage || 'ghcr.io/pterodactyl/yolks:java_21',
      startup: selectedServerType.startup || 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar {{SERVER_JARFILE}}',
      environment: fullEnvironment,
      limits: {
        memory: ramAmount * 1024, // Convert GB to MB
        swap: 0,
        disk: storageAmount * 1024, // Convert GB to MB
        io: 500,
        cpu: cpuPercentage
      },
      feature_limits: {
        databases: plan.resources?.databases || 1,
        backups: plan.resources?.backups?.retention || 3,
        allocations: plan.resources?.allocations || 1
      },
      // Use specific allocation if we got one from selected node, otherwise use location-based deployment
      ...(allocationId ? {
        allocation: {
          default: allocationId
        }
      } : {
        deploy: {
          locations: [selectedNode.location],
          dedicated_ip: false,
          port_range: []
        }
      })
    };

    console.log('[Pterodactyl] Server data prepared:', {
      name: serverData.name,
      user: serverData.user,
      nest: serverData.nest,
      egg: serverData.egg,
      serverType: selectedServerType.name,
      node: selectedNode.name,
      memory: serverData.limits.memory,
      disk: serverData.limits.disk,
      cpu: serverData.limits.cpu,
      environment: serverData.environment
    });

    console.log('[Pterodactyl] Environment variables:', JSON.stringify(serverData.environment, null, 2));

    const response = await pteroRequest('post', '/api/application/servers', serverData, false);

    if (!response || !response.attributes) {
      throw new Error('Invalid response from Pterodactyl API');
    }

    const serverId = response.attributes.identifier;

    if (!serverId) {
      throw new Error('Server creation succeeded but no server ID returned');
    }

    // Get server allocation info (IP/Port)
    let serverInfo = { id: serverId, ip: 'portal.novanodes.space', port: 25565 };

    try {
      // Wait a moment for allocations to be assigned
      await new Promise(resolve => setTimeout(resolve, 2000));

      const serverDetailsResponse = await pteroRequest('get', `/api/application/servers/${serverId}?include=allocations`, {}, false);

      if (serverDetailsResponse.attributes.relationships?.allocations?.data?.length > 0) {
        const primaryAllocation = serverDetailsResponse.attributes.relationships.allocations.data.find(
          alloc => alloc.attributes.is_default
        ) || serverDetailsResponse.attributes.relationships.allocations.data[0];

        if (primaryAllocation) {
          serverInfo.ip = primaryAllocation.attributes.ip;
          serverInfo.port = primaryAllocation.attributes.port;
        }
      }
    } catch (allocError) {
      console.warn('[Pterodactyl] Could not get allocation info:', allocError.message);
      // Use default values
    }

    console.log(`✓ Server created successfully: ${serverId} at ${serverInfo.ip}:${serverInfo.port}`);

    // Register with lifecycle management system
    try {
      const { registerNewServer } = require('./src/services');
      await registerNewServer({
        serverId: serverId,
        pterodactylServerId: serverId,
        userId: userEmail,
        userEmail: userEmail,
        serverType: 'minecraft',
        serverName: serverName,
        planId: plan.id || plan.name,
        planName: plan.name || plan.displayName,
        nodeId: nodeId,
        ip: serverInfo.ip,
        port: serverInfo.port,
        monthlyPrice: monthlyPrice || plan.price || 0,
        resources: {
          ram: ramAmount,
          cpu: cpuPercentage,
          storage: storageAmount,
          databases: plan.resources?.databases || 1,
          backups: plan.resources?.backups?.retention || 3,
          allocations: plan.resources?.allocations || 1
        },
        metadata: {
          serverType: serverType,
          nodeId: nodeId,
          nodeName: selectedNode.name
        }
      });
      console.log(`[Pterodactyl] Server ${serverId} registered with lifecycle system (expires in 30 days)`);
    } catch (lifecycleError) {
      console.warn('[Pterodactyl] Could not register with lifecycle system:', lifecycleError.message);
    }

    // Trigger server installation to download server.jar
    try {
      console.log('[Pterodactyl] Triggering server installation...');
      await pteroRequest('post', `/api/application/servers/${serverId}/reinstall`, {}, false);
      console.log('[Pterodactyl] Server installation triggered successfully');
    } catch (installError) {
      console.warn('[Pterodactyl] Could not trigger installation:', installError.message);
      console.log('[Pterodactyl] Server may need manual installation through panel');
    }

    return serverInfo;

  } catch (error) {
    console.error('[Create Server Error]:', error.response?.data || error.message);

    // Log detailed error information
    if (error.response?.data?.errors) {
      console.error('[Pterodactyl API Errors]:');
      error.response.data.errors.forEach((err, index) => {
        console.error(`  ${index + 1}. Field: ${err.source?.field || 'unknown'}`);
        console.error(`     Detail: ${err.detail}`);
        console.error(`     Code: ${err.code || 'N/A'}`);
        console.error(`     Meta: ${JSON.stringify(err.meta || {})}`);
      });
    }

    // Provide more specific error messages
    if (error.response?.status === 422) {
      const firstError = error.response.data.errors?.[0];
      if (firstError?.source?.field) {
        throw new Error(`Validation error in ${firstError.source.field}: ${firstError.detail}`);
      }
      throw new Error('Server configuration validation failed. Please check your plan settings.');
    } else if (error.response?.status === 403) {
      throw new Error('Insufficient permissions to create server. Please check API key permissions.');
    } else if (error.response?.status === 404) {
      throw new Error('Pterodactyl panel endpoint not found. Please check PTERO_URL configuration.');
    } else if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      throw new Error('Cannot connect to Pterodactyl panel. Please check PTERO_URL and network connectivity.');
    }

    // Return original error message if no specific handling
    throw new Error(error.response?.data?.errors?.[0]?.detail || error.message || 'Unknown server creation error');
  }
}

// Nova Nodes - Server Creation Endpoint
app.post('/api/servers/create', authMiddleware, apiLimiter, async (req, res) => {
  try {
    const { name, version, type, config } = req.body;

    // Validate input
    if (!name || !config) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate configuration
    const { ram, cpu, storage, backup, allocation } = config;
    if (!ram || !cpu || !storage) {
      return res.status(400).json({ error: 'Invalid server configuration' });
    }

    console.log(`[Nova Nodes] Creating server for ${req.auth.email}:`, { name, version, type, config });

    // Create custom plan based on configuration
    const customPlan = {
      name: 'custom',
      resources: {
        ram: { amount: ram },
        cpu: { percentage: cpu * 100 }, // 100% per core
        storage: { amount: storage },
        databases: 2,
        backups: { retention: backup || 3 }, // Use configured backup slots
        allocations: allocation || 1 // Use configured allocations
      }
    };

    // Create server in Pterodactyl
    const serverId = await createNovaNodesServer(req.auth.email, name, version, type, customPlan);

    // Update user data
    const users = await readJSON(USERS_FILE);
    const user = users[req.auth.email];

    if (!user.servers) {
      user.servers = {};
    }

    user.servers[serverId] = {
      id: serverId,
      name: name,
      plan: 'custom',
      version: version,
      type: type,
      config: config,
      createdAt: Date.now(),
      status: 'installing',
      ip: 'Configuring...',
      port: 25565
    };

    await writeJSON(USERS_FILE, users);

    // Update server-to-user mapping
    const serversToUsers = await readJSON(SERVERS_TO_USERS_FILE);
    serversToUsers[serverId] = req.auth.email;
    await writeJSON(SERVERS_TO_USERS_FILE, serversToUsers);

    console.log(`✓ [Nova Nodes] Server ${serverId} created successfully for ${req.auth.email}`);

    res.json({
      success: true,
      serverId: serverId,
      message: 'Server deployment initiated',
      estimatedTime: '60 seconds',
      ip: 'Configuring...',
      port: 25565
    });

  } catch (error) {
    console.error('[Nova Nodes Server Creation]:', error);
    res.status(500).json({
      error: 'Server creation failed',
      message: error.message
    });
  }
});

// Enhanced server creation function for Nova Nodes
async function createNovaNodesServer(userEmail, serverName, version, serverType, plan) {
  try {
    console.log('[Nova Nodes] Creating Pterodactyl server:', { userEmail, serverName, version, serverType });

    const users = await readJSON(USERS_FILE);
    const user = users[userEmail];
    let pterodactylUserId = user?.pterodactylUserId || 1;

    // Enhanced environment variables based on server type and version
    const environment = {
      SERVER_JARFILE: 'server.jar',
      MINECRAFT_VERSION: version || 'latest',
      BUILD_NUMBER: 'latest',
      SERVER_VERSION: version || 'latest',
      VANILLA_VERSION: version || 'latest',
      FORGE_VERSION: version || 'recommended',
      PAPER_VERSION: version || 'latest',
      SPIGOT_VERSION: version || 'latest',
      PURPUR_VERSION: version || 'latest',
      FABRIC_VERSION: version || 'latest',
      DL_PATH: 'https://launcher.mojang.com/v1/objects',
      MAX_PLAYERS: '20', // Default player limit
      SERVER_PORT: '25565',
      MEMORY_OVERHEAD: '512',
      STARTUP_DONE_REGEX: ')! For help, type "help"',
      // Nova Nodes specific
      SERVER_TYPE: serverType || 'paper',
      AUTO_UPDATE: 'true',
      ENABLE_RCON: 'true',
      RCON_PASSWORD: 'nova' + Math.random().toString(36).substring(7)
    };

    // Adjust startup command based on server type
    let startupCommand = 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar {{SERVER_JARFILE}}';

    if (serverType === 'fabric') {
      startupCommand = 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar fabric-server-launch.jar nogui';
    } else if (serverType === 'forge') {
      startupCommand = 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar forge-server.jar nogui';
    }

    const serverData = {
      name: serverName.substring(0, 40),
      user: pterodactylUserId,
      egg: EGG_ID,
      docker_image: 'ghcr.io/pterodactyl/yolks:java_17',
      startup: startupCommand,
      environment: environment,
      limits: {
        memory: (plan.resources?.ram?.amount || 2) * 1024,
        swap: 0,
        disk: (plan.resources?.storage?.amount || 20) * 1024,
        io: 500,
        cpu: plan.resources?.cpu?.percentage || 100
      },
      feature_limits: {
        databases: plan.resources?.databases || 2,
        backups: plan.resources?.backups?.retention || 3,
        allocations: plan.resources?.allocations || 1 // This sets the allocation limit in Pterodactyl
      },
      deploy: {
        locations: [LOCATION_ID],
        dedicated_ip: false,
        port_range: []
      }
    };

    const response = await pteroRequest('post', '/api/application/servers', serverData, false);
    const serverId = response.attributes.identifier;

    console.log(`✓ [Nova Nodes] Server created: ${serverId} (${serverType} ${version}) with allocation limit: ${plan.resources?.allocations || 1}`);
    console.log('[Nova Nodes] 🔍 ALLOCATION DEBUG - plan.resources:', plan.resources);
    console.log('[Nova Nodes] 🔍 ALLOCATION DEBUG - plan.resources.allocations:', plan.resources?.allocations);

    return serverId; // Return the server ID

  } catch (error) {
    console.error('[Nova Nodes Create Server Error]:', error.response?.data || error.message);
    if (error.response?.data?.errors) {
      error.response.data.errors.forEach(err => {
        console.error(`  ✗ ${err.detail}`);
      });
    }
    throw new Error(error.response?.data?.errors?.[0]?.detail || error.message);
  }
}

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'nova-nodes-pro.html')));
app.get('/nova-nodes-pro', (req, res) => res.sendFile(path.join(__dirname, 'public', 'nova-nodes-pro.html')));
app.get('/nova-nodes-pro.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'nova-nodes-pro.html')));
app.get('/luxen', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/index.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/nova-nodes', (req, res) => res.sendFile(path.join(__dirname, 'public', 'nova-nodes.html')));
app.get('/nova-nodes.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'nova-nodes.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/admin.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/login.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/login-modern.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login-modern.html')));
app.get('/register.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));
app.get('/my-server.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'my-server.html')));

// Global error handler for unhandled errors
app.use((error, req, res, next) => {
  console.error('[Global Error Handler]:', error);
  console.error('[Global Error Handler] Stack:', error.stack);

  // Always return JSON error response
  if (!res.headersSent) {
    res.status(500).json({
      error: 'Internal server error',
      message: error.message || 'Something went wrong', // Always show error message for debugging
      timestamp: new Date().toISOString()
    });
  }
});

// ========================================
// TICKET SYSTEM API ENDPOINTS
// ========================================

// Helper function to generate ticket ID
function generateTicketId() {
  return 'TKT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

// Helper function to generate message ID
function generateMessageId() {
  return 'MSG-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

// Create a new ticket
app.post('/api/tickets', authMiddleware, async (req, res) => {
  try {
    const { clientId, userId, userName, subject, message, priority, attachments } = req.body;

    if (!clientId || !userId || !userName || !subject || !message || !priority) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const ticketId = generateTicketId();
    const messageId = generateMessageId();
    const now = Date.now();

    const initialMessage = {
      messageId,
      sender: 'user',
      text: message,
      timestamp: now,
      attachments: attachments || []
    };

    const ticket = {
      ticketId,
      userId,
      userName,
      subject,
      messages: {
        [messageId]: initialMessage
      },
      status: 'open',
      priority,
      createdAt: now,
      updatedAt: now,
      clientId
    };

    if (!tickets[clientId]) {
      tickets[clientId] = {};
    }

    tickets[clientId][ticketId] = ticket;
    await writeJSON(TICKETS_FILE, tickets);

    console.log(`[Tickets] Created ticket ${ticketId} for user ${userId}`);
    res.json({ ticketId });

  } catch (error) {
    console.error('[Tickets] Create ticket error:', error);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
});

// Get all tickets for a client (admin view)
app.get('/api/tickets', authMiddleware, async (req, res) => {
  try {
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const clientTickets = tickets[clientId] || {};

    const ticketList = Object.values(clientTickets).sort((a, b) => b.updatedAt - a.updatedAt);
    res.json(ticketList);

  } catch (error) {
    console.error('[Tickets] Get all tickets error:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

// Get tickets for a specific user
app.get('/api/tickets/user/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const clientTickets = tickets[clientId] || {};

    const userTickets = Object.values(clientTickets)
      .filter(ticket => ticket.userId === userId)
      .sort((a, b) => b.updatedAt - a.updatedAt);

    res.json(userTickets);

  } catch (error) {
    console.error('[Tickets] Get user tickets error:', error);
    res.status(500).json({ error: 'Failed to fetch user tickets' });
  }
});

// Get a specific ticket
app.get('/api/tickets/:ticketId', authMiddleware, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const ticket = tickets[clientId]?.[ticketId];

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(ticket);

  } catch (error) {
    console.error('[Tickets] Get ticket error:', error);
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
});

// Add message to ticket
app.post('/api/tickets/:ticketId/messages', authMiddleware, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { clientId, message, attachments, sender } = req.body;

    if (!clientId || !message || !sender) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const ticket = tickets[clientId]?.[ticketId];

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const messageId = generateMessageId();
    const now = Date.now();

    const newMessage = {
      messageId,
      sender,
      text: message,
      timestamp: now,
      attachments: attachments || []
    };

    ticket.messages[messageId] = newMessage;
    ticket.updatedAt = now;

    await writeJSON(TICKETS_FILE, tickets);

    console.log(`[Tickets] Added message to ticket ${ticketId} from ${sender}`);
    res.json({ success: true, messageId });

  } catch (error) {
    console.error('[Tickets] Add message error:', error);
    res.status(500).json({ error: 'Failed to add message' });
  }
});

// Update ticket status
app.put('/api/tickets/:ticketId/status', authMiddleware, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { clientId, status } = req.body;

    if (!clientId || !status) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const ticket = tickets[clientId]?.[ticketId];

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    ticket.status = status;
    ticket.updatedAt = Date.now();

    await writeJSON(TICKETS_FILE, tickets);

    console.log(`[Tickets] Updated ticket ${ticketId} status to ${status}`);
    res.json({ success: true });

  } catch (error) {
    console.error('[Tickets] Update status error:', error);
    res.status(500).json({ error: 'Failed to update ticket status' });
  }
});

// Update ticket priority
app.put('/api/tickets/:ticketId/priority', authMiddleware, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { clientId, priority } = req.body;

    if (!clientId || !priority) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const ticket = tickets[clientId]?.[ticketId];

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    ticket.priority = priority;
    ticket.updatedAt = Date.now();

    await writeJSON(TICKETS_FILE, tickets);

    console.log(`[Tickets] Updated ticket ${ticketId} priority to ${priority}`);
    res.json({ success: true });

  } catch (error) {
    console.error('[Tickets] Update priority error:', error);
    res.status(500).json({ error: 'Failed to update ticket priority' });
  }
});

// Assign ticket to admin
app.put('/api/tickets/:ticketId/assign', authMiddleware, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { clientId, adminId } = req.body;

    if (!clientId || !adminId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const ticket = tickets[clientId]?.[ticketId];

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    ticket.assignedTo = adminId;
    ticket.updatedAt = Date.now();

    await writeJSON(TICKETS_FILE, tickets);

    console.log(`[Tickets] Assigned ticket ${ticketId} to ${adminId}`);
    res.json({ success: true });

  } catch (error) {
    console.error('[Tickets] Assign ticket error:', error);
    res.status(500).json({ error: 'Failed to assign ticket' });
  }
});

// Add internal notes to ticket
app.put('/api/tickets/:ticketId/notes', authMiddleware, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { clientId, notes } = req.body;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const ticket = tickets[clientId]?.[ticketId];

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    ticket.internalNotes = notes;
    ticket.updatedAt = Date.now();

    await writeJSON(TICKETS_FILE, tickets);

    console.log(`[Tickets] Updated internal notes for ticket ${ticketId}`);
    res.json({ success: true });

  } catch (error) {
    console.error('[Tickets] Update notes error:', error);
    res.status(500).json({ error: 'Failed to update internal notes' });
  }
});

// Delete ticket (admin only)
app.delete('/api/tickets/:ticketId', authMiddleware, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const tickets = await readJSON(TICKETS_FILE);
    const ticket = tickets[clientId]?.[ticketId];

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Delete the ticket
    delete tickets[clientId][ticketId];

    // If no more tickets for this client, clean up the client entry
    if (Object.keys(tickets[clientId]).length === 0) {
      delete tickets[clientId];
    }

    await writeJSON(TICKETS_FILE, tickets);

    console.log(`[Tickets] Deleted ticket ${ticketId} for client ${clientId}`);
    res.json({ success: true, message: 'Ticket deleted successfully' });

  } catch (error) {
    console.error('[Tickets] Delete ticket error:', error);
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
});

// ==========================================
// INVOICE MANAGEMENT ENDPOINTS
// ==========================================

// Create a new invoice
app.post('/api/invoices', authMiddleware, async (req, res) => {
  try {
    const { clientId, userId, userEmail, userName, amount, currency = 'INR', serviceType, planId, planName, serverId, serverName, dueDate, metadata } = req.body;

    if (!clientId || !userId || !userEmail || !userName || !amount || !serviceType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const invoices = await readJSON(INVOICES_FILE);

    if (!invoices[clientId]) {
      invoices[clientId] = {};
    }

    const invoiceId = `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();

    const newInvoice = {
      invoiceId,
      userId,
      userEmail,
      userName,
      amount,
      currency,
      status: 'pending',
      serviceType,
      planId,
      planName,
      serverId,
      serverName,
      serverCreationStatus: serverId ? 'pending' : undefined,
      createdAt: now,
      updatedAt: now,
      dueDate: dueDate || (now + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      paymentAttempts: [],
      metadata: metadata || {}
    };

    invoices[clientId][invoiceId] = newInvoice;
    await writeJSON(INVOICES_FILE, invoices);

    console.log(`[Invoices] Created invoice ${invoiceId} for user ${userEmail} - ${serviceType} - $${amount}`);
    res.json({ invoiceId, invoice: newInvoice });

  } catch (error) {
    console.error('[Invoices] Create invoice error:', error);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// Get all invoices for a client (admin view)
app.get('/api/invoices', authMiddleware, async (req, res) => {
  try {
    const { clientId } = req.query;
    const defaultClientId = 'default-client';
    const targetClientId = clientId || defaultClientId;

    console.log(`[Invoices API] Request for clientId: ${targetClientId}`);

    const invoices = await readJSON(INVOICES_FILE);
    const clientInvoices = invoices[targetClientId] || {};

    // Convert to array and sort by creation date (newest first)
    const invoiceArray = Object.values(clientInvoices).sort((a, b) => b.createdAt - a.createdAt);

    console.log(`[Invoices] Retrieved ${invoiceArray.length} invoices for client ${targetClientId}`);
    res.json(invoiceArray);

  } catch (error) {
    console.error('[Invoices] Get invoices error:', error);
    res.status(500).json({ error: 'Failed to retrieve invoices' });
  }
});

// Get invoices for a specific user
app.get('/api/invoices/user/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const invoices = await readJSON(INVOICES_FILE);
    const clientInvoices = invoices[clientId] || {};

    // Filter invoices for the specific user
    const userInvoices = Object.values(clientInvoices)
      .filter(invoice => invoice.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt);

    console.log(`[Invoices] Retrieved ${userInvoices.length} invoices for user ${userId}`);
    res.json(userInvoices);

  } catch (error) {
    console.error('[Invoices] Get user invoices error:', error);
    res.status(500).json({ error: 'Failed to retrieve user invoices' });
  }
});

// Get a specific invoice
app.get('/api/invoices/:invoiceId', async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const invoices = await readJSON(INVOICES_FILE);
    const invoice = invoices[clientId]?.[invoiceId];

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    console.log(`[Invoices] Retrieved invoice ${invoiceId}`);
    res.json(invoice);

  } catch (error) {
    console.error('[Invoices] Get invoice error:', error);
    res.status(500).json({ error: 'Failed to retrieve invoice' });
  }
});

// Update invoice
app.put('/api/invoices/:invoiceId', authMiddleware, async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { clientId, status, paymentMethod, paymentProvider, transactionId, serverCreationStatus, adminNotes, paidAt, serverCreatedAt } = req.body;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const invoices = await readJSON(INVOICES_FILE);
    const invoice = invoices[clientId]?.[invoiceId];

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Update invoice fields
    if (status !== undefined) invoice.status = status;
    if (paymentMethod !== undefined) invoice.paymentMethod = paymentMethod;
    if (paymentProvider !== undefined) invoice.paymentProvider = paymentProvider;
    if (transactionId !== undefined) invoice.transactionId = transactionId;
    if (serverCreationStatus !== undefined) invoice.serverCreationStatus = serverCreationStatus;
    if (adminNotes !== undefined) invoice.adminNotes = adminNotes;
    if (paidAt !== undefined) invoice.paidAt = paidAt;
    if (serverCreatedAt !== undefined) invoice.serverCreatedAt = serverCreatedAt;

    invoice.updatedAt = Date.now();

    await writeJSON(INVOICES_FILE, invoices);

    console.log(`[Invoices] Updated invoice ${invoiceId} - Status: ${invoice.status}`);
    res.json({ success: true, invoice });

  } catch (error) {
    console.error('[Invoices] Update invoice error:', error);
    res.status(500).json({ error: 'Failed to update invoice' });
  }
});

// Add payment attempt to invoice
app.post('/api/invoices/:invoiceId/payment-attempts', authMiddleware, async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { clientId, amount, status, paymentMethod, paymentProvider, transactionId, errorCode, errorMessage, gatewayResponse } = req.body;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const invoices = await readJSON(INVOICES_FILE);
    const invoice = invoices[clientId]?.[invoiceId];

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const attemptId = `attempt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const paymentAttempt = {
      attemptId,
      timestamp: Date.now(),
      amount,
      status,
      paymentMethod,
      paymentProvider,
      transactionId,
      errorCode,
      errorMessage,
      gatewayResponse
    };

    invoice.paymentAttempts.push(paymentAttempt);
    invoice.updatedAt = Date.now();

    // Update invoice status based on payment attempt
    if (status === 'completed') {
      invoice.status = 'completed';
      invoice.paidAt = Date.now();
      invoice.paymentMethod = paymentMethod;
      invoice.paymentProvider = paymentProvider;
      invoice.transactionId = transactionId;
    } else if (status === 'failed') {
      invoice.status = 'failed';
    }

    await writeJSON(INVOICES_FILE, invoices);

    console.log(`[Invoices] Added payment attempt to invoice ${invoiceId} - Status: ${status}`);
    res.json({ success: true, attemptId, invoice });

  } catch (error) {
    console.error('[Invoices] Add payment attempt error:', error);
    res.status(500).json({ error: 'Failed to add payment attempt' });
  }
});

// Get invoice statistics (admin only)
app.get('/api/invoices/stats', authMiddleware, async (req, res) => {
  try {
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const invoices = await readJSON(INVOICES_FILE);
    const clientInvoices = Object.values(invoices[clientId] || {});

    const stats = {
      totalInvoices: clientInvoices.length,
      totalRevenue: 0,
      pendingAmount: 0,
      failedPayments: 0,
      successfulPayments: 0,
      serverCreationSuccess: 0,
      serverCreationFailed: 0,
      revenueByMonth: {},
      paymentMethodStats: {}
    };

    clientInvoices.forEach(invoice => {
      // Revenue calculations
      if (invoice.status === 'completed') {
        stats.totalRevenue += invoice.amount;
        stats.successfulPayments++;

        // Revenue by month
        const monthKey = new Date(invoice.paidAt || invoice.createdAt).toISOString().slice(0, 7);
        stats.revenueByMonth[monthKey] = (stats.revenueByMonth[monthKey] || 0) + invoice.amount;

        // Payment method stats
        if (invoice.paymentMethod) {
          stats.paymentMethodStats[invoice.paymentMethod] = (stats.paymentMethodStats[invoice.paymentMethod] || 0) + 1;
        }
      } else if (invoice.status === 'pending') {
        stats.pendingAmount += invoice.amount;
      } else if (invoice.status === 'failed') {
        stats.failedPayments++;
      }

      // Server creation stats
      if (invoice.serverCreationStatus === 'completed') {
        stats.serverCreationSuccess++;
      } else if (invoice.serverCreationStatus === 'failed') {
        stats.serverCreationFailed++;
      }
    });

    console.log(`[Invoices] Generated stats for client ${clientId}`);
    res.json(stats);

  } catch (error) {
    console.error('[Invoices] Get stats error:', error);
    res.status(500).json({ error: 'Failed to retrieve invoice stats' });
  }
});

// Delete invoice (admin only)
app.delete('/api/invoices/:invoiceId', authMiddleware, async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ error: 'Missing clientId' });
    }

    const invoices = await readJSON(INVOICES_FILE);
    const invoice = invoices[clientId]?.[invoiceId];

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Delete the invoice
    delete invoices[clientId][invoiceId];

    // If no more invoices for this client, clean up the client entry
    if (Object.keys(invoices[clientId]).length === 0) {
      delete invoices[clientId];
    }

    await writeJSON(INVOICES_FILE, invoices);

    console.log(`[Invoices] Deleted invoice ${invoiceId} for client ${clientId}`);
    res.json({ success: true, message: 'Invoice deleted successfully' });

  } catch (error) {
    console.error('[Invoices] Delete invoice error:', error);
    res.status(500).json({ error: 'Failed to delete invoice' });
  }
});

// ============================================
// SERVER LIFECYCLE MANAGEMENT SYSTEM
// ============================================

// Admin middleware for lifecycle routes
const lifecycleAdminMiddleware = async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = header.split(' ')[1];
  try {
    req.auth = jwt.verify(token, JWT_SECRET);
    const isAdmin = await isAdminEmail(req.auth.email);
    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    req.auth.isAdmin = true;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Initialize lifecycle system
(async () => {
  try {
    const { initializeLifecycleSystem } = require('./src/services');

    await initializeLifecycleSystem(app, authMiddleware, lifecycleAdminMiddleware, {
      autoStartScheduler: process.env.ENABLE_AUTO_SUSPEND !== 'false',
      schedulerIntervalMinutes: 60 // Check every hour
    });

    console.log('✓ Server lifecycle management system initialized');
  } catch (err) {
    console.warn('⚠️  Lifecycle system initialization failed:', err.message);
    console.warn('   Server will continue without automated lifecycle management');
  }
})();

// ============================================
// RAZORPAY WEBHOOK & VERIFICATION ENDPOINTS
// ============================================

// Verify Razorpay payment signature (called from frontend after payment)
app.post('/api/verify-payment', authMiddleware, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required payment verification parameters'
      });
    }

    // Verify signature
    const generatedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      console.error('[Verify Payment] Signature mismatch');
      return res.status(400).json({
        success: false,
        error: 'Payment verification failed - invalid signature'
      });
    }

    console.log('[Verify Payment] Signature verified successfully for order:', orderId);

    // Update order with payment details
    const orders = await readJSON(ORDERS_FILE);
    const order = orders[orderId];

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Store payment details
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.paymentVerifiedAt = now();
    await writeJSON(ORDERS_FILE, orders);

    res.json({
      success: true,
      message: 'Payment verified successfully',
      orderId
    });

  } catch (error) {
    console.error('[Verify Payment] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Payment verification failed',
      message: error.message
    });
  }
});

// Razorpay Webhook endpoint
app.post('/api/razorpay-webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const webhookSignature = req.headers['x-razorpay-signature'];
    const webhookBody = req.body.toString();

    // Verify webhook signature if secret is configured
    if (RAZORPAY_WEBHOOK_SECRET && webhookSignature) {
      const expectedSignature = crypto
        .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
        .update(webhookBody)
        .digest('hex');

      if (expectedSignature !== webhookSignature) {
        console.error('[Razorpay Webhook] Invalid signature');
        return res.status(400).json({ error: 'Invalid webhook signature' });
      }
    }

    const event = JSON.parse(webhookBody);
    console.log('[Razorpay Webhook] Received event:', event.event);

    // Handle payment captured event
    if (event.event === 'payment.captured') {
      const payment = event.payload.payment.entity;
      const razorpayOrderId = payment.order_id;

      console.log('[Razorpay Webhook] Payment captured for order:', razorpayOrderId);

      // Find our order by Razorpay order ID
      const orders = await readJSON(ORDERS_FILE);
      const orderEntry = Object.entries(orders).find(
        ([_, order]) => order.razorpayOrderId === razorpayOrderId
      );

      if (orderEntry) {
        const [orderId, order] = orderEntry;
        order.razorpayPaymentId = payment.id;
        order.webhookReceivedAt = now();
        await writeJSON(ORDERS_FILE, orders);
        console.log('[Razorpay Webhook] Updated order:', orderId);
      }
    }

    // Handle payment failed event
    if (event.event === 'payment.failed') {
      const payment = event.payload.payment.entity;
      const razorpayOrderId = payment.order_id;

      console.log('[Razorpay Webhook] Payment failed for order:', razorpayOrderId);

      const orders = await readJSON(ORDERS_FILE);
      const orderEntry = Object.entries(orders).find(
        ([_, order]) => order.razorpayOrderId === razorpayOrderId
      );

      if (orderEntry) {
        const [orderId, order] = orderEntry;
        order.status = 'failed';
        order.failedAt = now();
        order.failureReason = payment.error_description || 'Payment failed';
        await writeJSON(ORDERS_FILE, orders);
        console.log('[Razorpay Webhook] Marked order as failed:', orderId);
      }
    }

    res.json({ status: 'ok' });

  } catch (error) {
    console.error('[Razorpay Webhook] Error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Admin Node Management Endpoints
app.post('/api/admin/nodes/update', authMiddleware, async (req, res) => {
  try {
    const { id, name, processor, pricing, type, enabled } = req.body;

    console.log('[Admin Node Update] Request body:', req.body);
    console.log('[Admin Node Update] User:', req.user?.email);

    // Verify admin access
    const users = await readJSON(USERS_FILE);
    const user = users[req.user.email];
    const isAdmin = await isAdminEmail(req.user.email) || user?.isAdmin;

    if (!isAdmin) {
      console.log('[Admin Node Update] Access denied for:', req.user.email);
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Validate required fields
    if (!id || !pricing) {
      console.log('[Admin Node Update] Missing required fields');
      return res.status(400).json({ error: 'Missing required fields: id and pricing are required' });
    }

    // Store node configuration in a JSON file
    const NODE_CONFIG_FILE = path.join(__dirname, 'data', 'nodeConfig.json');
    let nodeConfigs = {};

    try {
      const data = await fs.readFile(NODE_CONFIG_FILE, 'utf8');
      nodeConfigs = JSON.parse(data);
    } catch (error) {
      // File doesn't exist yet, create it
      console.log('[Admin Node Update] Creating new config file');
      nodeConfigs = {};
    }

    // Update node configuration
    nodeConfigs[id] = {
      id,
      name: name || nodeConfigs[id]?.name || `Node ${id}`,
      processor: processor || nodeConfigs[id]?.processor || 'Unknown',
      pricing,
      type: type || nodeConfigs[id]?.type || 'minecraft',
      enabled: enabled !== undefined ? enabled : (nodeConfigs[id]?.enabled !== false),
      updatedAt: Date.now(),
      updatedBy: req.user.email
    };

    await fs.writeFile(NODE_CONFIG_FILE, JSON.stringify(nodeConfigs, null, 2));

    console.log(`✓ Node ${id} updated by ${req.user.email}`, nodeConfigs[id]);
    res.json({ success: true, node: nodeConfigs[id] });

  } catch (error) {
    console.error('[Admin Node Update] Error:', error);
    res.status(500).json({ error: 'Failed to update node', details: error.message });
  }
});

app.post('/api/admin/nodes/toggle', authMiddleware, async (req, res) => {
  try {
    const { nodeId, enabled } = req.body;

    console.log('[Admin Node Toggle] Request:', { nodeId, enabled, user: req.user?.email });

    // Verify admin access
    const users = await readJSON(USERS_FILE);
    const user = users[req.user.email];
    const isAdmin = await isAdminEmail(req.user.email) || user?.isAdmin;

    console.log('[Admin Node Toggle] Admin check:', { email: req.user.email, isAdmin });

    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Store node configuration
    const NODE_CONFIG_FILE = path.join(__dirname, 'data', 'nodeConfig.json');
    let nodeConfigs = {};

    try {
      const data = await fs.readFile(NODE_CONFIG_FILE, 'utf8');
      nodeConfigs = JSON.parse(data);
    } catch (error) {
      console.log('[Admin Node Toggle] Creating new config file');
      nodeConfigs = {};
    }

    if (!nodeConfigs[nodeId]) {
      nodeConfigs[nodeId] = { id: nodeId };
    }

    nodeConfigs[nodeId].enabled = enabled;
    nodeConfigs[nodeId].updatedAt = Date.now();
    nodeConfigs[nodeId].updatedBy = req.user.email;

    await fs.writeFile(NODE_CONFIG_FILE, JSON.stringify(nodeConfigs, null, 2));

    console.log(`✓ Node ${nodeId} ${enabled ? 'enabled' : 'disabled'} by ${req.user.email}`);
    res.json({ success: true, nodeId, enabled });

  } catch (error) {
    console.error('[Admin Node Toggle] Error:', error);
    res.status(500).json({ error: 'Failed to toggle node', details: error.message });
  }
});

app.get('/api/admin/test', authMiddleware, async (req, res) => {
  try {
    const users = await readJSON(USERS_FILE);
    const user = users[req.user.email];
    const isAdmin = await isAdminEmail(req.user.email) || user?.isAdmin;
    const adminEmails = await readAdminEmails();

    res.json({
      success: true,
      user: req.user.email,
      isAdmin,
      adminEmails,
      userRecord: user ? { email: user.email, isAdmin: user.isAdmin } : null
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get custom plans
app.get('/api/admin/custom-plans', authMiddleware, async (req, res) => {
  try {
    const users = await readJSON(USERS_FILE);
    const user = users[req.user.email];
    const isAdmin = await isAdminEmail(req.user.email) || user?.isAdmin;

    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { type } = req.query;
    const CUSTOM_PLANS_FILE = path.join(DATA_DIR, 'customPlans.json');
    const customPlans = await readJSON(CUSTOM_PLANS_FILE, { vps: {}, webhosting: {} });

    if (type && (type === 'vps' || type === 'webhosting')) {
      return res.json({ success: true, plans: customPlans[type] || {} });
    }

    res.json({ success: true, plans: customPlans });
  } catch (error) {
    console.error('[Admin Custom Plans] Error:', error);
    res.status(500).json({ error: 'Failed to load custom plans', details: error.message });
  }
});

// Admin: Update custom plans
app.put('/api/admin/custom-plans', authMiddleware, async (req, res) => {
  try {
    const users = await readJSON(USERS_FILE);
    const user = users[req.user.email];
    const isAdmin = await isAdminEmail(req.user.email) || user?.isAdmin;

    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { type, processorId, plans } = req.body;

    if (!type || !processorId || !plans) {
      return res.status(400).json({ error: 'Missing required fields: type, processorId, plans' });
    }

    if (type !== 'vps' && type !== 'webhosting') {
      return res.status(400).json({ error: 'Invalid type. Must be "vps" or "webhosting"' });
    }

    const CUSTOM_PLANS_FILE = path.join(DATA_DIR, 'customPlans.json');
    const customPlans = await readJSON(CUSTOM_PLANS_FILE, { vps: {}, webhosting: {} });

    if (!customPlans[type]) {
      customPlans[type] = {};
    }

    if (!customPlans[type][processorId]) {
      customPlans[type][processorId] = {
        id: processorId,
        name: processorId,
        type: type,
        processor: processorId,
        plans: []
      };
    }

    customPlans[type][processorId].plans = plans;

    await writeJSON(CUSTOM_PLANS_FILE, customPlans);

    console.log(`[Admin Custom Plans] Updated ${type} plans for ${processorId} by ${req.user.email}`);
    res.json({ success: true, message: 'Plans updated successfully' });
  } catch (error) {
    console.error('[Admin Custom Plans] Error:', error);
    res.status(500).json({ error: 'Failed to update custom plans', details: error.message });
  }
});

// Public: Get custom plans for frontend
app.get('/api/custom-plans', async (req, res) => {
  try {
    const { type } = req.query;
    const CUSTOM_PLANS_FILE = path.join(DATA_DIR, 'customPlans.json');
    const customPlans = await readJSON(CUSTOM_PLANS_FILE, { vps: {}, webhosting: {} });

    if (type && (type === 'vps' || type === 'webhosting')) {
      return res.json({ success: true, plans: customPlans[type] || {} });
    }

    res.json({ success: true, plans: customPlans });
  } catch (error) {
    console.error('[Custom Plans] Error:', error);
    res.status(500).json({ error: 'Failed to load custom plans', details: error.message });
  }
});

// Test panel connectivity
app.get('/api/test-panel', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ error: 'Email parameter required' });
    }

    console.log('[Test Panel] Testing panel connectivity for:', email);

    // Test panel connection
    const panelUser = await pterodactylAuth.getUserByEmail(email);

    if (panelUser) {
      res.json({
        success: true,
        message: 'User found in panel',
        user: {
          id: panelUser.id,
          email: panelUser.email,
          username: panelUser.username,
          firstName: panelUser.first_name,
          lastName: panelUser.last_name,
          isAdmin: panelUser.root_admin
        }
      });
    } else {
      res.json({
        success: false,
        message: 'User not found in panel',
        email: email
      });
    }
  } catch (error) {
    console.error('[Test Panel] Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      details: error.response?.data || 'No additional details'
    });
  }
});

// Admin: Get all users
app.get('/api/admin/users', authMiddleware, async (req, res) => {
  try {
    // Verify admin access
    const users = await readJSON(USERS_FILE);
    const user = users[req.user.email];
    const isAdmin = await isAdminEmail(req.user.email) || user?.isAdmin;

    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    console.log('[Admin Users] Fetching users from panel...');

    try {
      // Fetch all users from Pterodactyl panel
      const panelUsers = await pterodactylAuth.getAllUsersFromPanel();

      console.log('[Admin Users] Panel users fetched:', panelUsers.length);

      // Merge panel data with local data
      const mergedUsers = await Promise.all(panelUsers.map(async (panelUser) => {
        const localUser = users[panelUser.email];

        // Get server count from local data or fetch from panel
        let serverCount = 0;
        if (localUser && localUser.servers) {
          serverCount = Object.keys(localUser.servers).length;
        } else {
          // Fetch from panel if not in local data
          try {
            serverCount = await pterodactylAuth.getUserServersCount(panelUser.id);
          } catch (err) {
            console.error(`[Admin Users] Error fetching server count for ${panelUser.email}:`, err.message);
          }
        }

        return {
          email: panelUser.email,
          fullName: panelUser.fullName,
          username: panelUser.username,
          firstName: panelUser.firstName,
          lastName: panelUser.lastName,
          createdAt: panelUser.createdAt,
          updatedAt: panelUser.updatedAt,
          pterodactylUserId: panelUser.id,
          isAdmin: panelUser.isAdmin,
          twoFactorEnabled: panelUser.twoFactorEnabled,
          language: panelUser.language,
          servers: localUser?.servers || {},
          serverCount: serverCount,
          // Include local-only data if exists
          hasLocalAccount: !!localUser,
          lastLogin: localUser?.lastLogin || null
        };
      }));

      console.log('[Admin Users] ✓ Merged users:', mergedUsers.length);

      res.json({
        success: true,
        users: mergedUsers,
        source: 'panel',
        totalUsers: mergedUsers.length
      });
    } catch (panelError) {
      console.error('[Admin Users] ❌ Panel fetch failed:', panelError.message);
      console.log('[Admin Users] Falling back to local users only');

      // Fallback to local users if panel fetch fails
      const userArray = Object.values(users).map((u) => ({
        email: u.email,
        fullName: u.fullName,
        createdAt: u.createdAt,
        pterodactylUserId: u.pterodactylUserId,
        servers: u.servers || {},
        serverCount: Object.keys(u.servers || {}).length,
        hasLocalAccount: true,
        lastLogin: u.lastLogin || null
      }));

      res.json({
        success: true,
        users: userArray,
        source: 'local',
        totalUsers: userArray.length,
        warning: 'Panel data unavailable, showing local users only'
      });
    }
  } catch (error) {
    console.error('[Admin Users] Error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Admin: Change user password
app.post('/api/admin/users/change-password', authMiddleware, async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    // Verify admin access
    const users = await readJSON(USERS_FILE);
    const adminUser = users[req.user.email];
    const isAdmin = await isAdminEmail(req.user.email) || adminUser?.isAdmin;

    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    if (!email || !newPassword) {
      return res.status(400).json({ error: 'Email and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    if (!users[email]) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password
    users[email].password = hashedPassword;
    await writeJSON(USERS_FILE, users);

    console.log(`✓ Password changed for ${email} by admin ${req.user.email}`);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('[Admin Change Password] Error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

app.get('/api/admin/nodes/config', authMiddleware, async (req, res) => {
  try {
    // Verify admin access
    const users = await readJSON(USERS_FILE);
    const user = users[req.user.email];
    const isAdmin = await isAdminEmail(req.user.email) || user?.isAdmin;

    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const NODE_CONFIG_FILE = path.join(__dirname, 'data', 'nodeConfig.json');
    let nodeConfigs = {};

    try {
      const data = await fs.readFile(NODE_CONFIG_FILE, 'utf8');
      nodeConfigs = JSON.parse(data);
    } catch (error) {
      nodeConfigs = {};
    }

    res.json({ success: true, configs: nodeConfigs });

  } catch (error) {
    console.error('[Admin Node Config]:', error);
    res.status(500).json({ error: 'Failed to get node config' });
  }
});

// 404 handler - ensure JSON response (must be last!)
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Endpoint ${req.method} ${req.originalUrl} not found`,
    timestamp: new Date().toISOString()
  });
});

// License System Integration - DISABLED FOR DEVELOPMENT
// const { initializeLicense } = require('./src/security/serverIntegration');

// Start server without license validation
async function startServer() {
  try {
    // License validation disabled for development
    console.log('\n========================================');
    console.log('🚀 Starting Development Server...');
    console.log('========================================');

    // Start Express server
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log('\n========================================');
      console.log('🚀 Nova Nodes Server Started');
      console.log('========================================');
      console.log(`📍 Port: ${PORT}`);
      console.log(`⚙️  Environment: ${process.env.NODE_ENV || 'production'}`);
      console.log(`🔐 License: ✅ Development Mode (No License Required)`);
      console.log(`🎮 Pterodactyl: ${PTERO_URL ? '✓' : '✗'}`);
      console.log(`🔑 App Key: ${PTERO_APP_KEY ? '✓' : '✗'}`);
      console.log(`🔑 Client Key: ${PTERO_CLIENT_KEY ? '✓' : '✗'}`);
      console.log(`💳 Razorpay: ${RAZORPAY_KEY_ID ? '✓' : '✗'}`);
      console.log(`📦 Plans: ${Object.keys(plans).length}`);
      console.log('========================================\n');

      // Start node monitoring scheduler (5 minute intervals)
      try {
        const nodeMonitor = require('./src/services/nodeMonitor');
        nodeMonitor.startScheduler(300000); // 5 minutes
        console.log('✓ Node monitoring scheduler started (5min interval)');
      } catch (err) {
        console.warn('⚠️  Node monitor initialization failed:', err.message);
      }
    });

    // Make server instance globally available for license monitoring
    global.server = server;

    server.on('error', (error) => {
      console.error('❌ Server error:', error.message);
      process.exit(1);
    });

    return server;

  } catch (error) {
    console.error('\n❌ Server startup failed:', error.message);
    process.exit(1);
  }
}

// Start the server
startServer().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});


process.on('SIGTERM', () => {
  if (global.server) {
    global.server.close(() => process.exit(0));
  } else {
    process.exit(0);
  }
});

process.on('SIGINT', () => {
  if (global.server) {
    global.server.close(() => process.exit(0));
  } else {
    process.exit(0);
  }
});

// Export for license loader
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { startServer };
}
