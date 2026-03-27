import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface SoftwareConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  enabled: boolean;
}

const DATA_FILE = path.join(process.cwd(), 'data', 'softwareConfigs.json');

// Ensure data directory exists
const ensureDataDir = () => {
  const dataDir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// Default software configurations
const DEFAULT_SOFTWARE_CONFIGS: SoftwareConfig[] = [
  {
    id: 'nodejs',
    name: 'NodeJS',
    description: 'Build powerful Discord bots and web applications with JavaScript/TypeScript',
    icon: '🟢',
    category: 'Runtime',
    enabled: true
  },
  {
    id: 'python',
    name: 'Python',
    description: 'Create intelligent bots and automation scripts with Python',
    icon: '🐍',
    category: 'Runtime',
    enabled: true
  }
];

// Load software configurations from file
const loadSoftwareConfigs = (): SoftwareConfig[] => {
  try {
    ensureDataDir();
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    } else {
      // Create default file if it doesn't exist
      fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_SOFTWARE_CONFIGS, null, 2));
      return DEFAULT_SOFTWARE_CONFIGS;
    }
  } catch (error) {
    console.error('Error loading software configs:', error);
    return DEFAULT_SOFTWARE_CONFIGS;
  }
};

// Save software configurations to file
const saveSoftwareConfigs = (configs: SoftwareConfig[]): void => {
  try {
    ensureDataDir();
    fs.writeFileSync(DATA_FILE, JSON.stringify(configs, null, 2));
  } catch (error) {
    console.error('Error saving software configs:', error);
    throw error;
  }
};

export async function GET() {
  try {
    const configs = loadSoftwareConfigs();
    const enabledConfigs = configs.filter(config => config.enabled);
    
    return NextResponse.json({
      success: true,
      software: enabledConfigs
    });
  } catch (error) {
    console.error('Error in GET /api/software-configs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load software configurations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, description, icon, category, enabled = true } = body;

    if (!id || !name || !description) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: id, name, description' },
        { status: 400 }
      );
    }

    const configs = loadSoftwareConfigs();
    
    // Check if software config already exists
    const existingIndex = configs.findIndex(config => config.id === id);
    
    const newConfig: SoftwareConfig = {
      id,
      name,
      description,
      icon: icon || '🤖',
      category: category || 'Runtime',
      enabled
    };

    if (existingIndex >= 0) {
      // Update existing
      configs[existingIndex] = newConfig;
    } else {
      // Add new
      configs.push(newConfig);
    }

    saveSoftwareConfigs(configs);

    return NextResponse.json({
      success: true,
      software: newConfig
    });
  } catch (error) {
    console.error('Error in POST /api/software-configs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save software configuration' },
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
        { success: false, error: 'Missing software config ID' },
        { status: 400 }
      );
    }

    const configs = loadSoftwareConfigs();
    const filteredConfigs = configs.filter(config => config.id !== id);

    if (filteredConfigs.length === configs.length) {
      return NextResponse.json(
        { success: false, error: 'Software configuration not found' },
        { status: 404 }
      );
    }

    saveSoftwareConfigs(filteredConfigs);

    return NextResponse.json({
      success: true,
      message: 'Software configuration deleted successfully'
    });
  } catch (error) {
    console.error('Error in DELETE /api/software-configs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete software configuration' },
      { status: 500 }
    );
  }
}