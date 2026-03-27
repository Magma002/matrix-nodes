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

// Load bot plans from file
const loadBotPlans = (): BotPlan[] => {
  try {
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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const planTypeId = searchParams.get('planTypeId');
    const locationId = searchParams.get('locationId');
    const software = searchParams.get('software');

    console.log('🔍 Bot Plans API - Filters:', { planTypeId, locationId, software });

    // Load stored plans only - no fallback mock plans
    let plans = loadBotPlans();

    // Filter stored plans based on query parameters
    if (planTypeId) {
      plans = plans.filter(plan => plan.planTypeId === planTypeId);
    }
    if (locationId) {
      plans = plans.filter(plan => plan.locationId === locationId);
    }
    if (software) {
      plans = plans.filter(plan => plan.softwareType === software);
    }

    console.log('🔍 Bot Plans API - Returning plans:', plans.length);

    return NextResponse.json({
      success: true,
      plans: plans
    });

  } catch (error) {
    console.error('❌ Bot Plans API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load bot plans' },
      { status: 500 }
    );
  }
}