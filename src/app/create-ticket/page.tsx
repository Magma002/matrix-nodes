'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTickets } from '@/hooks/useTickets';
import { useAuth } from '@/contexts/AuthContext';
import CreateTicketForm from '@/components/tickets/CreateTicketForm';
import TicketNavigation from '@/components/tickets/TicketNavigation';
import { CreateTicketData } from '@/types/ticket';

export default function CreateTicketPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);

  // Replace 'default-client' with actual client ID from your system
  const clientId = 'default-client';

  const { createTicket } = useTickets(clientId, user?.email, false);

  const handleCreateTicket = async (ticketData: CreateTicketData) => {
    if (!user) {
      alert('Please log in to create a ticket');
      return;
    }

    setIsSubmitting(true);
    try {
      console.log('[CreateTicketPage] Starting ticket creation...');
      const ticketId = await createTicket(user.fullName || user.email, ticketData);
      console.log('[CreateTicketPage] Ticket created:', ticketId);
      setCreatedTicketId(ticketId);
      setSuccess(true);
    } catch (error) {
      console.error('[CreateTicketPage] Failed to create ticket:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create ticket. Please try again.';
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewTickets = () => {
    router.push('/support');
  };

  const handleCreateAnother = () => {
    setSuccess(false);
    setCreatedTicketId(null);
  };

  if (!user) {
    return (
      <>
        <TicketNavigation />
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-8 rounded-xl shadow-xl max-w-md w-full">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-500/20 border border-red-500/30 mb-6">
                <i className="fas fa-exclamation-triangle text-red-400 text-xl" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-4">Authentication Required</h2>
              <p className="text-gray-300 mb-6">Please log in to create a support ticket.</p>
              <button
                onClick={() => router.push('/login')}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-800 font-medium transition-all duration-300"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (success) {
    return (
      <>
        <TicketNavigation />
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-8 rounded-xl shadow-xl max-w-md w-full">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-500/20 border border-green-500/30 mb-6">
                <i className="fas fa-check text-green-400 text-xl" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-4">Ticket Created Successfully!</h2>
              <p className="text-gray-300 mb-2">
                Your support ticket has been created and our team will respond shortly.
              </p>
              {createdTicketId && (
                <p className="text-sm text-gray-400 mb-6 flex items-center justify-center gap-2">
                  <i className="fas fa-hashtag text-xs" />
                  Ticket ID: {createdTicketId.slice(-8)}
                </p>
              )}

              <div className="space-y-3">
                <button
                  onClick={handleViewTickets}
                  className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-800 font-medium transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <i className="fas fa-eye" />
                  View My Tickets
                </button>
                <button
                  onClick={handleCreateAnother}
                  className="w-full px-6 py-3 bg-slate-700/50 border border-slate-600/50 text-white rounded-lg hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 focus:ring-offset-slate-800 font-medium transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <i className="fas fa-plus" />
                  Create Another Ticket
                </button>
              </div>
            </div>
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

        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center mb-6">
              <button
                onClick={() => router.back()}
                className="flex items-center text-purple-400 hover:text-purple-300 mr-6 transition-colors group"
              >
                <i className="fas fa-arrow-left mr-2 group-hover:-translate-x-1 transition-transform" />
                Back
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                  <i className="fas fa-plus text-white text-lg" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Create Support Ticket</h1>
                  <p className="text-gray-400">
                    Need help? Create a support ticket and our team will assist you as soon as possible.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Help Tips */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6 mb-8 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-blue-300 mb-4 flex items-center gap-2">
              <i className="fas fa-lightbulb" />
              Tips for Better Support
            </h3>
            <ul className="space-y-3 text-sm text-blue-200">
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-blue-400 mt-0.5 flex-shrink-0" />
                <span>Be specific about your issue and include relevant details</span>
              </li>
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-blue-400 mt-0.5 flex-shrink-0" />
                <span>Include error messages or screenshots if applicable</span>
              </li>
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-blue-400 mt-0.5 flex-shrink-0" />
                <span>Set the appropriate priority level for your issue</span>
              </li>
              <li className="flex items-start gap-3">
                <i className="fas fa-check-circle text-blue-400 mt-0.5 flex-shrink-0" />
                <span>You'll receive real-time updates on your ticket status</span>
              </li>
            </ul>
          </div>

          {/* Create Ticket Form */}
          <CreateTicketForm
            onSubmit={handleCreateTicket}
            loading={isSubmitting}
          />

          {/* Contact Info */}
          <div className="mt-8 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <i className="fas fa-question-circle text-purple-400" />
              Other Ways to Get Help
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="bg-slate-700/30 border border-slate-600/30 rounded-lg p-4">
                <h4 className="font-medium text-white mb-2 flex items-center gap-2">
                  <i className="fas fa-envelope text-purple-400" />
                  Email Support
                </h4>
                <p className="text-gray-300">support@yourcompany.com</p>
                <p className="text-xs text-gray-400 mt-1">Response within 24 hours</p>
              </div>
              <div className="bg-slate-700/30 border border-slate-600/30 rounded-lg p-4">
                <h4 className="font-medium text-white mb-2 flex items-center gap-2">
                  <i className="fas fa-comments text-green-400" />
                  Live Chat
                </h4>
                <p className="text-gray-300">Available Monday-Friday</p>
                <p className="text-xs text-gray-400 mt-1">9 AM - 6 PM EST</p>
              </div>
              <div className="bg-slate-700/30 border border-slate-600/30 rounded-lg p-4">
                <h4 className="font-medium text-white mb-2 flex items-center gap-2">
                  <i className="fas fa-book text-blue-400" />
                  Knowledge Base
                </h4>
                <p className="text-gray-300">Check our FAQ and guides</p>
                <p className="text-xs text-gray-400 mt-1">Self-service help articles</p>
              </div>
              <div className="bg-slate-700/30 border border-slate-600/30 rounded-lg p-4">
                <h4 className="font-medium text-white mb-2 flex items-center gap-2">
                  <i className="fas fa-chart-line text-yellow-400" />
                  Status Page
                </h4>
                <p className="text-gray-300">Check system status</p>
                <p className="text-xs text-gray-400 mt-1">Real-time service updates</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}