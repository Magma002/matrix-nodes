'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function TicketNavigation() {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'My Tickets',
      href: '/support',
      icon: 'fas fa-ticket-alt'
    },
    {
      name: 'Create Ticket',
      href: '/create-ticket',
      icon: 'fas fa-plus-circle'
    },
    {
      name: 'Demo',
      href: '/ticket-demo',
      icon: 'fas fa-flask'
    }
  ];

  return (
    <nav className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <i className="fas fa-headset text-purple-400" />
                Support Center
              </h1>
            </div>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-all duration-300 ${
                      isActive
                        ? 'border-purple-500 text-white'
                        : 'border-transparent text-gray-300 hover:border-purple-400 hover:text-white'
                    }`}
                  >
                    <i className={`${item.icon} mr-2`} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
          
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-sm text-gray-400 flex items-center gap-2">
                <i className="fas fa-heart text-red-400" />
                Need help? We're here for you!
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className="sm:hidden">
        <div className="pt-2 pb-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium transition-all duration-300 ${
                  isActive
                    ? 'bg-purple-500/20 border-purple-500 text-white'
                    : 'border-transparent text-gray-300 hover:bg-slate-700/50 hover:border-purple-400 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center">
                  <i className={`${item.icon} mr-2`} />
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}