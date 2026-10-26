import React, { useState } from 'react';
import { Moon, AlarmClock, Sparkles, Brain, Activity, HeartPulse, ShieldCheck, Sun, Thermometer, Clock, ArrowRight, ChevronRight, CheckCircle2, Waves } from 'lucide-react';

interface SleepDashboardWidgetProps {
  sleepHours: number;
  sleepQuality: number;
  onOpenSmartAlarm?: () => void;
  onNavigateToSleepTab?: () => void;
}

export const SleepDashboardWidget: React.FC<SleepDashboardWidgetProps> = ({
  sleepHours,
  sleepQuality,
  onOpenSmartAlarm,
  onNavigateToSleepTab,
}) => {
  const [showDetailedEpochs, setShowDetailedEpochs] = useState(false);
  const [morningLightActive, setMorningLightActive] = useState(true);
  const [digitalSunsetActive, setDigitalSunsetActive] = useState(false);

  // Dynamic calculations based on logged sleep duration
  const deepSleepHours = Number((sleepHours * 0.28).toFixed(1));
  const remSleepHours = Number((sleepHours * 0.23).toFixed(1));
  const lightSleepHours = Number((sleepHours * 0.44).toFixed(1));
  const awakeMinutes = Math.round(sleepHours * 3); // ~20-25 mins
  const awakeHours = Number((awakeMinutes / 60).toFixed(1));

  // Ultradian 90-minute cycles completed
  const cyclesCompleted = Math.floor(sleepHours / 1.5);
  const cycleFraction = ((sleepHours % 1.5) * 60).toFixed(0);

  // Recovery score calculation
  const sleepEfficiency = Math.min(98, Math.round(82 + (sleepQuality * 1.5) + (sleepHours >= 7 && sleepHours <= 9 ? 3 : -4)));
  
  const getRecoveryBadge = (efficiency: number) => {
    if (efficiency >= 90) {
      return {
        label: 'Optimal Autonomic Recovery',
        color: 'text-emerald-400 bg-emerald-950/80 border-emerald-800/80',
        sub: 'Parasympathetic tone dominant · Endocrine restoration peak',
      };
    }
    if (efficiency >= 80) {
      return {
        label: 'Solid Physiological Recovery',
        color: 'text-blue-400 bg-blue-950/80 border-blue-800/80',
        sub: 'Adequate cellular repair · Normal diurnal HRV recovery',
      };
    }
    return {
      label: 'Compromised Recovery Deficit',
      color: 'text-amber-400 bg-amber-950/80 border-amber-800/80',
      sub: 'Fragmented sleep cycles · Elevated nocturnal cortisol',
    };
  };

  const recoveryStatus = getRecoveryBadge(sleepEfficiency);

  // Percentages for stacked architecture bar
  const totalBarHours = deepSleepHours + remSleepHours + lightSleepHours + awakeHours;
  const deepPct = Math.round((deepSleepHours / totalBarHours) * 100);
  const remPct = Math.round((remSleepHours / totalBarHours) * 100);
  const lightPct = Math.round((lightSleepHours / totalBarHours) * 100);
  const awakePct = 100 - deepPct - remPct - lightPct;

  return (
    <section 
      aria-label="Sleep Dashboard & Architecture"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/90 border border-indigo-700/60 p-6 sm:p-8 shadow-2xl shadow-indigo-950/30 transition-all duration-300"
    >
      {/* Background ambient glow effect */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 shrink-0">
            <Moon className="w-7 h-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Sleep Architecture & Recovery Dashboard
              </span>
              <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${recoveryStatus.color}`}>
                {recoveryStatus.label}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1 tracking-tight flex items-center gap-3">
              <span>{sleepHours}h Logged</span>
              <span className="text-slate-500 text-lg font-normal">/ 8.0h Target</span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-950/70 text-indigo-300 border border-indigo-800/60 font-mono">
                {sleepQuality}/10 Quality
              </span>
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              {recoveryStatus.sub}. Monitored across 90-minute ultradian cycles to safeguard physical vitality and high-stakes executive focus.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {onOpenSmartAlarm && (
            <button
              onClick={onOpenSmartAlarm}
              className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-2 transition shadow-sm"
              title="Open Smart 90-Min Alarm & Wake-up Inertia Preventer"
            >
              <AlarmClock className="w-4 h-4 text-amber-400" />
              <span>Smart Alarm</span>
            </button>
          )}

          {onNavigateToSleepTab && (
            <button
              onClick={onNavigateToSleepTab}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
              title="Open the Dedicated Sleep Architecture & Protocols Tab"
            >
              <span>Full Protocols & Temp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Stats Grid: Efficiency, Ultradian Cycles, HRV Dip, Stages */}
      <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-b border-slate-800/80">
        {/* Metric 1: Sleep Efficiency */}
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Sleep Efficiency</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">
              {sleepEfficiency}%
            </div>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              Time asleep vs in bed
            </span>
          </div>
        </div>

        {/* Metric 2: 90-Min Ultradian Cycles */}
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Ultradian Cycles</span>
            <Waves className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-black text-indigo-300 font-mono">
              {cyclesCompleted} <span className="text-sm font-normal text-slate-400">cycles</span>
            </div>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              {Number(cycleFraction) > 0 ? `+${cycleFraction}m partial cycle` : 'Full cycle alignment'}
            </span>
          </div>
        </div>

        {/* Metric 3: Nocturnal HRV & Dip */}
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Overnight HRV Avg</span>
            <HeartPulse className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              68 <span className="text-xs text-emerald-400 font-semibold">+8ms</span>
            </div>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              Parasympathetic reboot
            </span>
          </div>
        </div>

        {/* Metric 4: Nocturnal RHR Dip */}
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Resting HR Dip</span>
            <Moon className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-black text-cyan-300 font-mono">
              52 <span className="text-sm font-normal text-slate-400">bpm</span>
            </div>
            <span className="text-[11px] text-cyan-400/90 mt-0.5 block">
              -14% optimal night dip
            </span>
          </div>
        </div>
      </div>

      {/* Sleep Architecture Visual Breakdown Stack */}
      <div className="relative z-10 pt-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-extrabold tracking-wider text-slate-300">
              Stages Distribution (N3 Deep · REM · Light · Awake)
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
              Stanford Chronobiology
            </span>
          </div>
          <button
            onClick={() => setShowDetailedEpochs(!showDetailedEpochs)}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
          >
            <span>{showDetailedEpochs ? 'Hide Physiological Roles' : 'Show Physiological Roles'}</span>
            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showDetailedEpochs ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {/* Multi-segmented colored progress bar */}
        <div className="h-5 w-full bg-slate-950 rounded-xl overflow-hidden flex p-1 gap-1 border border-slate-800 shadow-inner">
          {/* Deep Sleep Bar */}
          <div
            style={{ width: `${deepPct}%` }}
            className="h-full bg-gradient-to-r from-emerald-600 to-teal-500 rounded-lg transition-all duration-500 relative group cursor-pointer"
            title={`Deep Slow-Wave Sleep: ${deepSleepHours} hrs (${deepPct}%)`}
          />
          {/* REM Sleep Bar */}
          <div
            style={{ width: `${remPct}%` }}
            className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-lg transition-all duration-500 relative group cursor-pointer"
            title={`REM Sleep: ${remSleepHours} hrs (${remPct}%)`}
          />
          {/* Light Sleep Bar */}
          <div
            style={{ width: `${lightPct}%` }}
            className="h-full bg-gradient-to-r from-blue-700 to-blue-500 rounded-lg transition-all duration-500 relative group cursor-pointer"
            title={`Light Sleep: ${lightSleepHours} hrs (${lightPct}%)`}
          />
          {/* Awake Bar */}
          <div
            style={{ width: `${awakePct}%` }}
            className="h-full bg-slate-600 rounded-lg transition-all duration-500 relative group cursor-pointer"
            title={`Awake / Micro-Arousals: ${awakeMinutes} mins (${awakePct}%)`}
          />
        </div>

        {/* Stage Legend Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {/* 1. Deep Sleep */}
          <div className="bg-slate-950/70 border border-emerald-900/40 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                Deep Slow-Wave (N3)
              </span>
              <span className="text-xs font-mono font-bold text-white">{deepSleepHours}h</span>
            </div>
            <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1">
              <span>Target: 20-25%</span>
              <span className="font-semibold text-emerald-300">{deepPct}% logged</span>
            </div>
            {showDetailedEpochs && (
              <p className="text-[11px] text-slate-300 mt-2 pt-2 border-t border-slate-800 leading-relaxed">
                Releases ~95% of daily Growth Hormone (HGH), clears cellular debris via glymphatic flow, and repairs muscular microtrauma.
              </p>
            )}
          </div>

          {/* 2. REM Sleep */}
          <div className="bg-slate-950/70 border border-indigo-900/40 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 shadow-sm shadow-indigo-400/50" />
                REM Dream Stage
              </span>
              <span className="text-xs font-mono font-bold text-white">{remSleepHours}h</span>
            </div>
            <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1">
              <span>Target: 20-25%</span>
              <span className="font-semibold text-indigo-300">{remPct}% logged</span>
            </div>
            {showDetailedEpochs && (
              <p className="text-[11px] text-slate-300 mt-2 pt-2 border-t border-slate-800 leading-relaxed">
                Consolidates emotional resilience, problem-solving, declarative memory, and athletic motor patterns.
              </p>
            )}
          </div>

          {/* 3. Light Sleep */}
          <div className="bg-slate-950/70 border border-blue-900/40 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                Light Stage (N1/N2)
              </span>
              <span className="text-xs font-mono font-bold text-white">{lightSleepHours}h</span>
            </div>
            <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1">
              <span>Target: 45-55%</span>
              <span className="font-semibold text-blue-300">{lightPct}% logged</span>
            </div>
            {showDetailedEpochs && (
              <p className="text-[11px] text-slate-300 mt-2 pt-2 border-t border-slate-800 leading-relaxed">
                Initial synaptic stabilization, heart rate deceleration, and sleep spindles preparing brain for deep cycle transitions.
              </p>
            )}
          </div>

          {/* 4. Awake / Latency */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                Awake / Micro-Arousals
              </span>
              <span className="text-xs font-mono font-bold text-white">{awakeMinutes}m</span>
            </div>
            <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1">
              <span>Onset Latency: 12m</span>
              <span className="font-semibold text-slate-300">{awakePct}%</span>
            </div>
            {showDetailedEpochs && (
              <p className="text-[11px] text-slate-300 mt-2 pt-2 border-t border-slate-800 leading-relaxed">
                Normal nocturnal transitions. Minimal latency (&lt;25m) indicates low pre-sleep anxiety and good circadian timing.
              </p>
            )}
          </div>
        </div>

        {/* Quick Protocol Checkmarks */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-950/50 p-3 rounded-2xl border border-slate-800/60">
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => setMorningLightActive(!morningLightActive)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition ${
                morningLightActive
                  ? 'bg-amber-950/40 border-amber-600/50 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>Morning Sunlight: {morningLightActive ? 'Logged (15m)' : 'Tap to Log'}</span>
              {morningLightActive && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
            </button>

            <button
              onClick={() => setDigitalSunsetActive(!digitalSunsetActive)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition ${
                digitalSunsetActive
                  ? 'bg-indigo-950/40 border-indigo-600/50 text-indigo-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>Digital Sunset: {digitalSunsetActive ? 'Active 45m' : 'Tap to Arm'}</span>
              {digitalSunsetActive && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
            </button>

            <div className="hidden md:flex items-center gap-1.5 text-slate-400 px-2 py-1">
              <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Room Thermoregulation: <strong className="text-white font-mono">67°F Optimal</strong></span>
            </div>
          </div>

          {onNavigateToSleepTab && (
            <button
              onClick={onNavigateToSleepTab}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 transition"
            >
              <span>Explore Full Sleep Tab</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
