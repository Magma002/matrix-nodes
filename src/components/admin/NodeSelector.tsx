'use client';

import { useState, useEffect } from 'react';

interface PterodactylNode {
  id: number;
  name: string;
  location?: string;
  ip?: string;
  status?: string;
}

interface NodeSelectorProps {
  selectedNodeId: number | null;
  onSelect: (nodeId: number, nodeName: string) => void;
  disabled?: boolean;
  className?: string;
}

export default function NodeSelector({ 
  selectedNodeId, 
  onSelect, 
  disabled = false,
  className = ""
}: NodeSelectorProps) {
  const [nodes, setNodes] = useState<PterodactylNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    loadNodes();
  }, []);

  const loadNodes = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/nodes');
      const data = await response.json();
      
      if (data.success) {
        setNodes(data.nodes);
      } else {
        setError(data.error || 'Failed to load nodes');
      }
    } catch (error) {
      console.error('Error loading nodes:', error);
      setError('Failed to load nodes');
    } finally {
      setLoading(false);
    }
  };

  const selectedNode = nodes.find(node => node.id === selectedNodeId);

  const BD = "#1F2937";
  const G = "#22C55E";
  const MT = "#9CA3AF";

  if (loading) {
    return (
      <div className={className}>
        <p style={{ fontSize: 15, fontWeight: 600, color: "white", marginBottom: 8 }}>
          Pterodactyl Node
        </p>
        <div style={{
          background: "rgba(255,255,255,0.02)",
          border: `1px solid ${BD}`,
          borderRadius: 8,
          padding: "12px 16px",
          color: MT,
          fontSize: 14
        }}>
          Loading nodes...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={className}>
        <p style={{ fontSize: 15, fontWeight: 600, color: "white", marginBottom: 8 }}>
          Pterodactyl Node
        </p>
        <div style={{
          background: "rgba(239,68,68,0.1)",
          border: "1px solid rgba(239,68,68,0.3)",
          borderRadius: 8,
          padding: "12px 16px",
          color: "#EF4444",
          fontSize: 14
        }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className={className} style={{ position: "relative" }}>
      <p style={{ fontSize: 15, fontWeight: 600, color: "white", marginBottom: 8 }}>
        Pterodactyl Node
      </p>
      
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        style={{
          width: "100%",
          background: "rgba(255,255,255,0.02)",
          border: `1px solid ${BD}`,
          borderRadius: 8,
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.6 : 1,
          transition: "all 0.18s ease"
        }}
      >
        <span style={{ color: selectedNode ? "white" : MT, fontSize: 14 }}>
          {selectedNode ? `${selectedNode.name} (ID: ${selectedNode.id})` : "Select Node"}
        </span>
        <svg 
          width="16" 
          height="16" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke={MT} 
          strokeWidth="2"
          style={{ 
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.18s ease"
          }}
        >
          <polyline points="6,9 12,15 18,9"></polyline>
        </svg>
      </button>

      {isOpen && (
        <div style={{
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          zIndex: 50,
          background: "#0F172A",
          border: `1px solid ${BD}`,
          borderRadius: 8,
          marginTop: 4,
          maxHeight: 200,
          overflowY: "auto",
          boxShadow: "0 10px 25px rgba(0,0,0,0.5)"
        }}>
          {nodes.length === 0 ? (
            <div style={{
              padding: "12px 16px",
              color: MT,
              fontSize: 14,
              textAlign: "center"
            }}>
              No nodes available
            </div>
          ) : (
            nodes.map(node => (
              <button
                key={node.id}
                onClick={() => {
                  onSelect(node.id, node.name);
                  setIsOpen(false);
                }}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: selectedNodeId === node.id ? "rgba(34,197,94,0.1)" : "transparent",
                  border: "none",
                  cursor: "pointer",
                  transition: "background 0.18s ease",
                  borderBottom: `1px solid ${BD}`
                }}
                onMouseEnter={(e) => {
                  if (selectedNodeId !== node.id) {
                    e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedNodeId !== node.id) {
                    e.currentTarget.style.background = "transparent";
                  }
                }}
              >
                <div style={{ textAlign: "left" }}>
                  <div style={{ color: "white", fontSize: 14, fontWeight: 500 }}>
                    {node.name}
                  </div>
                  <div style={{ color: MT, fontSize: 12 }}>
                    ID: {node.id} {node.location && `• ${node.location}`}
                  </div>
                </div>
                
                {node.status && (
                  <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: node.status === 'online' ? G : 
                               node.status === 'maintenance' ? '#F59E0B' : '#EF4444'
                  }} />
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}