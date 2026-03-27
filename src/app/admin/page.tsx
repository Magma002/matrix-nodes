'use client';

import { useTheme } from '@/contexts/ThemeContext';

export default function AdminDashboard() {
  const { currentTheme } = useTheme();

  // Same styling as /admin/plans page
  const G = "#22C55E";
  const G15 = "rgba(34,197,94,0.15)";
  const G08 = "rgba(34,197,94,0.08)";
  const BD = "#1F2937";
  const BD2 = "#161e2e";
  const MT = "#9CA3AF";
  const BG = "#020617";

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p style={{ color: MT }}>
          Manage your NovaNodes platform from the admin control panel
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { title: 'Total Users', value: '1,234', icon: 'fas fa-users', color: '#3B82F6' },
          { title: 'Active Servers', value: '567', icon: 'fas fa-server', color: G },
          { title: 'Open Tickets', value: '23', icon: 'fas fa-headset', color: '#F59E0B' },
          { title: 'Monthly Revenue', value: '$12,345', icon: 'fas fa-dollar-sign', color: '#8B5CF6' }
        ].map((stat, index) => (
          <div 
            key={index} 
            className="backdrop-blur-sm border rounded-xl p-6"
            style={{ 
              backgroundColor: BD2, 
              borderColor: 'rgba(75, 85, 99, 0.3)' 
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p style={{ color: MT }} className="text-sm">{stat.title}</p>
                <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
              </div>
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${stat.color}20` }}
              >
                <i className={`${stat.icon} text-xl`} style={{ color: stat.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Welcome Message */}
      <div 
        className="backdrop-blur-sm border rounded-xl p-8 text-center"
        style={{ 
          backgroundColor: BD2, 
          borderColor: 'rgba(75, 85, 99, 0.3)' 
        }}
      >
        <div 
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ backgroundColor: G15 }}
        >
          <i className="fas fa-crown text-2xl" style={{ color: G }} />
        </div>
        <h2 className="text-xl font-semibold text-white mb-2">Welcome to Admin Panel</h2>
        <p style={{ color: MT }} className="mb-6 max-w-2xl mx-auto">
          You have administrator privileges from your Pterodactyl panel. Use the sidebar navigation to manage users, 
          servers, tickets, and other platform components.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <div 
            className="border rounded-lg px-4 py-2"
            style={{ 
              backgroundColor: 'rgba(75, 85, 99, 0.3)', 
              borderColor: 'rgba(75, 85, 99, 0.3)' 
            }}
          >
            <span className="text-sm" style={{ color: MT }}>
              <i className="fas fa-shield-alt mr-2" style={{ color: G }} />
              Pterodactyl Root Admin
            </span>
          </div>
          <div 
            className="border rounded-lg px-4 py-2"
            style={{ 
              backgroundColor: 'rgba(75, 85, 99, 0.3)', 
              borderColor: 'rgba(75, 85, 99, 0.3)' 
            }}
          >
            <span className="text-sm" style={{ color: MT }}>
              <i className="fas fa-key mr-2" style={{ color: '#3B82F6' }} />
              Full Access Granted
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}