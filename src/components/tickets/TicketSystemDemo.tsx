'use client';

import { useState } from 'react';
import { useTickets } from '@/hooks/useTickets';
import CreateTicketForm from './CreateTicketForm';
import TicketList from './TicketList';
import TicketDetail from './TicketDetail';
import { Ticket, CreateTicketData } from '@/types/ticket';

interface TicketSystemDemoProps {
  clientId?: string;
  userId?: string;
  userName?: string;
  isAdmin?: boolean;
}

export default function TicketSystemDemo({
  clientId = 'demo-client',
  userId = 'demo-user',
  userName = 'Demo User',
  isAdmin = false
}: TicketSystemDemoProps) {
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [currentView, setCurrentView] = useState<'user' | 'admin'>('user');
  
  const {
    tickets,
    loading,
    error,
    createTicket,
    addMessage,
    updateStatus,
    updatePriority,
    addInternalNotes
  } = useTickets(clientId, userId, currentView === 'admin');

  const handleCreateTicket = async (ticketData: CreateTicketData) => {
    try {
      const ticketId = await createTicket(userName, ticketData);
      setShowCreateForm(false);
      console.log('Created ticket:', ticketId);
    } catch (error) {
      console.error('Failed to create ticket:', error);
    }
  };

  const handleTicketClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
  };

  const handleAddMessage = async (response: any, sender: 'user' | 'admin') => {
    if (!selectedTicket) return;
    await addMessage(selectedTicket.ticketId, response, sender);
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

  if (error) {
    return (
      <div className="p-8 bg-red-50 border border-red-200 rounded-lg">
        <h2 className="text-lg font-semibold text-red-900 mb-2">Error</h2>
        <p className="text-red-700">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Demo Header */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h1 className="text-2xl font-bold text-blue-900 mb-2">
          🎫 Real-time Ticket System Demo
        </h1>
        <p className="text-blue-700 mb-4">
          This demo shows both user and admin perspectives of the ticket system with real-time updates.
        </p>
        
        {/* View Toggle */}
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-blue-700">View as:</span>
          <button
            onClick={() => {
              setCurrentView('user');
              setSelectedTicket(null);
            }}
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              currentView === 'user'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-blue-600 border border-blue-300'
            }`}
          >
            👤 User
          </button>
          <button
            onClick={() => {
              setCurrentView('admin');
              setSelectedTicket(null);
            }}
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              currentView === 'admin'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-blue-600 border border-blue-300'
            }`}
          >
            👨‍💼 Admin
          </button>
        </div>
      </div>

      {/* Main Content */}
      {selectedTicket ? (
        <div className="space-y-4">
          <button
            onClick={() => setSelectedTicket(null)}
            className="flex items-center text-blue-600 hover:text-blue-700"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to {currentView === 'admin' ? 'All Tickets' : 'Your Tickets'}
          </button>
          
          <TicketDetail
            ticket={selectedTicket}
            clientId={clientId}
            onAddMessage={handleAddMessage}
            onUpdateStatus={currentView === 'admin' ? handleUpdateStatus : undefined}
            onUpdatePriority={currentView === 'admin' ? handleUpdatePriority : undefined}
            onAddInternalNotes={currentView === 'admin' ? handleAddInternalNotes : undefined}
            isAdmin={currentView === 'admin'}
            currentUserId={userId}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* User View */}
          {currentView === 'user' && (
            <>
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Your Support Tickets</h2>
                <button
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {showCreateForm ? 'Cancel' : 'Create New Ticket'}
                </button>
              </div>

              {showCreateForm && (
                <CreateTicketForm
                  onSubmit={handleCreateTicket}
                  loading={loading}
                />
              )}
            </>
          )}

          {/* Admin View */}
          {currentView === 'admin' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Admin Dashboard</h2>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {tickets.filter(t => t.status === 'open').length}
                  </div>
                  <div className="text-sm text-green-700">Open Tickets</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">
                    {tickets.filter(t => t.status === 'pending').length}
                  </div>
                  <div className="text-sm text-yellow-700">Pending Tickets</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-gray-600">
                    {tickets.filter(t => t.status === 'closed').length}
                  </div>
                  <div className="text-sm text-gray-700">Closed Tickets</div>
                </div>
              </div>
            </div>
          )}

          <TicketList
            tickets={tickets}
            loading={loading}
            onTicketClick={handleTicketClick}
            isAdmin={currentView === 'admin'}
          />
        </div>
      )}

      {/* Demo Instructions */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">🚀 How to Test</h3>
        <div className="space-y-2 text-sm text-gray-700">
          <p><strong>1. Create a Ticket:</strong> Switch to "User" view and click "Create New Ticket"</p>
          <p><strong>2. View as Admin:</strong> Switch to "Admin" view to see all tickets and respond</p>
          <p><strong>3. Real-time Updates:</strong> Open this page in multiple tabs to see live updates</p>
          <p><strong>4. Test Messaging:</strong> Click on any ticket to view details and add messages</p>
          <p><strong>5. Status Management:</strong> Use admin view to change ticket status and priority</p>
        </div>
      </div>
    </div>
  );
}