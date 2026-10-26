import React, { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { Bell, Check, Sparkles, Brain, Clock, Volume2, VolumeX, Trash2, ArrowUpRight, Droplets } from 'lucide-react';

interface NotificationDropdownProps {
  onNavigateTab: (tab: string) => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onNavigateTab }) => {
  const {
    notifications,
    unreadCount,
    settings,
    updateSettings,
    markAllAsRead,
    clearAll,
    triggerCheckInAlert,
    triggerHydrationAlert,
    triggerWorkAlert,
    triggerBreakAlert,
  } = useNotifications();
  const { isDark } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen && unreadCount > 0) {
      markAllAsRead();
    }
  };

  const handleNotificationClick = (actionTab?: string) => {
    if (actionTab) {
      onNavigateTab(actionTab);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={handleOpen}
        className={`relative p-2 rounded-[8px] border transition cursor-pointer flex items-center justify-center ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:border-[#61876E]'
            : 'bg-white border-[#EFECE6] text-slate-700 hover:border-[#3C6255] shadow-xs'
        }`}
        title="Notifications & Check-in Reminders"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4 text-inherit" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#3C6255] dark:bg-[#61876E] text-white text-[9px] font-mono font-bold flex items-center justify-center shadow-xs">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div
          className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-[12px] border shadow-2xl z-50 p-4 space-y-4 animate-in fade-in duration-150 ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
              : 'bg-white border-[#EFECE6] text-[#1A2129]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-inherit">
            <div className="flex items-center gap-2">
              <Bell className={`w-4 h-4 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <h3 className="font-serif text-sm font-medium tracking-tight">Reminders & Alerts</h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                className="p-1 rounded-[4px] opacity-60 hover:opacity-100 transition cursor-pointer"
                title={settings.soundEnabled ? 'Mute alert chime' : 'Enable alert chime'}
              >
                {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>

              {notifications.length > 0 && (
                <button
                  onClick={clearAll}
                  className="p-1 rounded-[4px] opacity-50 hover:opacity-100 hover:text-rose-500 transition cursor-pointer"
                  title="Clear all notifications"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Simulated Push Alert Demo Triggers */}
          <div
            className={`p-3 rounded-[8px] border space-y-2 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-sans font-semibold uppercase opacity-60 tracking-wider">
                Simulate Push Alert
              </span>
              <span className="text-[10px] opacity-50 font-sans">Tap to test</span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={triggerCheckInAlert}
                className={`px-1.5 py-1.5 rounded-[6px] border text-[10px] font-sans font-medium transition cursor-pointer flex flex-col items-center gap-1 ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] hover:border-[#61876E] text-slate-200'
                    : 'bg-white border-[#EFECE6] hover:border-[#3C6255] text-slate-800'
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span>Check-in</span>
              </button>

              <button
                type="button"
                onClick={triggerHydrationAlert}
                className={`px-1.5 py-1.5 rounded-[6px] border text-[10px] font-sans font-medium transition cursor-pointer flex flex-col items-center gap-1 ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] hover:border-[#62A4C5] text-slate-200'
                    : 'bg-white border-[#EFECE6] hover:border-[#3B7B9E] text-slate-800'
                }`}
              >
                <Droplets className={`w-3.5 h-3.5 ${isDark ? 'text-[#62A4C5]' : 'text-[#3B7B9E]'}`} />
                <span>Hydration</span>
              </button>

              <button
                type="button"
                onClick={triggerWorkAlert}
                className={`px-1.5 py-1.5 rounded-[6px] border text-[10px] font-sans font-medium transition cursor-pointer flex flex-col items-center gap-1 ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] hover:border-[#61876E] text-slate-200'
                    : 'bg-white border-[#EFECE6] hover:border-[#3C6255] text-slate-800'
                }`}
              >
                <Brain className={`w-3.5 h-3.5 ${isDark ? 'text-[#7098B2]' : 'text-[#365A73]'}`} />
                <span>Focus</span>
              </button>

              <button
                type="button"
                onClick={triggerBreakAlert}
                className={`px-1.5 py-1.5 rounded-[6px] border text-[10px] font-sans font-medium transition cursor-pointer flex flex-col items-center gap-1 ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] hover:border-[#61876E] text-slate-200'
                    : 'bg-white border-[#EFECE6] hover:border-[#3C6255] text-slate-800'
                }`}
              >
                <Clock className={`w-3.5 h-3.5 ${isDark ? 'text-[#C4A462]' : 'text-[#7A5F26]'}`} />
                <span>Break</span>
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {notifications.length === 0 ? (
              <div className="text-center py-6 opacity-50 text-xs font-sans">
                No new notifications. You're all caught up!
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n.actionTab)}
                  className={`p-2.5 rounded-[8px] border transition cursor-pointer space-y-1 ${
                    !n.read
                      ? isDark
                        ? 'bg-[#243028]/60 border-[#2E3D33]'
                        : 'bg-[#EBF1EE]/60 border-[#DCE5E0]'
                      : isDark
                      ? 'bg-[#161A1D] border-[#2B323A] opacity-75'
                      : 'bg-[#FBF9F6] border-[#EFECE6] opacity-80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-serif text-xs font-medium tracking-tight">
                      {n.title}
                    </span>
                    <span className="text-[10px] opacity-50 font-mono shrink-0">
                      {n.timestamp}
                    </span>
                  </div>

                  <p className="text-[11px] font-sans opacity-70 leading-relaxed">
                    {n.body}
                  </p>

                  {n.actionLabel && (
                    <div className="flex justify-end pt-0.5">
                      <span className={`text-[10px] font-sans font-medium flex items-center gap-1 ${
                        isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                      }`}>
                        <span>{n.actionLabel}</span>
                        <ArrowUpRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer Settings Row */}
          <div className="pt-2 border-t border-inherit flex items-center justify-between text-xs font-sans opacity-70">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 opacity-60" />
              <span>Interval: 1 alert per hour</span>
            </div>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => updateSettings({ enabled: e.target.checked })}
                className="w-3.5 h-3.5 accent-[#3C6255] dark:accent-[#61876E] cursor-pointer"
              />
              <span className="text-[11px]">Active</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
