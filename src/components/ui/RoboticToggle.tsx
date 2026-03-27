"use client";

import React from 'react';

interface RoboticToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}

const RoboticToggle: React.FC<RoboticToggleProps> = ({ checked, onChange, label }) => {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <button
          aria-pressed={checked}
          onClick={() => onChange(!checked)}
          className={`toggle-metal w-14 h-8 rounded-full p-1 transition-all ${checked ? 'bg-[linear-gradient(90deg,#003344,#001a2b)]' : 'bg-dark-800'}`}
        >
          <span
            className={`block w-6 h-6 bg-cyan-400 rounded-full shadow-glow-cyan transform transition-transform ${checked ? 'translate-x-6 bg-[var(--accent-cyan)]' : ''}`}
          />
        </button>
      </div>
      {label && <div className="text-sm text-gray-300">{label}</div>}
    </div>
  );
};

export default RoboticToggle;
