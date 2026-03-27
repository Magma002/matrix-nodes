'use client';

import React from 'react';
import { ConfigSliderProps } from '@/types';
import { cn } from '@/utils/cn';

const ConfigSlider: React.FC<ConfigSliderProps & { theme?: 'default' | 'minecraft' | 'vps' | 'web' | 'bot' }> = ({
    label,
    icon,
    value,
    min,
    max,
    step,
    unit = '',
    price,
    onChange,
    marks = [],
    theme = 'default',
}) => {
    // Theme colors for slider
    const themeColors = {
        minecraft: {
            primary: 'rgb(34 197 94)',
            secondary: 'rgb(16 185 129)',
            glow: 'rgba(34, 197, 94, 0.5)',
            text: 'text-green-400',
            icon: 'text-green-500',
        },
        vps: {
            primary: 'rgb(59 130 246)',
            secondary: 'rgb(6 182 212)',
            glow: 'rgba(59, 130, 246, 0.5)',
            text: 'text-blue-400',
            icon: 'text-blue-500',
        },
        web: {
            primary: 'rgb(147 51 234)',
            secondary: 'rgb(236 72 153)',
            glow: 'rgba(147, 51, 234, 0.5)',
            text: 'text-purple-400',
            icon: 'text-purple-500',
        },
        bot: {
            primary: 'rgb(251 146 60)',
            secondary: 'rgb(239 68 68)',
            glow: 'rgba(251, 146, 60, 0.5)',
            text: 'text-orange-400',
            icon: 'text-orange-500',
        },
        default: {
            primary: 'rgb(59 130 246)',
            secondary: 'rgb(139 92 246)',
            glow: 'rgba(59, 130, 246, 0.5)',
            text: 'text-primary-400',
            icon: 'text-primary-500',
        },
    };

    const colors = themeColors[theme] || themeColors.default;
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(parseInt(e.target.value));
    };

    const percentage = ((value - min) / (max - min)) * 100;

    const borderColor = theme === 'minecraft' ? 'hover:border-green-500/30' :
        theme === 'vps' ? 'hover:border-blue-500/30' :
            theme === 'web' ? 'hover:border-purple-500/30' :
                theme === 'bot' ? 'hover:border-orange-500/30' :
                    'hover:border-primary-500/30';

    return (
        <div className={`bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 sm:p-6 hover:bg-white/10 ${borderColor} transition-all duration-300`}>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 mb-4 sm:mb-6">
                <label className="flex items-center gap-2 sm:gap-3 text-white font-semibold text-sm sm:text-base">
                    <i className={cn(colors.icon, icon, "text-sm sm:text-base")} />
                    <span>
                        {label}: <span className={colors.text}>{value}{unit}</span>
                    </span>
                </label>
                <div className={`${colors.text} font-semibold text-sm sm:text-base`}>
                    +₹{price}/mo
                </div>
            </div>

            {/* Slider Container */}
            <div className="relative">
                {/* Custom Slider */}
                <div className="relative">
                    <input
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        value={value}
                        onChange={handleChange}
                        className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer slider-thumb touch-manipulation"
                        style={{
                            background: `linear-gradient(to right, ${colors.primary} 0%, ${colors.primary} ${percentage}%, rgba(255,255,255,0.1) ${percentage}%, rgba(255,255,255,0.1) 100%)`
                        }}
                    />
                </div>

                {/* Marks */}
                {marks.length > 0 && (
                    <div className="flex justify-between mt-2 px-1 sm:px-2">
                        {marks.map((mark, index) => (
                            <span
                                key={index}
                                className="text-xs text-gray-500 font-medium"
                            >
                                {mark}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          width: 24px;
          height: 24px;
          background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary});
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 0 10px ${colors.glow};
          transition: all 0.2s ease;
        }

        .slider-thumb::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 0 20px ${colors.glow.replace('0.5', '0.8')};
        }

        .slider-thumb::-moz-range-thumb {
          width: 24px;
          height: 24px;
          background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary});
          border-radius: 50%;
          cursor: pointer;
          border: none;
          box-shadow: 0 0 10px ${colors.glow};
        }

        @media (max-width: 768px) {
          .slider-thumb::-webkit-slider-thumb {
            width: 28px;
            height: 28px;
          }
          .slider-thumb::-moz-range-thumb {
            width: 28px;
            height: 28px;
          }
        }
      `
            }} />
        </div>
    );
};

export default ConfigSlider;