'use client';

import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function AdminAccessDemo() {
  const { user } = useAuth();

  // Check if user is admin using the same logic as the admin pages
  const isAdmin = user && (
    user.role === 'admin' || 
    user.isAdmin === true ||
    user.email?.includes('admin') ||
    user.permissions?.includes('admin') ||
    user.permissions?.includes('tickets:manage') ||
    process.env.NODE_ENV === 'development'
  );

  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
      <h2 className="text-2xl font-semibold text-white mb-6">🔐 Admin Access Status</h2>
      
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isAdmin ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-white">
            Admin Access: <strong>{isAdmin ? 'GRANTED' : 'DENIED'}</strong>
          </span>
        </div>

        {user && (
          <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-2">
            <h3 className="text-lg font-medium text-white">Current User Info:</h3>
            <p className="text-gray-300">Email: {user.email}</p>
            <p className="text-gray-300">Name: {user.fullName}</p>
            <p className="text-gray-300">Role: {user.role || 'Not set'}</p>
            <p className="text-gray-300">IsAdmin: {user.isAdmin ? 'true' : 'false'}</p>
            <p className="text-gray-300">Permissions: {user.permissions?.join(', ') || 'None'}</p>
          </div>
        )}

        <div className="space-y-3">
          <h3 className="text-lg font-medium text-white">Admin Access Methods:</h3>
          <div className="text-sm text-gray-300 space-y-1">
            <p>✅ Development Mode: {process.env.NODE_ENV === 'development' ? 'Active' : 'Inactive'}</p>
            <p>• Role-based: user.role === 'admin'</p>
            <p>• Flag-based: user.isAdmin === true</p>
            <p>• Email-based: email contains 'admin'</p>
            <p>• Permission-based: 'admin' or 'tickets:manage' permission</p>
          </div>
        </div>

        {isAdmin ? (
          <div className="space-y-3">
            <h3 className="text-lg font-medium text-green-400">🎉 Admin Features Available:</h3>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/admin/tickets"
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Admin Tickets Panel
              </Link>
              <Link
                href="/ticket-demo"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Test Ticket System
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <h3 className="text-lg font-medium text-red-400">❌ How to Get Admin Access:</h3>
            <div className="text-sm text-gray-300 space-y-1">
              <p>1. Set user.role = 'admin' in your auth system</p>
              <p>2. Set user.isAdmin = true in your user data</p>
              <p>3. Use an email containing 'admin' (e.g., admin@example.com)</p>
              <p>4. Add 'admin' permission to user.permissions array</p>
              <p>5. Development mode is currently active (if NODE_ENV=development)</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}