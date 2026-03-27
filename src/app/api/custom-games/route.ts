import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface CustomGame {
  id: string;
  name: string;
  description: string;
  nestId: number;
  eggId: number;
  dockerImage: string;
  startup: string;
  environment: Record<string, string>;
  icon?: string;
  category: string;
  createdAt: number;
  updatedAt: number;
}

const CUSTOM_GAMES_FILE = path.join(process.cwd(), 'data', 'customGames.json');

const ensureDataDir = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

const loadCustomGames = (): { games: CustomGame[] } => {
  ensureDataDir();
  try {
    if (fs.existsSync(CUSTOM_GAMES_FILE)) {
      const data = fs.readFileSync(CUSTOM_GAMES_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading custom games:', error);
  }
  return { games: [] };
};

const saveCustomGames = (data: { games: CustomGame[] }): boolean => {
  ensureDataDir();
  try {
    fs.writeFileSync(CUSTOM_GAMES_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving custom games:', error);
    return false;
  }
};

// GET - Fetch all custom games (Public access for frontend)
export async function GET(request: NextRequest) {
  try {
    const data = loadCustomGames();
    
    return NextResponse.json({
      success: true,
      games: data.games,
      count: data.games.length
    });
  } catch (error) {
    console.error('Error fetching custom games:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch custom games'
    }, { status: 500 });
  }
}

// POST - Create new custom game (Admin only)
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
    const { game } = body;

    if (!game) {
      return NextResponse.json({
        success: false,
        error: 'Game data is required'
      }, { status: 400 });
    }

    // Validate required fields
    const requiredFields = ['name', 'nestId', 'eggId'];
    for (const field of requiredFields) {
      if (!game[field]) {
        return NextResponse.json({
          success: false,
          error: `Missing required field: ${field}`
        }, { status: 400 });
      }
    }

    const data = loadCustomGames();
    
    // Check if game with same name already exists
    const existingGame = data.games.find(g => g.name.toLowerCase() === game.name.toLowerCase());
    if (existingGame) {
      return NextResponse.json({
        success: false,
        error: 'A game with this name already exists'
      }, { status: 400 });
    }

    const newGame: CustomGame = {
      ...game,
      id: `custom-game-${Date.now()}`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    data.games.push(newGame);

    if (saveCustomGames(data)) {
      return NextResponse.json({
        success: true,
        game: newGame
      });
    } else {
      throw new Error('Failed to save game');
    }
  } catch (error) {
    console.error('Error creating custom game:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to create custom game'
    }, { status: 500 });
  }
}

// PUT - Update custom game (Admin only)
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
    const { gameId, updates } = body;

    if (!gameId || !updates) {
      return NextResponse.json({
        success: false,
        error: 'Game ID and updates are required'
      }, { status: 400 });
    }

    const data = loadCustomGames();
    const gameIndex = data.games.findIndex(g => g.id === gameId);

    if (gameIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Game not found'
      }, { status: 404 });
    }

    data.games[gameIndex] = {
      ...data.games[gameIndex],
      ...updates,
      updatedAt: Date.now()
    };

    if (saveCustomGames(data)) {
      return NextResponse.json({
        success: true,
        game: data.games[gameIndex]
      });
    } else {
      throw new Error('Failed to save game updates');
    }
  } catch (error) {
    console.error('Error updating custom game:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to update custom game'
    }, { status: 500 });
  }
}

// DELETE - Remove custom game (Admin only)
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
    const gameId = searchParams.get('gameId');

    if (!gameId) {
      return NextResponse.json({
        success: false,
        error: 'Game ID is required'
      }, { status: 400 });
    }

    const data = loadCustomGames();
    const gameIndex = data.games.findIndex(g => g.id === gameId);

    if (gameIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Game not found'
      }, { status: 404 });
    }

    data.games.splice(gameIndex, 1);

    if (saveCustomGames(data)) {
      return NextResponse.json({
        success: true,
        message: 'Game deleted successfully'
      });
    } else {
      throw new Error('Failed to save after deletion');
    }
  } catch (error) {
    console.error('Error deleting custom game:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to delete custom game'
    }, { status: 500 });
  }
}