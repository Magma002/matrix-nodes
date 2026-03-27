import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { NodeConfiguration } from '@/types/admin';

const CONFIGURATIONS_FILE = path.join(process.cwd(), 'data', 'nodeConfigurations.json');

const ensureDataDir = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

const loadConfigurations = (): { configurations: NodeConfiguration[] } => {
  ensureDataDir();
  try {
    if (fs.existsSync(CONFIGURATIONS_FILE)) {
      const data = fs.readFileSync(CONFIGURATIONS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading configurations:', error);
  }
  return { configurations: [] };
};

const saveConfigurations = (data: { configurations: NodeConfiguration[] }): boolean => {
  ensureDataDir();
  try {
    fs.writeFileSync(CONFIGURATIONS_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving configurations:', error);
    return false;
  }
};

// GET - Fetch all configurations (Public access for frontend filtering)
export async function GET(request: NextRequest) {
  try {
    const data = loadConfigurations();
    
    return NextResponse.json({
      success: true,
      configurations: data.configurations,
      count: data.configurations.length
    });
  } catch (error) {
    console.error('Error fetching configurations:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch configurations'
    }, { status: 500 });
  }
}

// POST - Create new configuration (Admin only)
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
    const { configuration } = body;

    if (!configuration) {
      return NextResponse.json({
        success: false,
        error: 'Configuration data is required'
      }, { status: 400 });
    }

    // Validate required fields
    const requiredFields = ['planTypeId', 'locationId', 'nodeId', 'nodeName'];
    for (const field of requiredFields) {
      if (!configuration[field]) {
        return NextResponse.json({
          success: false,
          error: `Missing required field: ${field}`
        }, { status: 400 });
      }
    }

    const data = loadConfigurations();
    
    // Check if configuration for this plan type + location already exists
    const existingConfigIndex = data.configurations.findIndex(c => 
      c.planTypeId === configuration.planTypeId && c.locationId === configuration.locationId
    );
    
    if (existingConfigIndex !== -1) {
      // Update existing configuration instead of creating new one
      data.configurations[existingConfigIndex] = {
        ...data.configurations[existingConfigIndex],
        nodeId: configuration.nodeId,
        nodeName: configuration.nodeName,
        updatedAt: Date.now()
      };

      if (saveConfigurations(data)) {
        return NextResponse.json({
          success: true,
          configuration: data.configurations[existingConfigIndex],
          message: 'Configuration updated successfully'
        });
      } else {
        throw new Error('Failed to save configuration updates');
      }
    }

    // Create new configuration
    const newConfiguration: NodeConfiguration = {
      ...configuration,
      id: `${configuration.planTypeId}-${configuration.locationId}`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    data.configurations.push(newConfiguration);

    if (saveConfigurations(data)) {
      return NextResponse.json({
        success: true,
        configuration: newConfiguration
      });
    } else {
      throw new Error('Failed to save configuration');
    }
  } catch (error) {
    console.error('Error creating configuration:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to create configuration'
    }, { status: 500 });
  }
}

// PUT - Update configuration (Admin only)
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
    const { configurationId, updates } = body;

    if (!configurationId || !updates) {
      return NextResponse.json({
        success: false,
        error: 'Configuration ID and updates are required'
      }, { status: 400 });
    }

    const data = loadConfigurations();
    const configIndex = data.configurations.findIndex(c => c.id === configurationId);

    if (configIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Configuration not found'
      }, { status: 404 });
    }

    data.configurations[configIndex] = {
      ...data.configurations[configIndex],
      ...updates,
      updatedAt: Date.now()
    };

    if (saveConfigurations(data)) {
      return NextResponse.json({
        success: true,
        configuration: data.configurations[configIndex]
      });
    } else {
      throw new Error('Failed to save configuration updates');
    }
  } catch (error) {
    console.error('Error updating configuration:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to update configuration'
    }, { status: 500 });
  }
}

// DELETE - Remove configuration (Admin only)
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
    const configurationId = searchParams.get('configurationId');

    if (!configurationId) {
      return NextResponse.json({
        success: false,
        error: 'Configuration ID is required'
      }, { status: 400 });
    }

    const data = loadConfigurations();
    const configIndex = data.configurations.findIndex(c => c.id === configurationId);

    if (configIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Configuration not found'
      }, { status: 404 });
    }

    data.configurations.splice(configIndex, 1);

    if (saveConfigurations(data)) {
      return NextResponse.json({
        success: true,
        message: 'Configuration deleted successfully'
      });
    } else {
      throw new Error('Failed to save after deletion');
    }
  } catch (error) {
    console.error('Error deleting configuration:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to delete configuration'
    }, { status: 500 });
  }
}