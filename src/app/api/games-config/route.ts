import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';

const GAMES_CONFIG_PATH = join(process.cwd(), 'data', 'gamesConfig.json');

export async function GET() {
  try {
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
      error: 'Failed to load games configuration',
      games: []
    }, { status: 500 });
  }
}