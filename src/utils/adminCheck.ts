import { User } from '@/types';

// Admin emails list - this should match data/admins.json
const ADMIN_EMAILS = [
  'admin@novanodes.com',
  'support@novanodes.com',
  'shivdiomond@gmail.com',
  'ekamsinghgaba@gmail.com',
  'akbariyug@gmail.com',
  'riddhishtripathi86@gmail.com'
];

// Strict admin check - only checks actual admin properties
export const isAdmin = (user: User | null): boolean => {
  if (!user) return false;

  return (
    user.role === 'admin' ||
    user.isAdmin === true ||
    (user.permissions?.includes('admin') || false) ||
    (user.permissions?.includes('tickets:manage') || false) ||
    (user.permissions?.includes('invoices:manage') || false)
  );
};

// Development admin check - includes email-based check for development
export const isAdminDev = (user: User | null): boolean => {
  if (!user) return false;

  // In development, also allow email-based admin check
  const isDevelopment = process.env.NODE_ENV === 'development';
  if (isDevelopment) {
    return (
      isAdmin(user) ||
      (user.email?.includes('admin') || false) ||
      (user.email?.toLowerCase().includes('admin') || false)
    );
  }

  return isAdmin(user);
};

// Check if email is in admin list
export const isAdminEmail = (email: string): boolean => {
  return ADMIN_EMAILS.includes(email.toLowerCase());
};

// Fetch admin emails from server
export const fetchAdminEmails = async (): Promise<string[]> => {
  try {
    const response = await fetch('/api/admin/emails');
    if (response.ok) {
      const data = await response.json();
      return data.adminEmails || ADMIN_EMAILS;
    }
  } catch (error) {
    console.warn('Failed to fetch admin emails from server:', error);
  }
  return ADMIN_EMAILS;
};

// Combined admin check with Pterodactyl panel priority
export const isAdminUser = (user: User | null): boolean => {
  if (!user) return false;

  console.log('🔍 Admin Check Debug:', {
    email: user.email,
    role: user.role,
    isAdmin: user.isAdmin,
    pterodactylUserId: user.pterodactylUserId,
    permissions: user.permissions
  });

  // PRIMARY CHECK: Pterodactyl Panel Admin Status (most reliable)
  if (user.isAdmin === true) {
    console.log('✅ Admin status confirmed from Pterodactyl Panel (root_admin)');
    return true;
  }

  // SECONDARY CHECK: Role-based admin
  if (user.role === 'admin') {
    console.log('✅ Admin status confirmed from role');
    return true;
  }

  // TERTIARY CHECK: Permissions-based admin
  if (user.permissions && (
    user.permissions.includes('admin') ||
    user.permissions.includes('tickets:manage') ||
    user.permissions.includes('invoices:manage')
  )) {
    console.log('✅ Admin status confirmed from permissions');
    return true;
  }

  // FALLBACK CHECK: Only for users without Pterodactyl data
  if (!user.pterodactylUserId) {
    console.log('🔍 No Pterodactyl data found, checking email-based fallbacks...');
    
    const emailChecks = {
      isAdminEmail: isAdminEmail(user.email),
      hasAdminInEmail: user.email?.includes('admin') || false
    };

    console.log('🔍 Email-based checks:', emailChecks);

    const result = emailChecks.isAdminEmail || emailChecks.hasAdminInEmail;

    if (result) {
      console.log('✅ Admin status confirmed from email checks (fallback)');
      return true;
    }
  } else {
    console.log('❌ User exists in Pterodactyl but is not a root admin');
  }

  console.log('❌ No admin access found');
  return false;
};