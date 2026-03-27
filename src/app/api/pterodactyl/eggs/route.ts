import { NextRequest, NextResponse } from 'next/server';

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
    throw new Error(`Pterodactyl API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

// GET - Fetch all nests and their eggs from Pterodactyl (Admin access)
export async function GET(request: NextRequest) {
  try {
    // Check authentication for admin access
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 });
    }

    // Verify token (basic check)
    const token = authHeader.split(' ')[1];
    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Invalid token'
      }, { status: 401 });
    }

    console.log('🥚 Fetching nests and eggs from Pterodactyl API...');
    
    // Fetch all nests
    const nestsResponse = await pterodactylAPI('/nests');
    
    if (!nestsResponse.data) {
      throw new Error('No nest data received from Pterodactyl');
    }

    // Fetch eggs for each nest
    const nestsWithEggs = await Promise.all(
      nestsResponse.data.map(async (nest: any) => {
        try {
          const eggsResponse = await pterodactylAPI(`/nests/${nest.attributes.id}/eggs`);
          
          const eggs = eggsResponse.data.map((egg: any) => ({
            id: egg.attributes.id,
            uuid: egg.attributes.uuid,
            name: egg.attributes.name,
            description: egg.attributes.description,
            dockerImage: egg.attributes.docker_image,
            startup: egg.attributes.startup,
            script: {
              privileged: egg.attributes.script?.privileged || false,
              install: egg.attributes.script?.install || '',
              entry: egg.attributes.script?.entry || 'bash',
              container: egg.attributes.script?.container || 'alpine:3.4',
            },
            config: {
              files: egg.attributes.config?.files || {},
              startup: egg.attributes.config?.startup || {},
              stop: egg.attributes.config?.stop || 'stop',
              logs: egg.attributes.config?.logs || {},
            },
            createdAt: egg.attributes.created_at,
            updatedAt: egg.attributes.updated_at,
          }));

          return {
            id: nest.attributes.id,
            uuid: nest.attributes.uuid,
            name: nest.attributes.name,
            description: nest.attributes.description,
            author: nest.attributes.author,
            createdAt: nest.attributes.created_at,
            updatedAt: nest.attributes.updated_at,
            eggs: eggs,
          };
        } catch (eggError) {
          console.warn(`Failed to fetch eggs for nest ${nest.attributes.name}:`, eggError.message);
          return {
            id: nest.attributes.id,
            uuid: nest.attributes.uuid,
            name: nest.attributes.name,
            description: nest.attributes.description,
            author: nest.attributes.author,
            createdAt: nest.attributes.created_at,
            updatedAt: nest.attributes.updated_at,
            eggs: [],
          };
        }
      })
    );

    console.log(`✅ Successfully fetched ${nestsWithEggs.length} nests with eggs from Pterodactyl`);

    return NextResponse.json({
      success: true,
      nests: nestsWithEggs,
      totalNests: nestsWithEggs.length,
      totalEggs: nestsWithEggs.reduce((sum, nest) => sum + nest.eggs.length, 0),
    });
    
  } catch (error) {
    console.error('❌ Error fetching nests and eggs from Pterodactyl:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch nests and eggs from Pterodactyl',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}