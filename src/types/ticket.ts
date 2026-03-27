export interface TicketMessage {
  messageId: string;
  sender: 'user' | 'admin';
  text: string;
  timestamp: number;
  attachments?: string[];
}

export interface Ticket {
  ticketId: string;
  userId: string;
  userName: string;
  subject: string;
  messages: { [messageId: string]: TicketMessage };
  status: 'open' | 'pending' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: number;
  updatedAt: number;
  assignedTo?: string;
  internalNotes?: string;
}

export interface CreateTicketData {
  subject: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  attachments?: string[];
}

export interface TicketResponse {
  message: string;
  attachments?: string[];
}