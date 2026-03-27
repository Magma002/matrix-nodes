import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const GAMES_CONFIG_PATH = join(process.cwd(), 'data', 'gamesConfig.json');

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 });
    }

    // Read games configuration
    const gamesConfigData = readFileSync(GAMES_CONFIG_PATH, 'utf8');
    const gamesConfig = JSON.parse(gamesConfigData);

    return NextResponse.json({
      success: true,
      games: gamesConfig.games || []
    });
  } catch (error) {
    console.error('Failed to load games configuration:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to load games configuration'
    }, { status: 500 });
  }
}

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

    const { games } = await request.json();

    if (!Array.isArray(games)) {
      return NextResponse.json({
        success: false,
        error: 'Games must be an array'
      }, { status: 400 });
    }

    // Save games configuration
    const gamesConfig = { games };
    writeFileSync(GAMES_CONFIG_PATH, JSON.stringify(gamesConfig, null, 2));

    return NextResponse.json({
      success: true,
      message: 'Games configuration saved successfully'
    });
  } catch (error) {
    console.error('Failed to save games configuration:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to save games configuration'
    }, { status: 500 });
  }
}