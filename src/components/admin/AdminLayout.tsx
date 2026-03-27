'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  // Same styling as /admin/plans page
  const G = "#22C55E";
  const G15 = "rgba(34,197,94,0.15)";
  const G08 = "rgba(34,197,94,0.08)";
  const BD = "#1F2937";
  const BD2 = "#161e2e";
  const MT = "#9CA3AF";
  const BG = "#020617";

  const adminMenuItems = [
    {
      title: 'Dashboard',
      href: '/admin',
      icon: 'fas fa-tachometer-alt',
      description: 'Overview & Statistics'
    },
    {
      title: 'Plans Management',
      href: '/admin/plans',
      icon: 'fas fa-layer-group',
      description: 'Game Plans & Pricing',
      submenu: [
        { title: 'Game Plans', href: '/admin/plans/games', icon: 'fas fa-gamepad' },
        { title: 'Configurations', href: '/admin/plans/games/configurations', icon: 'fas fa-cogs' },
        { title: 'Locations', href: '/admin/plans/games/locations', icon: 'fas fa-map-marker-alt' },
        { title: 'Plan Types', href: '/admin/plans/games/plan-types', icon: 'fas fa-tags' }
      ]
    },
    {
      title: 'User Management',
      href: '/admin/users',
      icon: 'fas fa-users',
      description: 'Manage Users & Permissions'
    },
    {
      title: 'Games & Software',
      href: '/admin/games',
      icon: 'fas fa-gamepad',
      description: 'Game Configurations'
    },
    {
      title: 'Software Configs',
      href: '/admin/software',
      icon: 'fas fa-download',
      description: 'Software Management'
    },
    {
      title: 'Support Tickets',
      href: '/admin/tickets',
      icon: 'fas fa-headset',
      description: 'Customer Support'
    },
    {
      title: 'Invoices',
      href: '/admin/invoices',
      icon: 'fas fa-file-invoice-dollar',
      description: 'Billing & Payments'
    }
  ];

  const isActiveRoute = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    return pathname.startsWith(href);
  };

  return (
    <div style={{ backgroundColor: BG, minHeight: '100vh' }}>
      {/* Mobile Header */}
      <div className="lg:hidden bg-gray-900/50 backdrop-blur-sm border-b border-gray-700/50 px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Admin Panel</h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <i className={`fas ${sidebarOpen ? 'fa-times' : 'fa-bars'} text-xl`} />
        </button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 w-80 transition-transform duration-300 ease-in-out`}>
          <div 
            className="h-full overflow-y-auto border-r flex flex-col"
            style={{ 
              backgroundColor: BD2, 
              borderColor: 'rgba(75, 85, 99, 0.3)' 
            }}
          >
            {/* Sidebar Header */}
            <div className="p-6 border-b border-gray-700/50">
              <div className="flex items-center gap-3 mb-4">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: G15 }}
                >
                  <i className="fas fa-crown" style={{ color: G }} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Admin Panel</h2>
                  <p className="text-sm" style={{ color: MT }}>Nova Nodes</p>
                </div>
              </div>
              
              {/* User Info */}
              <div 
                className="p-3 rounded-xl border"
                style={{ 
                  backgroundColor: G08, 
                  borderColor: 'rgba(34, 197, 94, 0.2)' 
                }}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold"
                    style={{ backgroundColor: G, color: 'white' }}
                  >
                    {user?.name?.charAt(0).toUpperCase() || 'A'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {user?.name || 'Admin'}
                    </p>
                    <p className="text-xs truncate" style={{ color: MT }}>
                      {user?.email}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {adminMenuItems.map((item, index) => (
                <div key={index}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                      isActiveRoute(item.href)
                        ? 'text-white shadow-lg'
                        : 'text-gray-400 hover:text-white'
                    }`}
                    style={{
                      backgroundColor: isActiveRoute(item.href) ? G15 : 'transparent',
                      borderColor: isActiveRoute(item.href) ? 'rgba(34, 197, 94, 0.3)' : 'transparent',
                      border: isActiveRoute(item.href) ? '1px solid' : '1px solid transparent'
                    }}
                  >
                    <div 
                      className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                        isActiveRoute(item.href) ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'
                      }`}
                      style={{
                        backgroundColor: isActiveRoute(item.href) ? G : 'rgba(75, 85, 99, 0.3)'
                      }}
                    >
                      <i className={`${item.icon} text-sm`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.title}</p>
                      <p className="text-xs opacity-75 truncate">{item.description}</p>
                    </div>
                    {item.submenu && (
                      <i className="fas fa-chevron-right text-xs opacity-50" />
                    )}
                  </Link>

                  {/* Submenu */}
                  {item.submenu && isActiveRoute(item.href) && (
                    <div className="ml-4 mt-2 space-y-1">
                      {item.submenu.map((subItem, subIndex) => (
                        <Link
                          key={subIndex}
                          href={subItem.href}
                          className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 ${
                            pathname === subItem.href
                              ? 'text-white'
                              : 'text-gray-500 hover:text-gray-300'
                          }`}
                          style={{
                            backgroundColor: pathname === subItem.href ? G08 : 'transparent'
                          }}
                        >
                          <i className={`${subItem.icon} text-xs w-4`} />
                          <span className="text-sm">{subItem.title}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Sidebar Footer */}
            <div className="mt-auto p-4 border-t border-gray-700/50">
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-red-500/10 transition-all duration-200"
              >
                <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                  <i className="fas fa-sign-out-alt text-red-400 text-sm" />
                </div>
                <span className="font-medium">Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          {/* Mobile Overlay */}
          {sidebarOpen && (
            <div 
              className="lg:hidden fixed inset-0 bg-black/50 z-40"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          
          {/* Content */}
          <div className="min-h-screen" style={{ backgroundColor: BG }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}