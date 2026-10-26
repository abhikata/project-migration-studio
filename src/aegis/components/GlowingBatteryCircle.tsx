import React, { useState } from 'react';
import { BiomarkerData } from '../types';
import { Watch, Footprints, Heart, Moon, Zap, RefreshCw, CheckCircle2, Info } from 'lucide-react';

interface GlowingBatteryCircleProps {
  biomarkers: BiomarkerData;
  onRefreshBiomarkers?: () => void;
}

export const GlowingBatteryCircle: React.FC<GlowingBatteryCircleProps> = ({
  biomarkers,
  onRefreshBiomarkers,
}) => {
  const [showExplanation, setShowExplanation] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const level = Math.min(100, Math.max(0, biomarkers.batteryLevel));

  // Determine glow color and descriptive status
  const getBatteryTheme = (pct: number) => {
    if (pct >= 80) {
      return {
        stroke: '#10b981', // emerald-500
        glow: 'shadow-[0_0_35px_rgba(16,185,129,0.4)]',
        border: 'border-emerald-500/40',
        text: 'text-emerald-400',
        badge: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
        label: 'Peak Energy Budget',
        advice: 'Your body is well-rested and primed for high mental focus or intense physical training.',
      };
    }
    if (pct >= 60) {
      return {
        stroke: '#06b6d4', // cyan-500
        glow: 'shadow-[0_0_30px_rgba(6,182,212,0.35)]',
        border: 'border-cyan-500/40',
        text: 'text-cyan-400',
        badge: 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60',
        label: 'Steady Charge',
        advice: 'Good baseline reserves. Maintain steady pacing and avoid unplanned late-night study marathons.',
      };
    }
    if (pct >= 40) {
      return {
        stroke: '#f59e0b', // amber-500
        glow: 'shadow-[0_0_25px_rgba(245,158,11,0.35)]',
        border: 'border-amber-500/40',
        text: 'text-amber-400',
        badge: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
        label: 'Moderate Battery',
        advice: 'Noticeable drain detected. Take short 5-minute cognitive breaks and prioritize post-workout protein.',
      };
    }
    return {
      stroke: '#f43f5e', // rose-500
      glow: 'shadow-[0_0_30px_rgba(244,63,94,0.4)]',
      border: 'border-rose-500/40',
      text: 'text-rose-400',
      badge: 'bg-rose-950/60 text-rose-300 border-rose-800/60',
      label: 'Depleted Reserve',
      advice: 'Your internal battery is critically low. Active recovery, 20-min nap, and early sleep are recommended.',
    };
  };

  const theme = getBatteryTheme(level);

  // SVG Circular calculation
  const size = 180;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (level / 100) * circumference;

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      if (onRefreshBiomarkers) onRefreshBiomarkers();
    }, 800);
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
      {/* Background ambient glow behind circle */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/10 blur-3xl pointer-events-none rounded-full" />

      <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
        
        {/* The Single Glowing Circular Battery */}
        <div className="flex flex-col items-center shrink-0">
          <div className="relative flex items-center justify-center">
            {/* Ambient ring glow effect */}
            <div className={`absolute w-36 h-36 rounded-full ${theme.glow} transition-all duration-700`} />

            <svg width={size} height={size} className="rotate-[-90deg]">
              {/* Background track circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke="#1e293b"
                strokeWidth={strokeWidth}
              />
              {/* Animated Progress Circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={theme.stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>

            {/* Inner Content Inside the Glowing Circle */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-center">
                {level}
                <span className={`text-base font-normal ${theme.text}`}>%</span>
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">
                Energy Budget
              </span>
            </div>
          </div>

          {/* Quick status pill below circle */}
          <div className={`mt-3 px-3 py-1 rounded-full text-xs font-semibold border ${theme.badge}`}>
            {theme.label}
          </div>
        </div>

        {/* Center / Right Content: Silent Biomarker Synthesis Details */}
        <div className="flex-1 space-y-4 text-left w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-emerald-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  Silent Biomarker Synthesis
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Mind-Reader Engine
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mt-1">Your Daily Body Battery</h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowExplanation(!showExplanation)}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800 transition"
                title="How is this calculated?"
              >
                <Info className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">How it works</span>
              </button>

              <button
                onClick={handleManualSync}
                disabled={isSyncing}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 transition flex items-center gap-1.5"
                title="Sync wear telemetry"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Passive Data'}</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {theme.advice}
          </p>

          {/* Explanation Modal / Dropdown in Plain English */}
          {showExplanation && (
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-2 animate-in fade-in">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>How Your Battery Level is Calculated in Plain English:</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                You never have to manually type this in. The backend quietly collects basic health numbers from your watch or phone step counter:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <span className="font-semibold text-emerald-400">1. Sleep (+30%):</span> {biomarkers.sleepHours} hrs of deep rest recharged your brain and muscles.
                </div>
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <span className="font-semibold text-cyan-400">2. Resting Heart Rate (+15%):</span> {biomarkers.restingHeartRate} bpm means your heart is relaxed and recovered.
                </div>
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <span className="font-semibold text-amber-400">3. Daily Steps (+10%):</span> {biomarkers.steps.toLocaleString()} steps keep circulation moving.
                </div>
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <span className="font-semibold text-rose-400">4. Muscle Strain (-13%):</span> Subtracted for heavy leg effort from today's interval run.
                </div>
              </div>
            </div>
          )}

          {/* 4 Passive Wearable Metric Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            {/* Step Count */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <Footprints className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-medium">Steps Today</span>
                <span className="text-xs font-bold text-white font-mono">{biomarkers.steps.toLocaleString()}</span>
              </div>
            </div>

            {/* Resting Heart Rate */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4 text-rose-400" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-medium">Resting HR</span>
                <span className="text-xs font-bold text-white font-mono">{biomarkers.restingHeartRate} bpm</span>
              </div>
            </div>

            {/* Sleep Duration */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                <Moon className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-medium">Sleep Last Night</span>
                <span className="text-xs font-bold text-white font-mono">{biomarkers.sleepHours} hrs</span>
              </div>
            </div>

            {/* Source Device */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <Watch className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="truncate">
                <span className="text-[10px] text-slate-500 block uppercase font-medium">Source</span>
                <span className="text-xs font-semibold text-slate-300 truncate block">Passive Sync</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
            <span>Connected: {biomarkers.sourceDevice}</span>
            <span>{biomarkers.lastSyncTime}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
