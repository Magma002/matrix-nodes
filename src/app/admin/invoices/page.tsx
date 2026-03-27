'use client';

import { useState } from 'react';
import { useInvoices, useInvoiceStats } from '@/hooks/useInvoices';
import { useAuth } from '@/contexts/AuthContext';
import { isAdminUser } from '@/utils/adminCheck';
import AdminRoute from '@/components/admin/AdminRoute';
import { Invoice } from '@/types/invoice';
import { formatDistanceToNow } from 'date-fns';

export default function AdminInvoicesPage() {
  const { user } = useAuth();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Same styling constants as other admin pages
  const G = "#22C55E";
  const G15 = "rgba(34,197,94,0.15)";
  const G08 = "rgba(34,197,94,0.08)";
  const BD = "#1F2937";
  const BD2 = "#161e2e";
  const MT = "#9CA3AF";
  const BG = "#020617";
  
  // Replace 'default-client' with actual client ID from your system
  const clientId = 'default-client';
  
  const {
    invoices,
    loading,
    error,
    updateInvoice,
    deleteInvoice
  } = useInvoices(clientId, undefined, true);

  const { stats, loading: statsLoading } = useInvoiceStats(clientId);

  // Filter invoices
  const filteredInvoices = invoices.filter(invoice => {
    const statusMatch = statusFilter === 'all' || invoice.status === statusFilter;
    const serviceMatch = serviceFilter === 'all' || invoice.serviceType === serviceFilter;
    const searchMatch = searchTerm === '' || 
      invoice.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (invoice.planName && invoice.planName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return statusMatch && serviceMatch && searchMatch;
  });

  const handleInvoiceClick = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
  };

  const handleUpdateStatus = async (invoiceId: string, status: string) => {
    try {
      await updateInvoice(invoiceId, { 
        status: status as any,
        paidAt: status === 'completed' ? Date.now() : undefined
      });
    } catch (error) {
      console.error('Failed to update invoice status:', error);
      alert('Failed to update invoice status');
    }
  };

  const handleUpdateServerStatus = async (invoiceId: string, serverStatus: string) => {
    try {
      await updateInvoice(invoiceId, { 
        serverCreationStatus: serverStatus as any,
        serverCreatedAt: serverStatus === 'completed' ? Date.now() : undefined
      });
    } catch (error) {
      console.error('Failed to update server status:', error);
      alert('Failed to update server status');
    }
  };

  const handleDeleteInvoice = async (invoiceId: string) => {
    const confirmed = window.confirm('Are you sure you want to delete this invoice? This action cannot be undone.');
    if (confirmed) {
      try {
        await deleteInvoice(invoiceId);
        setSelectedInvoice(null);
        alert('Invoice deleted successfully');
      } catch (error) {
        console.error('Failed to delete invoice:', error);
        alert('Failed to delete invoice');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return { background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", color: G };
      case 'pending': return { background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)", color: "#FBB928" };
      case 'failed': return { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444" };
      case 'cancelled': return { background: "rgba(156,163,175,0.1)", border: "1px solid rgba(156,163,175,0.3)", color: MT };
      case 'refunded': return { background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.3)", color: "#9333EA" };
      default: return { background: "rgba(156,163,175,0.1)", border: "1px solid rgba(156,163,175,0.3)", color: MT };
    }
  };

  const getServerStatusColor = (status?: string) => {
    switch (status) {
      case 'completed': return { background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", color: G };
      case 'creating': return { background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.3)", color: "#3B82F6" };
      case 'pending': return { background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)", color: "#FBB928" };
      case 'failed': return { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444" };
      default: return { background: "rgba(156,163,175,0.1)", border: "1px solid rgba(156,163,175,0.3)", color: MT };
    }
  };

  const formatCurrency = (amount: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  // Check if user is admin
  const isAdmin = isAdminUser(user);

  if (error) {
    return (
      <AdminRoute>
        <div style={{ fontFamily: "'DM Sans',sans-serif", background: `linear-gradient(180deg,${BG} 0%,#030712 100%)`, minHeight: "100vh", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(239,68,68,0.3)",
            padding: 32,
            borderRadius: 16,
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
          }}>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: "#EF4444", marginBottom: 16 }}>Error</h2>
            <p style={{ color: "#FCA5A5" }}>{error}</p>
          </div>
        </div>
      </AdminRoute>
    );
  }

  return (
    <AdminRoute>
      <div style={{ fontFamily: "'DM Sans',sans-serif", background: `linear-gradient(180deg,${BG} 0%,#030712 100%)`, minHeight: "100vh", color: "white", position: "relative", overflowX: "hidden" }}>
        <div style={{ maxWidth: 1250, margin: "0 auto", padding: "72px 28px 96px", position: "relative", zIndex: 1 }}>
          
          {/* Header - Same as other admin pages */}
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
              Invoice Management
            </h1>
            <p style={{ fontSize: 18, color: MT, lineHeight: 1.6, maxWidth: 600, marginBottom: 20 }}>
              Track payments, server creation, and billing information.
            </p>
          </div>

        {selectedInvoice ? (
          <div style={{ display: "grid", gap: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <button
                onClick={() => setSelectedInvoice(null)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  color: G,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 16,
                  fontWeight: 500
                }}
              >
                <svg style={{ width: 20, height: 20, marginRight: 8 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to All Invoices
              </button>
            </div>
            
            {/* Invoice Detail View */}
            <div style={{
              background: "rgba(255,255,255,0.02)",
              border: `1px solid ${BD}`,
              borderRadius: 16,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
            }}>
              <div style={{ padding: 24, borderBottom: `1px solid ${BD}` }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                  <div>
                    <h2 style={{ fontSize: 32, fontWeight: 700, color: "white", marginBottom: 12, display: "flex", alignItems: "center", gap: 12 }}>
                      <i style={{ color: G }} className="fas fa-file-invoice" />
                      Invoice #{selectedInvoice.invoiceId.slice(-8)}
                    </h2>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, fontSize: 14 }}>
                      <div>
                        <p style={{ color: MT }}>Customer</p>
                        <p style={{ color: "white", fontWeight: 500 }}>{selectedInvoice.userName}</p>
                        <p style={{ color: "#D1D5DB" }}>{selectedInvoice.userEmail}</p>
                      </div>
                      <div>
                        <p style={{ color: MT }}>Amount</p>
                        <p style={{ color: "white", fontWeight: 700, fontSize: 18 }}>{formatCurrency(selectedInvoice.amount, selectedInvoice.currency)}</p>
                      </div>
                      <div>
                        <p style={{ color: MT }}>Service</p>
                        <p style={{ color: "white", fontWeight: 500, textTransform: "capitalize" }}>{selectedInvoice.serviceType}</p>
                        {selectedInvoice.planName && <p style={{ color: "#D1D5DB" }}>{selectedInvoice.planName}</p>}
                      </div>
                      <div>
                        <p style={{ color: MT }}>Created</p>
                        <p style={{ color: "white" }}>{new Date(selectedInvoice.createdAt).toLocaleDateString()}</p>
                        <p style={{ color: "#D1D5DB" }}>{formatDistanceToNow(new Date(selectedInvoice.createdAt), { addSuffix: true })}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "8px 12px",
                      borderRadius: 8,
                      fontSize: 14,
                      fontWeight: 500,
                      ...getStatusColor(selectedInvoice.status)
                    }}>
                      <i className={`fas ${selectedInvoice.status === 'completed' ? 'fa-check-circle' : selectedInvoice.status === 'failed' ? 'fa-times-circle' : 'fa-clock'}`} style={{ marginRight: 8, fontSize: 12 }} />
                      {selectedInvoice.status.charAt(0).toUpperCase() + selectedInvoice.status.slice(1)}
                    </span>
                    {selectedInvoice.serverCreationStatus && (
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        padding: "8px 12px",
                        borderRadius: 8,
                        fontSize: 14,
                        fontWeight: 500,
                        ...getServerStatusColor(selectedInvoice.serverCreationStatus)
                      }}>
                        <i className={`fas ${selectedInvoice.serverCreationStatus === 'completed' ? 'fa-server' : selectedInvoice.serverCreationStatus === 'failed' ? 'fa-exclamation-triangle' : 'fa-cog'}`} style={{ marginRight: 8, fontSize: 12 }} />
                        Server: {selectedInvoice.serverCreationStatus.charAt(0).toUpperCase() + selectedInvoice.serverCreationStatus.slice(1)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Admin Controls */}
                <div style={{ marginTop: 24, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#D1D5DB", marginBottom: 8 }}>Payment Status</label>
                      <select
                        value={selectedInvoice.status}
                        onChange={(e) => handleUpdateStatus(selectedInvoice.invoiceId, e.target.value)}
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: `1px solid ${BD}`,
                          color: "white",
                          borderRadius: 8,
                          padding: "8px 12px",
                          fontSize: 14
                        }}
                      >
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="failed">Failed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </div>
                    
                    {selectedInvoice.serverCreationStatus && (
                      <div>
                        <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#D1D5DB", marginBottom: 8 }}>Server Status</label>
                        <select
                          value={selectedInvoice.serverCreationStatus}
                          onChange={(e) => handleUpdateServerStatus(selectedInvoice.invoiceId, e.target.value)}
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: `1px solid ${BD}`,
                            color: "white",
                            borderRadius: 8,
                            padding: "8px 12px",
                            fontSize: 14
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="creating">Creating</option>
                          <option value="completed">Completed</option>
                          <option value="failed">Failed</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleDeleteInvoice(selectedInvoice.invoiceId)}
                    style={{
                      padding: "10px 16px",
                      background: "#EF4444",
                      color: "white",
                      borderRadius: 8,
                      border: "none",
                      fontWeight: 500,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 14
                    }}
                  >
                    <i className="fas fa-trash-alt" />
                    Delete Invoice
                  </button>
                </div>
              </div>

              {/* Payment Attempts */}
              {selectedInvoice.paymentAttempts.length > 0 && (
                <div style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, color: "white", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                    <i style={{ color: "#3B82F6" }} className="fas fa-credit-card" />
                    Payment Attempts ({selectedInvoice.paymentAttempts.length})
                  </h3>
                  <div style={{ display: "grid", gap: 12 }}>
                    {selectedInvoice.paymentAttempts.map((attempt) => (
                      <div key={attempt.attemptId} style={{
                        background: "#080d18",
                        borderRadius: 8,
                        padding: 16
                      }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                          <span style={{
                            display: "inline-flex",
                            alignItems: "center",
                            padding: "4px 8px",
                            borderRadius: 4,
                            fontSize: 12,
                            fontWeight: 500,
                            ...getStatusColor(attempt.status)
                          }}>
                            {attempt.status.charAt(0).toUpperCase() + attempt.status.slice(1)}
                          </span>
                          <span style={{ fontSize: 14, color: MT }}>
                            {new Date(attempt.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, fontSize: 14 }}>
                          <div>
                            <span style={{ color: MT }}>Amount: </span>
                            <span style={{ color: "white" }}>{formatCurrency(attempt.amount)}</span>
                          </div>
                          {attempt.paymentMethod && (
                            <div>
                              <span style={{ color: MT }}>Method: </span>
                              <span style={{ color: "white" }}>{attempt.paymentMethod}</span>
                            </div>
                          )}
                          {attempt.transactionId && (
                            <div>
                              <span style={{ color: MT }}>Transaction ID: </span>
                              <span style={{ color: "white", fontFamily: "monospace", fontSize: 12 }}>{attempt.transactionId}</span>
                            </div>
                          )}
                          {attempt.errorMessage && (
                            <div>
                              <span style={{ color: MT }}>Error: </span>
                              <span style={{ color: "#FCA5A5" }}>{attempt.errorMessage}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 24 }}>
            {/* Stats Cards */}
            {stats && !statsLoading && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
                <div style={{
                  background: "rgba(255,255,255,0.02)",
                  border: `1px solid ${BD}`,
                  padding: 24,
                  borderRadius: 16,
                  transition: "all 0.3s ease"
                }}>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <div style={{ flexShrink: 0 }}>
                      <div style={{
                        width: 48,
                        height: 48,
                        background: `linear-gradient(135deg, ${G} 0%, #10B981 100%)`,
                        borderRadius: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}>
                        <i style={{ color: "white", fontSize: 18 }} className="fas fa-dollar-sign" />
                      </div>
                    </div>
                    <div style={{ marginLeft: 16 }}>
                      <p style={{ fontSize: 14, fontWeight: 500, color: MT }}>Total Revenue</p>
                      <p style={{ fontSize: 24, fontWeight: 700, color: "white" }}>{formatCurrency(stats.totalRevenue)}</p>
                    </div>
                  </div>
                </div>

                <div style={{
                  background: "rgba(255,255,255,0.02)",
                  border: `1px solid ${BD}`,
                  padding: 24,
                  borderRadius: 16,
                  transition: "all 0.3s ease"
                }}>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <div style={{ flexShrink: 0 }}>
                      <div style={{
                        width: 48,
                        height: 48,
                        background: "linear-gradient(135deg, #3B82F6 0%, #06B6D4 100%)",
                        borderRadius: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}>
                        <i style={{ color: "white", fontSize: 18 }} className="fas fa-file-invoice" />
                      </div>
                    </div>
                    <div style={{ marginLeft: 16 }}>
                      <p style={{ fontSize: 14, fontWeight: 500, color: MT }}>Total Invoices</p>
                      <p style={{ fontSize: 24, fontWeight: 700, color: "white" }}>{stats.totalInvoices}</p>
                    </div>
                  </div>
                </div>

                <div style={{
                  background: "rgba(255,255,255,0.02)",
                  border: `1px solid ${BD}`,
                  padding: 24,
                  borderRadius: 16,
                  transition: "all 0.3s ease"
                }}>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <div style={{ flexShrink: 0 }}>
                      <div style={{
                        width: 48,
                        height: 48,
                        background: "linear-gradient(135deg, #F59E0B 0%, #F97316 100%)",
                        borderRadius: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}>
                        <i style={{ color: "white", fontSize: 18 }} className="fas fa-clock" />
                      </div>
                    </div>
                    <div style={{ marginLeft: 16 }}>
                      <p style={{ fontSize: 14, fontWeight: 500, color: MT }}>Pending Amount</p>
                      <p style={{ fontSize: 24, fontWeight: 700, color: "white" }}>{formatCurrency(stats.pendingAmount)}</p>
                    </div>
                  </div>
                </div>

                <div style={{
                  background: "rgba(255,255,255,0.02)",
                  border: `1px solid ${BD}`,
                  padding: 24,
                  borderRadius: 16,
                  transition: "all 0.3s ease"
                }}>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <div style={{ flexShrink: 0 }}>
                      <div style={{
                        width: 48,
                        height: 48,
                        background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
                        borderRadius: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}>
                        <i style={{ color: "white", fontSize: 18 }} className="fas fa-server" />
                      </div>
                    </div>
                    <div style={{ marginLeft: 16 }}>
                      <p style={{ fontSize: 14, fontWeight: 500, color: MT }}>Servers Created</p>
                      <p style={{ fontSize: 24, fontWeight: 700, color: "white" }}>{stats.serverCreationSuccess}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Filters */}
            <div style={{
              background: "rgba(255,255,255,0.02)",
              border: `1px solid ${BD}`,
              padding: 24,
              borderRadius: 16
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#D1D5DB", marginBottom: 8 }}>Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: `1px solid ${BD}`,
                      color: "white",
                      borderRadius: 8,
                      padding: "8px 16px",
                      fontSize: 14
                    }}
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="failed">Failed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
                
                <div>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#D1D5DB", marginBottom: 8 }}>Service</label>
                  <select
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: `1px solid ${BD}`,
                      color: "white",
                      borderRadius: 8,
                      padding: "8px 16px",
                      fontSize: 14
                    }}
                  >
                    <option value="all">All Services</option>
                    <option value="server">Server</option>
                    <option value="upgrade">Upgrade</option>
                    <option value="addon">Addon</option>
                    <option value="subscription">Subscription</option>
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#D1D5DB", marginBottom: 8 }}>Search</label>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      width: "100%",
                      background: "rgba(255,255,255,0.05)",
                      border: `1px solid ${BD}`,
                      color: "white",
                      borderRadius: 8,
                      padding: "8px 16px",
                      fontSize: 14
                    }}
                    placeholder="Search by email, name, or invoice ID..."
                  />
                </div>
              </div>
            </div>

            {/* Invoices List */}
            <div style={{
              background: "rgba(255,255,255,0.02)",
              border: `1px solid ${BD}`,
              borderRadius: 16
            }}>
              <div style={{ padding: "16px 24px", borderBottom: `1px solid ${BD}` }}>
                <h2 style={{ fontSize: 18, fontWeight: 600, color: "white", display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
                  <i style={{ color: G }} className="fas fa-list" />
                  All Invoices ({filteredInvoices.length})
                </h2>
              </div>
              
              {loading ? (
                <div style={{ padding: 24 }}>
                  <div style={{ display: "grid", gap: 16 }}>
                    {[...Array(5)].map((_, i) => (
                      <div key={i} style={{
                        border: `1px solid ${BD2}`,
                        borderRadius: 8,
                        padding: 16
                      }}>
                        <div style={{ height: 16, background: BD2, borderRadius: 4, width: "75%", marginBottom: 8 }}></div>
                        <div style={{ height: 12, background: BD2, borderRadius: 4, width: "50%", marginBottom: 8 }}></div>
                        <div style={{ height: 12, background: BD2, borderRadius: 4, width: "25%" }}></div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : filteredInvoices.length === 0 ? (
                <div style={{ padding: 24 }}>
                  <div style={{ textAlign: "center", padding: "48px 20px" }}>
                    <div style={{ color: "#6B7280", marginBottom: 16 }}>
                      <i style={{ fontSize: 48 }} className="fas fa-file-invoice" />
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 500, color: "white", marginBottom: 8 }}>No invoices found</h3>
                    <p style={{ color: MT }}>No invoices match your current filters.</p>
                  </div>
                </div>
              ) : (
                <div>
                  {filteredInvoices.map((invoice, index) => (
                    <div
                      key={invoice.invoiceId}
                      onClick={() => handleInvoiceClick(invoice)}
                      style={{
                        padding: 24,
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        borderBottom: index < filteredInvoices.length - 1 ? `1px solid ${BD2}` : "none"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                            <h3 style={{ fontSize: 16, fontWeight: 500, color: "white", margin: 0 }}>
                              #{invoice.invoiceId.slice(-8)}
                            </h3>
                            <span style={{
                              display: "inline-flex",
                              alignItems: "center",
                              padding: "4px 12px",
                              borderRadius: 8,
                              fontSize: 12,
                              fontWeight: 500,
                              ...getStatusColor(invoice.status)
                            }}>
                              <i className={`fas ${invoice.status === 'completed' ? 'fa-check-circle' : invoice.status === 'failed' ? 'fa-times-circle' : 'fa-clock'}`} style={{ marginRight: 4, fontSize: 10 }} />
                              {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                            </span>
                            {invoice.serverCreationStatus && (
                              <span style={{
                                display: "inline-flex",
                                alignItems: "center",
                                padding: "4px 12px",
                                borderRadius: 8,
                                fontSize: 12,
                                fontWeight: 500,
                                ...getServerStatusColor(invoice.serverCreationStatus)
                              }}>
                                <i className={`fas ${invoice.serverCreationStatus === 'completed' ? 'fa-server' : invoice.serverCreationStatus === 'failed' ? 'fa-exclamation-triangle' : 'fa-cog'}`} style={{ marginRight: 4, fontSize: 10 }} />
                                {invoice.serverCreationStatus.charAt(0).toUpperCase() + invoice.serverCreationStatus.slice(1)}
                              </span>
                            )}
                          </div>
                          
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, fontSize: 14, color: MT }}>
                            <div>
                              <span style={{ color: "#6B7280" }}>Customer:</span>
                              <p style={{ color: "white", margin: 0 }}>{invoice.userName}</p>
                              <p style={{ color: "#D1D5DB", fontSize: 12, margin: 0 }}>{invoice.userEmail}</p>
                            </div>
                            <div>
                              <span style={{ color: "#6B7280" }}>Amount:</span>
                              <p style={{ color: "white", fontWeight: 600, margin: 0 }}>{formatCurrency(invoice.amount, invoice.currency)}</p>
                            </div>
                            <div>
                              <span style={{ color: "#6B7280" }}>Service:</span>
                              <p style={{ color: "white", textTransform: "capitalize", margin: 0 }}>{invoice.serviceType}</p>
                              {invoice.planName && <p style={{ color: "#D1D5DB", fontSize: 12, margin: 0 }}>{invoice.planName}</p>}
                            </div>
                            <div>
                              <span style={{ color: "#6B7280" }}>Created:</span>
                              <p style={{ color: "white", margin: 0 }}>{new Date(invoice.createdAt).toLocaleDateString()}</p>
                              <p style={{ color: "#D1D5DB", fontSize: 12, margin: 0 }}>{formatDistanceToNow(new Date(invoice.createdAt), { addSuffix: true })}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div style={{ flexShrink: 0, marginLeft: 16 }}>
                          <i style={{ color: "#6B7280" }} className="fas fa-chevron-right" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        </div>
      </div>
    </AdminRoute>
  );
}