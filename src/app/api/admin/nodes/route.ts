import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Get Pterodactyl configuration from environment
    const pteroUrl = process.env.PTERO_URL;
    const pteroAppKey = process.env.PTERO_APP_KEY;

    if (!pteroUrl || !pteroAppKey) {
      console.error('Missing Pterodactyl configuration');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    console.log('🔄 Fetching nodes from Pterodactyl panel...');

    // Fetch nodes from Pterodactyl
    const response = await fetch(`${pteroUrl}/api/application/nodes`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${pteroAppKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'NovaNodes-API-Client/1.0'
      },
    });

    if (!response.ok) {
      console.error('Failed to fetch nodes from Pterodactyl:', response.status);
      
      // Return fallback nodes if Pterodactyl is not accessible
      const fallbackNodes = [
        {
          id: 1,
          name: 'India-Mumbai-1',
          location: 'Mumbai, India',
          processor: 'Intel Xeon E-2386G',
          memory: 32768,
          disk: 1000000,
          cpu: 800,
          public: true,
          behind_proxy: false,
          maintenance_mode: false,
          allocated_resources: {
            memory: 0,
            disk: 0,
            cpu: 0
          }
        },
        {
          id: 2,
          name: 'India-Mumbai-2', 
          location: 'Mumbai, India',
          processor: 'AMD EPYC 7763',
          memory: 65536,
          disk: 2000000,
          cpu: 1600,
          public: true,
          behind_proxy: false,
          maintenance_mode: false,
          allocated_resources: {
            memory: 0,
            disk: 0,
            cpu: 0
          }
        }
      ];

      return NextResponse.json({
        success: true,
        nodes: fallbackNodes,
        source: 'fallback'
      });
    }

    const nodesData = await response.json();
    
    if (!nodesData.data) {
      return NextResponse.json(
        { error: 'Invalid response from Pterodactyl' },
        { status: 500 }
      );
    }

    // Transform Pterodactyl nodes data to our format
    const nodes = nodesData.data.map((nodeItem: any) => {
      const node = nodeItem.attributes;
      return {
        id: node.id,
        name: node.name,
        location: node.location_id ? `Location ${node.location_id}` : 'Unknown Location',
        processor: node.description || 'Unknown Processor',
        memory: node.memory,
        disk: node.disk,
        cpu: node.cpu,
        public: node.public,
        behind_proxy: node.behind_proxy,
        maintenance_mode: node.maintenance_mode,
        allocated_resources: node.allocated_resources || {
          memory: 0,
          disk: 0,
          cpu: 0
        },
        available_resources: {
          memory: node.memory - (node.allocated_resources?.memory || 0),
          disk: node.disk - (node.allocated_resources?.disk || 0),
          cpu: node.cpu - (node.allocated_resources?.cpu || 0)
        }
      };
    });

    console.log(`✅ Successfully fetched ${nodes.length} nodes from Pterodactyl`);

    return NextResponse.json({
      success: true,
      nodes,
      source: 'pterodactyl'
    });

  } catch (error) {
    console.error('❌ Error fetching nodes:', error);
    
    // Return fallback nodes on error
    const fallbackNodes = [
      {
        id: 1,
        name: 'India-Mumbai-1',
        location: 'Mumbai, India',
        processor: 'Intel Xeon E-2386G',
        memory: 32768,
        disk: 1000000,
        cpu: 800,
        public: true,
        behind_proxy: false,
        maintenance_mode: false,
        allocated_resources: { memory: 0, disk: 0, cpu: 0 }
      }
    ];

    return NextResponse.json({
      success: true,
      nodes: fallbackNodes,
      source: 'fallback',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}