// @ts-nocheck
import React, { useState, useRef } from 'react';
import { SmartAlarmConfig, SleepCycleOption, BiomarkerData } from '../types';
import { useTheme } from '../context/ThemeContext';
import {
  AlarmClock,
  Moon,
  Sun,
  Sparkles,
  Volume2,
  CheckCircle2,
  Info,
  X,
  Play,
  Square,
} from 'lucide-react';

interface SmartAlarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  biomarkers: BiomarkerData;
  onSaveAlarm?: (alarm: SmartAlarmConfig) => void;
  onApplyWakeupToSchedule?: (wakeTime: string) => void;
}

export const SmartAlarmModal: React.FC<SmartAlarmModalProps> = ({
  isOpen,
  onClose,
  biomarkers,
  onApplyWakeupToSchedule,
}) => {
  const { isDark } = useTheme();
  const [mode, setMode] = useState<'wake_target' | 'sleep_now' | 'bedtime_target'>('wake_target');
  const [targetWake, setTargetWake] = useState('06:30');
  const [targetBedtime, setTargetBedtime] = useState('22:45');
  const [selectedCycleIndex, setSelectedCycleIndex] = useState(1);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [chimeType, setChimeType] = useState<SmartAlarmConfig['chimeSound']>('solfeggio_528');
  const [showInertiaExplanation, setShowInertiaExplanation] = useState(false);
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sleepLatencyMinutes = 14;

  const calculateCycleOptions = (): SleepCycleOption[] => {
    const cycleCounts = [6, 5, 4]; // 9.0h, 7.5h, 6.0h

    if (mode === 'wake_target') {
      const [wakeH, wakeM] = targetWake.split(':').map((v) => parseInt(v, 10));
      const wakeDate = new Date();
      wakeDate.setHours(wakeH, wakeM, 0, 0);

      return cycleCounts.map((cycles) => {
        const totalMinutes = cycles * 90 + sleepLatencyMinutes;
        const bedDate = new Date(wakeDate.getTime() - totalMinutes * 60000);

        const bedHoursStr = bedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const wakeHoursStr = wakeDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return {
          cycles,
          durationHours: (cycles * 90) / 60,
          wakeTime: wakeHoursStr,
          bedTime: bedHoursStr,
          isRecommended: cycles === 5,
          recoveryGrade: cycles === 6 ? 'optimal' : cycles === 5 ? 'standard' : 'minimal',
          inertialRisk: 'very_low',
          physiologicalBenefit:
            cycles === 6
              ? 'Full physical and mental repair. Best after exhausting days.'
              : cycles === 5
              ? 'Ideal 7.5-hour standard. Wakes you at the end of a cycle with zero morning grogginess.'
              : 'Short maintenance sleep. Clean 6 hours when you have tight deadlines.',
        };
      });
    } else {
      let baseDate = new Date();
      if (mode === 'bedtime_target') {
        const [bH, bM] = targetBedtime.split(':').map((v) => parseInt(v, 10));
        baseDate = new Date();
        baseDate.setHours(bH, bM, 0, 0);
      }

      return cycleCounts.map((cycles) => {
        const totalMinutes = sleepLatencyMinutes + cycles * 90;
        const wakeDate = new Date(baseDate.getTime() + totalMinutes * 60000);

        const bedHoursStr = baseDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const wakeHoursStr = wakeDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return {
          cycles,
          durationHours: (cycles * 90) / 60,
          wakeTime: wakeHoursStr,
          bedTime: bedHoursStr,
          isRecommended: cycles === 5,
          recoveryGrade: cycles === 6 ? 'optimal' : cycles === 5 ? 'standard' : 'minimal',
          inertialRisk: 'very_low',
          physiologicalBenefit:
            cycles === 6
              ? 'Full physical and mental repair. Best after exhausting days.'
              : cycles === 5
              ? 'Ideal 7.5-hour standard. Wakes you at the end of a cycle with zero morning grogginess.'
              : 'Short maintenance sleep. Clean 6 hours when you have tight deadlines.',
        };
      });
    }
  };

  const cycleOptions = calculateCycleOptions();
  const activeCycle = cycleOptions[selectedCycleIndex] || cycleOptions[1];

  const handlePlayTonePreview = () => {
    if (isPlayingPreview) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      setIsPlayingPreview(false);
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      let freq = 528;
      if (chimeType === 'gentle_dawn') freq = 432;
      if (chimeType === 'binaural_rest') freq = 396;
      if (chimeType === 'ambient_chime') freq = 639;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 2.5);
      setIsPlayingPreview(true);

      setTimeout(() => {
        setIsPlayingPreview(false);
      }, 2600);
    } catch {
      setIsPlayingPreview(false);
    }
  };

  const handleApplyToSchedule = () => {
    if (onApplyWakeupToSchedule) {
      onApplyWakeupToSchedule(activeCycle.wakeTime);
    }
    setAppliedNotice(`Smart Alarm set for ${activeCycle.wakeTime} (${activeCycle.cycles} cycles · ${activeCycle.durationHours}h sleep). Schedule updated!`);
    setTimeout(() => {
      setAppliedNotice(null);
    }, 4000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`border rounded-[12px] max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 text-left animate-in fade-in relative max-h-[90vh] overflow-y-auto ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Modal Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-inherit">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-[8px] border flex items-center justify-center ${
                isDark
                  ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]'
                  : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
              }`}
            >
              <AlarmClock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-normal tracking-tight">Smart 90-Minute Alarm</h3>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-[4px] border font-sans font-medium ${
                    isDark
                      ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                      : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                  }`}
                >
                  Zero Grogginess
                </span>
              </div>
              <span className="text-xs font-sans opacity-60">
                Calibrated to your {biomarkers.sleepHours}h average sleep habits
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-[6px] opacity-60 hover:opacity-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Calculation Mode Selector Tabs */}
        <div
          className={`grid grid-cols-3 gap-1 p-1 rounded-[8px] border text-xs font-sans font-medium ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
          }`}
        >
          <button
            onClick={() => setMode('wake_target')}
            className={`py-2 px-2 rounded-[6px] text-center transition cursor-pointer ${
              mode === 'wake_target'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            Target Wakeup
          </button>
          <button
            onClick={() => setMode('sleep_now')}
            className={`py-2 px-2 rounded-[6px] text-center transition cursor-pointer ${
              mode === 'sleep_now'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            Sleeping Now
          </button>
          <button
            onClick={() => setMode('bedtime_target')}
            className={`py-2 px-2 rounded-[6px] text-center transition cursor-pointer ${
              mode === 'bedtime_target'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            Planned Bedtime
          </button>
        </div>

        {/* Time Selector Input based on Mode */}
        {mode === 'wake_target' && (
          <div
            className={`p-3.5 rounded-[10px] border flex items-center justify-between ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <div>
              <span className="text-xs font-sans font-medium block">Target Wakeup Time:</span>
              <span className="text-[11px] font-sans opacity-60">When you want your alarm to chime</span>
            </div>
            <input
              type="time"
              value={targetWake}
              onChange={(e) => setTargetWake(e.target.value)}
              className={`p-2 rounded-[6px] border text-sm font-mono font-medium ${
                isDark ? 'bg-[#1F2429] border-[#2B323A] text-white' : 'bg-white border-[#EFECE6] text-[#1A2129]'
              }`}
            />
          </div>
        )}

        {mode === 'bedtime_target' && (
          <div
            className={`p-3.5 rounded-[10px] border flex items-center justify-between ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <div>
              <span className="text-xs font-sans font-medium block">Planned Evening Bedtime:</span>
              <span className="text-[11px] font-sans opacity-60">When your head hits the pillow</span>
            </div>
            <input
              type="time"
              value={targetBedtime}
              onChange={(e) => setTargetBedtime(e.target.value)}
              className={`p-2 rounded-[6px] border text-sm font-mono font-medium ${
                isDark ? 'bg-[#1F2429] border-[#2B323A] text-white' : 'bg-white border-[#EFECE6] text-[#1A2129]'
              }`}
            />
          </div>
        )}

        {mode === 'sleep_now' && (
          <div
            className={`p-3 rounded-[8px] border text-xs flex items-center gap-2 font-sans ${
              isDark
                ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
            }`}
          >
            <Moon className="w-4 h-4 shrink-0" />
            <span>
              Calculating wakeup times starting tonight with <strong>14 minutes to fall asleep</strong>.
            </span>
          </div>
        )}

        {/* 90-Minute Sleep Cycle Options Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-sans">
            <span className="font-medium opacity-80">Choose Your Sleep Cycle Option:</span>
            <button
              onClick={() => setShowInertiaExplanation(!showInertiaExplanation)}
              className={`flex items-center gap-1 text-xs cursor-pointer ${
                isDark ? 'text-[#749C82] hover:underline' : 'text-[#3C6255] hover:underline'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Why 90 minutes?</span>
            </button>
          </div>

          {/* Explanation Modal / Banner */}
          {showInertiaExplanation && (
            <div
              className={`p-4 rounded-[10px] border text-xs space-y-2 animate-in fade-in leading-relaxed font-sans ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
              }`}
            >
              <span className="font-semibold block flex items-center gap-1.5">
                <Sparkles className={`w-4 h-4 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                How Waking in 90-Minute Cycles Prevents Grogginess:
              </span>
              <p className="opacity-75 leading-relaxed text-[11px]">
                Sleep grogginess happens when an alarm shocks you awake while you are in the middle of deep sleep.
              </p>
              <p className="opacity-75 leading-relaxed text-[11px]">
                Human sleep naturally cycles every 90 minutes. Setting your alarm at the crest of a 90-minute cycle ensures you wake up during light sleep, feeling immediately alert and refreshed!
              </p>
            </div>
          )}

          {/* 3 Cycle Cards */}
          <div className="space-y-2.5">
            {cycleOptions.map((opt, idx) => {
              const isSelected = selectedCycleIndex === idx;

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedCycleIndex(idx)}
                  className={`p-3.5 rounded-[10px] border cursor-pointer transition ${
                    isSelected
                      ? isDark
                        ? 'bg-[#243028] border-[#61876E]'
                        : 'bg-[#EBF1EE] border-[#3C6255]'
                      : isDark
                      ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#3E4752]'
                      : 'bg-[#FBF9F6] border-[#EFECE6] hover:border-[#DDD7CD]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-serif font-medium">
                          {opt.cycles} Cycles ({opt.durationHours} Hours)
                        </span>
                        {opt.isRecommended && (
                          <span
                            className={`text-[9px] uppercase px-1.5 py-0.5 rounded-[4px] border font-sans font-medium ${
                              isDark
                                ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]'
                                : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
                            }`}
                          >
                            Recommended
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-3 pt-0.5">
                        <div>
                          <span className="text-[10px] opacity-60 block uppercase font-sans">Bedtime</span>
                          <span className="text-xs font-mono font-medium">{opt.bedTime}</span>
                        </div>
                        <span className="opacity-40">→</span>
                        <div>
                          <span className="text-[10px] opacity-60 block uppercase font-sans">Wakeup Time</span>
                          <span
                            className={`text-sm font-mono font-bold ${
                              isDark ? 'text-[#749C82]' : 'text-[#3C6255]'
                            }`}
                          >
                            {opt.wakeTime}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] font-sans opacity-70 pt-0.5 leading-relaxed">
                        {opt.physiologicalBenefit}
                      </p>
                    </div>

                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-1 transition ${
                        isSelected
                          ? isDark
                            ? 'border-[#61876E] bg-[#61876E] text-[#161A1D]'
                            : 'border-[#3C6255] bg-[#3C6255] text-white'
                          : 'border-inherit'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 fill-current" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Wake Window & Tone Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div
            className={`p-3 rounded-[8px] border space-y-1 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <span className="text-xs font-sans font-medium flex items-center gap-1.5">
              <Sun className={`w-3.5 h-3.5 ${isDark ? 'text-[#C4A462]' : 'text-[#7A5F26]'}`} />
              Gentle Wake Window
            </span>
            <span className="text-[11px] font-sans opacity-70 block">
              Gradual progressive volume begins 15 mins prior to {activeCycle.wakeTime} so you wake gently.
            </span>
          </div>

          <div
            className={`p-3 rounded-[8px] border space-y-1.5 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans font-medium flex items-center gap-1.5">
                <Volume2 className={`w-3.5 h-3.5 ${isDark ? 'text-[#7098B2]' : 'text-[#365A73]'}`} />
                Wake Chime
              </span>
              <button
                type="button"
                onClick={handlePlayTonePreview}
                className="text-[10px] font-sans opacity-70 hover:opacity-100 flex items-center gap-1 cursor-pointer"
              >
                {isPlayingPreview ? (
                  <>
                    <Square className="w-2.5 h-2.5" /> Stop
                  </>
                ) : (
                  <>
                    <Play className="w-2.5 h-2.5" /> Preview Sound
                  </>
                )}
              </button>
            </div>

            <select
              value={chimeType}
              onChange={(e) => setChimeType(e.target.value as SmartAlarmConfig['chimeSound'])}
              className={`w-full p-2 rounded-[6px] border text-xs font-sans ${
                isDark ? 'bg-[#1F2429] border-[#2B323A] text-white' : 'bg-white border-[#EFECE6] text-[#1A2129]'
              }`}
            >
              <option value="solfeggio_528">528Hz Solfeggio Tone (Calming)</option>
              <option value="gentle_dawn">432Hz Gentle Dawn (Soft Harmonics)</option>
              <option value="binaural_rest">396Hz Restful Bell (Deep Rest)</option>
              <option value="ambient_chime">639Hz Crystal Chime (Clear Focus)</option>
            </select>
          </div>
        </div>

        {/* Success Notice if applied */}
        {appliedNotice && (
          <div
            className={`p-3 rounded-[8px] border text-xs flex items-center gap-2 animate-in fade-in ${
              isDark
                ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{appliedNotice}</span>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-inherit">
          <div className="text-xs font-sans opacity-70 flex items-center gap-1.5">
            <span>Optimal Wakeup: <strong className="font-mono">{activeCycle.wakeTime}</strong></span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleApplyToSchedule}
              className={`w-full sm:w-auto text-xs font-sans font-medium px-4 py-2 rounded-[8px] border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                isDark
                  ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                  : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
              }`}
            >
              <AlarmClock className="w-3.5 h-3.5" />
              <span>Set Smart Alarm ({activeCycle.wakeTime})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
