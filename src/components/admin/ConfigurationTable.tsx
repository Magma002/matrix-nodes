'use client';

import { useState } from 'react';
import { NodeConfiguration, PlanType, Location } from '@/types/admin';

interface ConfigurationTableProps {
  configurations: NodeConfiguration[];
  planTypes: PlanType[];
  locations: Location[];
  onEdit: (config: NodeConfiguration) => void;
  onDelete: (configId: string) => void;
  loading?: boolean;
}

export default function ConfigurationTable({
  configurations,
  planTypes,
  locations,
  onEdit,
  onDelete,
  loading = false
}: ConfigurationTableProps) {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const BD = "#1F2937";
  const BD2 = "#161e2e";
  const G = "#22C55E";
  const MT = "#9CA3AF";

  const getPlanTypeName = (planTypeId: string) => {
    return planTypes.find(pt => pt.id === planTypeId)?.name || planTypeId;
  };

  const getLocationName = (locationId: string) => {
    const location = locations.find(l => l.id === locationId);
    return location ? `${location.flag} ${location.name}` : locationId;
  };

  if (loading) {
    return (
      <div style={{
        background: "rgba(255,255,255,0.02)",
        border: `1px solid ${BD}`,
        borderRadius: 12,
        padding: 40,
        textAlign: "center"
      }}>
        <div style={{
          width: 48,
          height: 48,
          margin: "0 auto 16px",
          border: `3px solid ${BD}`,
          borderTop: `3px solid ${G}`,
          borderRadius: "50%",
          animation: "spin 1s linear infinite"
        }} />
        <p style={{ color: MT, fontSize: 14 }}>Loading configurations...</p>
      </div>
    );
  }

  if (configurations.length === 0) {
    return (
      <div style={{
        background: "rgba(255,255,255,0.02)",
        border: `1px solid ${BD}`,
        borderRadius: 12,
        padding: 40,
        textAlign: "center"
      }}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MT} strokeWidth="2" style={{ margin: "0 auto 16px" }}>
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p style={{ color: "white", fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
          No configurations found
        </p>
        <p style={{ color: MT, fontSize: 14 }}>
          Create your first plan type + location + node configuration
        </p>
      </div>
    );
  }

  return (
    <div style={{
      background: "rgba(255,255,255,0.02)",
      border: `1px solid ${BD}`,
      borderRadius: 12,
      overflow: "hidden"
    }}>
      {/* Header */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "2fr 2fr 2fr 1fr",
        gap: 16,
        padding: "16px 20px",
        background: BD2,
        borderBottom: `1px solid ${BD}`
      }}>
        <div style={{ color: "white", fontSize: 14, fontWeight: 600 }}>Plan Type</div>
        <div style={{ color: "white", fontSize: 14, fontWeight: 600 }}>Location</div>
        <div style={{ color: "white", fontSize: 14, fontWeight: 600 }}>Node</div>
        <div style={{ color: "white", fontSize: 14, fontWeight: 600 }}>Actions</div>
      </div>

      {/* Rows */}
      {configurations.map(config => (
        <div
          key={config.id}
          onMouseEnter={() => setHoveredRow(config.id)}
          onMouseLeave={() => setHoveredRow(null)}
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 2fr 2fr 1fr",
            gap: 16,
            padding: "16px 20px",
            borderBottom: `1px solid ${BD}`,
            background: hoveredRow === config.id ? "rgba(255,255,255,0.02)" : "transparent",
            transition: "background 0.18s ease"
          }}
        >
          {/* Plan Type */}
          <div>
            <div style={{ color: "white", fontSize: 14, fontWeight: 500 }}>
              {getPlanTypeName(config.planTypeId)}
            </div>
            <div style={{ color: MT, fontSize: 12, marginTop: 2 }}>
              ID: {config.planTypeId}
            </div>
          </div>

          {/* Location */}
          <div>
            <div style={{ color: "white", fontSize: 14, fontWeight: 500 }}>
              {getLocationName(config.locationId)}
            </div>
            <div style={{ color: MT, fontSize: 12, marginTop: 2 }}>
              ID: {config.locationId}
            </div>
          </div>

          {/* Node */}
          <div>
            <div style={{ color: "white", fontSize: 14, fontWeight: 500 }}>
              {config.nodeName}
            </div>
            <div style={{ color: MT, fontSize: 12, marginTop: 2 }}>
              Node ID: {config.nodeId}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => onEdit(config)}
              style={{
                background: "rgba(34,197,94,0.1)",
                border: "1px solid rgba(34,197,94,0.3)",
                borderRadius: 6,
                padding: "6px 8px",
                cursor: "pointer",
                transition: "all 0.18s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(34,197,94,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(34,197,94,0.1)";
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            
            <button
              onClick={() => onDelete(config.id)}
              style={{
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: 6,
                padding: "6px 8px",
                cursor: "pointer",
                transition: "all 0.18s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(239,68,68,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(239,68,68,0.1)";
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
                <polyline points="3,6 5,6 21,6"/>
                <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"/>
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}