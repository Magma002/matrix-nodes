import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { PlanType } from '@/types/admin';

const PLAN_TYPES_FILE = path.join(process.cwd(), 'data', 'planTypes.json');

const ensureDataDir = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

const loadPlanTypes = (): { planTypes: PlanType[] } => {
  ensureDataDir();
  try {
    if (fs.existsSync(PLAN_TYPES_FILE)) {
      const data = fs.readFileSync(PLAN_TYPES_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading plan types:', error);
  }
  return { planTypes: [] };
};

const savePlanTypes = (data: { planTypes: PlanType[] }): boolean => {
  ensureDataDir();
  try {
    fs.writeFileSync(PLAN_TYPES_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving plan types:', error);
    return false;
  }
};

// GET - Fetch all plan types (Public access)
export async function GET(request: NextRequest) {
  try {
    // Try to fetch eggs from Pterodactyl first
    const pteroUrl = process.env.PTERO_URL;
    const pteroAppKey = process.env.PTERO_APP_KEY;

    if (pteroUrl && pteroAppKey) {
      try {
        console.log('🔄 Fetching eggs (plan types) from Pterodactyl panel...');
        
        const response = await fetch(`${pteroUrl}/api/application/eggs`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${pteroAppKey}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': 'NovaNodes-API-Client/1.0'
          },
        });

        if (response.ok) {
          const eggsData = await response.json();
          
          if (eggsData.data) {
            // Transform Pterodactyl eggs data to our plan types format
            const planTypes = eggsData.data.map((eggItem: any) => {
              const egg = eggItem.attributes;
              
              return {
                id: egg.id.toString(),
                name: egg.name,
                description: egg.description || `${egg.name} server`,
                category: egg.nest ? 'game' : 'other',
                dockerImage: egg.docker_image,
                startup: egg.startup,
                nestId: egg.nest,
                createdAt: new Date(egg.created_at).getTime(),
                updatedAt: new Date(egg.updated_at).getTime()
              };
            });

            console.log(`✅ Successfully fetched ${planTypes.length} plan types from Pterodactyl`);

            return NextResponse.json({
              success: true,
              planTypes,
              count: planTypes.length,
              source: 'pterodactyl'
            });
          }
        }
      } catch (pterodactylError) {
        console.log('⚠️ Pterodactyl eggs fetch failed, falling back to local data:', pterodactylError);
      }
    }

    // Fallback to local data
    console.log('📁 Using local plan types data');
    const data = loadPlanTypes();
    
    // If no local data, provide some defaults
    if (!data.planTypes || data.planTypes.length === 0) {
      const defaultPlanTypes = [
        {
          id: '1',
          name: 'Minecraft Java',
          description: 'Standard Minecraft Java Edition server',
          category: 'game',
          createdAt: Date.now(),
          updatedAt: Date.now()
        },
        {
          id: '2',
          name: 'Minecraft Paper',
          description: 'High-performance Minecraft Paper server',
          category: 'game',
          createdAt: Date.now(),
          updatedAt: Date.now()
        },
        {
          id: '3',
          name: 'Node.js Bot',
          description: 'Node.js Discord bot hosting',
          category: 'bot',
          createdAt: Date.now(),
          updatedAt: Date.now()
        }
      ];

      return NextResponse.json({
        success: true,
        planTypes: defaultPlanTypes,
        count: defaultPlanTypes.length,
        source: 'default'
      });
    }
    
    return NextResponse.json({
      success: true,
      planTypes: data.planTypes,
      count: data.planTypes.length,
      source: 'local'
    });
  } catch (error) {
    console.error('Error fetching plan types:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch plan types'
    }, { status: 500 });
  }
}

// POST - Create new plan type (Admin only)
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 });
    }

    const body = await request.json();
    const { planType } = body;

    if (!planType) {
      return NextResponse.json({
        success: false,
        error: 'Plan type data is required'
      }, { status: 400 });
    }

    // Validate required fields
    if (!planType.name) {
      return NextResponse.json({
        success: false,
        error: 'Plan type name is required'
      }, { status: 400 });
    }

    const data = loadPlanTypes();
    
    // Check if plan type with same name already exists
    const existingPlanType = data.planTypes.find(pt => pt.name.toLowerCase() === planType.name.toLowerCase());
    if (existingPlanType) {
      return NextResponse.json({
        success: false,
        error: 'A plan type with this name already exists'
      }, { status: 400 });
    }

    const newPlanType: PlanType = {
      ...planType,
      id: `plan-type-${Date.now()}`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    data.planTypes.push(newPlanType);

    if (savePlanTypes(data)) {
      return NextResponse.json({
        success: true,
        planType: newPlanType
      });
    } else {
      throw new Error('Failed to save plan type');
    }
  } catch (error) {
    console.error('Error creating plan type:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to create plan type'
    }, { status: 500 });
  }
}

// PUT - Update plan type (Admin only)
export async function PUT(request: NextRequest) {
  try {
    // Check authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 });
    }

    const body = await request.json();
    const { planTypeId, updates } = body;

    if (!planTypeId || !updates) {
      return NextResponse.json({
        success: false,
        error: 'Plan type ID and updates are required'
      }, { status: 400 });
    }

    const data = loadPlanTypes();
    const planTypeIndex = data.planTypes.findIndex(pt => pt.id === planTypeId);

    if (planTypeIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Plan type not found'
      }, { status: 404 });
    }

    data.planTypes[planTypeIndex] = {
      ...data.planTypes[planTypeIndex],
      ...updates,
      updatedAt: Date.now()
    };

    if (savePlanTypes(data)) {
      return NextResponse.json({
        success: true,
        planType: data.planTypes[planTypeIndex]
      });
    } else {
      throw new Error('Failed to save plan type updates');
    }
  } catch (error) {
    console.error('Error updating plan type:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to update plan type'
    }, { status: 500 });
  }
}

// DELETE - Remove plan type (Admin only)
export async function DELETE(request: NextRequest) {
  try {
    // Check authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const planTypeId = searchParams.get('planTypeId');

    if (!planTypeId) {
      return NextResponse.json({
        success: false,
        error: 'Plan type ID is required'
      }, { status: 400 });
    }

    const data = loadPlanTypes();
    const planTypeIndex = data.planTypes.findIndex(pt => pt.id === planTypeId);

    if (planTypeIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Plan type not found'
      }, { status: 404 });
    }

    data.planTypes.splice(planTypeIndex, 1);

    if (savePlanTypes(data)) {
      return NextResponse.json({
        success: true,
        message: 'Plan type deleted successfully'
      });
    } else {
      throw new Error('Failed to save after deletion');
    }
  } catch (error) {
    console.error('Error deleting plan type:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to delete plan type'
    }, { status: 500 });
  }
}