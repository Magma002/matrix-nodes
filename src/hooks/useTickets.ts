import { useState, useEffect, useCallback, useMemo } from 'react';
import { LocalTicketService } from '@/utils/localTicketService';
import { Ticket, CreateTicketData, TicketResponse } from '@/types/ticket';

export const useTickets = (clientId: string, userId?: string, isAdmin: boolean = false) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ticketService = useMemo(() => new LocalTicketService(clientId), [clientId]);

  // Load tickets
  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Minimum loading time for better UX
      const [ticketData] = await Promise.all([
        (async () => {
          if (isAdmin) {
            return await ticketService.getAllTickets();
          } else if (userId) {
            return await ticketService.getUserTickets(userId);
          } else {
            return [];
          }
        })(),
        new Promise(resolve => setTimeout(resolve, 500))
      ]);

      setTickets(ticketData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets');
      console.error('[useTickets] Load error:', err);
    } finally {
      setLoading(false);
    }
  }, [ticketService, userId, isAdmin]);

  // Set up real-time listeners
  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    if (isAdmin) {
      unsubscribe = ticketService.onAllTicketsChange((updatedTickets) => {
        setTickets(updatedTickets);
        setLoading(false);
      });
    } else if (userId) {
      unsubscribe = ticketService.onUserTicketsChange(userId, (updatedTickets) => {
        setTickets(updatedTickets);
        setLoading(false);
      });
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [ticketService, userId, isAdmin]);

  // Create ticket
  const createTicket = useCallback(async (userName: string, ticketData: CreateTicketData): Promise<string> => {
    if (!userId) {
      console.error('[useTickets] Create ticket failed: No user ID');
      throw new Error('User ID is required to create a ticket');
    }

    try {
      console.log('[useTickets] Creating ticket:', { userId, userName, ticketData });
      const ticketId = await ticketService.createTicket(userId, userName, ticketData);
      console.log('[useTickets] Ticket created successfully:', ticketId);
      return ticketId;
    } catch (err) {
      console.error('[useTickets] Create ticket error:', err);
      throw new Error(err instanceof Error ? err.message : 'Failed to create ticket');
    }
  }, [userId, ticketService]);

  // Add message to ticket
  const addMessage = useCallback(async (ticketId: string, response: TicketResponse, sender: 'user' | 'admin' = 'user'): Promise<void> => {
    try {
      await ticketService.addMessage(ticketId, response, sender);
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add message');
    }
  }, [ticketService]);

  // Update ticket status
  const updateStatus = useCallback(async (ticketId: string, status: 'open' | 'pending' | 'closed'): Promise<void> => {
    try {
      await ticketService.updateTicketStatus(ticketId, status);
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update status');
    }
  }, [ticketService]);

  // Update ticket priority
  const updatePriority = useCallback(async (ticketId: string, priority: 'low' | 'medium' | 'high'): Promise<void> => {
    try {
      await ticketService.updateTicketPriority(ticketId, priority);
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update priority');
    }
  }, [ticketService]);

  // Assign ticket
  const assignTicket = useCallback(async (ticketId: string, adminId: string): Promise<void> => {
    try {
      await ticketService.assignTicket(ticketId, adminId);
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to assign ticket');
    }
  }, [ticketService]);

  // Add internal notes
  const addInternalNotes = useCallback(async (ticketId: string, notes: string): Promise<void> => {
    try {
      await ticketService.addInternalNotes(ticketId, notes);
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add internal notes');
    }
  }, [ticketService]);

  // Delete ticket (admin only)
  const deleteTicket = useCallback(async (ticketId: string): Promise<void> => {
    try {
      await ticketService.deleteTicket(ticketId);
      // Remove the ticket from local state immediately
      setTickets(prevTickets => prevTickets.filter(ticket => ticket.ticketId !== ticketId));
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete ticket');
    }
  }, [ticketService]);

  return {
    tickets,
    loading,
    error,
    loadTickets,
    createTicket,
    addMessage,
    updateStatus,
    updatePriority,
    assignTicket,
    addInternalNotes,
    deleteTicket
  };
};

export const useTicket = (clientId: string, ticketId: string) => {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ticketService = useMemo(() => new LocalTicketService(clientId), [clientId]);

  useEffect(() => {
    // Don't make API calls for empty or invalid ticket IDs
    if (!ticketId || ticketId.trim() === '') {
      setTicket(null);
      setLoading(false);
      setError(null);
      return;
    }

    const unsubscribe = ticketService.onTicketChange(ticketId, (updatedTicket) => {
      setTicket(updatedTicket);
      setLoading(false);
      if (!updatedTicket) {
        setError('Ticket not found');
      }
    });

    return unsubscribe;
  }, [clientId, ticketId, ticketService]);

  return { ticket, loading, error };
};