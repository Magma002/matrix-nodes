import { useState, useEffect } from 'react';
import { Invoice } from '@/types/invoice';
import { userInvoiceService } from '@/utils/userInvoiceService';

export const useUserInvoices = (clientId: string = 'default-client') => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setError(null);
      const userInvoices = await userInvoiceService.getUserInvoices(clientId);
      setInvoices(userInvoices);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch invoices');
      console.error('Error fetching user invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [clientId]);

  const downloadInvoicePDF = async (invoiceId: string) => {
    try {
      const blob = await userInvoiceService.downloadInvoicePDF(invoiceId, clientId);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      return true;
    } catch (err) {
      console.error('Error downloading invoice PDF:', err);
      throw err;
    }
  };

  const getInvoice = async (invoiceId: string) => {
    try {
      return await userInvoiceService.getInvoice(invoiceId, clientId);
    } catch (err) {
      console.error('Error fetching invoice:', err);
      throw err;
    }
  };

  return {
    invoices,
    loading,
    error,
    refetch: fetchInvoices,
    downloadInvoicePDF,
    getInvoice
  };
};

export const useUserInvoiceStats = (clientId: string = 'default-client') => {
  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalAmount: 0,
    paidAmount: 0,
    pendingAmount: 0,
    lastInvoiceDate: undefined as number | undefined
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const invoiceStats = await userInvoiceService.getUserInvoiceStats(clientId);
        setStats({
          ...invoiceStats,
          lastInvoiceDate: invoiceStats.lastInvoiceDate || undefined
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch invoice stats');
        console.error('Error fetching user invoice stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [clientId]);

  return { stats, loading, error };
};