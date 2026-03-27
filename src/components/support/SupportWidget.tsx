'use client';

import { useState, useEffect, useRef } from 'react';
import { useTickets, useTicket } from '@/hooks/useTickets';
import { useAuth } from '@/contexts/AuthContext';
import { useToastContext } from '@/contexts/ToastContext';
import { Ticket, TicketMessage } from '@/types/ticket';
import { formatDistanceToNow } from 'date-fns';

export default function SupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'main' | 'chat' | 'create'>('main');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [newTicketSubject, setNewTicketSubject] = useState('');
  const [newTicketMessage, setNewTicketMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  const lastMessageCountRef = useRef<Record<string, number>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { user } = useAuth();
  const { success, error } = useToastContext();
  const clientId = 'default-client';
  
  const {
    tickets,
    loading,
    createTicket,
    addMessage
  } = useTickets(clientId, user?.email, false);

  // Use real-time ticket updates for selected ticket (only when a valid ticket is selected)
  const { ticket: selectedTicket, loading: ticketLoading } = useTicket(
    clientId, 
    selectedTicketId || '' // Use empty string instead of 'INVALID_ID'
  );

  // Check for new messages from admin
  useEffect(() => {
    if (!tickets.length) return;

    let hasNewMessages = false;
    const newMessageCounts: Record<string, number> = {};

    tickets.forEach(ticket => {
      const messages = Object.values(ticket.messages || {});
      const currentCount = messages.length;
      const lastCount = lastMessageCountRef.current[ticket.ticketId] || 0;
      
      newMessageCounts[ticket.ticketId] = currentCount;
      
      // Check if there are new admin messages
      if (currentCount > lastCount) {
        const newMessages = messages.slice(lastCount);
        const hasNewAdminMessage = newMessages.some(msg => msg.sender === 'admin');
        if (hasNewAdminMessage && !isOpen) {
          hasNewMessages = true;
        }
      }
    });

    lastMessageCountRef.current = newMessageCounts;
    setHasUnreadMessages(hasNewMessages);
  }, [tickets, isOpen]);

  // Clear unread status when widget is opened
  useEffect(() => {
    if (isOpen) {
      setHasUnreadMessages(false);
    }
  }, [isOpen]);

  // Auto scroll to bottom of messages when new messages arrive
  useEffect(() => {
    if (currentView === 'chat' && selectedTicket) {
      scrollToBottom();
    }
  }, [selectedTicket?.messages, currentView]);

  // Auto scroll to bottom of messages
  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !newTicketSubject.trim() || !newTicketMessage.trim()) return;

    setIsSubmitting(true);
    try {
      const ticketId = await createTicket(user.fullName || user.email, {
        subject: newTicketSubject,
        message: newTicketMessage,
        priority: 'medium'
      });
      
      // Open the newly created ticket
      setSelectedTicketId(ticketId);
      setCurrentView('chat');
      
      setNewTicketSubject('');
      setNewTicketMessage('');
      success('Ticket created successfully!');
    } catch (err) {
      console.error('Failed to create ticket:', err);
      error('Failed to create ticket. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !newMessage.trim()) return;

    setIsSubmitting(true);
    try {
      await addMessage(selectedTicketId, { message: newMessage }, 'user');
      setNewMessage('');
      success('Message sent successfully!');
    } catch (err) {
      console.error('Failed to send message:', err);
      error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openTicketChat = (ticket: Ticket) => {
    setSelectedTicketId(ticket.ticketId);
    setCurrentView('chat');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-green-400';
      case 'pending': return 'text-yellow-400';
      case 'closed': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  const getOpenTicketsCount = () => {
    return tickets.filter(t => t.status === 'open').length;
  };

  const renderMainView = () => (
    <div className="p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
          <i className="fas fa-headset text-white text-sm" />
        </div>
        <div>
          <h3 className="font-semibold text-white">Support</h3>
          <p className="text-xs text-gray-400">How can we help you?</p>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => setCurrentView('create')}
          className="w-full p-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all duration-300 flex items-center gap-2 text-sm font-medium"
        >
          <i className="fas fa-plus" />
          Create New Ticket
        </button>

        {tickets.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-2">Your Recent Tickets</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {tickets.slice(0, 3).map((ticket) => (
                <button
                  key={ticket.ticketId}
                  onClick={() => openTicketChat(ticket)}
                  className="w-full p-3 bg-slate-700/50 hover:bg-slate-700/70 rounded-lg transition-all duration-300 text-left"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-white truncate">
                      {ticket.subject}
                    </span>
                    <i className={`fas fa-circle text-xs ${getStatusColor(ticket.status)}`} />
                  </div>
                  <div className="text-xs text-gray-400">
                    #{ticket.ticketId.slice(-8)} • {formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })}
                  </div>
                </button>
              ))}
            </div>
            
            {tickets.length > 3 && (
              <button
                onClick={() => window.open('/support', '_blank')}
                className="w-full mt-2 p-2 text-xs text-purple-400 hover:text-purple-300 transition-colors"
              >
                View all tickets ({tickets.length})
              </button>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-slate-700/50">
          <button
            onClick={() => window.open('/support', '_blank')}
            className="w-full p-2 text-xs text-gray-400 hover:text-gray-300 transition-colors flex items-center gap-2"
          >
            <i className="fas fa-external-link-alt" />
            Open Full Support Portal
          </button>
        </div>
      </div>
    </div>
  );

  const renderCreateView = () => (
    <div className="p-4">
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => setCurrentView('main')}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <i className="fas fa-arrow-left" />
        </button>
        <h3 className="font-semibold text-white">Create Ticket</h3>
      </div>

      <form onSubmit={handleCreateTicket} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-300 mb-2">Subject</label>
          <input
            type="text"
            value={newTicketSubject}
            onChange={(e) => setNewTicketSubject(e.target.value)}
            className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 text-white rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="Brief description of your issue"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-300 mb-2">Message</label>
          <textarea
            value={newTicketMessage}
            onChange={(e) => setNewTicketMessage(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 text-white rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            placeholder="Describe your issue in detail..."
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !newTicketSubject.trim() || !newTicketMessage.trim()}
          className="w-full py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all duration-300 text-sm flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Creating...
            </>
          ) : (
            <>
              <i className="fas fa-paper-plane" />
              Create Ticket
            </>
          )}
        </button>
      </form>
    </div>
  );

  const renderChatView = () => {
    if (!selectedTicket || !selectedTicket.ticketId) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-2"></div>
            <p className="text-sm text-gray-400">Loading ticket...</p>
          </div>
        </div>
      );
    }

    const messages = Object.values(selectedTicket?.messages || {}).sort((a, b) => a.timestamp - b.timestamp);

    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setCurrentView('main');
                setSelectedTicketId(null);
              }}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <i className="fas fa-arrow-left" />
            </button>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-white truncate text-sm">{selectedTicket?.subject || 'Ticket'}</h3>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>#{selectedTicket?.ticketId?.slice(-8) || 'N/A'}</span>
                <span>•</span>
                <span className={getStatusColor(selectedTicket?.status || 'open')}>
                  {selectedTicket?.status ? selectedTicket.status.charAt(0).toUpperCase() + selectedTicket.status.slice(1) : 'Open'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 p-4 overflow-y-auto max-h-64">
          <div className="space-y-3">
            {messages.map((message) => (
              <div
                key={message.messageId}
                className={`flex ${message.sender === 'admin' ? 'justify-start' : 'justify-end'}`}
              >
                <div className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                  message.sender === 'admin'
                    ? 'bg-slate-700/50 text-gray-100'
                    : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                }`}>
                  <div className="whitespace-pre-wrap">{message.text}</div>
                  <div className={`text-xs mt-1 ${
                    message.sender === 'admin' ? 'text-gray-400' : 'text-blue-100'
                  }`}>
                    {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {selectedTicket?.status !== 'closed' && (
          <div className="p-4 border-t border-slate-700/50">
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-700/50 border border-slate-600/50 text-white rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Type your message..."
                disabled={isSubmitting}
              />
              <button
                type="submit"
                disabled={isSubmitting || !newMessage.trim()}
                className="px-3 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <i className="fas fa-paper-plane text-sm" />
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    );
  };

  if (!user) return null;

  const openTicketsCount = getOpenTicketsCount();

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Widget */}
      {isOpen && (
        <div className="mb-4 w-80 h-96 bg-slate-800/95 backdrop-blur-sm border border-slate-700/50 rounded-xl shadow-2xl overflow-hidden">
          {currentView === 'main' && renderMainView()}
          {currentView === 'create' && renderCreateView()}
          {currentView === 'chat' && renderChatView()}
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-full shadow-lg hover:from-purple-600 hover:to-blue-600 focus:outline-none focus:ring-4 focus:ring-purple-500/30 transition-all duration-300 flex items-center justify-center group relative"
      >
        {isOpen ? (
          <i className="fas fa-times text-lg" />
        ) : (
          <>
            <i className="fas fa-headset text-lg group-hover:scale-110 transition-transform" />
            {(openTicketsCount > 0 || hasUnreadMessages) && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
                {openTicketsCount > 0 ? openTicketsCount : '!'}
              </div>
            )}
          </>
        )}
      </button>
    </div>
  );
}