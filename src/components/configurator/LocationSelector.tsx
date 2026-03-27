'use client';

import React from 'react';
import { cn } from '@/utils/cn';

interface Location {
    id: string;
    name: string;
    country: string;
    flag: string;
    ping: number;
    status: 'online' | 'maintenance' | 'offline';
    description: string;
}

interface LocationSelectorProps {
    selectedLocation?: string;
    onChange: (locationId: string) => void;
}

const locations: Location[] = [
    {
        id: 'mumbai',
        name: 'Mumbai',
        country: 'India',
        flag: '🇮🇳',
        ping: 15,
        status: 'online',
        description: 'Western India - Low latency for Indian players'
    },
    {
        id: 'noida',
        name: 'Noida',
        country: 'India',
        flag: '🇮🇳',
        ping: 18,
        status: 'online',
        description: 'Northern India - Optimal for Delhi NCR region'
    },
    {
        id: 'singapore',
        name: 'Singapore',
        country: 'Singapore',
        flag: '🇸🇬',
        ping: 45,
        status: 'online',
        description: 'Southeast Asia Hub - Great for APAC region'
    },
    {
        id: 'canada',
        name: 'Toronto',
        country: 'Canada',
        flag: '🇨🇦',
        ping: 120,
        status: 'online',
        description: 'North America - Excellent for US/Canada players'
    },
    {
        id: 'london',
        name: 'London',
        country: 'United Kingdom',
        flag: '🇬🇧',
        ping: 180,
        status: 'online',
        description: 'Europe Hub - Perfect for European players'
    },
    {
        id: 'sydney',
        name: 'Sydney',
        country: 'Australia',
        flag: '🇦🇺',
        ping: 200,
        status: 'maintenance',
        description: 'Oceania - Best for Australian/NZ players'
    }
];

const LocationSelector: React.FC<LocationSelectorProps> = ({
    selectedLocation = 'mumbai',
    onChange
}) => {
    const handleLocationSelect = (locationId: string) => {
        const location = locations.find(loc => loc.id === locationId);
        if (location && location.status !== 'offline') {
            onChange(locationId);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                    <i className="fas fa-globe text-white text-sm" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Server Location</h3>
                    <p className="text-sm text-gray-400">Choose the best location for your players</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {locations.map((location) => {
                    const isSelected = selectedLocation === location.id;
                    const isDisabled = location.status === 'offline';
                    const isMaintenance = location.status === 'maintenance';

                    return (
                        <div
                            key={location.id}
                            onClick={() => handleLocationSelect(location.id)}
                            className={cn(
                                'relative p-4 rounded-xl border transition-all duration-300 cursor-pointer',
                                isSelected && !isDisabled
                                    ? 'bg-primary-500/20 border-primary-500 shadow-lg shadow-primary-500/25'
                                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20',
                                isDisabled && 'opacity-50 cursor-not-allowed',
                                isMaintenance && 'border-yellow-500/50 bg-yellow-500/10'
                            )}
                        >
                            {/* Status Indicator */}
                            <div className="absolute top-3 right-3">
                                {location.status === 'online' && (
                                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                                )}
                                {location.status === 'maintenance' && (
                                    <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                                )}
                                {location.status === 'offline' && (
                                    <div className="w-2 h-2 bg-red-400 rounded-full" />
                                )}
                            </div>

                            {/* Location Info */}
                            <div className="flex items-start gap-3">
                                <div className="text-2xl">{location.flag}</div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-semibold text-white truncate">
                                            {location.name}
                                        </h4>
                                        {isSelected && (
                                            <div className="w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center">
                                                <i className="fas fa-check text-white text-xs" />
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-400 mb-2">{location.country}</p>
                                    <p className="text-xs text-gray-500 leading-relaxed">
                                        {location.description}
                                    </p>
                                </div>
                            </div>

                            {/* Ping & Status */}
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                                <div className="flex items-center gap-2">
                                    <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse" />
                                    <span className="text-xs text-gray-400">
                                        {location.ping}ms ping
                                    </span>
                                </div>
                                <div className="text-xs">
                                    {location.status === 'online' && (
                                        <span className="text-green-400 font-medium">Online</span>
                                    )}
                                    {location.status === 'maintenance' && (
                                        <span className="text-yellow-400 font-medium">Maintenance</span>
                                    )}
                                    {location.status === 'offline' && (
                                        <span className="text-red-400 font-medium">Offline</span>
                                    )}
                                </div>
                            </div>

                            {/* Selection Glow Effect */}
                            {isSelected && !isDisabled && (
                                <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-secondary-500/10 rounded-xl pointer-events-none" />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Selected Location Summary */}
            {selectedLocation && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 mt-4">
                    <div className="flex items-center gap-3">
                        <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                            <i className="fas fa-map-marker-alt text-white text-xs" />
                        </div>
                        <div>
                            <span className="text-sm text-gray-400">Selected Location:</span>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-lg">
                                    {locations.find(loc => loc.id === selectedLocation)?.flag}
                                </span>
                                <span className="font-semibold text-white">
                                    {locations.find(loc => loc.id === selectedLocation)?.name}, {' '}
                                    {locations.find(loc => loc.id === selectedLocation)?.country}
                                </span>
                                <span className="text-sm text-green-400">
                                    ({locations.find(loc => loc.id === selectedLocation)?.ping}ms)
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LocationSelector;