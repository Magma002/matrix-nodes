'use client';

import { Ticket } from '@/types/ticket';
import { formatDistanceToNow } from 'date-fns';

interface TicketListProps {
  tickets: Ticket[];
  loading?: boolean;
  onTicketClick?: (ticket: Ticket) => void;
  isAdmin?: boolean;
}

export default function TicketList({ tickets, loading = false, onTicketClick, isAdmin = false }: TicketListProps) {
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

  const getMessageCount = (ticket: Ticket) => {
    return Object.keys(ticket.messages || {}).length;
  };

  if (loading) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border border-slate-700/30 rounded-lg p-4">
              <div className="h-4 bg-slate-700/50 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-slate-700/50 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-slate-700/50 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">
            <i className="fas fa-inbox text-4xl" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No tickets found</h3>
          <p className="text-gray-400">
            {isAdmin ? 'No support tickets have been created yet.' : 'You haven\'t created any support tickets yet.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl">
      <div className="px-6 py-4 border-b border-slate-700/50">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <i className="fas fa-list text-purple-400" />
          {isAdmin ? 'All Support Tickets' : 'Your Support Tickets'}
        </h2>
      </div>
      
      <div className="divide-y divide-slate-700/30">
        {tickets.map((ticket) => (
          <div
            key={ticket.ticketId}
            onClick={() => onTicketClick?.(ticket)}
            className="p-6 hover:bg-slate-700/30 cursor-pointer transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-base font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                    {ticket.subject}
                  </h3>
                  <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium backdrop-blur-sm ${getStatusColor(ticket.status)}`}>
                    <i className={`fas ${ticket.status === 'open' ? 'fa-circle' : ticket.status === 'pending' ? 'fa-clock' : 'fa-check-circle'} mr-1 text-xs`} />
                    {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                  </span>
                  <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium backdrop-blur-sm ${getPriorityColor(ticket.priority)}`}>
                    <i className={`fas ${ticket.priority === 'high' ? 'fa-exclamation-triangle' : ticket.priority === 'medium' ? 'fa-exclamation' : 'fa-info-circle'} mr-1 text-xs`} />
                    {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                  </span>
                </div>
                
                <div className="flex items-center gap-6 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <i className="fas fa-hashtag text-xs" />
                    {ticket.ticketId.slice(-8)}
                  </span>
                  {isAdmin && (
                    <span className="flex items-center gap-1">
                      <i className="fas fa-user text-xs" />
                      {ticket.userName}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <i className="fas fa-comments text-xs" />
                    {getMessageCount(ticket)} messages
                  </span>
                  <span className="flex items-center gap-1">
                    <i className="fas fa-clock text-xs" />
                    {formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })}
                  </span>
                </div>
              </div>
              
              <div className="flex-shrink-0 ml-4">
                <i className="fas fa-chevron-right text-gray-500 group-hover:text-purple-400 transition-colors" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}