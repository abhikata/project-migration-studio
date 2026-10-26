import React, { useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { Bell, X, ArrowRight, Sparkles, Brain, Clock, Droplets } from 'lucide-react';

interface NotificationToastProps {
  onNavigateTab: (tab: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ onNavigateTab }) => {
  const { activeToast, dismissToast } = useNotifications();
  const { isDark } = useTheme();

  useEffect(() => {
    if (!activeToast) return;
    const timer = setTimeout(() => {
      dismissToast();
    }, 7000);
    return () => clearTimeout(timer);
  }, [activeToast, dismissToast]);

  if (!activeToast) return null;

  const handleAction = () => {
    if (activeToast.actionTab) {
      onNavigateTab(activeToast.actionTab);
    }
    dismissToast();
  };

  return (
    <div className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm w-full animate-in slide-in-from-top-4 duration-300">
      <div
        className={`rounded-[12px] p-4 border transition-all duration-200 shadow-xl ${
          isDark
            ? 'bg-[#1F2429]/95 backdrop-blur-md border-[#2B323A] text-[#EAECEE]'
            : 'bg-white/95 backdrop-blur-md border-[#EFECE6] text-[#1A2129] shadow-[0_8px_30px_rgba(26,33,41,0.08)]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-8 h-8 rounded-[8px] border flex items-center justify-center shrink-0 mt-0.5 ${
                activeToast.category === 'hydration'
                  ? isDark
                    ? 'bg-[#1D2930] border-[#253D49] text-[#62A4C5]'
                    : 'bg-[#EDF5F9] border-[#D3E7F0] text-[#3B7B9E]'
                  : isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              {activeToast.category === 'hydration' ? (
                <Droplets className="w-4 h-4" />
              ) : activeToast.category === 'checkin' ? (
                <Sparkles className="w-4 h-4" />
              ) : activeToast.category === 'work' ? (
                <Brain className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-sans font-semibold tracking-wider uppercase ${
                    isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                  }`}
                >
                  Reminder
                </span>
                <span className="text-slate-400 text-xs">·</span>
                <span className="text-[10px] opacity-60 font-sans">{activeToast.timestamp}</span>
              </div>

              <h4 className="font-serif text-sm font-medium tracking-tight">
                {activeToast.title}
              </h4>

              <p className="text-xs font-sans opacity-75 leading-relaxed">
                {activeToast.body}
              </p>
            </div>
          </div>

          <button
            onClick={dismissToast}
            className="p-1 rounded-[6px] opacity-50 hover:opacity-100 transition cursor-pointer shrink-0"
            title="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Action button */}
        <div className="mt-3 pt-2.5 border-t border-inherit flex items-center justify-between">
          <span className="text-[10px] font-sans opacity-50">
            Simulated Push Alert
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={dismissToast}
              className="text-xs font-sans opacity-60 hover:opacity-100 px-2 py-1 cursor-pointer"
            >
              Later
            </button>
            <button
              onClick={handleAction}
              className={`text-xs font-sans font-medium px-3 py-1 rounded-[6px] transition flex items-center gap-1.5 cursor-pointer border ${
                isDark
                  ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                  : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
              }`}
            >
              <span>{activeToast.actionLabel || 'View'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
