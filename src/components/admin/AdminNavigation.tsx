'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  name: string;
  href: string;
  icon: string;
  description: string;
}

export default function AdminNavigation() {
  const pathname = usePathname();

  const navItems: NavItem[] = [
    {
      name: 'Tickets',
      href: '/admin/tickets',
      icon: 'fas fa-headset',
      description: 'Manage support tickets'
    },
    {
      name: 'Invoices',
      href: '/admin/invoices',
      icon: 'fas fa-file-invoice-dollar',
      description: 'Track payments and billing'
    },
    {
      name: 'Software Config',
      href: '/admin/software',
      icon: 'fas fa-code',
      description: 'Manage bot hosting software'
    },
    {
      name: 'Plans Management',
      href: '/admin/plans',
      icon: 'fas fa-tags',
      description: 'Manage VPS and Web Hosting plans'
    },
    {
      name: 'User Management',
      href: '/admin/users',
      icon: 'fas fa-users',
      description: 'View and manage all users'
    }
  ];

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6 mb-6">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <i className="fas fa-cog text-purple-400" />
        Admin Panel
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`p-4 rounded-lg border transition-all duration-300 flex items-center gap-4 ${isActive
                ? 'bg-purple-500/20 border-purple-500/30 text-purple-300'
                : 'bg-slate-700/30 border-slate-600/30 text-gray-300 hover:bg-slate-700/50 hover:border-slate-600/50 hover:text-white'
                }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isActive
                ? 'bg-purple-500/30'
                : 'bg-slate-600/30'
                }`}>
                <i className={`${item.icon} text-lg`} />
              </div>

              <div>
                <h3 className="font-medium">{item.name}</h3>
                <p className="text-sm opacity-75">{item.description}</p>
              </div>

              <div className="ml-auto">
                <i className="fas fa-chevron-right text-sm opacity-50" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
