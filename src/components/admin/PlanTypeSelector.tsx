'use client';

import { useState } from 'react';

interface PlanType {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

interface PlanTypeSelectorProps {
  planTypes: PlanType[];
  selectedPlanType: string | null;
  onSelect: (planTypeId: string) => void;
  disabled?: boolean;
}

export default function PlanTypeSelector({ 
  planTypes, 
  selectedPlanType, 
  onSelect, 
  disabled = false 
}: PlanTypeSelectorProps) {
  const [hoveredPlanType, setHoveredPlanType] = useState<string | null>(null);

  const G = "#22C55E";
  const G08 = "rgba(34,197,94,0.08)";
  const BD = "#1F2937";
  const BG = "#020617";

  return (
    <div>
      <p style={{ fontSize: 15, fontWeight: 600, color: "white", marginBottom: 16 }}>
        Plan Type (CPU)
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {planTypes.map(planType => {
          const isActive = selectedPlanType === planType.id;
          const isHovered = hoveredPlanType === planType.id;
          
          return (
            <button
              key={planType.id}
              onClick={() => !disabled && onSelect(planType.id)}
              onMouseEnter={() => setHoveredPlanType(planType.id)}
              onMouseLeave={() => setHoveredPlanType(null)}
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
              {planType.icon && (
                <span style={{ fontSize: 16 }}>{planType.icon}</span>
              )}
              <div style={{ textAlign: "left" }}>
                <span style={{ 
                  fontSize: 14, 
                  fontWeight: 600, 
                  color: "white",
                  display: "block"
                }}>
                  {planType.name}
                </span>
                {planType.description && (
                  <span style={{ 
                    fontSize: 12, 
                    color: "#9CA3AF",
                    display: "block",
                    marginTop: 2
                  }}>
                    {planType.description}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}