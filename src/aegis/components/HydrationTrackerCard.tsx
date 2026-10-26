import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { WaterLogItem } from '../types';
import {
  Droplets,
  Plus,
  RotateCcw,
  Trash2,
  Sparkles,
  ChevronRight,
  Sliders,
  Check,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';

interface HydrationTrackerCardProps {
  onWaterLogged?: (amountOz: number) => void;
}

type Unit = 'oz' | 'ml';

// 1 oz approx 29.5735 mL (we round cleanly for user convenience)
const ML_PER_OZ = 29.5735;

export const HydrationTrackerCard: React.FC<HydrationTrackerCardProps> = ({ onWaterLogged }) => {
  const { isDark } = useTheme();

  // Unit preference (oz or ml)
  const [unit, setUnit] = useState<Unit>(() => {
    try {
      const saved = localStorage.getItem('aegis_hydration_unit');
      return saved === 'ml' ? 'ml' : 'oz';
    } catch {
      return 'oz';
    }
  });

  // Daily target stored internally in mL (default 100 oz ≈ 2960 mL)
  const [targetMl, setTargetMl] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('aegis_hydration_target_ml');
      return saved ? Number(saved) : 2960; // ~100 oz
    } catch {
      return 2960;
    }
  });

  // Today's logs
  const [logs, setLogs] = useState<WaterLogItem[]>(() => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const saved = localStorage.getItem(`aegis_hydration_logs_${today}`);
      if (saved) return JSON.parse(saved);
      // Sample baseline intake for realistic student-athlete day
      return [
        {
          id: 'w-1',
          amountMl: 475, // ~16 oz morning hydration
          timestamp: '07:15 AM',
          note: 'Morning wake-up electrolyte glass',
        },
        {
          id: 'w-2',
          amountMl: 710, // ~24 oz workout bottle
          timestamp: '11:30 AM',
          note: 'Post-training recovery bottle',
        },
      ];
    } catch {
      return [];
    }
  });

  const [customAmount, setCustomAmount] = useState<string>('');
  const [isEditingTarget, setIsEditingTarget] = useState<boolean>(false);
  const [tempTarget, setTempTarget] = useState<string>('');
  const [showCelebration, setShowCelebration] = useState<boolean>(false);

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('aegis_hydration_unit', unit);
    } catch {
      // ignore
    }
  }, [unit]);

  useEffect(() => {
    try {
      localStorage.setItem('aegis_hydration_target_ml', String(targetMl));
    } catch {
      // ignore
    }
  }, [targetMl]);

  useEffect(() => {
    try {
      const today = new Date().toISOString().split('T')[0];
      localStorage.setItem(`aegis_hydration_logs_${today}`, JSON.stringify(logs));
    } catch {
      // ignore
    }
  }, [logs]);

  // Compute total intake
  const totalMl = logs.reduce((sum, item) => sum + item.amountMl, 0);
  const totalOz = Math.round(totalMl / ML_PER_OZ);

  const displayTarget = unit === 'oz' ? Math.round(targetMl / ML_PER_OZ) : targetMl;
  const displayCurrent = unit === 'oz' ? totalOz : totalMl;
  const progressPercent = targetMl > 0 ? Math.min(100, Math.round((totalMl / targetMl) * 100)) : 0;
  const rawPercent = targetMl > 0 ? Math.round((totalMl / targetMl) * 100) : 0;

  // Circular progress math
  const strokeWidth = 9;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, progressPercent) / 100) * circumference;

  // Add water helper
  const handleAddWater = (amountInCurrentUnit: number, note?: string) => {
    if (amountInCurrentUnit <= 0 || isNaN(amountInCurrentUnit)) return;

    const amountMl = unit === 'oz' ? Math.round(amountInCurrentUnit * ML_PER_OZ) : amountInCurrentUnit;
    const amountOz = unit === 'oz' ? amountInCurrentUnit : Math.round(amountInCurrentUnit / ML_PER_OZ);

    const newItem: WaterLogItem = {
      id: 'water-' + Date.now(),
      amountMl,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      note: note || (unit === 'oz' ? `${amountInCurrentUnit} oz` : `${amountInCurrentUnit} mL`),
    };

    const newTotalMl = totalMl + amountMl;
    setLogs((prev) => [newItem, ...prev]);

    // Check celebration if crossing 100%
    if (totalMl < targetMl && newTotalMl >= targetMl) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3500);
    }

    if (onWaterLogged) {
      onWaterLogged(amountOz);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(customAmount);
    if (!isNaN(val) && val > 0) {
      handleAddWater(val);
      setCustomAmount('');
    }
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetLogs = () => {
    if (window.confirm("Reset today's water log?")) {
      setLogs([]);
    }
  };

  const handleSaveTarget = () => {
    const val = parseFloat(tempTarget);
    if (!isNaN(val) && val > 0) {
      const newTargetMl = unit === 'oz' ? Math.round(val * ML_PER_OZ) : Math.round(val);
      setTargetMl(newTargetMl);
    }
    setIsEditingTarget(false);
  };

  // Quick preset amounts based on unit
  const presets =
    unit === 'oz'
      ? [
          { label: '+8 oz', sub: 'Glass', value: 8 },
          { label: '+16 oz', sub: 'Pint', value: 16 },
          { label: '+24 oz', sub: 'Bottle', value: 24 },
          { label: '+32 oz', sub: 'Hydro Flask', value: 32 },
        ]
      : [
          { label: '+250 mL', sub: 'Cup', value: 250 },
          { label: '+500 mL', sub: 'Bottle', value: 500 },
          { label: '+750 mL', sub: 'Shaker', value: 750 },
          { label: '+1000 mL', sub: '1 Liter', value: 1000 },
        ];

  // Clinical / Athletic Hydration Guidance
  const getHydrationStatus = (pct: number) => {
    if (pct >= 100) {
      return {
        label: 'Optimal Hydration Achieved',
        subtext: 'Intracellular water and blood volume are fully restored. Excellent autonomic support.',
        color: isDark ? 'text-[#749C82]' : 'text-[#3C6255]',
        bg: isDark ? 'bg-[#243028] border-[#2E3D33]' : 'bg-[#EBF1EE] border-[#DCE5E0]',
      };
    }
    if (pct >= 70) {
      return {
        label: 'Well-Hydrated Pace',
        subtext: 'Optimal blood viscosity. On track to meet baseline recovery goals before evening rest.',
        color: isDark ? 'text-[#62A4C5]' : 'text-[#3B7B9E]',
        bg: isDark ? 'bg-[#1D2930] border-[#253D49]' : 'bg-[#EDF5F9] border-[#D3E7F0]',
      };
    }
    if (pct >= 40) {
      return {
        label: 'Moderate Intake',
        subtext: 'Keep a water bottle nearby. Sip 8–16 oz across the next 2 hours to avoid cognitive fatigue.',
        color: isDark ? 'text-[#C4A462]' : 'text-[#7A5F26]',
        bg: isDark ? 'bg-[#2E2B24] border-[#3E382A]' : 'bg-[#FAF5EC] border-[#EBDDC5]',
      };
    }
    return {
      label: 'Hydration Deficit Warning',
      subtext: 'Below athletic baseline. Drink 16 oz with electrolytes to prevent muscle stiffness and sluggishness.',
      color: isDark ? 'text-[#D88D7F]' : 'text-[#8C4638]',
      bg: isDark ? 'bg-[#312524] border-[#422F2D]' : 'bg-[#FBF0EE] border-[#F2DCD7]',
    };
  };

  const status = getHydrationStatus(rawPercent);

  return (
    <div
      className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 space-y-6 ${
        isDark
          ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
          : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
      }`}
    >
      {/* Header with Title and Unit Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-inherit">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#62A4C5]' : 'text-[#3B7B9E]'
              }`}
            >
              Fluid Balance & Recovery
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-xs font-sans opacity-60">Athletic Hydration</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-normal tracking-tight flex items-center gap-2">
            <Droplets className={`w-5 h-5 ${isDark ? 'text-[#62A4C5]' : 'text-[#3B7B9E]'}`} />
            <span>Hydration Tracker</span>
          </h2>
          <p className="text-xs font-sans opacity-70 leading-relaxed max-w-xl">
            Sufficient water intake maintains blood plasma volume, buffers muscle lactate, and prevents mental fatigue.
          </p>
        </div>

        {/* Unit Toggle: [ oz | mL ] & Target Settings */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div
            className={`inline-flex items-center p-1 rounded-[8px] border text-xs font-sans ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <button
              type="button"
              onClick={() => setUnit('oz')}
              className={`px-3 py-1 rounded-[6px] transition cursor-pointer font-medium ${
                unit === 'oz'
                  ? isDark
                    ? 'bg-[#1F2429] text-[#62A4C5] shadow-sm'
                    : 'bg-white text-[#3B7B9E] shadow-sm'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              oz
            </button>
            <button
              type="button"
              onClick={() => setUnit('ml')}
              className={`px-3 py-1 rounded-[6px] transition cursor-pointer font-medium ${
                unit === 'ml'
                  ? isDark
                    ? 'bg-[#1F2429] text-[#62A4C5] shadow-sm'
                    : 'bg-white text-[#3B7B9E] shadow-sm'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              mL
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setTempTarget(String(displayTarget));
              setIsEditingTarget(!isEditingTarget);
            }}
            className={`px-3 py-1.5 rounded-[8px] border text-xs font-sans font-medium flex items-center gap-1.5 transition cursor-pointer ${
              isDark
                ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:border-[#62A4C5]'
                : 'bg-[#FAF8F5] border-[#EFECE6] text-slate-700 hover:border-[#3B7B9E]'
            }`}
            title="Adjust daily hydration target"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Target: {displayTarget} {unit}</span>
          </button>
        </div>
      </div>

      {/* Target Editor Popup Inline if toggled */}
      {isEditingTarget && (
        <div
          className={`p-4 rounded-[10px] border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
          }`}
        >
          <div className="space-y-0.5">
            <span className="font-serif text-sm font-medium">Set Daily Hydration Target</span>
            <p className="text-[11px] font-sans opacity-60">
              Recommended: 90–120 oz (2,700–3,500 mL) for active student-athletes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="number"
              min={20}
              max={10000}
              step={unit === 'oz' ? 4 : 100}
              value={tempTarget}
              onChange={(e) => setTempTarget(e.target.value)}
              className={`w-28 p-1.5 text-xs font-mono rounded-[6px] border text-center focus:outline-none focus:ring-1 ${
                isDark
                  ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] focus:ring-[#62A4C5]'
                  : 'bg-white border-[#EFECE6] text-[#1A2129] focus:ring-[#3B7B9E]'
              }`}
            />
            <span className="text-xs font-mono opacity-70">{unit}</span>

            <button
              type="button"
              onClick={handleSaveTarget}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-sans font-medium transition cursor-pointer border ${
                isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33] hover:bg-[#2e3e34]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] hover:bg-[#dfe9e4]'
              }`}
            >
              Save Target
            </button>
          </div>
        </div>
      )}

      {/* Centerpiece Grid: Circular Gauge & Quick Logs */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        
        {/* Left: Circular Progress Ring Component */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-4">
          <div className="relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center">
            {/* SVG Progress Circle */}
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 128 128">
              {/* Background track circle */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                className={isDark ? 'stroke-[#232930]' : 'stroke-[#EAE6DE]'}
                strokeWidth={strokeWidth}
                fill="none"
              />
              {/* Foreground progress circle */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                className={`transition-all duration-700 ease-out ${
                  rawPercent >= 100
                    ? isDark ? 'stroke-[#749C82]' : 'stroke-[#3C6255]'
                    : isDark ? 'stroke-[#62A4C5]' : 'stroke-[#3B7B9E]'
                }`}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            {/* Inner Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 space-y-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center mb-0.5 border ${
                  rawPercent >= 100
                    ? isDark ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]' : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                    : isDark ? 'bg-[#1D2930] text-[#62A4C5] border-[#253D49]' : 'bg-[#EDF5F9] text-[#3B7B9E] border-[#D3E7F0]'
                }`}
              >
                {rawPercent >= 100 ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Droplets className="w-3.5 h-3.5" />
                )}
              </div>

              <div className="font-serif text-3xl sm:text-4xl font-normal tracking-tight leading-none">
                {displayCurrent}
                <span className="text-xs font-sans opacity-50 ml-1 font-normal">{unit}</span>
              </div>

              <div className="text-[11px] font-sans font-medium tracking-tight opacity-75">
                {rawPercent}% of goal
              </div>

              <div className="text-[10px] font-sans opacity-50">
                Target: {displayTarget} {unit}
              </div>
            </div>
          </div>

          {/* Goal Achieved Toast Banner */}
          {showCelebration && (
            <div className="mt-3 px-3.5 py-1.5 rounded-full border text-xs font-sans font-medium flex items-center gap-1.5 bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] animate-bounce">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Daily Hydration Goal Reached! 🎉</span>
            </div>
          )}
        </div>

        {/* Right: Quick Action Buttons & Custom Amount Input */}
        <div className="md:col-span-7 space-y-5">
          {/* Status Box */}
          <div className={`p-4 rounded-[10px] border space-y-1.5 ${status.bg}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-serif font-medium tracking-wide ${status.color}`}>
                {status.label}
              </span>
              <span className="text-[11px] font-mono opacity-60">
                {displayTarget - displayCurrent > 0
                  ? `${displayTarget - displayCurrent} ${unit} remaining`
                  : `+${displayCurrent - displayTarget} ${unit} over target`}
              </span>
            </div>
            <p className="text-xs font-sans opacity-80 leading-relaxed">
              {status.subtext}
            </p>
          </div>

          {/* Quick-Log Presets */}
          <div className="space-y-2">
            <span className="text-[11px] font-sans opacity-70 uppercase tracking-wider block">
              Quick Log Sips & Bottles
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAddWater(p.value, p.sub)}
                  className={`p-3 rounded-[8px] border text-center transition cursor-pointer space-y-0.5 group ${
                    isDark
                      ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#62A4C5]'
                      : 'bg-[#FAF8F5] border-[#EAE6DE] hover:border-[#3B7B9E]'
                  }`}
                >
                  <div
                    className={`font-serif text-sm font-medium transition ${
                      isDark ? 'group-hover:text-[#62A4C5]' : 'group-hover:text-[#3B7B9E]'
                    }`}
                  >
                    {p.label}
                  </div>
                  <div className="text-[10px] font-sans opacity-50">{p.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount Form */}
          <form onSubmit={handleCustomSubmit} className="space-y-2">
            <span className="text-[11px] font-sans opacity-70 uppercase tracking-wider block">
              Log Custom Volume
            </span>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  min={1}
                  step={unit === 'oz' ? 1 : 25}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder={`Amount in ${unit} (e.g. ${unit === 'oz' ? '12' : '350'})`}
                  className={`w-full p-2.5 text-xs font-sans rounded-[8px] border focus:outline-none focus:ring-1 transition ${
                    isDark
                      ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] placeholder-slate-600 focus:ring-[#62A4C5]'
                      : 'bg-[#FAF8F5] border-[#EFECE6] text-[#1A2129] placeholder-slate-400 focus:ring-[#3B7B9E]'
                  }`}
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono opacity-50">
                  {unit}
                </span>
              </div>

              <button
                type="submit"
                disabled={!customAmount.trim()}
                className={`px-4 py-2.5 rounded-[8px] border text-xs font-sans font-medium transition cursor-pointer flex items-center gap-1.5 shrink-0 disabled:opacity-40 ${
                  isDark
                    ? 'bg-[#62A4C5] border-[#62A4C5] text-[#161A1D] hover:bg-[#72B4D5]'
                    : 'bg-[#3B7B9E] border-[#3B7B9E] text-white hover:bg-[#306886]'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Water</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Drink History & Recent Logs Section */}
      <div className="pt-4 border-t border-inherit space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className={`w-3.5 h-3.5 ${isDark ? 'text-[#62A4C5]' : 'text-[#3B7B9E]'}`} />
            <h4 className="font-serif text-sm font-medium tracking-tight">Today's Sips & Hydration Log</h4>
            <span className="text-xs opacity-50 font-mono">({logs.length})</span>
          </div>

          {logs.length > 0 && (
            <button
              type="button"
              onClick={handleResetLogs}
              className="text-[11px] font-sans opacity-50 hover:opacity-100 hover:text-rose-500 transition cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Today</span>
            </button>
          )}
        </div>

        {logs.length === 0 ? (
          <div className="py-6 text-center text-xs font-sans opacity-50">
            No water logged yet today. Tap any of the quick-log buttons above to track your first drink.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {logs.map((item) => {
              const displayItemAmount =
                unit === 'oz'
                  ? `${Math.round(item.amountMl / ML_PER_OZ)} oz`
                  : `${item.amountMl} mL`;
              const altItemAmount =
                unit === 'oz'
                  ? `${item.amountMl} mL`
                  : `${Math.round(item.amountMl / ML_PER_OZ)} oz`;

              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-[8px] border flex items-center justify-between gap-2 transition ${
                    isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-serif text-sm font-medium">{displayItemAmount}</span>
                      <span className="text-[10px] font-mono opacity-50">({altItemAmount})</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-sans opacity-60">
                      <span>{item.timestamp}</span>
                      {item.note && (
                        <>
                          <span>·</span>
                          <span className="truncate max-w-[120px]">{item.note}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteLog(item.id)}
                    className="p-1 rounded-[4px] opacity-40 hover:opacity-100 hover:text-rose-500 transition cursor-pointer"
                    title="Remove drink entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
