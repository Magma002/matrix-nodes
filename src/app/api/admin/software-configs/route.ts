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

// Load all software configurations (including disabled ones)
const loadAllSoftwareConfigs = (): SoftwareConfig[] => {
  try {
    const dataDir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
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

export async function GET() {
  try {
    const configs = loadAllSoftwareConfigs();
    
    return NextResponse.json({
      success: true,
      software: configs // Return all configs including disabled ones for admin
    });
  } catch (error) {
    console.error('Error in GET /api/admin/software-configs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load software configurations' },
      { status: 500 }
    );
  }
}