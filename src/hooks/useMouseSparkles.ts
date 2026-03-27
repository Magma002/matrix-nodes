'use client';

// Disabled mouse sparkles hook for performance optimization
export const useMouseSparkles = () => {
    return {
        sparkles: [],
        mousePosition: { x: 0, y: 0 }
    };
};