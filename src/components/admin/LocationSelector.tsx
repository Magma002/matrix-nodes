'use client';

import { useState } from 'react';

interface Location {
  id: string;
  name: string;
  countryCode: string;
  flag: string;
}

interface LocationSelectorProps {
  locations: Location[];
  selectedLocation: string | null;
  onSelect: (locationId: string) => void;
  disabled?: boolean;
}

export default function LocationSelector({ 
  locations, 
  selectedLocation, 
  onSelect, 
  disabled = false 
}: LocationSelectorProps) {
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);

  const G = "#22C55E";
  const G08 = "rgba(34,197,94,0.08)";
  const BD = "#1F2937";
  const BG = "#020617";

  return (
    <div>
      <p style={{ fontSize: 15, fontWeight: 600, color: "white", marginBottom: 16 }}>
        Location
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {locations.map(location => {
          const isActive = selectedLocation === location.id;
          const isHovered = hoveredLocation === location.id;
          
          return (
            <button
              key={location.id}
              onClick={() => !disabled && onSelect(location.id)}
              onMouseEnter={() => setHoveredLocation(location.id)}
              onMouseLeave={() => setHoveredLocation(null)}
              disabled={disabled}
              style={{
                background: isActive ? G08 : BG,
                border: `1px solid ${isActive ? G : isHovered ? G : BD}`,
                borderRadius: 12,
                padding: "12px 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                cursor: disabled ? "not-allowed" : "pointer",
                transition: "all 0.18s ease",
                boxShadow: (isActive || isHovered) ? `0 0 20px rgba(34,197,94,0.18)` : "none",
                opacity: disabled ? 0.6 : 1,
              }}
            >
              <span style={{ fontSize: 22 }}>{location.flag}</span>
              <span style={{ 
                fontSize: 14, 
                fontWeight: 600, 
                color: "white" 
              }}>
                {location.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}