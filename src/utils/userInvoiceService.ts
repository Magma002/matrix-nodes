import { Invoice } from '@/types/invoice';
import { apiClient } from '@/utils/api';

export class UserInvoiceService {
  private baseUrl: string;

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl;
  }

  // Get user's own invoices
  async getUserInvoices(clientId: string = 'default-client'): Promise<Invoice[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/user/invoices?clientId=${clientId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiClient.getToken()}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.invoices || [];
    } catch (error) {
      console.error('Error fetching user invoices:', error);
      throw error;
    }
  }

  // Get specific invoice details
  async getInvoice(invoiceId: string, clientId: string = 'default-client'): Promise<Invoice | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/user/invoices/${invoiceId}?clientId=${clientId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiClient.getToken()}`
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.invoice || null;
    } catch (error) {
      console.error('Error fetching invoice:', error);
      throw error;
    }
  }

  // Download invoice as PDF
  async downloadInvoicePDF(invoiceId: string, clientId: string = 'default-client'): Promise<Blob> {
    try {
      const response = await fetch(`${this.baseUrl}/api/user/invoices/${invoiceId}/pdf?clientId=${clientId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiClient.getToken()}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('Error downloading invoice PDF:', error);
      throw error;
    }
  }

  // Get user invoice statistics
  async getUserInvoiceStats(clientId: string = 'default-client'): Promise<{
    totalInvoices: number;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
    lastInvoiceDate?: number;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/user/invoices/stats?clientId=${clientId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiClient.getToken()}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.stats || {
        totalInvoices: 0,
        totalAmount: 0,
        paidAmount: 0,
        pendingAmount: 0
      };
    } catch (error) {
      console.error('Error fetching user invoice stats:', error);
      return {
        totalInvoices: 0,
        totalAmount: 0,
        paidAmount: 0,
        pendingAmount: 0
      };
    }
  }
}

export const userInvoiceService = new UserInvoiceService();