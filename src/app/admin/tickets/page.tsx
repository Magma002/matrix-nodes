'use client';

import { useState } from 'react';
import { useTickets } from '@/hooks/useTickets';
import { useAuth } from '@/contexts/AuthContext';
import { isAdminUser } from '@/utils/adminCheck';
import TicketList from '@/components/tickets/TicketList';
import TicketDetail from '@/components/tickets/TicketDetail';
import AdminNavigation from '@/components/admin/AdminNavigation';
import AdminRoute from '@/components/admin/AdminRoute';
import { Ticket } from '@/types/ticket';

export default function AdminTicketsPage() {
  const { user } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  
  // Replace 'default-client' with actual client ID from your system
  const clientId = 'default-client';
  
  const {
    tickets,
    loading,
    error,
    addMessage,
    updateStatus,
    updatePriority,
    assignTicket,
    addInternalNotes,
    deleteTicket
  } = useTickets(clientId, undefined, true);

  // Filter tickets based on status and priority
  const filteredTickets = tickets.filter(ticket => {
    const statusMatch = statusFilter === 'all' || ticket.status === statusFilter;
    const priorityMatch = priorityFilter === 'all' || ticket.priority === priorityFilter;
    return statusMatch && priorityMatch;
  });

  const handleTicketClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
  };

  const handleAddMessage = async (response: any, sender: 'user' | 'admin') => {
    if (!selectedTicket) return;
    
    console.log('Admin handleAddMessage called:', { ticketId: selectedTicket.ticketId, response, sender });
    
    try {
      await addMessage(selectedTicket.ticketId, response, sender);
      console.log('Admin message added successfully');
    } catch (error) {
      console.error('Admin handleAddMessage failed:', error);
      // You might want to show a toast notification here
      alert('Failed to send message: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const handleUpdateStatus = async (status: 'open' | 'pending' | 'closed') => {
    if (!selectedTicket) return;
    await updateStatus(selectedTicket.ticketId, status);
  };

  const handleUpdatePriority = async (priority: 'low' | 'medium' | 'high') => {
    if (!selectedTicket) return;
    await updatePriority(selectedTicket.ticketId, priority);
  };

  const handleAddInternalNotes = async (notes: string) => {
    if (!selectedTicket) return;
    await addInternalNotes(selectedTicket.ticketId, notes);
  };

  const handleDeleteTicket = async () => {
    if (!selectedTicket) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete ticket "${selectedTicket.subject}"? This action cannot be undone.`
    );
    
    if (confirmed) {
      try {
        await deleteTicket(selectedTicket.ticketId);
        setSelectedTicket(null); // Go back to ticket list
        alert('Ticket deleted successfully');
      } catch (error) {
        console.error('Failed to delete ticket:', error);
        alert('Failed to delete ticket: ' + (error instanceof Error ? error.message : 'Unknown error'));
      }
    }
  };

  // Check if user is admin
  const isAdmin = isAdminUser(user);

  if (error) {
    return (
      <AdminRoute>
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-red-500/30 p-8 rounded-xl shadow-xl">
            <h2 className="text-xl font-semibold text-red-400 mb-4">Error</h2>
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      </AdminRoute>
    );
  }

  const getStatusCounts = () => {
    return {
      all: tickets.length,
      open: tickets.filter(t => t.status === 'open').length,
      pending: tickets.filter(t => t.status === 'pending').length,
      closed: tickets.filter(t => t.status === 'closed').length
    };
  };

  const statusCounts = getStatusCounts();

  return (
    <AdminRoute>
    <div className="min-h-screen bg-slate-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)',
          backgroundSize: '20px 20px'
        }} />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AdminNavigation />
        
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
              <i className="fas fa-headset text-white text-lg" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Ticket Management</h1>
              <p className="text-gray-400">
                Manage customer support tickets and provide assistance.
              </p>
            </div>
          </div>
        </div>

        {selectedTicket ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedTicket(null)}
                className="flex items-center text-purple-400 hover:text-purple-300 transition-colors group"
              >
                <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to All Tickets
              </button>
            </div>
            
            <TicketDetail
              ticket={selectedTicket}
              clientId={clientId}
              onAddMessage={handleAddMessage}
              onUpdateStatus={handleUpdateStatus}
              onUpdatePriority={handleUpdatePriority}
              onAddInternalNotes={handleAddInternalNotes}
              onDeleteTicket={handleDeleteTicket}
              isAdmin={true}
              currentUserId={user.email}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-6 rounded-xl hover:bg-slate-800/70 transition-all duration-300">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-8l-4 4m0 0l-4-4m4 4V3" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-400">Total Tickets</p>
                    <p className="text-3xl font-bold text-white">{statusCounts.all}</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-6 rounded-xl hover:bg-slate-800/70 transition-all duration-300">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-400">Open</p>
                    <p className="text-3xl font-bold text-white">{statusCounts.open}</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-6 rounded-xl hover:bg-slate-800/70 transition-all duration-300">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-400">Pending</p>
                    <p className="text-3xl font-bold text-white">{statusCounts.pending}</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-6 rounded-xl hover:bg-slate-800/70 transition-all duration-300">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-r from-gray-500 to-slate-500 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-400">Closed</p>
                    <p className="text-3xl font-bold text-white">{statusCounts.closed}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-6 rounded-xl">
              <div className="flex items-center space-x-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-slate-700/50 border border-slate-600/50 text-white rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="all">All Status</option>
                    <option value="open">Open</option>
                    <option value="pending">Pending</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Priority</label>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="bg-slate-700/50 border border-slate-600/50 text-white rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="all">All Priority</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
            </div>

            <TicketList
              tickets={filteredTickets}
              loading={loading}
              onTicketClick={handleTicketClick}
              isAdmin={true}
            />
          </div>
        )}
      </div>
    </div>
    </AdminRoute>
  );
}