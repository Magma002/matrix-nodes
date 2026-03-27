'use client';

import { useState, useEffect } from 'react';
import { NodeConfiguration, PlanType, Location } from '@/types/admin';
import PlanTypeSelector from '@/components/admin/PlanTypeSelector';
import LocationSelector from '@/components/admin/LocationSelector';
import NodeSelector from '@/components/admin/NodeSelector';
import ConfigurationTable from '@/components/admin/ConfigurationTable';

export default function ConfigurationsPage() {
  const [configurations, setConfigurations] = useState<NodeConfiguration[]>([]);
  const [planTypes, setPlanTypes] = useState<PlanType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingConfig, setEditingConfig] = useState<NodeConfiguration | null>(null);
  
  // Form state
  const [selectedPlanType, setSelectedPlanType] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<number | null>(null);
  const [selectedNodeName, setSelectedNodeName] = useState<string>('');

  const BD = "#1F2937";
  const G = "#22C55E";
  const MT = "#9CA3AF";

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load all data in parallel
      const [configsRes, planTypesRes, locationsRes] = await Promise.all([
        fetch('/api/admin/configurations'),
        fetch('/api/admin/plan-types'),
        fetch('/api/admin/locations')
      ]);

      const [configsData, planTypesData, locationsData] = await Promise.all([
        configsRes.json(),
        planTypesRes.json(),
        locationsRes.json()
      ]);

      if (configsData.success) setConfigurations(configsData.configurations);
      if (planTypesData.success) setPlanTypes(planTypesData.planTypes);
      if (locationsData.success) setLocations(locationsData.locations);
      
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedPlanType(null);
    setSelectedLocation(null);
    setSelectedNodeId(null);
    setSelectedNodeName('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPlanType || !selectedLocation || !selectedNodeId) {
      alert('Please select plan type, location, and node');
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        alert('Authentication required');
        return;
      }

      const configData = {
        planTypeId: selectedPlanType,
        locationId: selectedLocation,
        nodeId: selectedNodeId,
        nodeName: selectedNodeName
      };

      const url = '/api/admin/configurations';
      const body = editingConfig
        ? { configurationId: editingConfig.id, updates: configData }
        : { configuration: configData };

      const response = await fetch(url, {
        method: editingConfig ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      
      if (data.success) {
        await loadData();
        setShowModal(false);
        setEditingConfig(null);
        resetForm();
      } else {
        alert(data.error || 'Failed to save configuration');
      }
    } catch (error) {
      console.error('Error saving configuration:', error);
      alert('Failed to save configuration');
    }
  };

  const handleEdit = (config: NodeConfiguration) => {
    setEditingConfig(config);
    setSelectedPlanType(config.planTypeId);
    setSelectedLocation(config.locationId);
    setSelectedNodeId(config.nodeId);
    setSelectedNodeName(config.nodeName);
    setShowModal(true);
  };

  const handleDelete = async (configId: string) => {
    if (!confirm('Are you sure you want to delete this configuration?')) {
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        alert('Authentication required');
        return;
      }

      const response = await fetch(`/api/admin/configurations?configurationId=${configId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (data.success) {
        await loadData();
      } else {
        alert(data.error || 'Failed to delete configuration');
      }
    } catch (error) {
      console.error('Error deleting configuration:', error);
      alert('Failed to delete configuration');
    }
  };

  const openCreateModal = () => {
    setEditingConfig(null);
    resetForm();
    setShowModal(true);
  };

  const handleNodeSelect = (nodeId: number, nodeName: string) => {
    setSelectedNodeId(nodeId);
    setSelectedNodeName(nodeName);
  };

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: "#020617", minHeight: "100vh", color: "white", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: "white", marginBottom: 8 }}>
              Node Configurations
            </h1>
            <p style={{ color: MT, fontSize: 16 }}>
              Map Plan Types + Locations to Pterodactyl Nodes for server deployment
            </p>
          </div>
          
          <button
            onClick={openCreateModal}
            style={{
              background: G,
              border: "none",
              borderRadius: 8,
              padding: "12px 20px",
              color: "white",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              transition: "all 0.18s ease"
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add Configuration
          </button>
        </div>

        {/* Info Box */}
        <div style={{
          background: "rgba(34,197,94,0.1)",
          border: "1px solid rgba(34,197,94,0.3)",
          borderRadius: 12,
          padding: 20,
          marginBottom: 32
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "white" }}>
              How Node Configurations Work
            </h3>
          </div>
          <p style={{ color: MT, fontSize: 14, lineHeight: 1.6 }}>
            Each configuration maps a <strong>Plan Type</strong> + <strong>Location</strong> combination to a specific <strong>Pterodactyl Node</strong>. 
            When users select these options on the /games page and order a server, it will be created on the configured node.
          </p>
        </div>

        {/* Configurations Table */}
        <ConfigurationTable
          configurations={configurations}
          planTypes={planTypes}
          locations={locations}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
        />

        {/* Modal */}
        {showModal && (
          <div style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
            padding: 20
          }}>
            <div style={{
              background: "#0F172A",
              border: `1px solid ${BD}`,
              borderRadius: 12,
              padding: 24,
              width: "100%",
              maxWidth: 700
            }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: "white", marginBottom: 20 }}>
                {editingConfig ? 'Edit Configuration' : 'Create Configuration'}
              </h2>
              
              <form onSubmit={handleSubmit}>
                <div style={{ display: "grid", gap: 24, marginBottom: 24 }}>
                  {/* Plan Type Selector */}
                  <PlanTypeSelector
                    planTypes={planTypes}
                    selectedPlanType={selectedPlanType}
                    onSelect={setSelectedPlanType}
                  />

                  {/* Location Selector */}
                  <LocationSelector
                    locations={locations}
                    selectedLocation={selectedLocation}
                    onSelect={setSelectedLocation}
                  />

                  {/* Node Selector */}
                  <NodeSelector
                    selectedNodeId={selectedNodeId}
                    onSelect={handleNodeSelect}
                  />
                </div>

                {/* Preview */}
                {selectedPlanType && selectedLocation && selectedNodeId && (
                  <div style={{
                    background: "rgba(34,197,94,0.1)",
                    border: "1px solid rgba(34,197,94,0.3)",
                    borderRadius: 8,
                    padding: 16,
                    marginBottom: 24
                  }}>
                    <h4 style={{ fontSize: 14, fontWeight: 600, color: "white", marginBottom: 8 }}>
                      Configuration Preview:
                    </h4>
                    <p style={{ color: MT, fontSize: 14 }}>
                      When users select <strong>{planTypes.find(pt => pt.id === selectedPlanType)?.name}</strong> + <strong>{locations.find(l => l.id === selectedLocation)?.name}</strong>, 
                      servers will be created on <strong>{selectedNodeName}</strong> (Node ID: {selectedNodeId})
                    </p>
                  </div>
                )}
                
                <div style={{ display: "flex", gap: 12 }}>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    style={{
                      flex: 1,
                      background: "rgba(255,255,255,0.1)",
                      border: `1px solid ${BD}`,
                      borderRadius: 8,
                      padding: "12px 16px",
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
                    disabled={!selectedPlanType || !selectedLocation || !selectedNodeId}
                    style={{
                      flex: 1,
                      background: (!selectedPlanType || !selectedLocation || !selectedNodeId) ? "rgba(34,197,94,0.3)" : G,
                      border: "none",
                      borderRadius: 8,
                      padding: "12px 16px",
                      color: "white",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: (!selectedPlanType || !selectedLocation || !selectedNodeId) ? "not-allowed" : "pointer",
                      opacity: (!selectedPlanType || !selectedLocation || !selectedNodeId) ? 0.6 : 1
                    }}
                  >
                    {editingConfig ? 'Update Configuration' : 'Create Configuration'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}