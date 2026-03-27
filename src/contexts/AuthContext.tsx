'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = () => {
      try {
        const savedUser = localStorage.getItem('novanodes-user');
        const token = localStorage.getItem('authToken'); // Changed to match API client
        
        if (savedUser && token) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        localStorage.removeItem('novanodes-user');
        localStorage.removeItem('authToken'); // Changed to match API client
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      console.log('🔐 Attempting login with Pterodactyl integration...');
      
      // Call the actual backend API that handles Pterodactyl authentication
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      console.log('✅ Login successful:', data.user.email);

      // Create user object with all necessary fields for admin checks
      const userData: User = {
        id: data.user.id || data.user.pterodactylUserId?.toString() || '1',
        email: data.user.email,
        name: data.user.fullName || data.user.firstName || data.user.username || email.split('@')[0],
        isAdmin: data.user.isAdmin || false,
        role: data.user.isAdmin ? 'admin' : 'user',
        permissions: data.user.permissions || (data.user.isAdmin ? ['admin'] : []),
        pterodactylUserId: data.user.pterodactylUserId,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        fullName: data.user.fullName,
        username: data.user.username
      };
      
      setUser(userData);
      localStorage.setItem('novanodes-user', JSON.stringify(userData));
      localStorage.setItem('authToken', data.idToken || data.token); // Handle both token formats
      
    } catch (error) {
      console.error('❌ Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, fullName: string) => {
    setIsLoading(true);
    try {
      console.log('🔐 Attempting registration...');
      
      // Call the backend API for registration
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, fullName }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      console.log('✅ Registration successful:', data.user.email);

      // Create user object
      const userData: User = {
        id: data.user.id || '1',
        email: data.user.email,
        name: data.user.fullName || fullName,
        isAdmin: data.user.isAdmin || false,
        role: data.user.isAdmin ? 'admin' : 'user',
        permissions: data.user.permissions || [],
        pterodactylUserId: data.user.pterodactylUserId,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        fullName: data.user.fullName || fullName,
        username: data.user.username
      };
      
      setUser(userData);
      localStorage.setItem('novanodes-user', JSON.stringify(userData));
      localStorage.setItem('authToken', data.idToken || data.token); // Handle both token formats
      
    } catch (error) {
      console.error('❌ Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('novanodes-user');
    localStorage.removeItem('authToken'); // Changed to match API client
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      login, 
      register,
      logout, 
      isAuthenticated 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}