'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/utils/api';

interface Invoice {
  id: string;
  userEmail: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  description: string;
  createdAt: number;
  updatedAt: number;
  dueDate?: number;
  paymentMethod?: string;
  items?: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
}

const SimpleUserInvoices: React.FC = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserInvoices = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔍 Fetching user invoices...');
      console.log('🔍 User authenticated:', !!user);
      console.log('🔍 API client token:', !!apiClient.getToken());

      const data = await apiClient.get('/user/invoices') as { invoices?: any[] };

      console.log('✅ Invoice data received:', data);

      // Ensure we have an array of invoices
      if (data && Array.isArray(data.invoices)) {
        setInvoices(data.invoices);
        console.log(`✅ Set ${data.invoices.length} invoices`);
      } else {
        console.warn('API response does not contain invoices array:', data);
        setInvoices([]);
      }
    } catch (error) {
      console.error('❌ Error fetching user invoices:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch invoices');
      setInvoices([]); // Ensure invoices is always an array
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && apiClient.isAuthenticated()) {
      fetchUserInvoices();
    } else if (user && !apiClient.isAuthenticated()) {
      setError('Authentication required. Please login again.');
      setLoading(false);
    }
  }, [user]);

  // Calculate statistics with safe array operations
  const totalInvoices = invoices.length;
  const completedInvoices = invoices.filter(invoice => invoice.status === 'completed');
  const pendingInvoices = invoices.filter(invoice => invoice.status === 'pending');
  const totalPaid = completedInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const totalPending = pendingInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400 bg-green-400/20';
      case 'pending':
        return 'text-yellow-400 bg-yellow-400/20';
      case 'failed':
        return 'text-red-400 bg-red-400/20';
      case 'cancelled':
        return 'text-gray-400 bg-gray-400/20';
      default:
        return 'text-gray-400 bg-gray-400/20';
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  if (!user) {
    return (
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-6 text-center">
        <i className="fas fa-user-slash text-yellow-400 text-2xl mb-3"></i>
        <h3 className="text-lg font-semibold text-yellow-400 mb-2">Authentication Required</h3>
        <p className="text-yellow-300 text-sm">Please login to view your invoices</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-white/10 rounded-lg mb-4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/5 rounded-xl p-4">
                <div className="h-4 bg-white/10 rounded mb-2"></div>
                <div className="h-6 bg-white/10 rounded"></div>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/5 rounded-xl p-4">
                <div className="h-4 bg-white/10 rounded mb-2"></div>
                <div className="h-4 bg-white/10 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
        <i className="fas fa-exclamation-triangle text-red-400 text-2xl mb-3"></i>
        <h3 className="text-lg font-semibold text-red-400 mb-2">Error Loading Invoices</h3>
        <p className="text-red-300 text-sm mb-4">{error}</p>
        <button
          onClick={fetchUserInvoices}
          className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
        >
          <i className="fas fa-redo mr-2"></i>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Invoices</p>
              <p className="text-2xl font-bold text-white">{totalInvoices}</p>
            </div>
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <i className="fas fa-file-invoice text-blue-400"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Paid</p>
              <p className="text-2xl font-bold text-green-400">{formatCurrency(totalPaid)}</p>
            </div>
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <i className="fas fa-check-circle text-green-400"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Pending</p>
              <p className="text-2xl font-bold text-yellow-400">{formatCurrency(totalPending)}</p>
            </div>
            <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <i className="fas fa-clock text-yellow-400"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl">
        <div className="p-6 border-b border-white/10">
          <h3 className="text-lg font-semibold text-white">Recent Invoices</h3>
          <p className="text-gray-400 text-sm">Your billing history and payment records</p>
        </div>

        <div className="p-6">
          {totalInvoices === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-file-invoice text-4xl text-gray-400 mb-4"></i>
              <h4 className="text-lg font-semibold text-white mb-2">No Invoices Yet</h4>
              <p className="text-gray-400 text-sm">Your invoices will appear here after making purchases</p>
            </div>
          ) : (
            <div className="space-y-4">
              {invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all duration-200"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-medium text-white">#{invoice.id}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm mb-1">{invoice.description}</p>
                      <p className="text-gray-500 text-xs">
                        Created: {formatDate(invoice.createdAt)}
                        {invoice.dueDate && ` • Due: ${formatDate(invoice.dueDate)}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-white">
                        {formatCurrency(invoice.amount, invoice.currency)}
                      </p>
                      {invoice.paymentMethod && (
                        <p className="text-gray-400 text-xs">{invoice.paymentMethod}</p>
                      )}
                    </div>
                  </div>

                  {invoice.items && invoice.items.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <div className="space-y-1">
                        {invoice.items.map((item, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span className="text-gray-400">
                              {item.name} × {item.quantity}
                            </span>
                            <span className="text-gray-300">
                              {formatCurrency(item.price * item.quantity, invoice.currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SimpleUserInvoices;