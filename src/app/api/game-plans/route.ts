import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { GamePlan } from '@/types/gamePlans';

const PLANS_FILE = path.join(process.cwd(), 'data', 'gamePlans.json');

const ensureDataDir = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

const loadPlans = (): { plans: GamePlan[] } => {
  ensureDataDir();
  try {
    if (fs.existsSync(PLANS_FILE)) {
      const data = fs.readFileSync(PLANS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading game plans:', error);
  }
  return { plans: [] };
};

const savePlans = (data: { plans: GamePlan[] }): boolean => {
  ensureDataDir();
  try {
    fs.writeFileSync(PLANS_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving game plans:', error);
    return false;
  }
};

// GET - Fetch game plans with optional filters
export async function GET(request: NextRequest) {
  try {
    // Check authentication for admin routes, but allow public access for frontend filtering
    const { searchParams } = new URL(request.url);
    const planTypeId = searchParams.get('planTypeId'); // Updated parameter name
    const locationId = searchParams.get('locationId'); // Updated parameter name
    const game = searchParams.get('game');

    const data = loadPlans();
    let plans = data.plans;

    console.log('🔍 Game Plans API - Received filters:', { planTypeId, locationId, game });
    console.log('🔍 Game Plans API - Total plans before filtering:', plans.length);

    // Apply filters
    if (planTypeId) {
      plans = plans.filter(p => p.planTypeId === planTypeId);
      console.log('🔍 Game Plans API - After planTypeId filter:', plans.length);
    }
    if (locationId) {
      plans = plans.filter(p => p.locationId === locationId);
      console.log('🔍 Game Plans API - After locationId filter:', plans.length);
    }
    if (game) {
      plans = plans.filter(p => p.gameType === game);
      console.log('🔍 Game Plans API - After game filter:', plans.length);
    }

    console.log('🔍 Game Plans API - Final filtered plans:', plans.length);

    return NextResponse.json({
      success: true,
      plans,
      count: plans.length
    });
  } catch (error) {
    console.error('Error fetching game plans:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch game plans'
    }, { status: 500 });
  }
}

// POST - Create new game plan (admin only)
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
    const { plan } = body;

    if (!plan) {
      return NextResponse.json({
        success: false,
        error: 'Plan data is required'
      }, { status: 400 });
    }

    const data = loadPlans();
    const newPlan: GamePlan = {
      ...plan,
      id: `game-plan-${Date.now()}`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    data.plans.push(newPlan);

    if (savePlans(data)) {
      return NextResponse.json({
        success: true,
        plan: newPlan
      });
    } else {
      throw new Error('Failed to save plan');
    }
  } catch (error) {
    console.error('Error creating game plan:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to create game plan'
    }, { status: 500 });
  }
}

// PUT - Update game plan (admin only)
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
    const { planId, updates } = body;

    if (!planId || !updates) {
      return NextResponse.json({
        success: false,
        error: 'Plan ID and updates are required'
      }, { status: 400 });
    }

    const data = loadPlans();
    const planIndex = data.plans.findIndex(p => p.id === planId);

    if (planIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Plan not found'
      }, { status: 404 });
    }

    data.plans[planIndex] = {
      ...data.plans[planIndex],
      ...updates,
      updatedAt: Date.now()
    };

    if (savePlans(data)) {
      return NextResponse.json({
        success: true,
        plan: data.plans[planIndex]
      });
    } else {
      throw new Error('Failed to save plan updates');
    }
  } catch (error) {
    console.error('Error updating game plan:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to update game plan'
    }, { status: 500 });
  }
}

// DELETE - Remove game plan (admin only)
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
    const planId = searchParams.get('planId');

    if (!planId) {
      return NextResponse.json({
        success: false,
        error: 'Plan ID is required'
      }, { status: 400 });
    }

    const data = loadPlans();
    const planIndex = data.plans.findIndex(p => p.id === planId);

    if (planIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Plan not found'
      }, { status: 404 });
    }

    data.plans.splice(planIndex, 1);

    if (savePlans(data)) {
      return NextResponse.json({
        success: true,
        message: 'Plan deleted successfully'
      });
    } else {
      throw new Error('Failed to save after deletion');
    }
  } catch (error) {
    console.error('Error deleting game plan:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to delete game plan'
    }, { status: 500 });
  }
}
