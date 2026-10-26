import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { theme, isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label={`Switch to ${isDark ? 'Warm Linen light mode' : 'Midnight Slate dark mode'}`}
      title={`Active: ${isDark ? 'Midnight Slate (Dark)' : 'Warm Linen (Light)'} · Click to toggle`}
      className={`relative inline-flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] transition-all duration-200 border text-xs font-medium cursor-pointer focus:outline-none focus:ring-1 ${
        isDark
          ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] hover:border-[#3E4752] focus:ring-[#61876E]/50'
          : 'bg-white border-[#EFECE6] text-[#1A2129] hover:border-[#DDD7CD] shadow-[0_1px_3px_rgba(26,33,41,0.04)] focus:ring-[#3C6255]/50'
      }`}
    >
      <div className="flex items-center gap-1.5">
        <span
          className={`flex items-center justify-center w-5 h-5 rounded-[6px] transition-all duration-200 ${
            !isDark
              ? 'bg-[#EBF1EE] text-[#3C6255]'
              : 'text-[#9BA6B2]'
          }`}
        >
          <Sun className="w-3.5 h-3.5 stroke-[2]" />
        </span>
        <span
          className={`flex items-center justify-center w-5 h-5 rounded-[6px] transition-all duration-200 ${
            isDark
              ? 'bg-[#2A342E] text-[#61876E]'
              : 'text-[#8A95A0]'
          }`}
        >
          <Moon className="w-3.5 h-3.5 stroke-[2]" />
        </span>
      </div>

      {!compact && (
        <span className="hidden sm:inline font-sans tracking-tight text-[11px] font-medium opacity-90 pl-0.5">
          {isDark ? 'Midnight Slate' : 'Warm Linen'}
        </span>
      )}
    </button>
  );
};
