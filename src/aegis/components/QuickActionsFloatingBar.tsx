import React, { useState, useEffect } from 'react';
import { Dumbbell, Utensils, Wind, X, ChevronUp, Sliders } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface QuickActionsFloatingBarProps {
  onOpenWorkout: () => void;
  onOpenMeal: () => void;
  onOpenBreathingPacer: () => void;
}

export const QuickActionsFloatingBar: React.FC<QuickActionsFloatingBarProps> = ({
  onOpenWorkout,
  onOpenMeal,
  onOpenBreathingPacer,
}) => {
  const { isDark } = useTheme();
  const [isExpanded, setIsExpanded] = useState(true);

  // Keyboard shortcuts: W for Workout, M for Meal, B for Breathe
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        onOpenWorkout();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        onOpenMeal();
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        onOpenBreathingPacer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenWorkout, onOpenMeal, onOpenBreathingPacer]);

  return (
    <aside aria-label="Quick Actions" className="fixed bottom-24 right-4 sm:bottom-24 sm:right-6 z-40 flex flex-col items-end">
      {isExpanded ? (
        <div
          className={`rounded-[10px] p-2 border transition-all duration-200 flex items-center gap-1.5 backdrop-blur-md ${
            isDark
              ? 'bg-[#1F2429]/95 border-[#2B323A] text-[#EAECEE] shadow-2xl'
              : 'bg-white/95 border-[#EFECE6] text-[#1A2129] shadow-[0_4px_24px_rgba(26,33,41,0.06)]'
          }`}
        >
          {/* Label */}
          <div className="flex items-center gap-1.5 pl-2 pr-1.5 border-r border-inherit">
            <span className="text-[10px] font-sans font-semibold uppercase tracking-wider opacity-60 hidden md:inline">
              Actions
            </span>
          </div>

          {/* Action 1: Log Workout */}
          <button
            onClick={onOpenWorkout}
            title="Log Workout (Shortcut: W)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-xs font-sans font-medium border transition cursor-pointer ${
              isDark
                ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#61876E] text-[#EAECEE]'
                : 'bg-[#FBF9F6] border-[#EFECE6] hover:border-[#3C6255] text-[#1A2129]'
            }`}
          >
            <Dumbbell className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            <span>Workout</span>
            <span className="text-[9px] opacity-40 font-mono hidden sm:inline">[W]</span>
          </button>

          {/* Action 2: Log Meal */}
          <button
            onClick={onOpenMeal}
            title="Log Meal (Shortcut: M)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-xs font-sans font-medium border transition cursor-pointer ${
              isDark
                ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#61876E] text-[#EAECEE]'
                : 'bg-[#FBF9F6] border-[#EFECE6] hover:border-[#3C6255] text-[#1A2129]'
            }`}
          >
            <Utensils className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            <span>Meal</span>
            <span className="text-[9px] opacity-40 font-mono hidden sm:inline">[M]</span>
          </button>

          {/* Action 3: Breathing Pacer */}
          <button
            onClick={onOpenBreathingPacer}
            title="Start Resonance Breathing (Shortcut: B)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-xs font-sans font-medium border transition cursor-pointer ${
              isDark
                ? 'bg-[#243028] border-[#2E3D33] text-[#749C82] hover:border-[#61876E]'
                : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255] hover:border-[#3C6255]'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Breathe</span>
            <span className="text-[9px] opacity-60 font-mono hidden sm:inline">[B]</span>
          </button>

          {/* Collapse Button */}
          <button
            onClick={() => setIsExpanded(false)}
            title="Minimize"
            className="p-1 rounded-[6px] opacity-50 hover:opacity-100 transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsExpanded(true)}
          className={`rounded-[10px] px-3 py-2 border transition-all duration-200 flex items-center gap-2 text-xs font-sans font-medium cursor-pointer ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
              : 'bg-white border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255] shadow-[0_2px_12px_rgba(26,33,41,0.04)]'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]'}`} />
          <span>Quick Actions</span>
          <ChevronUp className="w-3.5 h-3.5 opacity-60" />
        </button>
      )}
    </aside>
  );
};
