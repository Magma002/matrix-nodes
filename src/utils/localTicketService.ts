import { Ticket, CreateTicketData, TicketMessage, TicketResponse } from '@/types/ticket';
import { apiClient } from '@/utils/api';

export class LocalTicketService {
  private clientId: string;
  private baseUrl: string;

  constructor(clientId: string) {
    this.clientId = clientId;
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:25589';
  }

  // Helper method to get auth headers safely
  private getAuthHeaders(): Record<string, string> {
    const token = typeof window !== 'undefined' ? apiClient.getToken() : null;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  // Helper method to get auth headers for GET requests
  private getAuthHeadersSimple(): Record<string, string> {
    const token = typeof window !== 'undefined' ? apiClient.getToken() : null;
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  // Create a new ticket
  async createTicket(userId: string, userName: string, ticketData: CreateTicketData): Promise<string> {
    console.log('[LocalTicketService] Creating ticket:', { userId, userName, ticketData });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
      const response = await fetch(`${this.baseUrl}/api/tickets`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          clientId: this.clientId,
          userId,
          userName,
          ...ticketData
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log('[LocalTicketService] Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('[LocalTicketService] Error response:', errorData);
        throw new Error(errorData.error || 'Failed to create ticket');
      }

      const result = await response.json();
      console.log('[LocalTicketService] Ticket created:', result);
      return result.ticketId;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('[LocalTicketService] Request timeout');
        throw new Error('Request timeout - please check your connection');
      }
      console.error('[LocalTicketService] Create ticket error:', error);
      throw error;
    }
  }

  // Get user's tickets
  async getUserTickets(userId: string): Promise<Ticket[]> {
    const response = await fetch(`${this.baseUrl}/api/tickets/user/${userId}?clientId=${this.clientId}`, {
      headers: this.getAuthHeadersSimple()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user tickets');
    }

    return response.json();
  }

  // Get all tickets (admin view)
  async getAllTickets(): Promise<Ticket[]> {
    const response = await fetch(`${this.baseUrl}/api/tickets?clientId=${this.clientId}`, {
      headers: this.getAuthHeadersSimple()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch tickets');
    }

    return response.json();
  }

  // Add message to ticket
  async addMessage(ticketId: string, response: TicketResponse, sender: 'user' | 'admin'): Promise<void> {
    console.log('LocalTicketService.addMessage called:', { ticketId, response, sender, clientId: this.clientId });

    const apiResponse = await fetch(`${this.baseUrl}/api/tickets/${ticketId}/messages`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        clientId: this.clientId,
        message: response.message,
        attachments: response.attachments || [],
        sender
      })
    });

    if (!apiResponse.ok) {
      const error = await apiResponse.text();
      console.error('API Response Error:', error);
      throw new Error(`Failed to add message: ${error}`);
    }

    console.log('LocalTicketService.addMessage completed successfully');
  }

  // Update ticket status
  async updateTicketStatus(ticketId: string, status: 'open' | 'pending' | 'closed'): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/tickets/${ticketId}/status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        clientId: this.clientId,
        status
      })
    });

    if (!response.ok) {
      throw new Error('Failed to update ticket status');
    }
  }

  // Update ticket priority
  async updateTicketPriority(ticketId: string, priority: 'low' | 'medium' | 'high'): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/tickets/${ticketId}/priority`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        clientId: this.clientId,
        priority
      })
    });

    if (!response.ok) {
      throw new Error('Failed to update ticket priority');
    }
  }

  // Assign ticket to admin
  async assignTicket(ticketId: string, adminId: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/tickets/${ticketId}/assign`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        clientId: this.clientId,
        adminId
      })
    });

    if (!response.ok) {
      throw new Error('Failed to assign ticket');
    }
  }

  // Add internal notes (admin only)
  async addInternalNotes(ticketId: string, notes: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/tickets/${ticketId}/notes`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        clientId: this.clientId,
        notes
      })
    });

    if (!response.ok) {
      throw new Error('Failed to add internal notes');
    }
  }

  // Delete ticket (admin only)
  async deleteTicket(ticketId: string): Promise<void> {
    console.log('LocalTicketService.deleteTicket called:', { ticketId, clientId: this.clientId });

    const response = await fetch(`${this.baseUrl}/api/tickets/${ticketId}?clientId=${this.clientId}`, {
      method: 'DELETE',
      headers: this.getAuthHeadersSimple()
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to delete ticket: ${error}`);
    }

    console.log('LocalTicketService.deleteTicket completed successfully');
  }

  // Real-time listeners (polling-based for local JSON)
  onUserTicketsChange(userId: string, callback: (tickets: Ticket[]) => void): () => void {
    const pollInterval = setInterval(async () => {
      try {
        const tickets = await this.getUserTickets(userId);
        callback(tickets);
      } catch (error) {
        console.error('Error polling user tickets:', error);
      }
    }, 2000); // Poll every 2 seconds

    // Initial load
    this.getUserTickets(userId).then(callback).catch(console.error);

    return () => clearInterval(pollInterval);
  }

  onAllTicketsChange(callback: (tickets: Ticket[]) => void): () => void {
    const pollInterval = setInterval(async () => {
      try {
        const tickets = await this.getAllTickets();
        callback(tickets);
      } catch (error) {
        console.error('Error polling all tickets:', error);
      }
    }, 2000); // Poll every 2 seconds

    // Initial load
    this.getAllTickets().then(callback).catch(console.error);

    return () => clearInterval(pollInterval);
  }

  onTicketChange(ticketId: string, callback: (ticket: Ticket | null) => void): () => void {
    // Don't make API calls for empty or invalid ticket IDs
    if (!ticketId || ticketId.trim() === '') {
      callback(null);
      return () => {}; // Return empty cleanup function
    }

    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`${this.baseUrl}/api/tickets/${ticketId}?clientId=${this.clientId}`, {
          headers: this.getAuthHeadersSimple()
        });
        if (response.ok) {
          const ticket = await response.json();
          callback(ticket);
        } else {
          callback(null);
        }
      } catch (error) {
        console.error('Error polling ticket:', error);
        callback(null);
      }
    }, 1000); // Poll every 1 second for real-time chat experience

    // Initial load
    fetch(`${this.baseUrl}/api/tickets/${ticketId}?clientId=${this.clientId}`, {
      headers: this.getAuthHeadersSimple()
    })
      .then(response => response.ok ? response.json() : null)
      .then(callback)
      .catch(() => callback(null));

    return () => clearInterval(pollInterval);
  }
}