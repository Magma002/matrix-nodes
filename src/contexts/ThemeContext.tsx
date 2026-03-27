'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ThemeColors {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  gradient: string;
  glow: string;
}

export const themes: ThemeColors[] = [
  {
    name: 'Blue',
    primary: '#3b82f6',
    secondary: '#1d4ed8',
    accent: '#60a5fa',
    gradient: 'from-blue-600 to-blue-500',
    glow: 'rgba(59, 130, 246, 0.5)'
  },
  {
    name: 'Purple',
    primary: '#8b5cf6',
    secondary: '#7c3aed',
    accent: '#a78bfa',
    gradient: 'from-purple-600 to-purple-500',
    glow: 'rgba(139, 92, 246, 0.5)'
  },
  {
    name: 'Green',
    primary: '#10b981',
    secondary: '#059669',
    accent: '#34d399',
    gradient: 'from-green-600 to-green-500',
    glow: 'rgba(16, 185, 129, 0.5)'
  },
  {
    name: 'Orange',
    primary: '#f97316',
    secondary: '#ea580c',
    accent: '#fb923c',
    gradient: 'from-orange-600 to-orange-500',
    glow: 'rgba(249, 115, 22, 0.5)'
  },
  {
    name: 'Red',
    primary: '#ef4444',
    secondary: '#dc2626',
    accent: '#f87171',
    gradient: 'from-red-600 to-red-500',
    glow: 'rgba(239, 68, 68, 0.5)'
  },
  {
    name: 'Yellow',
    primary: '#eab308',
    secondary: '#ca8a04',
    accent: '#facc15',
    gradient: 'from-yellow-600 to-yellow-500',
    glow: 'rgba(234, 179, 8, 0.5)'
  },
  {
    name: 'Pink',
    primary: '#ec4899',
    secondary: '#db2777',
    accent: '#f472b6',
    gradient: 'from-pink-600 to-pink-500',
    glow: 'rgba(236, 72, 153, 0.5)'
  },
  {
    name: 'Teal',
    primary: '#14b8a6',
    secondary: '#0d9488',
    accent: '#5eead4',
    gradient: 'from-teal-600 to-teal-500',
    glow: 'rgba(20, 184, 166, 0.5)'
  }
];

interface ThemeContextType {
  currentTheme: ThemeColors;
  setTheme: (theme: ThemeColors) => void;
  themes: ThemeColors[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<ThemeColors>(themes[0]); // Default to Blue
  const [bubble, setBubble] = useState<{ key: string; color: string; dx: number; dy: number; originX: number; originY: number } | null>(null);

  const bubbleDirections: Record<string, { dx: number; dy: number; originX: number; originY: number }> = {
    Blue: { dx: 0, dy: -1, originX: 50, originY: 80 },
    Purple: { dx: 0.6, dy: -0.6, originX: 20, originY: 60 },
    Green: { dx: -0.4, dy: -0.8, originX: 60, originY: 80 },
    Orange: { dx: -0.7, dy: 0.3, originX: 80, originY: 40 },
    Red: { dx: 0.7, dy: 0.1, originX: 30, originY: 70 },
    Yellow: { dx: -0.2, dy: 0.9, originX: 60, originY: 30 },
    Pink: { dx: 0.6, dy: 0.6, originX: 40, originY: 40 },
    Teal: { dx: -0.8, dy: -0.2, originX: 80, originY: 60 },
  };

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('novanodes-theme');
    if (savedTheme) {
      const theme = themes.find(t => t.name === savedTheme);
      if (theme) {
        setCurrentTheme(theme);
      }
    }
  }, []);

  // Update CSS variables when theme changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-primary', currentTheme.primary);
    root.style.setProperty('--theme-secondary', currentTheme.secondary);
    root.style.setProperty('--theme-accent', currentTheme.accent);
    root.style.setProperty('--theme-glow', currentTheme.glow);
  }, [currentTheme]);

  const showBubble = (theme: ThemeColors) => {
    const direction = bubbleDirections[theme.name] ?? { dx: 0, dy: -0.3, originX: 50, originY: 70 };
    const key = `${theme.name}-${Date.now()}`;
    setBubble({
      key,
      color: theme.primary,
      dx: direction.dx * 120,
      dy: direction.dy * 120,
      originX: direction.originX,
      originY: direction.originY,
    });
    setTimeout(() => {
      setBubble(prev => (prev?.key === key ? null : prev));
    }, 950);
  };

  const setTheme = (theme: ThemeColors) => {
    setCurrentTheme(theme);
    showBubble(theme);
    localStorage.setItem('novanodes-theme', theme.name);
  };

  return (
    <>
      <ThemeContext.Provider value={{ currentTheme, setTheme, themes }}>
        {children}
      </ThemeContext.Provider>
      {bubble && (
        <div
          className="nn-theme-bubble-overlay"
          style={{
            '--bubble-color': bubble.color,
            '--bubble-dx': `${bubble.dx}px`,
            '--bubble-dy': `${bubble.dy}px`,
            '--bubble-origin-x': `${bubble.originX}%`,
            '--bubble-origin-y': `${bubble.originY}%`,
          } as React.CSSProperties}
        />
      )}
    </>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
