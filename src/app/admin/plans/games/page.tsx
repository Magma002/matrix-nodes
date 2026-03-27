'use client';

import { useState, useEffect } from 'react';
import { PlanType, Location } from '@/types/admin';
import NodeSelector from '@/components/admin/NodeSelector';

export default function AdminGamesPage() {
  const [planTypes, setPlanTypes] = useState<PlanType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [nodeConfigurations, setNodeConfigurations] = useState<Record<string, { nodeId: number; nodeName: string }>>({});
  const [loading, setLoading] = useState(true);

  const BD = "#1F2937";
  const BD2 = "#161e2e";
  const G = "#22C55E";
  const G08 = "rgba(34,197,94,0.08)";
  const MT = "#9CA3AF";
  const BG = "#020617";

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      const [planTypesRes, locationsRes, configurationsRes] = await Promise.all([
        fetch('/api/admin/plan-types'),
        fetch('/api/admin/locations'),
        fetch('/api/admin/configurations')
      ]);

      const [planTypesData, locationsData, configurationsData] = await Promise.all([
        planTypesRes.json(),
        locationsRes.json(),
        configurationsRes.json()
      ]);

      if (planTypesData.success) {
        setPlanTypes(planTypesData.planTypes);
      }
      
      if (locationsData.success) {
        setLocations(locationsData.locations);
      }

      // Load existing node configurations
      if (configurationsData.success) {
        const configMap: Record<string, { nodeId: number; nodeName: string }> = {};
        configurationsData.configurations.forEach((config: any) => {
          const key = `${config.planTypeId}-${config.locationId}`;
          configMap[key] = {
            nodeId: config.nodeId,
            nodeName: config.nodeName
          };
        });
        setNodeConfigurations(configMap);
      }
      
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNodeSelect = async (planTypeId: string, locationId: string, nodeId: number, nodeName: string) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        alert('Authentication required');
        return;
      }

      const configKey = `${planTypeId}-${locationId}`;
      const existingConfig = nodeConfigurations[configKey];

      // Update or create configuration
      const response = await fetch('/api/admin/configurations', {
        method: existingConfig ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(
          existingConfig 
            ? {
                configurationId: `config-${planTypeId}-${locationId}`,
                updates: { nodeId, nodeName }
              }
            : {
                configuration: {
                  planTypeId,
                  locationId,
                  nodeId,
                  nodeName
                }
              }
        )
      });

      const data = await response.json();
      
      if (data.success) {
        // Update local state
        setNodeConfigurations(prev => ({
          ...prev,
          [configKey]: { nodeId, nodeName }
        }));
      } else {
        alert(data.error || 'Failed to save node configuration');
      }
    } catch (error) {
      console.error('Error saving node configuration:', error);
      alert('Failed to save node configuration');
    }
  };

  // Component for Plan Type Button (same as /games page)
  const PlanTypeButton = ({ planType, active }: { planType: PlanType; active?: boolean }) => (
    <div style={{
      background: active ? G08 : BG,
      border: `1px solid ${active ? G : BD}`,
      borderRadius: 12,
      padding: "12px 16px",
      display: "flex",
      alignItems: "center",
      gap: 8,
      transition: "all 0.18s ease",
      boxShadow: active ? `0 0 20px rgba(34,197,94,0.18)` : "none",
    }}>
      {planType.icon && <span style={{ fontSize: 16 }}>{planType.icon}</span>}
      <div>
        <span style={{ fontSize: 14, fontWeight: 600, color: "white", display: "block" }}>
          {planType.name}
        </span>
        {planType.description && (
          <span style={{ fontSize: 12, color: MT, display: "block", marginTop: 2 }}>
            {planType.description}
          </span>
        )}
      </div>
    </div>
  );

  // Component for Location Button (same as /games page)
  const LocationButton = ({ location, active }: { location: Location; active?: boolean }) => (
    <div style={{
      background: active ? G08 : BG,
      border: `1px solid ${active ? G : BD}`,
      borderRadius: 12,
      padding: "12px 16px",
      display: "flex",
      alignItems: "center",
      gap: 8,
      transition: "all 0.18s ease",
      boxShadow: active ? `0 0 20px rgba(34,197,94,0.18)` : "none",
    }}>
      <span style={{ fontSize: 22 }}>{location.flag}</span>
      <span style={{ fontSize: 14, fontWeight: 600, color: "white" }}>
        {location.name}
      </span>
    </div>
  );

  if (loading) {
    return (
      <div style={{ fontFamily: "'DM Sans',sans-serif", background: "#020617", minHeight: "100vh", color: "white", padding: "40px 20px" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", textAlign: "center", paddingTop: 100 }}>
          <div style={{
            width: 48,
            height: 48,
            margin: "0 auto 16px",
            border: `3px solid ${BD}`,
            borderTop: `3px solid ${G}`,
            borderRadius: "50%",
            animation: "spin 1s linear infinite"
          }} />
          <p style={{ color: MT, fontSize: 14 }}>Loading admin configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: "#020617", minHeight: "100vh", color: "white", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "white", marginBottom: 8 }}>
            Node Configuration
          </h1>
          <p style={{ color: MT, fontSize: 16 }}>
            Configure which Pterodactyl node to use for each Plan Type + Location combination
          </p>
        </div>

        {/* Same selectors as /games page */}
        <div style={{ 
          background: "rgba(255,255,255,0.02)", 
          border: `1px solid ${BD}`, 
          borderRadius: 16, 
          padding: 32,
          marginBottom: 32
        }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "white", marginBottom: 24 }}>
            Available Selectors (Same as /games page)
          </h2>
          
          <div style={{ marginBottom: 32 }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: "white", marginBottom: 16 }}>
              1. Plan Type (CPU)
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {planTypes.map(planType => (
                <PlanTypeButton key={planType.id} planType={planType} />
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontSize: 15, fontWeight: 600, color: "white", marginBottom: 16 }}>
              2. Location
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {locations.map(location => (
                <LocationButton key={location.id} location={location} />
              ))}
            </div>
          </div>
        </div>
        {/* Node Configuration Grid */}
        <div style={{ 
          background: "rgba(255,255,255,0.02)", 
          border: `1px solid ${BD}`, 
          borderRadius: 16, 
          padding: 32
        }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "white", marginBottom: 24 }}>
            Node Configuration for Each Combination
          </h2>
          <p style={{ color: MT, fontSize: 14, marginBottom: 24 }}>
            Select which Pterodactyl node to use for each Plan Type + Location combination
          </p>

          {planTypes.length === 0 || locations.length === 0 ? (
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
                No Plan Types or Locations Found
              </p>
              <p style={{ color: MT, fontSize: 14 }}>
                Please create plan types and locations first
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 20 }}>
              {planTypes.map(planType => (
                <div key={planType.id} style={{
                  background: "rgba(255,255,255,0.02)",
                  border: `1px solid ${BD2}`,
                  borderRadius: 12,
                  padding: 24
                }}>
                  {/* Plan Type Header */}
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: 12, 
                    marginBottom: 20,
                    paddingBottom: 16,
                    borderBottom: `1px solid ${BD}`
                  }}>
                    {planType.icon && <span style={{ fontSize: 24 }}>{planType.icon}</span>}
                    <div>
                      <h3 style={{ fontSize: 18, fontWeight: 700, color: "white", marginBottom: 4 }}>
                        {planType.name}
                      </h3>
                      {planType.description && (
                        <p style={{ color: MT, fontSize: 14 }}>
                          {planType.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Locations for this Plan Type */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: 16 }}>
                    {locations.map(location => {
                      const configKey = `${planType.id}-${location.id}`;
                      const currentConfig = nodeConfigurations[configKey];
                      
                      return (
                        <div key={location.id} style={{
                          background: "rgba(255,255,255,0.03)",
                          border: `1px solid ${BD}`,
                          borderRadius: 8,
                          padding: 20
                        }}>
                          {/* Location Header */}
                          <div style={{ 
                            display: "flex", 
                            alignItems: "center", 
                            gap: 12, 
                            marginBottom: 16 
                          }}>
                            <span style={{ fontSize: 20 }}>{location.flag}</span>
                            <div>
                              <h4 style={{ fontSize: 16, fontWeight: 600, color: "white", marginBottom: 2 }}>
                                {location.name}
                              </h4>
                              <p style={{ color: MT, fontSize: 12 }}>
                                {planType.name} + {location.name}
                              </p>
                            </div>
                          </div>

                          {/* Node Selector */}
                          <div>
                            <label style={{ 
                              display: "block", 
                              color: "white", 
                              fontSize: 14, 
                              fontWeight: 500, 
                              marginBottom: 8 
                            }}>
                              Pterodactyl Node
                            </label>
                            <NodeSelector
                              selectedNodeId={currentConfig?.nodeId || null}
                              onSelect={(nodeId, nodeName) => handleNodeSelect(planType.id, location.id, nodeId, nodeName)}
                            />
                            
                            {/* Current Configuration Display */}
                            {currentConfig && (
                              <div style={{
                                background: "rgba(34,197,94,0.1)",
                                border: "1px solid rgba(34,197,94,0.3)",
                                borderRadius: 6,
                                padding: 12,
                                marginTop: 12
                              }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2">
                                    <polyline points="20,6 9,17 4,12"/>
                                  </svg>
                                  <span style={{ color: "white", fontSize: 13, fontWeight: 500 }}>
                                    Configured: {currentConfig.nodeName}
                                  </span>
                                </div>
                                <p style={{ color: MT, fontSize: 12, marginTop: 4, marginLeft: 24 }}>
                                  Servers will be created on Node {currentConfig.nodeId}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div style={{
          background: "rgba(59,130,246,0.1)",
          border: "1px solid rgba(59,130,246,0.3)",
          borderRadius: 12,
          padding: 20,
          marginTop: 32
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "white" }}>
              How This Works
            </h3>
          </div>
          <div style={{ color: MT, fontSize: 14, lineHeight: 1.6 }}>
            <p style={{ marginBottom: 8 }}>
              • <strong>Plan Types & Locations</strong>: These are the same selectors users see on the /games page
            </p>
            <p style={{ marginBottom: 8 }}>
              • <strong>Node Selection</strong>: For each combination, choose which Pterodactyl node will host the servers
            </p>
            <p>
              • <strong>Server Creation</strong>: When users order servers, they'll be automatically created on your configured nodes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}