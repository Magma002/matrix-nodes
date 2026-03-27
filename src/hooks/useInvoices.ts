import { useState, useEffect, useCallback, useMemo } from 'react';
import { LocalInvoiceService } from '@/utils/localInvoiceService';
import { Invoice, InvoiceStats, CreateInvoiceData, UpdateInvoiceData, PaymentAttempt } from '@/types/invoice';

export const useInvoices = (clientId: string, userId?: string, isAdmin: boolean = false) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const invoiceService = useMemo(() => new LocalInvoiceService(clientId), [clientId]);

  // Load invoices
  const loadInvoices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      let invoiceData: Invoice[];
      if (isAdmin) {
        invoiceData = await invoiceService.getAllInvoices();
      } else if (userId) {
        invoiceData = await invoiceService.getUserInvoices(userId);
      } else {
        invoiceData = [];
      }
      
      setInvoices(invoiceData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, [invoiceService, userId, isAdmin]);

  // Set up real-time listeners for admin
  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    if (isAdmin) {
      unsubscribe = invoiceService.onInvoicesChange((updatedInvoices) => {
        setInvoices(updatedInvoices);
        setLoading(false);
      });
    } else {
      // For regular users, just load once
      loadInvoices();
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [invoiceService, isAdmin, loadInvoices]);

  // Create invoice
  const createInvoice = useCallback(async (invoiceData: CreateInvoiceData): Promise<string> => {
    try {
      const invoiceId = await invoiceService.createInvoice(invoiceData);
      return invoiceId;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create invoice');
    }
  }, [invoiceService]);

  // Update invoice
  const updateInvoice = useCallback(async (invoiceId: string, updateData: UpdateInvoiceData): Promise<void> => {
    try {
      await invoiceService.updateInvoice(invoiceId, updateData);
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update invoice');
    }
  }, [invoiceService]);

  // Add payment attempt
  const addPaymentAttempt = useCallback(async (invoiceId: string, paymentAttempt: Omit<PaymentAttempt, 'attemptId' | 'timestamp'>): Promise<void> => {
    try {
      await invoiceService.addPaymentAttempt(invoiceId, paymentAttempt);
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add payment attempt');
    }
  }, [invoiceService]);

  // Delete invoice (admin only)
  const deleteInvoice = useCallback(async (invoiceId: string): Promise<void> => {
    try {
      await invoiceService.deleteInvoice(invoiceId);
      // Remove the invoice from local state immediately
      setInvoices(prevInvoices => prevInvoices.filter(invoice => invoice.invoiceId !== invoiceId));
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete invoice');
    }
  }, [invoiceService]);

  return {
    invoices,
    loading,
    error,
    loadInvoices,
    createInvoice,
    updateInvoice,
    addPaymentAttempt,
    deleteInvoice
  };
};

export const useInvoice = (clientId: string, invoiceId: string) => {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const invoiceService = useMemo(() => new LocalInvoiceService(clientId), [clientId]);

  useEffect(() => {
    const unsubscribe = invoiceService.onInvoiceChange(invoiceId, (updatedInvoice) => {
      setInvoice(updatedInvoice);
      setLoading(false);
      if (!updatedInvoice) {
        setError('Invoice not found');
      }
    });

    return unsubscribe;
  }, [clientId, invoiceId, invoiceService]);

  return { invoice, loading, error };
};

export const useInvoiceStats = (clientId: string) => {
  const [stats, setStats] = useState<InvoiceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const invoiceService = useMemo(() => new LocalInvoiceService(clientId), [clientId]);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const statsData = await invoiceService.getInvoiceStats();
      setStats(statsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoice stats');
    } finally {
      setLoading(false);
    }
  }, [invoiceService]);

  useEffect(() => {
    loadStats();
    
    // Refresh stats every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, [loadStats]);

  return { stats, loading, error, refreshStats: loadStats };
};