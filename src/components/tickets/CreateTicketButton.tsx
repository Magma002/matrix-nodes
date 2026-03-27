'use client';

import Link from 'next/link';

interface CreateTicketButtonProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function CreateTicketButton({ 
  variant = 'primary', 
  size = 'md',
  className = '' 
}: CreateTicketButtonProps) {
  const baseClasses = 'inline-flex items-center font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all duration-300';
  
  const variantClasses = {
    primary: 'bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600 focus:ring-purple-500 shadow-lg hover:shadow-xl',
    secondary: 'bg-slate-700/50 text-white hover:bg-slate-700 focus:ring-slate-500 border border-slate-600/50',
    outline: 'border border-purple-500/50 text-purple-300 hover:bg-purple-500/10 focus:ring-purple-500 backdrop-blur-sm'
  };
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <Link
      href="/create-ticket"
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      <i className="fas fa-plus mr-2" />
      Create Ticket
    </Link>
  );
}