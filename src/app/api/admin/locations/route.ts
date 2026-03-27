import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Location } from '@/types/admin';

const LOCATIONS_FILE = path.join(process.cwd(), 'data', 'locations.json');

const ensureDataDir = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

const loadLocations = (): { locations: Location[] } => {
  ensureDataDir();
  try {
    if (fs.existsSync(LOCATIONS_FILE)) {
      const data = fs.readFileSync(LOCATIONS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading locations:', error);
  }
  return { locations: [] };
};

const saveLocations = (data: { locations: Location[] }): boolean => {
  ensureDataDir();
  try {
    fs.writeFileSync(LOCATIONS_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving locations:', error);
    return false;
  }
};

// GET - Fetch all locations (Public access)
export async function GET(request: NextRequest) {
  try {
    // Try to fetch from Pterodactyl first
    const pteroUrl = process.env.PTERO_URL;
    const pteroAppKey = process.env.PTERO_APP_KEY;

    if (pteroUrl && pteroAppKey) {
      try {
        console.log('🔄 Fetching locations from Pterodactyl panel...');
        
        const response = await fetch(`${pteroUrl}/api/application/locations`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${pteroAppKey}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': 'NovaNodes-API-Client/1.0'
          },
        });

        if (response.ok) {
          const locationsData = await response.json();
          
          if (locationsData.data) {
            // Transform Pterodactyl locations data to our format
            const pterodactylLocations = locationsData.data.map((locationItem: any) => {
              const location = locationItem.attributes;
              
              // Map location names to country codes and flags
              const getLocationInfo = (name: string) => {
                const lowerName = name.toLowerCase();
                if (lowerName.includes('mumbai') || lowerName.includes('india')) {
                  return { countryCode: 'IN', flag: '🇮🇳' };
                } else if (lowerName.includes('singapore')) {
                  return { countryCode: 'SG', flag: '🇸🇬' };
                } else if (lowerName.includes('usa') || lowerName.includes('america') || lowerName.includes('us')) {
                  return { countryCode: 'US', flag: '🇺🇸' };
                } else if (lowerName.includes('uk') || lowerName.includes('london') || lowerName.includes('britain')) {
                  return { countryCode: 'GB', flag: '🇬🇧' };
                } else if (lowerName.includes('germany') || lowerName.includes('berlin')) {
                  return { countryCode: 'DE', flag: '🇩🇪' };
                } else if (lowerName.includes('france') || lowerName.includes('paris')) {
                  return { countryCode: 'FR', flag: '🇫🇷' };
                } else if (lowerName.includes('japan') || lowerName.includes('tokyo')) {
                  return { countryCode: 'JP', flag: '🇯🇵' };
                } else if (lowerName.includes('australia') || lowerName.includes('sydney')) {
                  return { countryCode: 'AU', flag: '🇦🇺' };
                } else if (lowerName.includes('canada')) {
                  return { countryCode: 'CA', flag: '🇨🇦' };
                } else {
                  return { countryCode: 'XX', flag: '🌍' };
                }
              };

              const locationInfo = getLocationInfo(location.long || location.short || '');

              return {
                id: location.id.toString(),
                name: location.long || location.short || `Location ${location.id}`,
                countryCode: locationInfo.countryCode,
                flag: locationInfo.flag,
                createdAt: new Date(location.created_at).getTime(),
                updatedAt: new Date(location.updated_at).getTime()
              };
            });

            console.log(`✅ Successfully fetched ${pterodactylLocations.length} locations from Pterodactyl`);

            return NextResponse.json({
              success: true,
              locations: pterodactylLocations,
              count: pterodactylLocations.length,
              source: 'pterodactyl'
            });
          }
        }
      } catch (pterodactylError) {
        console.log('⚠️ Pterodactyl locations fetch failed, falling back to local data:', pterodactylError);
      }
    }

    // Fallback to local data
    console.log('📁 Using local locations data');
    const data = loadLocations();
    
    return NextResponse.json({
      success: true,
      locations: data.locations,
      count: data.locations.length,
      source: 'local'
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch locations'
    }, { status: 500 });
  }
}

// POST - Create new location (Admin only)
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
    const { location } = body;

    if (!location) {
      return NextResponse.json({
        success: false,
        error: 'Location data is required'
      }, { status: 400 });
    }

    // Validate required fields
    const requiredFields = ['name', 'countryCode', 'flag'];
    for (const field of requiredFields) {
      if (!location[field]) {
        return NextResponse.json({
          success: false,
          error: `Missing required field: ${field}`
        }, { status: 400 });
      }
    }

    const data = loadLocations();
    
    // Check if location with same name already exists
    const existingLocation = data.locations.find(l => l.name.toLowerCase() === location.name.toLowerCase());
    if (existingLocation) {
      return NextResponse.json({
        success: false,
        error: 'A location with this name already exists'
      }, { status: 400 });
    }

    const newLocation: Location = {
      ...location,
      id: `location-${Date.now()}`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    data.locations.push(newLocation);

    if (saveLocations(data)) {
      return NextResponse.json({
        success: true,
        location: newLocation
      });
    } else {
      throw new Error('Failed to save location');
    }
  } catch (error) {
    console.error('Error creating location:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to create location'
    }, { status: 500 });
  }
}

// PUT - Update location (Admin only)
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
    const { locationId, updates } = body;

    if (!locationId || !updates) {
      return NextResponse.json({
        success: false,
        error: 'Location ID and updates are required'
      }, { status: 400 });
    }

    const data = loadLocations();
    const locationIndex = data.locations.findIndex(l => l.id === locationId);

    if (locationIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Location not found'
      }, { status: 404 });
    }

    data.locations[locationIndex] = {
      ...data.locations[locationIndex],
      ...updates,
      updatedAt: Date.now()
    };

    if (saveLocations(data)) {
      return NextResponse.json({
        success: true,
        location: data.locations[locationIndex]
      });
    } else {
      throw new Error('Failed to save location updates');
    }
  } catch (error) {
    console.error('Error updating location:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to update location'
    }, { status: 500 });
  }
}

// DELETE - Remove location (Admin only)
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
    const locationId = searchParams.get('locationId');

    if (!locationId) {
      return NextResponse.json({
        success: false,
        error: 'Location ID is required'
      }, { status: 400 });
    }

    const data = loadLocations();
    const locationIndex = data.locations.findIndex(l => l.id === locationId);

    if (locationIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Location not found'
      }, { status: 404 });
    }

    data.locations.splice(locationIndex, 1);

    if (saveLocations(data)) {
      return NextResponse.json({
        success: true,
        message: 'Location deleted successfully'
      });
    } else {
      throw new Error('Failed to save after deletion');
    }
  } catch (error) {
    console.error('Error deleting location:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to delete location'
    }, { status: 500 });
  }
}