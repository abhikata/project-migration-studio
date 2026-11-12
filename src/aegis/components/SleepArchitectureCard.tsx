import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import {useAccountState} from '../cloud/useCloudState';
import { Moon, Thermometer, Sun, Check, AlarmClock, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

interface SleepArchitectureCardProps {
  sleepHours: number;
  sleepQuality: number;
  onOpenSmartAlarm?: () => void;
  onUpdateSleep?: (hours: number, quality: number) => void;
}

export const SleepArchitectureCard: React.FC<SleepArchitectureCardProps> = ({
  sleepHours,
  sleepQuality,
  onOpenSmartAlarm,
  onUpdateSleep,
}) => {
  const { isDark } = useTheme();
  const [currentHours, setCurrentHours] = useState(sleepHours);
  const [currentQuality, setCurrentQuality] = useState(sleepQuality);
  const [bedroomTemp, setBedroomTemp] = useAccountState('bedroomTemp',67);
  const [circadianSunlightLogged, setCircadianSunlightLogged] = useAccountState('circadianSunlightLogged',false);
  const [digitalSunsetActive, setDigitalSunsetActive] = useAccountState('digitalSunsetActive',false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setCurrentHours(sleepHours);
  }, [sleepHours]);

  useEffect(() => {
    setCurrentQuality(sleepQuality);
  }, [sleepQuality]);

  const isTempOptimal = bedroomTemp >= 65 && bedroomTemp <= 68;

  // Estimated SWS and REM calculation based on sleep hours
  const estimatedSwsHours = (currentHours * 0.22).toFixed(1);
  const estimatedRemHours = (currentHours * 0.24).toFixed(1);

  // Real-time Laurent et al. (2011) PRS estimation impact from sleep
  const sleepDurationScore = Math.max(1, Math.min(10, (currentHours / 8.0) * 10));
  const estimatedSleepFactor = (sleepDurationScore * 0.5 + currentQuality * 0.5);

  const handleSaveSleep = () => {
    if (onUpdateSleep) {
      onUpdateSleep(currentHours, currentQuality);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    }
  };

  return (
    <div
      className={`border rounded-[12px] p-6 transition-colors duration-200 space-y-6 ${
        isDark
          ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
          : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-inherit">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Sleep & Nighttime Rest
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-[11px] font-sans opacity-60">Deep Rest & Brain Health</span>
          </div>
          <h3 className="font-serif text-xl font-medium tracking-tight">Sleep Stages & Nighttime Habits</h3>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onOpenSmartAlarm && (
            <button
              onClick={onOpenSmartAlarm}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-sans font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                isDark
                  ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                  : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255]'
              }`}
            >
              <AlarmClock className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <span>Smart 90-Min Alarm</span>
            </button>
          )}

          <span
            className={`text-xs font-mono px-2.5 py-1 rounded-[6px] border ${
              isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
            }`}
          >
            {currentHours}h sleep ({currentQuality}/10)
          </span>
        </div>
      </div>

      {/* Interactive Sleep Calibrator: Adjust Sleep Hours and Quality to update PRS */}
      <div
        className={`p-5 rounded-[10px] border space-y-4 ${
          isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-inherit pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] uppercase font-sans font-semibold tracking-wider ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`}>
                Daily Balance Calibrator
              </span>
              <span className="text-xs opacity-40">·</span>
              <span className="text-xs font-sans opacity-70">Laurent et al. (2011) PRS Formula</span>
            </div>
            <h4 className="font-serif text-base font-normal mt-0.5">
              Calibrate Sleep Hours & Rest Quality
            </h4>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-sans opacity-70">Sleep Factor:</span>
            <span className={`text-sm font-mono font-bold ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`}>
              {estimatedSleepFactor.toFixed(1)} / 10
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Slider 1: Sleep Hours */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-sans">
              <span className="font-medium">Sleep Hours Logged</span>
              <span className="font-mono font-medium">{currentHours} hrs</span>
            </div>
            <input
              type="range"
              min={4}
              max={10}
              step={0.5}
              value={currentHours}
              onChange={(e) => setCurrentHours(Number(e.target.value))}
              className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
            />
            <div className="flex justify-between text-[10px] opacity-50 font-sans">
              <span>&lt; 5h (Debt)</span>
              <span>7.5h–8.5h (Optimal)</span>
              <span>&gt; 9h (Deep)</span>
            </div>
          </div>

          {/* Slider 2: Sleep Quality */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-sans">
              <span className="font-medium">Restorative Rest Quality</span>
              <span className="font-mono font-medium">{currentQuality} / 10</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={currentQuality}
              onChange={(e) => setCurrentQuality(Number(e.target.value))}
              className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
            />
            <div className="flex justify-between text-[10px] opacity-50 font-sans">
              <span>1 (Restless / Foggy)</span>
              <span>5 (Average)</span>
              <span>10 (Deep & Restored)</span>
            </div>
          </div>
        </div>

        {/* Action Button & Confirmation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-inherit">
          <p className="text-[11px] font-sans opacity-60">
            Adjusting your sleep duration and quality updates your **Daily Balance Score (PRS)** and battery readiness in real time.
          </p>

          <button
            onClick={handleSaveSleep}
            className={`px-4 py-2 rounded-[8px] text-xs font-sans font-medium transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 border ${
              savedSuccess
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                : isDark
                ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
            }`}
          >
            {savedSuccess ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Updated & Recalibrated!</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Save & Recalibrate Daily Balance</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Smart Alarm & 90-Minute Cycle Feature Highlight */}
      <div
        className={`p-4 rounded-[10px] border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          isDark
            ? 'bg-[#161A1D] border-[#2B323A]'
            : 'bg-[#FAF8F5] border-[#EAE6DE]'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0 mt-0.5 border ${
              isDark
                ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
            }`}
          >
            <AlarmClock className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h4 className="font-serif text-sm font-medium tracking-tight">Smart 90-Minute Wakeup Alarm</h4>
            <p className="text-xs font-sans opacity-70 leading-relaxed max-w-xl">
              Wakes you up at the end of a natural sleep cycle so you wake up feeling refreshed instead of groggy and sluggish.
            </p>
          </div>
        </div>

        {onOpenSmartAlarm && (
          <button
            onClick={onOpenSmartAlarm}
            className={`px-3.5 py-1.5 rounded-[8px] text-xs font-sans font-medium flex items-center gap-1.5 transition cursor-pointer shrink-0 border ${
              isDark
                ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#739B81]'
                : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43] shadow-xs'
            }`}
          >
            <span>Set Alarm</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 2 Core Sleep Stages: Deep Sleep vs REM Sleep */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Stage 1: Deep Sleep */}
        <div
          className={`p-4 rounded-[10px] border space-y-1.5 ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-sans font-semibold flex items-center gap-1.5 ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Deep Sleep (Body Healing)
            </span>
            <span className="text-xs font-mono font-medium">~{estimatedSwsHours} hrs</span>
          </div>
          <p className="text-xs font-sans opacity-80 leading-relaxed">
            Relaxes muscles, repairs body tissue, and restores physical energy for the day ahead.
          </p>
        </div>

        {/* Stage 2: REM Sleep */}
        <div
          className={`p-4 rounded-[10px] border space-y-1.5 ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-sans font-semibold flex items-center gap-1.5 ${
                isDark ? 'text-[#7098B2]' : 'text-[#365A73]'
              }`}
            >
              REM Sleep (Dream & Brain Rest)
            </span>
            <span className="text-xs font-mono font-medium">~{estimatedRemHours} hrs</span>
          </div>
          <p className="text-xs font-sans opacity-80 leading-relaxed">
            Processes your thoughts, clears mental clutter, and helps you wake up with focus.
          </p>
        </div>
      </div>

      {/* Habit Checklist for Better Sleep */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-sans font-medium uppercase tracking-wider opacity-60">
          Nighttime Rest Habits
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Habit 1: Room Temperature */}
          <div
            className={`p-3.5 rounded-[8px] border space-y-2 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Thermometer
                  className={`w-4 h-4 ${
                    isTempOptimal
                      ? isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                      : 'text-[#C4A462]'
                  }`}
                />
                <span className="text-xs font-sans font-medium">Bedroom Temp</span>
              </div>
              <span className="text-xs font-mono font-medium">{bedroomTemp}°F</span>
            </div>

            <p className="text-[11px] font-sans opacity-70">
              Ideal 65–68°F to fall asleep faster.
            </p>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="range"
                min={62}
                max={74}
                value={bedroomTemp}
                onChange={(e) => setBedroomTemp(parseInt(e.target.value, 10))}
                className="w-full h-1 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
              />
            </div>
          </div>

          {/* Habit 2: Morning Sunshine */}
          <div
            onClick={() => setCircadianSunlightLogged(!circadianSunlightLogged)}
            className={`p-3.5 rounded-[8px] border space-y-2 cursor-pointer transition ${
              circadianSunlightLogged
                ? isDark
                  ? 'bg-[#243028] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0]'
                : isDark
                ? 'bg-[#161A1D] border-[#2B323A]'
                : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sun className={`w-4 h-4 ${isDark ? 'text-[#C4A462]' : 'text-[#7A5F26]'}`} />
                <span className="text-xs font-sans font-medium">Morning Sunshine</span>
              </div>
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  circadianSunlightLogged
                    ? isDark ? 'bg-[#61876E] text-[#161A1D]' : 'bg-[#3C6255] text-white'
                    : 'border-inherit'
                }`}
              >
                {circadianSunlightLogged && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
            </div>

            <p className="text-[11px] font-sans opacity-70">
              {circadianSunlightLogged ? '15 min of morning sunshine logged.' : 'Tap to log 15m outdoor sunlight.'}
            </p>
          </div>

          {/* Habit 3: Screen Cutoff */}
          <div
            onClick={() => setDigitalSunsetActive(!digitalSunsetActive)}
            className={`p-3.5 rounded-[8px] border space-y-2 cursor-pointer transition ${
              digitalSunsetActive
                ? isDark
                  ? 'bg-[#243028] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0]'
                : isDark
                ? 'bg-[#161A1D] border-[#2B323A]'
                : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Moon className={`w-4 h-4 ${isDark ? 'text-[#7098B2]' : 'text-[#365A73]'}`} />
                <span className="text-xs font-sans font-medium">Digital Sunset</span>
              </div>
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  digitalSunsetActive
                    ? isDark ? 'bg-[#61876E] text-[#161A1D]' : 'bg-[#3C6255] text-white'
                    : 'border-inherit'
                }`}
              >
                {digitalSunsetActive && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
            </div>

            <p className="text-[11px] font-sans opacity-70">
              {digitalSunsetActive ? 'Screens turned off 45 min before sleep.' : 'Tap to turn off screens before bed.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
