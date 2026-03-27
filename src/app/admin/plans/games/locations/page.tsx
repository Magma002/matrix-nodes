'use client';

import { useState, useEffect } from 'react';
import { Location } from '@/types/admin';

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    countryCode: '',
    flag: ''
  });

  const BD = "#1F2937";
  const G = "#22C55E";
  const MT = "#9CA3AF";

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/locations');
      const data = await response.json();
      
      if (data.success) {
        setLocations(data.locations);
      }
    } catch (error) {
      console.error('Error loading locations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        alert('Authentication required');
        return;
      }

      const url = '/api/admin/locations';
      const body = editingLocation
        ? { locationId: editingLocation.id, updates: formData }
        : { location: formData };

      const response = await fetch(url, {
        method: editingLocation ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      
      if (data.success) {
        await loadLocations();
        setShowModal(false);
        setEditingLocation(null);
        setFormData({ name: '', countryCode: '', flag: '' });
      } else {
        alert(data.error || 'Failed to save location');
      }
    } catch (error) {
      console.error('Error saving location:', error);
      alert('Failed to save location');
    }
  };

  const handleEdit = (location: Location) => {
    setEditingLocation(location);
    setFormData({
      name: location.name,
      countryCode: location.countryCode,
      flag: location.flag
    });
    setShowModal(true);
  };

  const handleDelete = async (locationId: string) => {
    if (!confirm('Are you sure you want to delete this location?')) {
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        alert('Authentication required');
        return;
      }

      const response = await fetch(`/api/admin/locations?locationId=${locationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (data.success) {
        await loadLocations();
      } else {
        alert(data.error || 'Failed to delete location');
      }
    } catch (error) {
      console.error('Error deleting location:', error);
      alert('Failed to delete location');
    }
  };

  const openCreateModal = () => {
    setEditingLocation(null);
    setFormData({ name: '', countryCode: '', flag: '' });
    setShowModal(true);
  };

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: "#020617", minHeight: "100vh", color: "white", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: "white", marginBottom: 8 }}>
              Locations Management
            </h1>
            <p style={{ color: MT, fontSize: 16 }}>
              Manage server locations that appear on the /games page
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
            Add Location
          </button>
        </div>

        {/* Locations Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{
              width: 48,
              height: 48,
              margin: "0 auto 16px",
              border: `3px solid ${BD}`,
              borderTop: `3px solid ${G}`,
              borderRadius: "50%",
              animation: "spin 1s linear infinite"
            }} />
            <p style={{ color: MT, fontSize: 14 }}>Loading locations...</p>
          </div>
        ) : locations.length === 0 ? (
          <div style={{
            background: "rgba(255,255,255,0.02)",
            border: `1px solid ${BD}`,
            borderRadius: 12,
            padding: 60,
            textAlign: "center"
          }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MT} strokeWidth="2" style={{ margin: "0 auto 16px" }}>
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p style={{ color: "white", fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
              No locations found
            </p>
            <p style={{ color: MT, fontSize: 14, marginBottom: 20 }}>
              Create your first location to get started
            </p>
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
                cursor: "pointer"
              }}
            >
              Create Location
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
            {locations.map(location => (
              <div
                key={location.id}
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: `1px solid ${BD}`,
                  borderRadius: 12,
                  padding: 20,
                  transition: "all 0.18s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = G;
                  e.currentTarget.style.boxShadow = `0 0 20px rgba(34,197,94,0.1)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = BD;
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: 32 }}>{location.flag}</span>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 600, color: "white", marginBottom: 4 }}>
                      {location.name}
                    </h3>
                    <p style={{ color: MT, fontSize: 12 }}>
                      {location.countryCode} • ID: {location.id}
                    </p>
                  </div>
                </div>
                
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => handleEdit(location)}
                    style={{
                      background: "rgba(34,197,94,0.1)",
                      border: "1px solid rgba(34,197,94,0.3)",
                      borderRadius: 6,
                      padding: "8px 12px",
                      color: G,
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: "pointer",
                      flex: 1,
                      transition: "all 0.18s ease"
                    }}
                  >
                    Edit
                  </button>
                  
                  <button
                    onClick={() => handleDelete(location.id)}
                    style={{
                      background: "rgba(239,68,68,0.1)",
                      border: "1px solid rgba(239,68,68,0.3)",
                      borderRadius: 6,
                      padding: "8px 12px",
                      color: "#EF4444",
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: "pointer",
                      flex: 1,
                      transition: "all 0.18s ease"
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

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
              maxWidth: 500
            }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: "white", marginBottom: 20 }}>
                {editingLocation ? 'Edit Location' : 'Create Location'}
              </h2>
              
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                    Location Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                    placeholder="e.g., Germany"
                  />
                </div>
                
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                    Country Code *
                  </label>
                  <input
                    type="text"
                    value={formData.countryCode}
                    onChange={(e) => setFormData({ ...formData, countryCode: e.target.value.toUpperCase() })}
                    required
                    maxLength={2}
                    style={{
                      width: "100%",
                      background: "rgba(255,255,255,0.05)",
                      border: `1px solid ${BD}`,
                      borderRadius: 8,
                      padding: "12px 16px",
                      color: "white",
                      fontSize: 14
                    }}
                    placeholder="e.g., DE"
                  />
                </div>
                
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                    Flag Emoji *
                  </label>
                  <input
                    type="text"
                    value={formData.flag}
                    onChange={(e) => setFormData({ ...formData, flag: e.target.value })}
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
                    placeholder="e.g., 🇩🇪"
                  />
                </div>
                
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
                    style={{
                      flex: 1,
                      background: G,
                      border: "none",
                      borderRadius: 8,
                      padding: "12px 16px",
                      color: "white",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: "pointer"
                    }}
                  >
                    {editingLocation ? 'Update' : 'Create'}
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