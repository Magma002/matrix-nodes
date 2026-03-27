import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface BotPlan {
  id: string;
  name: string;
  priceMonthly: number;
  features: string[];
  planTypeId: string;
  locationId: string;
  softwareType: string;
  nodeId?: number;
  eggId?: number;
}

const DATA_FILE = path.join(process.cwd(), 'data', 'botPlans.json');

// Ensure data directory exists
const ensureDataDir = () => {
  const dataDir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// Load bot plans from file
const loadBotPlans = (): BotPlan[] => {
  try {
    ensureDataDir();
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    } else {
      return [];
    }
  } catch (error) {
    console.error('Error loading bot plans:', error);
    return [];
  }
};

// Save bot plans to file
const saveBotPlans = (plans: BotPlan[]): void => {
  try {
    ensureDataDir();
    fs.writeFileSync(DATA_FILE, JSON.stringify(plans, null, 2));
  } catch (error) {
    console.error('Error saving bot plans:', error);
    throw error;
  }
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const planTypeId = searchParams.get('planTypeId');
    const locationId = searchParams.get('locationId');
    const software = searchParams.get('software');

    let plans = loadBotPlans();

    // Filter plans based on query parameters
    if (planTypeId) {
      plans = plans.filter(plan => plan.planTypeId === planTypeId);
    }
    if (locationId) {
      plans = plans.filter(plan => plan.locationId === locationId);
    }
    if (software) {
      plans = plans.filter(plan => plan.softwareType === software);
    }

    return NextResponse.json({
      success: true,
      plans
    });
  } catch (error) {
    console.error('Error in GET /api/admin/bot-plans:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load bot plans' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, priceMonthly, features, planTypeId, locationId, softwareType, nodeId, eggId } = body;

    if (!name || !priceMonthly || !planTypeId || !locationId || !softwareType) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const plans = loadBotPlans();
    
    const newPlan: BotPlan = {
      id: id || `bot-${planTypeId}-${locationId}-${softwareType}-${Date.now()}`,
      name,
      priceMonthly: parseFloat(priceMonthly),
      features: features || [],
      planTypeId,
      locationId,
      softwareType,
      nodeId: nodeId || 1,
      eggId: eggId || 15
    };

    // Check if plan already exists (for updates)
    const existingIndex = plans.findIndex(plan => plan.id === newPlan.id);
    
    if (existingIndex >= 0) {
      // Update existing
      plans[existingIndex] = newPlan;
    } else {
      // Add new
      plans.push(newPlan);
    }

    saveBotPlans(plans);

    return NextResponse.json({
      success: true,
      plan: newPlan
    });
  } catch (error) {
    console.error('Error in POST /api/admin/bot-plans:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save bot plan' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Missing plan ID' },
        { status: 400 }
      );
    }

    const plans = loadBotPlans();
    const filteredPlans = plans.filter(plan => plan.id !== id);

    if (filteredPlans.length === plans.length) {
      return NextResponse.json(
        { success: false, error: 'Bot plan not found' },
        { status: 404 }
      );
    }

    saveBotPlans(filteredPlans);

    return NextResponse.json({
      success: true,
      message: 'Bot plan deleted successfully'
    });
  } catch (error) {
    console.error('Error in DELETE /api/admin/bot-plans:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete bot plan' },
      { status: 500 }
    );
  }
}