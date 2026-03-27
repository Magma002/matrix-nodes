import { LocalInvoiceService } from './localInvoiceService';
import { CreateInvoiceData, UpdateInvoiceData } from '@/types/invoice';

export class InvoiceHelper {
  private invoiceService: LocalInvoiceService;

  constructor(clientId: string = 'default-client') {
    this.invoiceService = new LocalInvoiceService(clientId);
  }

  // Create invoice for server purchase
  async createServerInvoice(data: {
    userId: string;
    userEmail: string;
    userName: string;
    amount: number;
    planId: string;
    planName: string;
    serverId?: string;
    serverName?: string;
    orderId?: string;
    metadata?: any;
  }): Promise<string> {
    const invoiceData: CreateInvoiceData = {
      userId: data.userId,
      userEmail: data.userEmail,
      userName: data.userName,
      amount: data.amount,
      currency: 'INR',
      serviceType: 'server',
      planId: data.planId,
      planName: data.planName,
      serverId: data.serverId,
      serverName: data.serverName,
      metadata: {
        orderId: data.orderId,
        ...data.metadata
      }
    };

    return await this.invoiceService.createInvoice(invoiceData);
  }

  // Record payment attempt
  async recordPaymentAttempt(invoiceId: string, data: {
    amount: number;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    paymentMethod?: string;
    paymentProvider?: string;
    transactionId?: string;
    errorCode?: string;
    errorMessage?: string;
    gatewayResponse?: any;
  }): Promise<void> {
    await this.invoiceService.addPaymentAttempt(invoiceId, data);
  }

  // Update invoice when payment is successful
  async markPaymentSuccessful(invoiceId: string, data: {
    transactionId: string;
    paymentMethod: string;
    paymentProvider: string;
  }): Promise<void> {
    const updateData: UpdateInvoiceData = {
      status: 'completed',
      paymentMethod: data.paymentMethod,
      paymentProvider: data.paymentProvider,
      transactionId: data.transactionId,
      paidAt: Date.now()
    };

    await this.invoiceService.updateInvoice(invoiceId, updateData);
  }

  // Update invoice when payment fails
  async markPaymentFailed(invoiceId: string, errorMessage?: string): Promise<void> {
    const updateData: UpdateInvoiceData = {
      status: 'failed',
      adminNotes: errorMessage ? `Payment failed: ${errorMessage}` : 'Payment failed'
    };

    await this.invoiceService.updateInvoice(invoiceId, updateData);
  }

  // Update server creation status
  async updateServerCreationStatus(invoiceId: string, status: 'pending' | 'creating' | 'completed' | 'failed', serverId?: string): Promise<void> {
    const updateData: UpdateInvoiceData = {
      serverCreationStatus: status,
      serverCreatedAt: status === 'completed' ? Date.now() : undefined
    };

    if (serverId) {
      // Update the invoice with the actual server ID if provided
      const invoice = await this.invoiceService.getInvoice(invoiceId);
      if (invoice && !invoice.serverId) {
        updateData.adminNotes = `Server created with ID: ${serverId}`;
      }
    }

    await this.invoiceService.updateInvoice(invoiceId, updateData);
  }

  // Create invoice for failed server creation (for tracking purposes)
  async createFailedServerInvoice(data: {
    userId: string;
    userEmail: string;
    userName: string;
    planName: string;
    errorMessage: string;
    metadata?: any;
  }): Promise<string> {
    const invoiceData: CreateInvoiceData = {
      userId: data.userId,
      userEmail: data.userEmail,
      userName: data.userName,
      amount: 0, // No charge for failed creation
      currency: 'INR',
      serviceType: 'server',
      planName: data.planName,
      metadata: {
        failedCreation: true,
        errorMessage: data.errorMessage,
        ...data.metadata
      }
    };

    const invoiceId = await this.invoiceService.createInvoice(invoiceData);
    
    // Mark as failed immediately
    await this.invoiceService.updateInvoice(invoiceId, {
      status: 'failed',
      serverCreationStatus: 'failed',
      adminNotes: `Server creation failed: ${data.errorMessage}`
    });

    return invoiceId;
  }

  // Get user's invoice history
  async getUserInvoiceHistory(userId: string): Promise<any[]> {
    return await this.invoiceService.getUserInvoices(userId);
  }

  // Search invoices by email
  async searchInvoicesByEmail(email: string): Promise<any[]> {
    const allInvoices = await this.invoiceService.getAllInvoices();
    return allInvoices.filter(invoice => 
      invoice.userEmail.toLowerCase().includes(email.toLowerCase())
    );
  }
}

// Utility functions for common invoice operations
export const invoiceUtils = {
  // Format currency for display
  formatCurrency: (amount: number, currency: string = 'INR'): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  },

  // Calculate invoice age in days
  getInvoiceAge: (createdAt: number): number => {
    return Math.floor((Date.now() - createdAt) / (1000 * 60 * 60 * 24));
  },

  // Check if invoice is overdue
  isOverdue: (dueDate: number): boolean => {
    return Date.now() > dueDate;
  },

  // Get status color for UI
  getStatusColor: (status: string): string => {
    switch (status) {
      case 'completed': return 'green';
      case 'pending': return 'yellow';
      case 'failed': return 'red';
      case 'cancelled': return 'gray';
      case 'refunded': return 'purple';
      default: return 'gray';
    }
  },

  // Generate invoice summary
  generateSummary: (invoices: any[]): any => {
    return {
      total: invoices.length,
      completed: invoices.filter(i => i.status === 'completed').length,
      pending: invoices.filter(i => i.status === 'pending').length,
      failed: invoices.filter(i => i.status === 'failed').length,
      totalRevenue: invoices
        .filter(i => i.status === 'completed')
        .reduce((sum, i) => sum + i.amount, 0),
      pendingRevenue: invoices
        .filter(i => i.status === 'pending')
        .reduce((sum, i) => sum + i.amount, 0)
    };
  }
};

export default InvoiceHelper;