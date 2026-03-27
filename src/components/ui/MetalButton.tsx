"use client";

import React from 'react';

interface MetalButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline';
}

const MetalButton: React.FC<MetalButtonProps> = ({ variant = 'primary', children, className = '', ...props }) => {
  const base = 'relative inline-flex items-center px-6 py-3 rounded-lg text-sm font-semibold transition-transform';

  if (variant === 'primary') {
    return (
      <button
        {...props}
        className={`${base} bg-gradient-to-b from-[#0b0f14] to-[#0b1116] border border-white/6 shadow-metal-inset hover:scale-[1.01] ${className}`}
      >
        {children}
        <span className="absolute inset-0 pointer-events-none overflow-hidden">
          <span className="block absolute left-[-50%] top-0 w-1/2 h-full bg-gradient-to-r from-transparent to-white/20 opacity-10 animate-sheen" />
        </span>
      </button>
    );
  }

  return (
    <button
      {...props}
      className={`${base} bg-transparent border border-white/20 text-white hover:bg-white/5 ${className}`}
    >
      {children}
    </button>
  );
};

export default MetalButton;
