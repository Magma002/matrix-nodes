import { NextRequest } from 'next/server';

export interface AuthUser {
  id: string;
  email: string;
  isAdmin: boolean;
  pterodactylUserId?: number;
}

export function getAuthUser(request: NextRequest): AuthUser | null {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7);
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
    
    // Verify token is not too old (24 hours)
    const tokenAge = Date.now() - decoded.timestamp;
    if (tokenAge > 24 * 60 * 60 * 1000) {
      return null;
    }

    return {
      id: decoded.userId,
      email: decoded.email,
      isAdmin: decoded.isAdmin || false,
      pterodactylUserId: decoded.pterodactylUserId
    };
  } catch (error) {
    console.error('Auth token validation error:', error);
    return null;
  }
}

export function requireAuth(request: NextRequest): AuthUser {
  const user = getAuthUser(request);
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}

export function requireAdmin(request: NextRequest): AuthUser {
  const user = requireAuth(request);
  if (!user.isAdmin) {
    throw new Error('Admin access required');
  }
  return user;
}