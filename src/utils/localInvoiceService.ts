import { Invoice, PaymentAttempt, InvoiceStats, CreateInvoiceData, UpdateInvoiceData } from '@/types/invoice';
import { apiClient } from '@/utils/api';

export class LocalInvoiceService {
  private baseUrl: string;
  private clientId: string;

  constructor(clientId: string = 'default-client') {
    this.clientId = clientId;
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:25589';
  }

  // Create new invoice
  async createInvoice(invoiceData: CreateInvoiceData): Promise<string> {
    console.log('LocalInvoiceService.createInvoice called:', { invoiceData, clientId: this.clientId });

    const response = await fetch(`${this.baseUrl}/api/invoices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiClient.getToken()}`
      },
      body: JSON.stringify({
        ...invoiceData,
        clientId: this.clientId
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to create invoice: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('LocalInvoiceService.createInvoice completed successfully:', result);
    return result.invoiceId;
  }

  // Get all invoices (admin only)
  async getAllInvoices(): Promise<Invoice[]> {
    console.log('LocalInvoiceService.getAllInvoices called:', { clientId: this.clientId });

    const response = await fetch(`${this.baseUrl}/api/invoices?clientId=${this.clientId}`, {
      headers: {
        'Authorization': `Bearer ${apiClient.getToken()}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch invoices: ${response.statusText}`);
    }

    const invoices = await response.json();
    console.log('LocalInvoiceService.getAllInvoices completed:', { count: invoices.length });
    return invoices;
  }

  // Get invoices by user
  async getUserInvoices(userId: string): Promise<Invoice[]> {
    console.log('LocalInvoiceService.getUserInvoices called:', { userId, clientId: this.clientId });

    const response = await fetch(`${this.baseUrl}/api/invoices/user/${userId}?clientId=${this.clientId}`, {
      headers: {
        'Authorization': `Bearer ${apiClient.getToken()}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch user invoices: ${response.statusText}`);
    }

    const invoices = await response.json();
    console.log('LocalInvoiceService.getUserInvoices completed:', { count: invoices.length });
    return invoices;
  }

  // Get single invoice
  async getInvoice(invoiceId: string): Promise<Invoice | null> {
    console.log('LocalInvoiceService.getInvoice called:', { invoiceId, clientId: this.clientId });

    const response = await fetch(`${this.baseUrl}/api/invoices/${invoiceId}?clientId=${this.clientId}`, {
      headers: {
        'Authorization': `Bearer ${apiClient.getToken()}`
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`Failed to fetch invoice: ${response.statusText}`);
    }

    const invoice = await response.json();
    console.log('LocalInvoiceService.getInvoice completed successfully');
    return invoice;
  }

  // Update invoice
  async updateInvoice(invoiceId: string, updateData: UpdateInvoiceData): Promise<void> {
    console.log('LocalInvoiceService.updateInvoice called:', { invoiceId, updateData, clientId: this.clientId });

    const response = await fetch(`${this.baseUrl}/api/invoices/${invoiceId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiClient.getToken()}`
      },
      body: JSON.stringify({
        ...updateData,
        clientId: this.clientId
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update invoice: ${response.statusText}`);
    }

    console.log('LocalInvoiceService.updateInvoice completed successfully');
  }

  // Add payment attempt
  async addPaymentAttempt(invoiceId: string, paymentAttempt: Omit<PaymentAttempt, 'attemptId' | 'timestamp'>): Promise<void> {
    console.log('LocalInvoiceService.addPaymentAttempt called:', { invoiceId, paymentAttempt, clientId: this.clientId });

    const response = await fetch(`${this.baseUrl}/api/invoices/${invoiceId}/payment-attempts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiClient.getToken()}`
      },
      body: JSON.stringify({
        ...paymentAttempt,
        clientId: this.clientId
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to add payment attempt: ${response.statusText}`);
    }

    console.log('LocalInvoiceService.addPaymentAttempt completed successfully');
  }

  // Get invoice statistics (admin only)
  async getInvoiceStats(): Promise<InvoiceStats> {
    console.log('LocalInvoiceService.getInvoiceStats called:', { clientId: this.clientId });

    const response = await fetch(`${this.baseUrl}/api/invoices/stats?clientId=${this.clientId}`, {
      headers: {
        'Authorization': `Bearer ${apiClient.getToken()}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch invoice stats: ${response.statusText}`);
    }

    const stats = await response.json();
    console.log('LocalInvoiceService.getInvoiceStats completed successfully');
    return stats;
  }

  // Delete invoice (admin only)
  async deleteInvoice(invoiceId: string): Promise<void> {
    console.log('LocalInvoiceService.deleteInvoice called:', { invoiceId, clientId: this.clientId });

    const response = await fetch(`${this.baseUrl}/api/invoices/${invoiceId}?clientId=${this.clientId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${apiClient.getToken()}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to delete invoice: ${response.statusText}`);
    }

    console.log('LocalInvoiceService.deleteInvoice completed successfully');
  }

  // Real-time listeners (polling-based for local JSON)
  onInvoicesChange(callback: (invoices: Invoice[]) => void): () => void {
    const pollInterval = setInterval(async () => {
      try {
        const invoices = await this.getAllInvoices();
        callback(invoices);
      } catch (error) {
        console.error('Error polling invoices:', error);
      }
    }, 3000); // Poll every 3 seconds

    // Initial load
    this.getAllInvoices().then(callback).catch(console.error);

    return () => clearInterval(pollInterval);
  }

  onInvoiceChange(invoiceId: string, callback: (invoice: Invoice | null) => void): () => void {
    const pollInterval = setInterval(async () => {
      try {
        const invoice = await this.getInvoice(invoiceId);
        callback(invoice);
      } catch (error) {
        console.error('Error polling invoice:', error);
        callback(null);
      }
    }, 2000); // Poll every 2 seconds

    // Initial load
    this.getInvoice(invoiceId).then(callback).catch(() => callback(null));

    return () => clearInterval(pollInterval);
  }
}