import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { AppNotification } from '../types';

interface NotificationSettings {
  enabled: boolean;
  checkInAlertTime: string; // e.g. "18:00"
  workReminders: boolean;
  eveningDowntimeReminder: boolean;
  soundEnabled: boolean;
  hourlyReminders: boolean;
  intervalMinutes: number; // 60 minutes
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  activeToast: AppNotification | null;
  settings: NotificationSettings;
  sendNotification: (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  dismissToast: () => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  updateSettings: (newSettings: Partial<NotificationSettings>) => void;
  triggerCheckInAlert: () => void;
  triggerHydrationAlert: () => void;
  triggerWorkAlert: () => void;
  triggerBreakAlert: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: '1-Minute Mindful Check-in',
    body: 'How are your energy and stress holding up? Take 60 seconds to calibrate your balance.',
    category: 'checkin',
    timestamp: '10 min ago',
    read: false,
    actionTab: 'checkin',
    actionLabel: 'Check In',
  },
  {
    id: 'notif-2',
    title: 'Focus Block: Deep Work',
    body: 'Scheduled 45-minute focus period. Keep tasks single-threaded to protect your energy.',
    category: 'work',
    timestamp: '1 hour ago',
    read: true,
    actionTab: 'schedule',
    actionLabel: 'View Schedule',
  },
  {
    id: 'notif-3',
    title: 'Hydration Check',
    body: 'Drink 8–16 oz of water to maintain blood plasma volume, muscle power, and cognitive focus.',
    category: 'hydration',
    timestamp: '2 hours ago',
    read: true,
    actionTab: 'food',
    actionLabel: 'Log Water',
  },
];

// Play gentle web audio chime (solfeggio tone)
const playGentleChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 1.2);
  } catch {
    // Audio context may be restricted before user gesture
  }
};

export const NotificationProvider: React.FC<{ children: React.ReactNode; onNavigateTab?: (tab: string) => void }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem('aegis_notifications');
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [settings, setSettings] = useState<NotificationSettings>(() => {
    try {
      const saved = localStorage.getItem('aegis_notification_settings');
      return saved
        ? JSON.parse(saved)
        : {
            enabled: true,
            checkInAlertTime: '18:30',
            workReminders: true,
            eveningDowntimeReminder: true,
            soundEnabled: true,
            hourlyReminders: true,
            intervalMinutes: 60,
          };
    } catch {
      return {
        enabled: true,
        checkInAlertTime: '18:30',
        workReminders: true,
        eveningDowntimeReminder: true,
        soundEnabled: true,
        hourlyReminders: true,
        intervalMinutes: 60,
      };
    }
  });

  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);
  const reminderIndexRef = useRef<number>(0);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('aegis_notifications', JSON.stringify(notifications));
    } catch {
      // ignore
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem('aegis_notification_settings', JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const sendNotification = (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    if (!settings.enabled) return;

    const newNotif: AppNotification = {
      ...notif,
      id: 'notif-' + Date.now(),
      timestamp: 'Just now',
      read: false,
    };

    setNotifications((prev) => [newNotif, ...prev]);
    setActiveToast(newNotif);

    // Save timestamp of this notification so we don't spam
    try {
      localStorage.setItem('aegis_last_notif_time', String(Date.now()));
    } catch {
      // ignore
    }

    if (settings.soundEnabled) {
      playGentleChime();
    }

    // Attempt browser notification if supported
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(newNotif.title, {
          body: newNotif.body,
          icon: '/favicon.ico',
        });
      } catch {
        // ignore
      }
    }
  };

  const dismissToast = () => {
    setActiveToast(null);
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const updateSettings = (newSettings: Partial<NotificationSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const triggerCheckInAlert = () => {
    sendNotification({
      title: '1-Minute Mindful Check-in',
      body: 'Take 60 seconds to calibrate stress, body tension, and mental load before fatigue sets in.',
      category: 'checkin',
      actionTab: 'checkin',
      actionLabel: 'Check In Now',
    });
  };

  const triggerHydrationAlert = () => {
    sendNotification({
      title: 'Hourly Hydration Check',
      body: 'Drink a glass of water (8 oz / 250 mL) to sustain cognitive endurance, blood flow, and cellular hydration.',
      category: 'hydration',
      actionTab: 'food',
      actionLabel: 'Log Water',
    });
  };

  const triggerWorkAlert = () => {
    sendNotification({
      title: 'Scheduled Deep Work Block',
      body: 'Time for your 45-minute focus session. Keep tasks single-threaded to protect your mental energy.',
      category: 'work',
      actionTab: 'schedule',
      actionLabel: 'View Schedule',
    });
  };

  const triggerBreakAlert = () => {
    sendNotification({
      title: 'Posture & Screen Pause',
      body: 'Unclench your jaw, drop your shoulders, and look at an object 20 feet away for 20 seconds.',
      category: 'habit',
      actionTab: 'checkin',
      actionLabel: 'Relax Now',
    });
  };

  // Hourly simulated push notification scheduler (exactly 1 notification every 60 minutes)
  useEffect(() => {
    if (!settings.enabled || !settings.hourlyReminders) return;

    const intervalMs = (settings.intervalMinutes || 60) * 60 * 1000;

    // Check when the last notification was sent
    const getLastSentTime = (): number => {
      try {
        return Number(localStorage.getItem('aegis_last_notif_time') || '0');
      } catch {
        return 0;
      }
    };

    const runHourlyCheck = () => {
      const lastSent = getLastSentTime();
      const elapsed = Date.now() - lastSent;

      // If at least one full hour has passed since the last notification
      if (elapsed >= intervalMs) {
        // Rotate through healthy reminder topics:
        // 0: Check-in, 1: Hydration, 2: Screen/Posture Pause, 3: Work block
        const step = reminderIndexRef.current % 4;
        reminderIndexRef.current += 1;

        if (step === 0) {
          triggerCheckInAlert();
        } else if (step === 1) {
          triggerHydrationAlert();
        } else if (step === 2) {
          triggerBreakAlert();
        } else {
          if (settings.workReminders) {
            triggerWorkAlert();
          } else {
            triggerHydrationAlert();
          }
        }
      }
    };

    // Calculate how much time remains until the next hour mark
    const lastSent = getLastSentTime();
    const elapsed = Date.now() - lastSent;
    const initialDelay = lastSent === 0 ? intervalMs : Math.max(60000, intervalMs - elapsed);

    // Schedule the next alert after the remaining delay, then interval every hour
    const timer = setTimeout(() => {
      runHourlyCheck();
      const interval = setInterval(runHourlyCheck, intervalMs);
      return () => clearInterval(interval);
    }, initialDelay);

    return () => clearTimeout(timer);
  }, [settings.enabled, settings.hourlyReminders, settings.intervalMinutes, settings.workReminders]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        activeToast,
        settings,
        sendNotification,
        dismissToast,
        markAllAsRead,
        clearAll,
        updateSettings,
        triggerCheckInAlert,
        triggerHydrationAlert,
        triggerWorkAlert,
        triggerBreakAlert,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
