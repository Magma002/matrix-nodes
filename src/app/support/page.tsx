'use client';

import { useState } from 'react';
import { useTickets } from '@/hooks/useTickets';
import { useAuth } from '@/contexts/AuthContext';
import TicketList from '@/components/tickets/TicketList';
import TicketDetail from '@/components/tickets/TicketDetail';
import TicketNavigation from '@/components/tickets/TicketNavigation';
import CreateTicketButton from '@/components/tickets/CreateTicketButton';
import { Ticket } from '@/types/ticket';

export default function SupportPage() {
  const { user } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  
  // Replace 'default-client' with actual client ID from your system
  const clientId = 'default-client';
  
  const {
    tickets,
    loading,
    error,
    addMessage
  } = useTickets(clientId, user?.email, false);

  const handleTicketClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
  };

  const handleAddMessage = async (response: any, sender: 'user' | 'admin') => {
    if (!selectedTicket) return;
    await addMessage(selectedTicket.ticketId, response, sender);
  };

  if (!user) {
    return (
      <>
        <TicketNavigation />
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-8 rounded-xl shadow-xl">
            <h2 className="text-xl font-semibold text-white mb-4">Authentication Required</h2>
            <p className="text-gray-300">Please log in to access the support system.</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <TicketNavigation />
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-red-500/30 p-8 rounded-xl shadow-xl">
            <h2 className="text-xl font-semibold text-red-400 mb-4">Error</h2>
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <TicketNavigation />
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
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <i className="fas fa-life-ring text-white text-lg" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Support Center</h1>
                <p className="text-gray-400">
                  Get help with your account, services, and technical issues.
                </p>
              </div>
            </div>
          </div>

          {selectedTicket ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="flex items-center text-blue-400 hover:text-blue-300 transition-colors group"
                >
                  <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Tickets
                </button>
              </div>
              
              <TicketDetail
                ticket={selectedTicket}
                clientId={clientId}
                onAddMessage={handleAddMessage}
                currentUserId={user.email}
              />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  <h2 className="text-xl font-semibold text-white">Your Tickets</h2>
                  <span className="bg-blue-500/20 border border-blue-500/30 text-blue-300 text-sm font-medium px-3 py-1 rounded-full backdrop-blur-sm">
                    {tickets.length} total
                  </span>
                </div>
                
                <CreateTicketButton />
              </div>

              <TicketList
                tickets={tickets}
                loading={loading}
                onTicketClick={handleTicketClick}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}