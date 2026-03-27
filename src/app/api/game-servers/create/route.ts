import { NextRequest, NextResponse } from 'next/server';
import { GamePlan } from '@/types/gamePlans';

// Pterodactyl API configuration
const PTERO_URL = process.env.PTERO_URL;
const PTERO_APP_KEY = process.env.PTERO_APP_KEY;

// Pterodactyl API helper
const pterodactylAPI = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${PTERO_URL}/api/application${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${PTERO_APP_KEY}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Pterodactyl API error: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
  }

  return response.json();
};

// Get node configuration for plan type + location combination
const getNodeConfiguration = async (planTypeId: string, locationId: string) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const configFile = path.join(process.cwd(), 'data', 'nodeConfigurations.json');
    
    if (!fs.existsSync(configFile)) {
      throw new Error('Node configurations file not found');
    }

    const configData = JSON.parse(fs.readFileSync(configFile, 'utf8'));
    const configuration = configData.configurations.find((config: any) => 
      config.planTypeId === planTypeId && config.locationId === locationId
    );

    return configuration;
  } catch (error) {
    console.error('Error loading node configuration:', error);
    return null;
  }
};

// Create Pterodactyl user if not exists
const createOrGetUser = async (email: string, username: string, firstName: string, lastName: string) => {
  try {
    // Try to find existing user
    const usersResponse = await pterodactylAPI(`/users?filter[email]=${encodeURIComponent(email)}`);
    
    if (usersResponse.data && usersResponse.data.length > 0) {
      return usersResponse.data[0];
    }

    // Create new user
    const userData = {
      email,
      username,
      first_name: firstName,
      last_name: lastName,
      password: Math.random().toString(36).slice(-12) + 'A1!', // Random secure password
    };

    const createResponse = await pterodactylAPI('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    return createResponse.attributes;
  } catch (error) {
    console.error('Error creating/getting user:', error);
    throw error;
  }
};

// Create game server
const createGameServer = async (
  userId: number,
  plan: GamePlan,
  serverName: string,
  description: string
) => {
  try {
    // Get the node configuration for this plan type + location combination
    const nodeConfig = await getNodeConfiguration(plan.planTypeId, plan.locationId);
    if (!nodeConfig) {
      throw new Error(`No node configuration found for plan type ${plan.planTypeId} and location ${plan.locationId}`);
    }

    const serverData = {
      name: serverName,
      description: description || `${plan.gameType} server`,
      user: userId,
      egg: plan.eggId,
      docker_image: getDockerImage(plan.gameType),
      startup: getStartupCommand(plan.gameType),
      environment: getEnvironmentVariables(plan.gameType),
      limits: {
        memory: plan.ram,
        swap: 0,
        disk: plan.disk,
        io: 500,
        cpu: plan.cpu,
      },
      feature_limits: {
        databases: plan.databases,
        backups: plan.backups,
        allocations: plan.allocations,
      },
      allocation: {
        default: await getDefaultAllocation(nodeConfig.nodeId.toString()),
      },
      deploy: {
        locations: [nodeConfig.nodeId], // Use the configured node
        dedicated_ip: false,
        port_range: [],
      },
    };

    const response = await pterodactylAPI('/servers', {
      method: 'POST',
      body: JSON.stringify(serverData),
    });

    return response.attributes;
  } catch (error) {
    console.error('Error creating game server:', error);
    throw error;
  }
};

// Get default allocation for node
const getDefaultAllocation = async (nodeId: string) => {
  try {
    const allocationsResponse = await pterodactylAPI(`/nodes/${nodeId}/allocations`);
    const availableAllocation = allocationsResponse.data.find((alloc: any) => !alloc.attributes.assigned);
    
    if (!availableAllocation) {
      throw new Error('No available allocations on the selected node');
    }

    return availableAllocation.attributes.id;
  } catch (error) {
    console.error('Error getting allocation:', error);
    // Return a default port if allocation lookup fails
    return null;
  }
};

// Get Docker image based on game type
const getDockerImage = (gameType: string): string => {
  const images: Record<string, string> = {
    minecraft: 'ghcr.io/pterodactyl/yolks:java_17',
    rust: 'ghcr.io/pterodactyl/games:rust',
    csgo: 'ghcr.io/pterodactyl/games:source',
    gmod: 'ghcr.io/pterodactyl/games:source',
    ark: 'ghcr.io/pterodactyl/games:steamcmd',
    valheim: 'ghcr.io/pterodactyl/games:steamcmd',
    discord: 'ghcr.io/pterodactyl/yolks:nodejs_18',
  };
  return images[gameType] || images.minecraft;
};

// Get startup command based on game type
const getStartupCommand = (gameType: string): string => {
  const commands: Record<string, string> = {
    minecraft: 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -Dterminal.jline=false -Dterminal.ansi=true -jar {{SERVER_JARFILE}}',
    rust: './RustDedicated -batchmode +server.port {{SERVER_PORT}} +server.identity "rust" +rcon.port {{RCON_PORT}} +rcon.web true +server.hostname "{{HOSTNAME}}" +server.level "{{LEVEL}}" +server.description "{{DESCRIPTION}}" +server.url "{{SERVER_URL}}" +server.headerimage "{{HEADER_IMAGE}}" +server.logoimage "{{LOGO_IMAGE}}" +server.maxplayers {{MAX_PLAYERS}} +rcon.password "{{RCON_PASS}}" +server.saveinterval {{SAVE_INTERVAL}} {{ADDITIONAL_ARGS}}',
    csgo: './srcds_run -game csgo -console -usercon +game_type 0 +game_mode 1 +mapgroup mg_active +map de_dust2 -port {{SERVER_PORT}} +rcon_password "{{RCON_PASS}}" +hostname "{{HOSTNAME}}"',
    gmod: './srcds_run -game garrysmod -console -usercon +hostname "{{HOSTNAME}}" +map {{SRCDS_MAP}} -port {{SERVER_PORT}} +gamemode {{GAMEMODE}} +maxplayers {{MAX_PLAYERS}} +rcon_password "{{RCON_PASS}}"',
    ark: './ShooterGameServer TheIsland?listen?SessionName="{{SESSION_NAME}}"?ServerPassword="{{ARK_PASSWORD}}"?ServerAdminPassword="{{ARK_ADMIN_PASSWORD}}"?Port={{SERVER_PORT}}?QueryPort={{QUERY_PORT}}?MaxPlayers={{MAX_PLAYERS}}',
    valheim: './valheim_server.x86_64 -name "{{SERVER_NAME}}" -port {{SERVER_PORT}} -world "{{WORLD_NAME}}" -password "{{PASSWORD}}" -public {{PUBLIC_SERVER}}',
    discord: 'if [[ -d .git ]] && [[ {{AUTO_UPDATE}} == "1" ]]; then git pull; fi; if [[ ! -z ${NODE_PACKAGES} ]]; then /usr/local/bin/npm install ${NODE_PACKAGES}; fi; if [[ ! -z ${UNNODE_PACKAGES} ]]; then /usr/local/bin/npm uninstall ${UNNODE_PACKAGES}; fi; if [ -f /home/container/package.json ]; then /usr/local/bin/npm install; fi; /usr/local/bin/node /home/container/{{BOT_JS_FILE}}',
  };
  return commands[gameType] || commands.minecraft;
};

// Get environment variables based on game type
const getEnvironmentVariables = (gameType: string): Record<string, string> => {
  const envVars: Record<string, Record<string, string>> = {
    minecraft: {
      SERVER_JARFILE: 'server.jar',
      VANILLA_VERSION: 'latest',
    },
    rust: {
      HOSTNAME: 'A Rust Server',
      LEVEL: 'Procedural Map',
      DESCRIPTION: 'Powered by Pterodactyl',
      MAX_PLAYERS: '50',
      RCON_PASS: 'CHANGEME',
      SAVE_INTERVAL: '300',
    },
    csgo: {
      HOSTNAME: 'CS:GO Server',
      RCON_PASS: 'CHANGEME',
    },
    gmod: {
      HOSTNAME: 'Garry\'s Mod Server',
      SRCDS_MAP: 'gm_flatgrass',
      GAMEMODE: 'sandbox',
      MAX_PLAYERS: '20',
      RCON_PASS: 'CHANGEME',
    },
    ark: {
      SESSION_NAME: 'ARK Server',
      ARK_PASSWORD: '',
      ARK_ADMIN_PASSWORD: 'CHANGEME',
      MAX_PLAYERS: '20',
    },
    valheim: {
      SERVER_NAME: 'Valheim Server',
      WORLD_NAME: 'Dedicated',
      PASSWORD: 'CHANGEME',
      PUBLIC_SERVER: '1',
    },
    discord: {
      BOT_JS_FILE: 'index.js',
      AUTO_UPDATE: '0',
    },
  };
  return envVars[gameType] || envVars.minecraft;
};

// POST - Create game server
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      userEmail, 
      userName, 
      userFirstName, 
      userLastName, 
      planId, 
      serverName, 
      description 
    } = body;

    if (!userEmail || !planId || !serverName) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: userEmail, planId, serverName'
      }, { status: 400 });
    }

    // Load game plan
    const fs = require('fs');
    const path = require('path');
    const plansFile = path.join(process.cwd(), 'data', 'gamePlans.json');
    
    let plansData;
    try {
      plansData = JSON.parse(fs.readFileSync(plansFile, 'utf8'));
    } catch (error) {
      throw new Error('Failed to load game plans');
    }

    const plan = plansData.plans.find((p: GamePlan) => p.id === planId);
    if (!plan) {
      return NextResponse.json({
        success: false,
        error: 'Game plan not found'
      }, { status: 404 });
    }

    console.log('🎮 Creating game server:', { userEmail, planId, serverName, gameType: plan.gameType });

    // Step 1: Create or get Pterodactyl user
    const user = await createOrGetUser(
      userEmail,
      userName || userEmail.split('@')[0],
      userFirstName || 'User',
      userLastName || 'Name'
    );

    console.log('👤 User created/found:', user.id);

    // Step 2: Create game server
    const server = await createGameServer(
      user.id,
      plan,
      serverName,
      description
    );

    console.log('🚀 Game server created:', server.id);

    return NextResponse.json({
      success: true,
      server: {
        id: server.id,
        uuid: server.uuid,
        name: server.name,
        description: server.description,
        node: server.node,
        limits: server.limits,
        gameType: plan.gameType,
        planName: plan.name,
      },
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
      message: 'Game server created successfully'
    });

  } catch (error) {
    console.error('❌ Error creating game server:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to create game server',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}