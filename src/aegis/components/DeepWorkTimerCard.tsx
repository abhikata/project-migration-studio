import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Shield,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Brain,
  Coffee,
  Volume2,
  ExternalLink,
  ChevronRight,
  Sliders,
  Flame,
  Info,
} from 'lucide-react';

interface DeepWorkTimerCardProps {
  prs: number; // Laurent et al. (2011) Perceived Recovery Status (1-10)
  onFocusSessionComplete?: (durationMinutes: number) => void;
}

type CognitiveIntensity = 'light' | 'moderate' | 'heavy';
type TimerMode = 'work' | 'break';

interface DistractionApp {
  id: string;
  name: string;
  category: 'social' | 'video' | 'gaming';
  defaultBlocked: boolean;
  domain: string;
}

const DISTRACTION_APPS: DistractionApp[] = [
  { id: 'instagram', name: 'Instagram', category: 'social', defaultBlocked: true, domain: 'instagram.com' },
  { id: 'tiktok', name: 'TikTok', category: 'video', defaultBlocked: true, domain: 'tiktok.com' },
  { id: 'youtube', name: 'YouTube', category: 'video', defaultBlocked: true, domain: 'youtube.com' },
  { id: 'reddit', name: 'Reddit', category: 'social', defaultBlocked: true, domain: 'reddit.com' },
  { id: 'twitter', name: 'X / Twitter', category: 'social', defaultBlocked: true, domain: 'x.com' },
  { id: 'discord', name: 'Discord', category: 'social', defaultBlocked: false, domain: 'discord.com' },
  { id: 'netflix', name: 'Netflix', category: 'video', defaultBlocked: true, domain: 'netflix.com' },
  { id: 'twitch', name: 'Twitch', category: 'video', defaultBlocked: false, domain: 'twitch.tv' },
];

export const DeepWorkTimerCard: React.FC<DeepWorkTimerCardProps> = ({
  prs,
  onFocusSessionComplete,
}) => {
  const { isDark } = useTheme();

  // Cognitive load intensity
  const [intensity, setIntensity] = useState<CognitiveIntensity>('moderate');

  // PRS-based pacing calculation (Laurent et al. 2011 recovery status)
  // Higher PRS = greater prefrontal cortex stamina, longer focus blocks
  // Lower PRS = depleted executive reserve, shorter blocks with longer restorative breaks
  const getPacingRecommendations = (prsScore: number, load: CognitiveIntensity) => {
    let baseWork = 45;
    let baseBreak = 10;
    let rationale = '';

    if (prsScore >= 7.5) {
      // High Recovery
      baseWork = load === 'heavy' ? 50 : load === 'moderate' ? 55 : 60;
      baseBreak = load === 'heavy' ? 12 : 10;
      rationale = 'Optimal autonomic tone (PRS ≥ 7.5). Executive control network is primed for deep flow.';
    } else if (prsScore >= 5.5) {
      // Moderate Recovery
      baseWork = load === 'heavy' ? 35 : load === 'moderate' ? 40 : 45;
      baseBreak = load === 'heavy' ? 12 : 10;
      rationale = 'Functional strain (PRS 5.5–7.4). Pacing work to 40m preserves evening mental reserve.';
    } else {
      // Low Recovery / High Strain
      baseWork = load === 'heavy' ? 25 : load === 'moderate' ? 30 : 35;
      baseBreak = 12;
      rationale = 'Sympathetic fatigue (PRS < 5.5). Short 25m sprints with vagal breath breaks prevent burnout.';
    }

    return { workMinutes: baseWork, breakMinutes: baseBreak, rationale };
  };

  const pacing = getPacingRecommendations(prs, intensity);

  // Timer states
  const [mode, setMode] = useState<TimerMode>('work');
  const [workMinutes, setWorkMinutes] = useState<number>(pacing.workMinutes);
  const [breakMinutes, setBreakMinutes] = useState<number>(pacing.breakMinutes);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(pacing.workMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [showBlockerModal, setShowBlockerModal] = useState<boolean>(false);
  const [showTechnicalExplainer, setShowTechnicalExplainer] = useState<boolean>(false);
  const [interceptActive, setInterceptActive] = useState<string | null>(null);

  // Distraction Blocklist
  const [blocklist, setBlocklist] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('aegis_focus_blocklist');
      if (saved) return JSON.parse(saved);
      const initial: Record<string, boolean> = {};
      DISTRACTION_APPS.forEach((app) => {
        initial[app.id] = app.defaultBlocked;
      });
      return initial;
    } catch {
      return { instagram: true, tiktok: true, youtube: true, reddit: true, twitter: true, netflix: true };
    }
  });

  // Keep recommended durations in sync when PRS or intensity changes if timer is stopped
  useEffect(() => {
    if (!isRunning) {
      setWorkMinutes(pacing.workMinutes);
      setBreakMinutes(pacing.breakMinutes);
      setSecondsRemaining(mode === 'work' ? pacing.workMinutes * 60 : pacing.breakMinutes * 60);
    }
  }, [prs, intensity]);

  // Save blocklist
  useEffect(() => {
    try {
      localStorage.setItem('aegis_focus_blocklist', JSON.stringify(blocklist));
    } catch {
      // ignore
    }
  }, [blocklist]);

  // Web Audio chime for timer finish
  const playFocusChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(mode === 'work' ? 528 : 432, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch {
      // Audio context restricted
    }
  };

  // Timer countdown loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && secondsRemaining === 0) {
      playFocusChime();
      setIsRunning(false);
      if (mode === 'work') {
        if (onFocusSessionComplete) {
          onFocusSessionComplete(workMinutes);
        }
        // Switch to break
        setMode('break');
        setSecondsRemaining(breakMinutes * 60);
      } else {
        // Switch back to work
        setMode('work');
        setSecondsRemaining(workMinutes * 60);
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, secondsRemaining, mode, workMinutes, breakMinutes]);

  // Tab change detection during active focus (simulates Focus Shield Intercept)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isRunning && mode === 'work') {
        // When user switches tabs while timer is running, log or notify
        try {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('🛡️ Focus Shield Active', {
              body: `${Math.ceil(secondsRemaining / 60)}m left in your Deep Work session. Return to protect your flow state!`,
              icon: '/favicon.ico',
            });
          }
        } catch {
          // ignore
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isRunning, mode, secondsRemaining]);

  const toggleAppBlock = (appId: string) => {
    setBlocklist((prev) => ({
      ...prev,
      [appId]: !prev[appId],
    }));
  };

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsRemaining(mode === 'work' ? workMinutes * 60 : breakMinutes * 60);
  };

  const handleSwitchMode = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsRemaining(newMode === 'work' ? workMinutes * 60 : breakMinutes * 60);
  };

  // Time format
  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const totalCurrentSeconds = mode === 'work' ? workMinutes * 60 : breakMinutes * 60;
  const progressRatio = totalCurrentSeconds > 0 ? (totalCurrentSeconds - secondsRemaining) / totalCurrentSeconds : 0;

  // SVG ring math
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progressRatio * circumference;

  const blockedAppsList = DISTRACTION_APPS.filter((a) => blocklist[a.id]);

  return (
    <div
      className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 space-y-6 ${
        isDark
          ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
          : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-inherit">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Cognitive Ergonomics & Flow
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-xs font-sans opacity-60">Laurent PRS Pacing</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-normal tracking-tight flex items-center gap-2">
            <Brain className={`w-5 h-5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            <span>Deep Work Pomodoro & Focus Shield</span>
          </h2>
          <p className="text-xs font-sans opacity-70 leading-relaxed max-w-xl">
            Tuned to your **Daily Balance Score (PRS {prs}/10)**. Schedules work intervals that maximize prefrontal focus without inducing attention fatigue.
          </p>
        </div>

        {/* PRS Badge Indicator */}
        <div
          className={`flex items-center gap-3 px-3.5 py-2 rounded-[8px] border text-xs font-sans shrink-0 ${
            prs >= 7.5
              ? isDark ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]' : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
              : prs >= 5.5
              ? isDark ? 'bg-[#2E2B24] text-[#C4A462] border-[#3E382A]' : 'bg-[#FAF5EC] text-[#7A5F26] border-[#EBDDC5]'
              : isDark ? 'bg-[#312524] text-[#D88D7F] border-[#422F2D]' : 'bg-[#FBF0EE] text-[#8C4638] border-[#F2DCD7]'
          }`}
        >
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-wider opacity-60">Current PRS</span>
            <span className="font-serif text-sm font-medium">{prs} / 10</span>
          </div>
          <div className="h-6 w-px bg-current opacity-20" />
          <span className="text-[11px] font-medium max-w-[120px] leading-tight">
            {prs >= 7.5 ? 'Full Flow Mode' : prs >= 5.5 ? 'Paced 40m Focus' : 'Short 25m Sprints'}
          </span>
        </div>
      </div>

      {/* Mode Switcher & Cognitive Intensity Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Work vs Break Mode */}
        <div
          className={`inline-flex items-center p-1 rounded-[8px] border text-xs font-sans ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSwitchMode('work')}
            className={`px-3 py-1.5 rounded-[6px] transition cursor-pointer font-medium flex items-center gap-1.5 ${
              mode === 'work'
                ? isDark
                  ? 'bg-[#1F2429] text-[#749C82] shadow-sm'
                  : 'bg-white text-[#3C6255] shadow-sm'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Focus Block ({workMinutes}m)</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('break')}
            className={`px-3 py-1.5 rounded-[6px] transition cursor-pointer font-medium flex items-center gap-1.5 ${
              mode === 'break'
                ? isDark
                  ? 'bg-[#1F2429] text-[#62A4C5] shadow-sm'
                  : 'bg-white text-[#3B7B9E] shadow-sm'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>Recovery Break ({breakMinutes}m)</span>
          </button>
        </div>

        {/* Cognitive Load Intensity Selector */}
        <div className="flex items-center gap-2 text-xs font-sans">
          <span className="opacity-60 text-[11px]">Cognitive Load:</span>
          {(['light', 'moderate', 'heavy'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setIntensity(lvl)}
              className={`px-2.5 py-1 rounded-[6px] border capitalize transition cursor-pointer text-[11px] ${
                intensity === lvl
                  ? isDark
                    ? 'bg-[#243028] text-[#749C82] border-[#2E3D33] font-medium'
                    : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] font-medium'
                  : isDark
                  ? 'bg-[#161A1D] border-[#2B323A] text-slate-400 hover:text-white'
                  : 'bg-[#FAF8F5] border-[#EAE6DE] text-slate-600 hover:text-black'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Main Timer Display & Focus Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        
        {/* Left: Circular Countdown Gauge */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-2">
          <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
            {/* SVG Progress Ring */}
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                className={isDark ? 'stroke-[#232930]' : 'stroke-[#EAE6DE]'}
                strokeWidth={strokeWidth}
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                className={`transition-all duration-500 ease-linear ${
                  mode === 'work'
                    ? isDark ? 'stroke-[#61876E]' : 'stroke-[#3C6255]'
                    : isDark ? 'stroke-[#62A4C5]' : 'stroke-[#3B7B9E]'
                }`}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            {/* Inner Timer Details */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-1">
              <span className="text-[10px] font-sans uppercase tracking-widest opacity-60">
                {mode === 'work' ? 'Deep Focus' : 'Restorative Reset'}
              </span>
              <div className="font-mono text-4xl sm:text-5xl font-light tracking-tight">
                {timeFormatted}
              </div>
              <span className="text-[10px] font-sans opacity-60">
                {isRunning ? (mode === 'work' ? 'Flow State Protected' : 'Parasympathetic Recovery') : 'Ready to begin'}
              </span>
            </div>
          </div>

          {/* Action Buttons: Play/Pause, Reset */}
          <div className="flex items-center gap-3 mt-4">
            <button
              type="button"
              onClick={handleStartPause}
              className={`px-5 py-2 rounded-[8px] border text-xs font-sans font-medium flex items-center gap-2 transition cursor-pointer shadow-sm ${
                isRunning
                  ? isDark
                    ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462] hover:bg-[#383328]'
                    : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26] hover:bg-[#F2E8D8]'
                  : isDark
                  ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                  : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
              }`}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isRunning ? 'Pause Timer' : 'Start Focus Block'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className={`p-2 rounded-[8px] border opacity-60 hover:opacity-100 transition cursor-pointer ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
              }`}
              title="Reset Timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Rationale & Focus Shield Distraction Blocker */}
        <div className="md:col-span-7 space-y-4">
          
          {/* Scientific Pacing Rationale */}
          <div
            className={`p-4 rounded-[10px] border space-y-1.5 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-serif font-medium">
              <span className={isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}>
                Neuroscience & PRS Rationale
              </span>
              <span className="text-[11px] font-sans opacity-50">
                {intensity.toUpperCase()} COGNITIVE LOAD
              </span>
            </div>
            <p className="text-xs font-sans opacity-80 leading-relaxed">
              {pacing.rationale} At current recovery, sessions beyond {workMinutes} minutes create steep attention residue (Leroy, 2009) and spike somatic stress.
            </p>
          </div>

          {/* Focus Shield (Distraction App Locker) Card */}
          <div
            className={`p-4 rounded-[10px] border space-y-3 ${
              isRunning && mode === 'work'
                ? isDark
                  ? 'bg-[#1D2930] border-[#253D49]'
                  : 'bg-[#EDF5F9] border-[#D3E7F0]'
                : isDark
                ? 'bg-[#161A1D] border-[#2B323A]'
                : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <div className="flex items-start sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Shield className={`w-4 h-4 ${isRunning && mode === 'work' ? 'text-[#62A4C5]' : 'opacity-60'}`} />
                <h4 className="font-serif text-sm font-medium tracking-tight">
                  Focus Shield: Distraction App Blocker
                </h4>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-sans font-semibold uppercase px-2 py-0.5 rounded-[4px] border ${
                    isRunning && mode === 'work'
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'opacity-50 border-inherit'
                  }`}
                >
                  {isRunning && mode === 'work' ? 'Shield Armed' : 'Standby'}
                </span>

                <button
                  type="button"
                  onClick={() => setShowTechnicalExplainer(!showTechnicalExplainer)}
                  className="opacity-50 hover:opacity-100 p-0.5"
                  title="How app locking works (Web vs OS Screen Time)"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-xs font-sans opacity-70 leading-relaxed">
              Choose which dopamine-triggering apps to restrict during focus blocks. Protects your prefrontal cortex from context switching.
            </p>

            {/* App Toggle Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {DISTRACTION_APPS.map((app) => {
                const isBlocked = Boolean(blocklist[app.id]);
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => toggleAppBlock(app.id)}
                    className={`px-2.5 py-1 rounded-[6px] border text-xs font-sans transition cursor-pointer flex items-center gap-1.5 ${
                      isBlocked
                        ? isDark
                          ? 'bg-[#2E2B24] text-[#C4A462] border-[#3E382A] font-medium'
                          : 'bg-[#FAF5EC] text-[#7A5F26] border-[#EBDDC5] font-medium'
                        : 'opacity-40 hover:opacity-75 border-inherit'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isBlocked ? 'bg-amber-500' : 'bg-slate-400'
                      }`}
                    />
                    <span>{app.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Test Distraction Intercept Demo Trigger */}
            <div className="pt-2 border-t border-inherit flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-sans">
              <span className="text-[11px] opacity-60">
                {blockedAppsList.length} of {DISTRACTION_APPS.length} apps restricted
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInterceptActive(blockedAppsList[0]?.name || 'Instagram')}
                  className="text-[11px] opacity-70 hover:opacity-100 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>Test Shield Intercept</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Reality Explainer (Web Sandboxing vs Native OS Screen Time) */}
      {showTechnicalExplainer && (
        <div
          className={`p-4 rounded-[10px] border space-y-2.5 animate-in fade-in text-xs font-sans leading-relaxed ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-serif font-medium text-sm flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              <span>How Distraction Blocking Works (Technical Architecture)</span>
            </span>
            <button
              type="button"
              onClick={() => setShowTechnicalExplainer(false)}
              className="opacity-50 hover:opacity-100 text-xs"
            >
              Close
            </button>
          </div>

          <p className="opacity-80">
            <strong>Can a browser app lock native phone apps like Instagram or TikTok?</strong>
            <br />
            Standard web browsers run in a strict security sandbox and cannot directly kill or lock third-party native smartphone applications without OS-level MDM permissions (such as Apple’s <em>FamilyControls</em> / <em>ManagedSettings</em> Framework on iOS or <em>DevicePolicyManager</em> on Android).
          </p>

          <div className="p-3 rounded-[6px] border border-inherit space-y-1.5 opacity-90">
            <p className="font-semibold text-[11px]">How Aegis Athlete enforces focus right now:</p>
            <ul className="list-disc pl-4 space-y-1 text-[11px]">
              <li><strong>Tab-Switch Interception:</strong> Monitors browser blur/visibility to intercept tab-hopping away from your deep work session.</li>
              <li><strong>Pre-Commitment Barrier:</strong> Selecting your restricted apps primes executive commitment and creates psychological friction before opening social media.</li>
              <li><strong>iOS / Android Screen Time Bridge:</strong> You can enable Apple Screen Time (Downtime & App Limits) or Android Digital Wellbeing to match this exact {workMinutes}-minute schedule.</li>
            </ul>
          </div>
        </div>
      )}

      {/* Intercept Modal Simulation */}
      {interceptActive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div
            className={`max-w-md w-full p-6 rounded-[12px] border shadow-2xl space-y-4 animate-in zoom-in-95 ${
              isDark ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]' : 'bg-white border-[#EFECE6] text-[#1A2129]'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-inherit">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-500" />
                <h3 className="font-serif text-base font-medium">Focus Shield Active</h3>
              </div>
              <span className="text-xs font-mono opacity-50">{timeFormatted} left</span>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-sans leading-relaxed">
                <strong>{interceptActive}</strong> is restricted during your Deep Work focus block.
              </p>
              <div
                className={`p-3 rounded-[8px] border text-xs font-sans space-y-1 ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
                }`}
              >
                <span className="text-[10px] font-semibold uppercase opacity-60 block">Cognitive Impact</span>
                <p className="opacity-80">
                  Switching to social media right now triggers <em>attention residue</em>, causing an estimated 23-minute delay in re-entering deep flow state (Leroy, 2009).
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInterceptActive(null)}
                className={`px-4 py-2 rounded-[8px] text-xs font-sans font-medium border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                    : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
                }`}
              >
                Return to Deep Work
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
