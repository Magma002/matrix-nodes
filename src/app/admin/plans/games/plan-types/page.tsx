'use client';

import { useState, useEffect } from 'react';
import { PlanType } from '@/types/admin';
import { apiClient } from '@/utils/api';

export default function PlanTypesPage() {
  const [planTypes, setPlanTypes] = useState<PlanType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPlanType, setEditingPlanType] = useState<PlanType | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: ''
  });

  const BD = "#1F2937";
  const BD2 = "#161e2e";
  const G = "#22C55E";
  const MT = "#9CA3AF";

  useEffect(() => {
    loadPlanTypes();
  }, []);

  const loadPlanTypes = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/plan-types');
      const data = await response.json();
      
      if (data.success) {
        setPlanTypes(data.planTypes);
      }
    } catch (error) {
      console.error('Error loading plan types:', error);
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

      const url = editingPlanType 
        ? '/api/admin/plan-types'
        : '/api/admin/plan-types';
      
      const body = editingPlanType
        ? { planTypeId: editingPlanType.id, updates: formData }
        : { planType: formData };

      const response = await fetch(url, {
        method: editingPlanType ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      
      if (data.success) {
        await loadPlanTypes();
        setShowModal(false);
        setEditingPlanType(null);
        setFormData({ name: '', description: '', icon: '' });
      } else {
        alert(data.error || 'Failed to save plan type');
      }
    } catch (error) {
      console.error('Error saving plan type:', error);
      alert('Failed to save plan type');
    }
  };

  const handleEdit = (planType: PlanType) => {
    setEditingPlanType(planType);
    setFormData({
      name: planType.name,
      description: planType.description || '',
      icon: planType.icon || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (planTypeId: string) => {
    if (!confirm('Are you sure you want to delete this plan type?')) {
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        alert('Authentication required');
        return;
      }

      const response = await fetch(`/api/admin/plan-types?planTypeId=${planTypeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (data.success) {
        await loadPlanTypes();
      } else {
        alert(data.error || 'Failed to delete plan type');
      }
    } catch (error) {
      console.error('Error deleting plan type:', error);
      alert('Failed to delete plan type');
    }
  };

  const openCreateModal = () => {
    setEditingPlanType(null);
    setFormData({ name: '', description: '', icon: '' });
    setShowModal(true);
  };

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: "#020617", minHeight: "100vh", color: "white", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: "white", marginBottom: 8 }}>
              Plan Types Management
            </h1>
            <p style={{ color: MT, fontSize: 16 }}>
              Manage CPU plan types that appear on the /games page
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
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#16A34A";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = G;
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add Plan Type
          </button>
        </div>

        {/* Plan Types Grid */}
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
            <p style={{ color: MT, fontSize: 14 }}>Loading plan types...</p>
          </div>
        ) : planTypes.length === 0 ? (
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
              No plan types found
            </p>
            <p style={{ color: MT, fontSize: 14, marginBottom: 20 }}>
              Create your first plan type to get started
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
              Create Plan Type
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
            {planTypes.map(planType => (
              <div
                key={planType.id}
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
                  {planType.icon && (
                    <span style={{ fontSize: 24 }}>{planType.icon}</span>
                  )}
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 600, color: "white", marginBottom: 4 }}>
                      {planType.name}
                    </h3>
                    <p style={{ color: MT, fontSize: 12 }}>
                      ID: {planType.id}
                    </p>
                  </div>
                </div>
                
                {planType.description && (
                  <p style={{ color: MT, fontSize: 14, marginBottom: 16, lineHeight: 1.5 }}>
                    {planType.description}
                  </p>
                )}
                
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => handleEdit(planType)}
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
                    onClick={() => handleDelete(planType.id)}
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
                {editingPlanType ? 'Edit Plan Type' : 'Create Plan Type'}
              </h2>
              
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                    Name *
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
                    placeholder="e.g., Budget Ryzen"
                  />
                </div>
                
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    style={{
                      width: "100%",
                      background: "rgba(255,255,255,0.05)",
                      border: `1px solid ${BD}`,
                      borderRadius: 8,
                      padding: "12px 16px",
                      color: "white",
                      fontSize: 14,
                      minHeight: 80,
                      resize: "vertical"
                    }}
                    placeholder="Optional description for this plan type"
                  />
                </div>
                
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: "block", color: "white", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
                    Icon (Emoji)
                  </label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    style={{
                      width: "100%",
                      background: "rgba(255,255,255,0.05)",
                      border: `1px solid ${BD}`,
                      borderRadius: 8,
                      padding: "12px 16px",
                      color: "white",
                      fontSize: 14
                    }}
                    placeholder="e.g., 💰 or ⚡"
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
                    {editingPlanType ? 'Update' : 'Create'}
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