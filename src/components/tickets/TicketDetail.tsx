'use client';

import { useState, useEffect } from 'react';
import { useTicket } from '@/hooks/useTickets';
import { Ticket, TicketMessage, TicketResponse } from '@/types/ticket';
import { formatDistanceToNow } from 'date-fns';

interface TicketDetailProps {
  ticket: Ticket;
  clientId?: string;
  onAddMessage?: (response: TicketResponse, sender: 'user' | 'admin') => Promise<void>;
  onUpdateStatus?: (status: 'open' | 'pending' | 'closed') => Promise<void>;
  onUpdatePriority?: (priority: 'low' | 'medium' | 'high') => Promise<void>;
  onAddInternalNotes?: (notes: string) => Promise<void>;
  onDeleteTicket?: () => Promise<void>;
  isAdmin?: boolean;
  currentUserId?: string;
}

export default function TicketDetail({
  ticket: initialTicket,
  clientId = 'default-client',
  onAddMessage,
  onUpdateStatus,
  onUpdatePriority,
  onAddInternalNotes,
  onDeleteTicket,
  isAdmin = false,
  currentUserId
}: TicketDetailProps) {
  const [newMessage, setNewMessage] = useState('');
  const [internalNotes, setInternalNotes] = useState(initialTicket.internalNotes || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Use real-time ticket updates
  const { ticket: liveTicket, loading } = useTicket(clientId, initialTicket.ticketId);
  const ticket = liveTicket || initialTicket;

  // Update internal notes when ticket changes
  useEffect(() => {
    if (ticket.internalNotes !== undefined) {
      setInternalNotes(ticket.internalNotes);
    }
  }, [ticket.internalNotes]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-500/20 border border-green-500/30 text-green-300';
      case 'pending': return 'bg-yellow-500/20 border border-yellow-500/30 text-yellow-300';
      case 'closed': return 'bg-gray-500/20 border border-gray-500/30 text-gray-300';
      default: return 'bg-gray-500/20 border border-gray-500/30 text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500/20 border border-red-500/30 text-red-300';
      case 'medium': return 'bg-yellow-500/20 border border-yellow-500/30 text-yellow-300';
      case 'low': return 'bg-green-500/20 border border-green-500/30 text-green-300';
      default: return 'bg-gray-500/20 border border-gray-500/30 text-gray-300';
    }
  };

  const handleSubmitMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !onAddMessage) return;

    console.log('Submitting message:', { newMessage, isAdmin });
    
    setIsSubmitting(true);
    try {
      await onAddMessage(
        { message: newMessage },
        isAdmin ? 'admin' : 'user'
      );
      setNewMessage('');
      console.log('Message submitted successfully');
    } catch (error) {
      console.error('Failed to add message:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateInternalNotes = async () => {
    if (!onAddInternalNotes) return;
    
    try {
      await onAddInternalNotes(internalNotes);
    } catch (error) {
      console.error('Failed to update internal notes:', error);
    }
  };

  const messages = Object.values(ticket.messages || {}).sort((a, b) => a.timestamp - b.timestamp);

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl shadow-xl">
      {/* Header */}
      <div className="px-6 py-6 border-b border-slate-700/50">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-3 flex items-center gap-3">
              <i className="fas fa-ticket-alt text-purple-400" />
              {ticket.subject}
            </h1>
            <div className="flex items-center gap-6 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <i className="fas fa-hashtag text-xs" />
                {ticket.ticketId.slice(-8)}
              </span>
              <span className="flex items-center gap-2">
                <i className="fas fa-user text-xs" />
                Created by {ticket.userName}
              </span>
              <span className="flex items-center gap-2">
                <i className="fas fa-clock text-xs" />
                {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium backdrop-blur-sm ${getStatusColor(ticket.status)}`}>
              <i className={`fas ${ticket.status === 'open' ? 'fa-circle' : ticket.status === 'pending' ? 'fa-clock' : 'fa-check-circle'} mr-2 text-xs`} />
              {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
            </span>
            <span className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium backdrop-blur-sm ${getPriorityColor(ticket.priority)}`}>
              <i className={`fas ${ticket.priority === 'high' ? 'fa-exclamation-triangle' : ticket.priority === 'medium' ? 'fa-exclamation' : 'fa-info-circle'} mr-2 text-xs`} />
              {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)} Priority
            </span>
          </div>
        </div>

        {/* Admin Controls */}
        {isAdmin && (
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <select
                  value={ticket.status}
                  onChange={(e) => onUpdateStatus?.(e.target.value as 'open' | 'pending' | 'closed')}
                  className="bg-slate-700/50 border border-slate-600/50 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="open">Open</option>
                  <option value="pending">Pending</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Priority</label>
                <select
                  value={ticket.priority}
                  onChange={(e) => onUpdatePriority?.(e.target.value as 'low' | 'medium' | 'high')}
                  className="bg-slate-700/50 border border-slate-600/50 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            {/* Delete Button */}
            {onDeleteTicket && (
              <button
                onClick={onDeleteTicket}
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-800 font-medium transition-all duration-300 flex items-center gap-2"
              >
                <i className="fas fa-trash-alt" />
                Delete Ticket
              </button>
            )}
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="px-6 py-6 max-h-96 overflow-y-auto">
        <div className="space-y-6">
          {messages.map((message) => (
            <div
              key={message.messageId}
              className={`flex ${message.sender === 'admin' ? 'justify-start' : 'justify-end'}`}
            >
              <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-xl backdrop-blur-sm ${
                message.sender === 'admin'
                  ? 'bg-slate-700/50 border border-slate-600/30 text-gray-100'
                  : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
              }`}>
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{message.text}</div>
                <div className={`text-xs mt-2 flex items-center gap-2 ${
                  message.sender === 'admin' ? 'text-gray-400' : 'text-blue-100'
                }`}>
                  <i className={`fas ${message.sender === 'admin' ? 'fa-headset' : 'fa-user'} text-xs`} />
                  <span>{message.sender === 'admin' ? 'Support' : 'You'}</span>
                  <span>•</span>
                  <span>{formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Internal Notes (Admin Only) */}
      {isAdmin && (
        <div className="px-6 py-4 border-t border-slate-700/50 bg-yellow-500/10">
          <label className="block text-sm font-medium text-yellow-300 mb-3 flex items-center gap-2">
            <i className="fas fa-sticky-note" />
            Internal Notes (Admin Only)
          </label>
          <textarea
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            onBlur={handleUpdateInternalNotes}
            rows={3}
            className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 text-white rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent placeholder-gray-400"
            placeholder="Add internal notes for team reference..."
          />
        </div>
      )}

      {/* Reply Form */}
      {ticket.status !== 'closed' && onAddMessage && (
        <div className="px-6 py-6 border-t border-slate-700/50">
          <form onSubmit={handleSubmitMessage}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-3 flex items-center gap-2">
                <i className="fas fa-reply" />
                {isAdmin ? 'Reply to Customer' : 'Add Message'}
              </label>
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400"
                placeholder={isAdmin ? "Type your response to the customer..." : "Type your message..."}
                required
              />
            </div>
            
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !newMessage.trim()}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all duration-300 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane" />
                    {isAdmin ? 'Send Reply' : 'Send Message'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}