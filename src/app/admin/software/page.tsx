'use client';

import { useState, useEffect } from 'react';
import { BotPlan, SoftwareConfig } from '@/types/gamePlans';
import { PlanType, Location } from '@/types/admin';
import NodeSelector from '@/components/admin/NodeSelector';

export default function AdminSoftwarePage() {
  // Mirror the /bot page state exactly
  const [plan, setPlan] = useState<string>("budget-ryzen");
  const [loc, setLoc] = useState<string>("germany");
  const [sw, setSw] = useState<string>("nodejs");
  const [hovSw, setHovSw] = useState<string | null>(null);
  const [hovPlan, setHovPlan] = useState<string | null>(null);
  
  // Data states
  const [planTypes, setPlanTypes] = useState<PlanType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [softwareConfigs, setSoftwareConfigs] = useState<SoftwareConfig[]>([]);
  const [plans, setPlans] = useState<BotPlan[]>([]);
  const [nodeConfigurations, setNodeConfigurations] = useState<Record<string, { nodeId: number; nodeName: string; configId: string }>>({});
  const [loading, setLoading] = useState(false);
  
  // Modal states
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<BotPlan | null>(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [showPlanTypeModal, setShowPlanTypeModal] = useState(false);
  const [editingPlanType, setEditingPlanType] = useState<PlanType | null>(null);

  // Same styling as /games page
  const G = "#22C55E";
  const G15 = "rgba(34,197,94,0.15)";
  const G08 = "rgba(34,197,94,0.08)";
  const BD = "#1F2937";
  const BD2 = "#161e2e";
  const MT = "#9CA3AF";
  const BG = "#020617";

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (plan && loc) {
      loadPlans();
    }
  }, [plan, loc, sw]);

  const loadData = async () => {
    try {
      const [planTypesRes, locationsRes, softwareRes, configurationsRes] = await Promise.all([
        fetch('/api/admin/plan-types'),
        fetch('/api/admin/locations'),
        fetch('/api/software-configs'),
        fetch('/api/admin/configurations')
      ]);

      const [planTypesData, locationsData, softwareData, configurationsData] = await Promise.all([
        planTypesRes.json(),
        locationsRes.json(),
        softwareRes.json(),
        configurationsRes.json()
      ]);

      if (planTypesData.success) {
        setPlanTypes(planTypesData.planTypes);
        if (planTypesData.planTypes.length > 0) {
          setPlan(planTypesData.planTypes[0].id);
        }
      }
      
      if (locationsData.success) {
        setLocations(locationsData.locations);
        if (locationsData.locations.length > 0) {
          setLoc(locationsData.locations[0].id);
        }
      }
      
      if (softwareData.success) {
        setSoftwareConfigs(softwareData.software);
        if (softwareData.software.length > 0) {
          setSw(softwareData.software[0].id);
        }
      }

      // Load existing node configurations
      if (configurationsData.success) {
        const configMap: Record<string, { nodeId: number; nodeName: string; configId: string }> = {};
        configurationsData.configurations.forEach((config: any) => {
          const key = `${config.planTypeId}-${config.locationId}`;
          configMap[key] = {
            nodeId: config.nodeId,
            nodeName: config.nodeName,
            configId: config.id
          };
        });
        setNodeConfigurations(configMap);
      }
      
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const loadPlans = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/bot-plans?planTypeId=${plan}&locationId=${loc}&software=${sw}`);
      const data = await response.json();
      
      if (data.success) {
        setPlans(data.plans);
      }
    } catch (error) {
      console.error('Failed to load plans:', error);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const handleNodeSelect = async (nodeId: number, nodeName: string) => {
    try {
      const configKey = `${plan}-${loc}`;

      const response = await fetch('/api/admin/configurations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          configuration: {
            planTypeId: plan,
            locationId: loc,
            nodeId,
            nodeName
          }
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setNodeConfigurations(prev => ({
          ...prev,
          [configKey]: { 
            nodeId, 
            nodeName,
            configId: data.configuration.id
          }
        }));
        console.log('✅ Node configuration saved successfully');
      } else {
        console.error('❌ Failed to save node configuration:', data.error);
        alert(data.error || 'Failed to save node configuration');
      }
    } catch (error) {
      console.error('❌ Error saving node configuration:', error);
      alert('Failed to save node configuration');
    }
  };

  const handleDeletePlan = async (planId: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return;

    try {
      const response = await fetch(`/api/admin/bot-plans?id=${planId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      
      if (data.success) {
        await loadPlans();
        console.log('✅ Plan deleted successfully');
      } else {
        alert(data.error || 'Failed to delete plan');
      }
    } catch (error) {
      console.error('Error deleting plan:', error);
      alert('Failed to delete plan');
    }
  };

  const handleSavePlan = async (planData: any) => {
    try {
      const newPlan = {
        ...planData,
        planTypeId: plan,
        locationId: loc,
        softwareType: sw,
        nodeId: currentConfig?.nodeId || 1
      };

      const response = await fetch('/api/admin/bot-plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editingPlan ? { ...newPlan, id: editingPlan.id } : newPlan)
      });

      const data = await response.json();
      
      if (data.success) {
        await loadPlans();
        setShowPlanModal(false);
        setEditingPlan(null);
        console.log('✅ Plan saved successfully');
      } else {
        alert(data.error || 'Failed to save plan');
      }
    } catch (error) {
      console.error('Error saving plan:', error);
      alert('Failed to save plan');
    }
  };

  const handleSaveLocation = async (locationData: any) => {
    try {
      const response = await fetch('/api/admin/locations', {
        method: editingLocation ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editingLocation ? { locationId: editingLocation.id, updates: locationData } : { location: locationData })
      });

      const data = await response.json();
      
      if (data.success) {
        await loadData();
        setShowLocationModal(false);
        setEditingLocation(null);
        console.log('✅ Location saved successfully');
      } else {
        alert(data.error || 'Failed to save location');
      }
    } catch (error) {
      console.error('Error saving location:', error);
      alert('Failed to save location');
    }
  };

  const handleSavePlanType = async (planTypeData: any) => {
    try {
      const response = await fetch('/api/admin/plan-types', {
        method: editingPlanType ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editingPlanType ? { planTypeId: editingPlanType.id, updates: planTypeData } : { planType: planTypeData })
      });

      const data = await response.json();
      
      if (data.success) {
        await loadData();
        setShowPlanTypeModal(false);
        setEditingPlanType(null);
        console.log('✅ Plan type saved successfully');
      } else {
        alert(data.error || 'Failed to save plan type');
      }
    } catch (error) {
      console.error('Error saving plan type:', error);
      alert('Failed to save plan type');
    }
  };

  const handleDeletePlanType = async (planTypeId: string) => {
    try {
      const response = await fetch(`/api/admin/plan-types?planTypeId=${planTypeId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      
      if (data.success) {
        await loadData();
        console.log('✅ Plan type deleted successfully');
      } else {
        alert(data.error || 'Failed to delete plan type');
      }
    } catch (error) {
      console.error('Error deleting plan type:', error);
      alert('Failed to delete plan type');
    }
  };

  const handleDeleteLocation = async (locationId: string) => {
    try {
      const response = await fetch(`/api/admin/locations?locationId=${locationId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      
      if (data.success) {
        await loadData();
        console.log('✅ Location deleted successfully');
      } else {
        alert(data.error || 'Failed to delete location');
      }
    } catch (error) {
      console.error('Error deleting location:', error);
      alert('Failed to delete location');
    }
  };

  // Same components as /games page
  const ToggleBtn = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => {
    const [hov, setHov] = useState(false);
    return (
      <button
        onClick={onClick}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          background: active ? G08 : BG,
          border: `1px solid ${active ? G : hov ? G : BD}`,
          borderRadius: 12, padding: "12px 16px",
          display: "flex", alignItems: "center", gap: 8,
          cursor: "pointer", transition: "all 0.18s ease",
          boxShadow: (active || hov) ? `0 0 20px rgba(34,197,94,0.18)` : "none",
        }}
      >
        {children}
      </button>
    );
  };

  const Ryzen = ({ dim }: { dim?: boolean }) => (
    <div style={{
      width: 20, height: 20, borderRadius: 4,
      background: dim ? "rgba(34,197,94,0.3)" : G,
      display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      <div style={{
        width: 8, height: 8, borderRadius: 2,
        background: dim ? "rgba(34,197,94,0.6)" : "white"
      }} />
    </div>
  );

  const getSoftwareIcon = (software: SoftwareConfig) => {
    const softwareLogos: Record<string, string> = {
      'nodejs': '/images/node-logo.jpg',
      'python': '/images/py-logo.jpg',
      'node.js': '/images/node-logo.jpg',
    };

    const softwareKey = software.id.toLowerCase();
    const softwareName = software.name.toLowerCase();
    
    let logoPath = softwareLogos[softwareKey] || softwareLogos[softwareName];

    if (logoPath) {
      return (
        <div style={{
          width: 42, height: 42, borderRadius: 8, overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <img 
            src={logoPath} 
            alt={software.name}
            style={{
              width: '100%', 
              height: '100%', 
              objectFit: 'cover',
              transition: 'transform 0.2s ease'
            }}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement!;
              parent.innerHTML = `<span style="font-size: 24px; color: #22C55E">${software.icon || '🤖'}</span>`;
              parent.style.background = 'rgba(34, 197, 94, 0.1)';
            }}
          />
        </div>
      );
    }

    if (software.icon) {
      return <span style={{ fontSize: 24 }}>{software.icon}</span>;
    }
    return <div style={{ width: 42, height: 42, background: "#4a9e3a", borderRadius: 8 }} />;
  };

  const currentConfig = nodeConfigurations[`${plan}-${loc}`];

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: `linear-gradient(180deg,${BG} 0%,#030712 100%)`, minHeight: "100vh", color: "white", position: "relative", overflowX: "hidden" }}>
      <div style={{ maxWidth: 1250, margin: "0 auto", padding: "72px 28px 96px", position: "relative", zIndex: 1 }}>
        
        {/* Header - Same as /games */}
        <div style={{ position: "relative", marginBottom: 48 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 7, marginBottom: 18,
            background: "rgba(34,197,94,0.12)", border: `1px solid ${G}`,
            borderRadius: 50, padding: "6px 14px"
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: G }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: G }}>ADMIN PANEL</span>
          </div>
          
          <h1 style={{ fontSize: 48, fontWeight: 700, color: "white", lineHeight: 1.1, marginBottom: 12 }}>
            Bot Hosting Plans
          </h1>
          <p style={{ fontSize: 18, color: MT, lineHeight: 1.6, maxWidth: 600, marginBottom: 20 }}>
            Configure bot hosting plans for each category. Select Plan Type + Location, set the node, and manage pricing plans.
          </p>
          
          {/* Management Buttons */}
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            <button
              onClick={() => setShowPlanTypeModal(true)}
              style={{
                background: "rgba(34,197,94,0.1)",
                border: "1px solid rgba(34,197,94,0.3)",
                borderRadius: 8,
                padding: "10px 16px",
                color: G,
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 8
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Plan Type
            </button>
            
            <button
              onClick={() => setShowLocationModal(true)}
              style={{
                background: "rgba(34,197,94,0.1)",
                border: "1px solid rgba(34,197,94,0.3)",
                borderRadius: 8,
                padding: "10px 16px",
                color: G,
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 8
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Location
            </button>
          </div>
        </div>
        {/* Plan Type + Location Selectors - Same as /games */}
        <div className="steps-row" style={{ marginBottom: 38 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <p style={{ fontSize: 13.5, color: MT, fontWeight: 500, margin: 0 }}>1. Plan Type</p>
              <button
                onClick={() => setShowPlanTypeModal(true)}
                style={{
                  background: "none",
                  border: "none",
                  color: G,
                  cursor: "pointer",
                  fontSize: 12,
                  textDecoration: "underline"
                }}
              >
                Manage Plan Types
              </button>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {planTypes.map(planType => (
                <div key={planType.id} style={{ position: "relative" }}>
                  <ToggleBtn active={plan === planType.id} onClick={() => setPlan(planType.id)}>
                    {planType.icon && <span style={{ fontSize: 16 }}>{planType.icon}</span>}
                    <Ryzen dim={plan !== planType.id} />
                    <span>{planType.name}</span>
                  </ToggleBtn>
                  <div style={{ position: "absolute", top: -8, right: -8, display: "flex", gap: 4 }}>
                    <button
                      onClick={() => {
                        setEditingPlanType(planType);
                        setShowPlanTypeModal(true);
                      }}
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: G,
                        border: "none",
                        color: "white",
                        fontSize: 10,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      ✎
                    </button>
                    <button
                      onClick={async () => {
                        if (confirm(`Delete plan type "${planType.name}"?`)) {
                          await handleDeletePlanType(planType.id);
                        }
                      }}
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: "#EF4444",
                        border: "none",
                        color: "white",
                        fontSize: 10,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <p style={{ fontSize: 13.5, color: MT, fontWeight: 500, margin: 0 }}>2. Location</p>
              <button
                onClick={() => setShowLocationModal(true)}
                style={{
                  background: "none",
                  border: "none",
                  color: G,
                  cursor: "pointer",
                  fontSize: 12,
                  textDecoration: "underline"
                }}
              >
                Manage Locations
              </button>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {locations.map(location => (
                <div key={location.id} style={{ position: "relative" }}>
                  <ToggleBtn active={loc === location.id} onClick={() => setLoc(location.id)}>
                    <span style={{ fontSize: 22 }}>{location.flag}</span>
                    <span>{location.name}</span>
                  </ToggleBtn>
                  <div style={{ position: "absolute", top: -8, right: -8, display: "flex", gap: 4 }}>
                    <button
                      onClick={() => {
                        setEditingLocation(location);
                        setShowLocationModal(true);
                      }}
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: G,
                        border: "none",
                        color: "white",
                        fontSize: 10,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      ✎
                    </button>
                    <button
                      onClick={async () => {
                        if (confirm(`Delete location "${location.name}"?`)) {
                          await handleDeleteLocation(location.id);
                        }
                      }}
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: "#EF4444",
                        border: "none",
                        color: "white",
                        fontSize: 10,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: `linear-gradient(90deg,transparent,${BD} 25%,${BD} 75%,transparent)`, margin: "0 0 38px" }} />

        {/* Node Configuration for Selected Category */}
        <div style={{ marginBottom: 46 }}>
          <p style={{ fontSize: 15, fontWeight: 600, color: "white", marginBottom: 16 }}>3. Configure Node for This Category</p>
          
          {plan && loc ? (
            <div style={{
              background: "rgba(255,255,255,0.02)",
              border: `1px solid ${BD}`,
              borderRadius: 16,
              padding: 24
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {planTypes.find(pt => pt.id === plan)?.icon && (
                    <span style={{ fontSize: 20 }}>{planTypes.find(pt => pt.id === plan)?.icon}</span>
                  )}
                  <span style={{ fontSize: 16, fontWeight: 600, color: "white" }}>
                    {planTypes.find(pt => pt.id === plan)?.name}
                  </span>
                </div>
                <span style={{ color: MT }}>+</span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 20 }}>{locations.find(l => l.id === loc)?.flag}</span>
                  <span style={{ fontSize: 16, fontWeight: 600, color: "white" }}>
                    {locations.find(l => l.id === loc)?.name}
                  </span>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 20, alignItems: "end" }}>
                <NodeSelector
                  selectedNodeId={currentConfig?.nodeId || null}
                  onSelect={handleNodeSelect}
                />
                
                {currentConfig && (
                  <div style={{
                    background: "rgba(34,197,94,0.1)",
                    border: "1px solid rgba(34,197,94,0.3)",
                    borderRadius: 8,
                    padding: 12,
                    minWidth: 200
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2">
                        <polyline points="20,6 9,17 4,12"/>
                      </svg>
                      <span style={{ color: "white", fontSize: 14, fontWeight: 500 }}>
                        Node Configured
                      </span>
                    </div>
                    <p style={{ color: MT, fontSize: 12 }}>
                      {currentConfig.nodeName} (ID: {currentConfig.nodeId})
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{
              background: "rgba(255,255,255,0.02)",
              border: `1px solid ${BD}`,
              borderRadius: 16,
              padding: 40,
              textAlign: "center"
            }}>
              <p style={{ color: MT, fontSize: 14 }}>
                Select Plan Type and Location to configure node
              </p>
            </div>
          )}
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: `linear-gradient(90deg,transparent,${BD} 25%,${BD} 75%,transparent)`, margin: "0 0 38px" }} />

        {/* Software Grid - Same as /games */}
        <div style={{ marginBottom: 46 }}>
          <p style={{ fontSize: 15, fontWeight: 600, color: "white", marginBottom: 16 }}>4. Select Software</p>

          {softwareConfigs.length === 0 ? (
            <div style={{ 
              textAlign: "center", padding: "60px 20px",
              background: "rgba(255,255,255,0.02)", border: `1px solid ${BD}`,
              borderRadius: 16
            }}>
              <p style={{ color: "white", fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Loading software...</p>
              <p style={{ color: MT, fontSize: 14 }}>Please wait while we load available software</p>
            </div>
          ) : (
            <div className="sw-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
              {softwareConfigs.map(software => {
                const isActive = sw === software.id;
                const isHov = hovSw === software.id;
                return (
                  <div key={software.id}
                    onClick={() => setSw(software.id)}
                    onMouseEnter={() => setHovSw(software.id)}
                    onMouseLeave={() => setHovSw(null)}
                    style={{
                      background: isActive ? G08 : BG,
                      border: `1px solid ${isActive ? G : isHov ? G : BD}`,
                      borderRadius: 12, padding: "15px 15px",
                      display: "flex", alignItems: "flex-start", gap: 13,
                      cursor: "pointer", transition: "all 0.18s ease",
                      boxShadow: (isActive || isHov) ? `0 0 20px rgba(34,197,94,0.18)` : "none",
                    }}
                  >
                    {getSoftwareIcon(software)}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap", marginBottom: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: "white" }}>{software.name}</span>
                      </div>
                      <p style={{ fontSize: 12.5, color: MT, lineHeight: 1.52 }}>{software.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: `linear-gradient(90deg,transparent,${BD} 25%,${BD} 75%,transparent)`, margin: "0 0 38px" }} />

        {/* Plans Management */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: "white" }}>5. Manage Plans for This Category</p>
            
            {plan && loc && currentConfig && (
              <button
                onClick={() => setShowPlanModal(true)}
                style={{
                  background: G,
                  border: "none",
                  borderRadius: 8,
                  padding: "10px 16px",
                  color: "white",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 8
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"/>
                  <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add Plan
              </button>
            )}
          </div>

          {!plan || !loc || !currentConfig ? (
            <div style={{ 
              textAlign: "center", padding: "60px 20px",
              background: "rgba(255,255,255,0.02)", border: `1px solid ${BD}`,
              borderRadius: 16
            }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MT} strokeWidth="2" style={{ margin: "0 auto 16px" }}>
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <p style={{ color: "white", fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Configure Category First</p>
              <p style={{ color: MT, fontSize: 14 }}>
                Select Plan Type, Location, and configure a Node to manage plans
              </p>
            </div>
          ) : loading ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{ 
                width: 48, height: 48, margin: "0 auto 16px",
                border: `3px solid ${BD}`, borderTop: `3px solid ${G}`,
                borderRadius: "50%", animation: "spin 1s linear infinite"
              }}/>
              <p style={{ color: MT, fontSize: 14 }}>Loading plans...</p>
            </div>
          ) : plans.length === 0 ? (
            <div style={{ 
              textAlign: "center", padding: "60px 20px",
              background: "rgba(255,255,255,0.02)", border: `1px solid ${BD}`,
              borderRadius: 16
            }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MT} strokeWidth="2" style={{ margin: "0 auto 16px" }}>
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <p style={{ color: "white", fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No plans for this category</p>
              <p style={{ color: MT, fontSize: 14, marginBottom: 20 }}>
                Create your first plan for {planTypes.find(pt => pt.id === plan)?.name} + {locations.find(l => l.id === loc)?.name}
              </p>
              <button
                onClick={() => setShowPlanModal(true)}
                style={{
                  background: G,
                  border: "none",
                  borderRadius: 8,
                  padding: "12px 20px",
                  color: "white",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                Create First Plan
              </button>
            </div>
          ) : (
            <div className="plan-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20 }}>
              {plans.map(p => {
                const hov = hovPlan === p.id;
                const locationData = locations.find(l => l.id === p.locationId);
                return (
                  <div key={p.id}
                    onMouseEnter={() => setHovPlan(p.id)}
                    onMouseLeave={() => setHovPlan(null)}
                    style={{
                      background: "#080d18",
                      border: `1px solid ${hov ? G : BD2}`,
                      borderRadius: 16, padding: "24px 22px",
                      display: "flex", flexDirection: "column",
                      cursor: "pointer", transition: "all 0.2s ease",
                      transform: hov ? "translateY(-5px)" : "translateY(0)",
                      boxShadow: hov
                        ? `0 0 28px rgba(34,197,94,0.14),0 18px 50px rgba(0,0,0,0.55)`
                        : "0 2px 18px rgba(0,0,0,0.35)",
                    }}
                  >
                    {/* Header */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
                      <span style={{ fontSize: 23 }}>{locationData?.flag || "🌍"}</span>
                      <span style={{ fontFamily: "'Rajdhani',sans-serif", fontSize: 20, fontWeight: 700, color: "white" }}>{p.name}</span>
                    </div>

                    {/* Features */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 13, marginBottom: 28 }}>
                      {p.features.slice(0, 4).map((feature, idx) => (
                        <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 16, height: 16, borderRadius: "50%", background: G, flexShrink: 0 }} />
                          <span style={{ fontSize: 13, color: "white", fontWeight: 500 }}>{feature}</span>
                        </div>
                      ))}
                    </div>

                    {/* Price */}
                    <div style={{ marginTop: "auto", paddingTop: 20, borderTop: `1px solid ${BD2}` }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 16 }}>
                        <span style={{ fontSize: 28, fontWeight: 700, color: "white" }}>₹{p.priceMonthly}</span>
                        <span style={{ fontSize: 14, color: MT }}>/month</span>
                      </div>
                      
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingPlan(p);
                            setShowPlanModal(true);
                          }}
                          style={{
                            background: "rgba(34,197,94,0.1)",
                            border: "1px solid rgba(34,197,94,0.3)",
                            borderRadius: 6,
                            padding: "8px 12px",
                            color: G,
                            fontSize: 12,
                            fontWeight: 500,
                            cursor: "pointer",
                            flex: 1
                          }}
                        >
                          Edit
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePlan(p.id);
                          }}
                          style={{
                            background: "rgba(239,68,68,0.1)",
                            border: "1px solid rgba(239,68,68,0.3)",
                            borderRadius: 6,
                            padding: "8px 12px",
                            color: "#EF4444",
                            fontSize: 12,
                            fontWeight: 500,
                            cursor: "pointer",
                            flex: 1
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {/* Plan Modal */}
      {showPlanModal && (
        <PlanModal
          plan={editingPlan}
          planType={planTypes.find(pt => pt.id === plan)}
          location={locations.find(l => l.id === loc)}
          software={softwareConfigs.find(s => s.id === sw)}
          onSave={handleSavePlan}
          onClose={() => {
            setShowPlanModal(false);
            setEditingPlan(null);
          }}
        />
      )}

      {/* Location Management Modal */}
      {showLocationModal && (
        <LocationModal
          location={editingLocation}
          onSave={handleSaveLocation}
          onClose={() => {
            setShowLocationModal(false);
            setEditingLocation(null);
          }}
        />
      )}

      {/* Plan Type Management Modal */}
      {showPlanTypeModal && (
        <PlanTypeModal
          planType={editingPlanType}
          onSave={handleSavePlanType}
          onClose={() => {
            setShowPlanTypeModal(false);
            setEditingPlanType(null);
          }}
        />
      )}
    </div>
  );
}

// Plan Modal Component
function PlanModal({ plan, planType, location, software, onSave, onClose }: {
  plan: BotPlan | null;
  planType: any;
  location: any;
  software: any;
  onSave: (planData: any) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    name: plan?.name || '',
    ram: plan?.ram || 1024,
    disk: plan?.disk || 5000,
    cpu: plan?.cpu || 100,
    backups: plan?.backups || 1,
    databases: plan?.databases || 1,
    allocations: plan?.allocations || 1,
    priceMonthly: plan?.priceMonthly || 415,
    features: plan?.features || []
  });

  const [newFeature, setNewFeature] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      softwareType: software?.id,
      eggId: software?.id === 'nodejs' ? 15 : 16
    });
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, newFeature.trim()]
      }));
      setNewFeature('');
    }
  };

  const removeFeature = (index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const BD = "#1F2937";
  const G = "#22C55E";
  const MT = "#9CA3AF";

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0,0,0,0.8)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      padding: 20
    }}>
      <div style={{
        background: "#0F172A",
        border: `1px solid ${BD}`,
        borderRadius: 16,
        padding: 32,
        maxWidth: 600,
        width: "100%",
        maxHeight: "90vh",
        overflowY: "auto"
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: "white", margin: 0 }}>
            {plan ? 'Edit Plan' : 'Create Plan'}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: MT,
              cursor: "pointer",
              fontSize: 24
            }}
          >
            ×
          </button>
        </div>

        <div style={{ marginBottom: 20, padding: 16, background: "rgba(34,197,94,0.1)", borderRadius: 8 }}>
          <p style={{ color: G, fontSize: 14, margin: 0 }}>
            Creating plan for: {planType?.name} + {location?.name} + {software?.name}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            <div>
              <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                Plan Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${BD}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                Monthly Price (₹)
              </label>
              <input
                type="number"
                step="1"
                value={formData.priceMonthly}
                onChange={(e) => setFormData(prev => ({ ...prev, priceMonthly: parseFloat(e.target.value) }))}
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${BD}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14
                }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
            <div>
              <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                RAM (MB)
              </label>
              <input
                type="number"
                value={formData.ram}
                onChange={(e) => setFormData(prev => ({ ...prev, ram: parseInt(e.target.value) }))}
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${BD}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                Disk (MB)
              </label>
              <input
                type="number"
                value={formData.disk}
                onChange={(e) => setFormData(prev => ({ ...prev, disk: parseInt(e.target.value) }))}
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${BD}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                CPU (%)
              </label>
              <input
                type="number"
                value={formData.cpu}
                onChange={(e) => setFormData(prev => ({ ...prev, cpu: parseInt(e.target.value) }))}
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${BD}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14
                }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
            <div>
              <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                Backups
              </label>
              <input
                type="number"
                value={formData.backups}
                onChange={(e) => setFormData(prev => ({ ...prev, backups: parseInt(e.target.value) }))}
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${BD}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                Databases
              </label>
              <input
                type="number"
                value={formData.databases}
                onChange={(e) => setFormData(prev => ({ ...prev, databases: parseInt(e.target.value) }))}
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${BD}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                Allocations
              </label>
              <input
                type="number"
                value={formData.allocations}
                onChange={(e) => setFormData(prev => ({ ...prev, allocations: parseInt(e.target.value) }))}
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${BD}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
              Features
            </label>
            
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <input
                type="text"
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                placeholder="Add a feature..."
                style={{
                  flex: 1,
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${BD}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14
                }}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
              />
              <button
                type="button"
                onClick={addFeature}
                style={{
                  background: G,
                  border: "none",
                  borderRadius: 8,
                  padding: "12px 16px",
                  color: "white",
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer"
                }}
              >
                Add
              </button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {formData.features.map((feature, index) => (
                <div key={index} style={{
                  background: "rgba(34,197,94,0.1)",
                  border: "1px solid rgba(34,197,94,0.3)",
                  borderRadius: 6,
                  padding: "6px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8
                }}>
                  <span style={{ color: "white", fontSize: 12 }}>{feature}</span>
                  <button
                    type="button"
                    onClick={() => removeFeature(index)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#EF4444",
                      cursor: "pointer",
                      fontSize: 14,
                      padding: 0
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.1)",
                border: `1px solid ${BD}`,
                borderRadius: 8,
                padding: "12px 20px",
                color: "white",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                background: G,
                border: "none",
                borderRadius: 8,
                padding: "12px 20px",
                color: "white",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              {plan ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Location Modal Component
function LocationModal({ location, onSave, onClose }: {
  location: Location | null;
  onSave: (locationData: any) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    name: location?.name || '',
    countryCode: location?.countryCode || '',
    flag: location?.flag || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const BD = "#1F2937";
  const G = "#22C55E";
  const MT = "#9CA3AF";

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0,0,0,0.8)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      padding: 20
    }}>
      <div style={{
        background: "#0F172A",
        border: `1px solid ${BD}`,
        borderRadius: 16,
        padding: 32,
        maxWidth: 400,
        width: "100%"
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: "white", margin: 0 }}>
            {location ? 'Edit Location' : 'Add Location'}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: MT,
              cursor: "pointer",
              fontSize: 24
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
              Location Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.05)",
                border: `1px solid ${BD}`,
                borderRadius: 8,
                padding: "12px 16px",
                color: "white",
                fontSize: 14
              }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
              Country Code
            </label>
            <input
              type="text"
              value={formData.countryCode}
              onChange={(e) => setFormData(prev => ({ ...prev, countryCode: e.target.value.toUpperCase() }))}
              maxLength={2}
              required
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.05)",
                border: `1px solid ${BD}`,
                borderRadius: 8,
                padding: "12px 16px",
                color: "white",
                fontSize: 14
              }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
              Flag Emoji
            </label>
            <input
              type="text"
              value={formData.flag}
              onChange={(e) => setFormData(prev => ({ ...prev, flag: e.target.value }))}
              required
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.05)",
                border: `1px solid ${BD}`,
                borderRadius: 8,
                padding: "12px 16px",
                color: "white",
                fontSize: 14
              }}
            />
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.1)",
                border: `1px solid ${BD}`,
                borderRadius: 8,
                padding: "12px 20px",
                color: "white",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                background: G,
                border: "none",
                borderRadius: 8,
                padding: "12px 20px",
                color: "white",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              {location ? 'Update Location' : 'Add Location'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Plan Type Modal Component
function PlanTypeModal({ planType, onSave, onClose }: {
  planType: PlanType | null;
  onSave: (planTypeData: any) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    name: planType?.name || '',
    description: planType?.description || '',
    icon: planType?.icon || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const BD = "#1F2937";
  const G = "#22C55E";
  const MT = "#9CA3AF";

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0,0,0,0.8)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      padding: 20
    }}>
      <div style={{
        background: "#0F172A",
        border: `1px solid ${BD}`,
        borderRadius: 16,
        padding: 32,
        maxWidth: 400,
        width: "100%"
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: "white", margin: 0 }}>
            {planType ? 'Edit Plan Type' : 'Add Plan Type'}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: MT,
              cursor: "pointer",
              fontSize: 24
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
              Plan Type Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.05)",
                border: `1px solid ${BD}`,
                borderRadius: 8,
                padding: "12px 16px",
                color: "white",
                fontSize: 14
              }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.05)",
                border: `1px solid ${BD}`,
                borderRadius: 8,
                padding: "12px 16px",
                color: "white",
                fontSize: 14,
                resize: "vertical"
              }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
              Icon Emoji
            </label>
            <input
              type="text"
              value={formData.icon}
              onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.05)",
                border: `1px solid ${BD}`,
                borderRadius: 8,
                padding: "12px 16px",
                color: "white",
                fontSize: 14
              }}
            />
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.1)",
                border: `1px solid ${BD}`,
                borderRadius: 8,
                padding: "12px 20px",
                color: "white",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                background: G,
                border: "none",
                borderRadius: 8,
                padding: "12px 20px",
                color: "white",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              {planType ? 'Update Plan Type' : 'Add Plan Type'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
