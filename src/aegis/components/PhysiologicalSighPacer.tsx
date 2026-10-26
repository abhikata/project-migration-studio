import React, { useState, useEffect } from 'react';
import { X, Play, Pause, RotateCcw, Wind } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface PhysiologicalSighPacerProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteSession?: () => void;
}

type BreathPhase = 'idle' | 'inhale1' | 'inhale2' | 'exhale';

export const PhysiologicalSighPacer: React.FC<PhysiologicalSighPacerProps> = ({
  isOpen,
  onClose,
  onCompleteSession,
}) => {
  const { isDark } = useTheme();
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>('idle');
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const targetCycles = 5;

  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (isActive) {
      if (phase === 'idle') {
        setPhase('inhale1');
      } else if (phase === 'inhale1') {
        // Deep nasal inhale: 2.5 seconds
        timer = setTimeout(() => {
          setPhase('inhale2');
        }, 2500);
      } else if (phase === 'inhale2') {
        // Quick sharp top-off inhale: 1.2 seconds
        timer = setTimeout(() => {
          setPhase('exhale');
        }, 1200);
      } else if (phase === 'exhale') {
        // Extended passive oral exhale: 6.0 seconds
        timer = setTimeout(() => {
          setCyclesCompleted((prev) => {
            const next = prev + 1;
            if (next >= targetCycles) {
              setIsActive(false);
              setPhase('idle');
              if (onCompleteSession) onCompleteSession();
              return next;
            }
            setPhase('inhale1');
            return next;
          });
        }, 6000);
      }
    } else {
      setPhase('idle');
    }

    return () => clearTimeout(timer);
  }, [isActive, phase, cyclesCompleted, onCompleteSession]);

  if (!isOpen) return null;

  const getPhaseInstruction = () => {
    switch (phase) {
      case 'inhale1':
        return {
          title: '1. Inhale Deeply (Nose)',
          sub: 'Fill your lungs to ~80% through your nose',
          circleScale: 'scale-125 border-[#3C6255] dark:border-[#61876E]',
          textColor: isDark ? 'text-[#749C82]' : 'text-[#3C6255]',
        };
      case 'inhale2':
        return {
          title: '2. Extra Sip of Air',
          sub: 'One more quick nasal sip to open up your lungs fully',
          circleScale: 'scale-150 border-[#C4A462]',
          textColor: 'text-[#C4A462]',
        };
      case 'exhale':
        return {
          title: '3. Long Slow Exhale (Mouth)',
          sub: 'Slowly let the air out through your mouth to drop your heart rate',
          circleScale: 'scale-90 border-[#7098B2]',
          textColor: 'text-[#7098B2]',
        };
      default:
        return {
          title: 'Ready to Reset',
          sub: '5 calming breaths to slow your racing mind and relax your body',
          circleScale: 'scale-100 border-inherit',
          textColor: isDark ? 'text-slate-300' : 'text-slate-700',
        };
    }
  };

  const currentInfo = getPhaseInstruction();

  const handleReset = () => {
    setIsActive(false);
    setPhase('idle');
    setCyclesCompleted(0);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`border rounded-[12px] max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-6 text-center animate-in fade-in relative overflow-hidden ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-inherit text-left">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-[8px] border flex items-center justify-center ${
                isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              <Wind className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-normal tracking-tight">Calming Breathwork Pacer</h3>
              <span className="text-xs font-sans opacity-60">Two quick inhales, one slow exhale</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[6px] opacity-60 hover:opacity-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Visual Breathing Pacer Circle */}
        <div className="relative flex items-center justify-center py-6">
          <div
            className={`w-36 h-36 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-1000 ease-in-out ${currentInfo.circleScale}`}
          >
            <Wind className={`w-7 h-7 ${currentInfo.textColor} transition-colors`} />
            <span className={`text-xs font-serif font-medium mt-1 uppercase tracking-wider ${currentInfo.textColor}`}>
              {phase === 'idle' ? 'Ready' : phase.replace(/[0-9]/, '')}
            </span>
          </div>
        </div>

        {/* Live Instruction Text */}
        <div className="space-y-1">
          <h4 className="font-serif text-lg font-normal tracking-tight">{currentInfo.title}</h4>
          <p className="text-xs font-sans opacity-60 max-w-xs mx-auto">{currentInfo.sub}</p>
        </div>

        {/* Cycle Count Tracker */}
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: targetCycles }).map((_, i) => (
            <div
              key={i}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                i < cyclesCompleted
                  ? isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]'
                  : isDark ? 'bg-[#2B323A]' : 'bg-[#EFECE6]'
              }`}
            />
          ))}
          <span className="text-xs font-mono opacity-50 ml-2">
            {cyclesCompleted} / {targetCycles} cycles
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`text-xs font-sans font-medium px-5 py-2.5 rounded-[8px] border transition flex items-center gap-2 cursor-pointer ${
              isActive
                ? isDark
                  ? 'bg-[#161A1D] border-[#2B323A] text-slate-200'
                  : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-800'
                : isDark
                ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
            }`}
          >
            {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isActive ? 'Pause' : cyclesCompleted > 0 ? 'Resume' : 'Start Calming Breaths'}</span>
          </button>

          <button
            onClick={handleReset}
            className={`text-xs p-2.5 rounded-[8px] border transition cursor-pointer ${
              isDark
                ? 'bg-[#161A1D] border-[#2B323A] text-slate-300'
                : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
            }`}
            title="Reset Pacer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
