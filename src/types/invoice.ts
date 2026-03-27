export interface Invoice {
  invoiceId: string;
  orderId?: string;
  userId: string;
  userEmail: string;
  userName: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  paymentMethod?: string;
  paymentProvider?: string;
  transactionId?: string;
  createdAt: number;
  updatedAt: number;
  dueDate?: number;
  paidAt?: number;
  
  // Service details
  serviceType: 'server' | 'upgrade' | 'addon' | 'subscription';
  planId?: string;
  planName?: string;
  serverId?: string;
  serverName?: string;
  serverCreationStatus?: 'pending' | 'creating' | 'completed' | 'failed';
  serverCreatedAt?: number;
  
  // Payment details
  paymentAttempts: PaymentAttempt[];
  
  // Admin notes
  adminNotes?: string;
  
  // Metadata
  metadata?: {
    ipAddress?: string;
    userAgent?: string;
    location?: string;
    referrer?: string;
  };
}

export interface PaymentAttempt {
  attemptId: string;
  timestamp: number;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  paymentMethod?: string;
  paymentProvider?: string;
  transactionId?: string;
  errorCode?: string;
  errorMessage?: string;
  gatewayResponse?: any;
}

export interface InvoiceStats {
  totalInvoices: number;
  totalRevenue: number;
  pendingAmount: number;
  failedPayments: number;
  successfulPayments: number;
  serverCreationSuccess: number;
  serverCreationFailed: number;
  revenueByMonth: { [month: string]: number };
  paymentMethodStats: { [method: string]: number };
}

export interface CreateInvoiceData {
  userId: string;
  userEmail: string;
  userName: string;
  amount: number;
  currency?: string;
  serviceType: 'server' | 'upgrade' | 'addon' | 'subscription';
  planId?: string;
  planName?: string;
  serverId?: string;
  serverName?: string;
  dueDate?: number;
  metadata?: {
    ipAddress?: string;
    userAgent?: string;
    location?: string;
    referrer?: string;
  };
}

export interface UpdateInvoiceData {
  status?: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  paymentMethod?: string;
  paymentProvider?: string;
  transactionId?: string;
  serverCreationStatus?: 'pending' | 'creating' | 'completed' | 'failed';
  adminNotes?: string;
  paidAt?: number;
  serverCreatedAt?: number;
}