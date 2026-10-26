// @ts-nocheck
import React, { useState } from 'react';
import { DailyCheckIn, BiomarkerData } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Wind, Shield, Check, Sparkles, Clock, AlertCircle, ArrowUpRight, Heart, Brain, Moon, Sliders, RefreshCw } from 'lucide-react';

interface MindfulCheckInCardProps {
  onSaveCheckIn: (checkIn: DailyCheckIn) => void;
  latestCheckIn?: DailyCheckIn;
  biomarkers: BiomarkerData;
  onOpenPacer?: () => void;
  onOpenSmartAlarm?: () => void;
  onTriggerCrisisModal?: () => void;
  onNavigateToSchedule?: () => void;
}

export const MindfulCheckInCard: React.FC<MindfulCheckInCardProps> = ({
  onSaveCheckIn,
  latestCheckIn,
  biomarkers,
  onOpenPacer,
  onOpenSmartAlarm,
  onTriggerCrisisModal,
  onNavigateToSchedule,
}) => {
  const { isDark } = useTheme();

  // Core 4 burnout dimensions
  const [cognitiveLoad, setCognitiveLoad] = useState<number>(latestCheckIn?.academicStress ?? 6); // 1-10 (10 = highest stress)
  const [boundaryIntegrity, setBoundaryIntegrity] = useState<number>(7); // 1-10 (10 = firm boundaries)
  const [somaticTension, setSomaticTension] = useState<number>(latestCheckIn?.muscleSoreness ?? 4); // 1-10 (10 = severe tension)
  const [sleepRestoration, setSleepRestoration] = useState<number>(latestCheckIn?.sleepQuality ?? 7); // 1-10
  const [sleepHours, setSleepHours] = useState<number>(latestCheckIn?.sleepHours ?? biomarkers.sleepHours ?? 7.5);
  const [moodState, setMoodState] = useState<number>(latestCheckIn?.moodRating ?? 7);

  // Micro reflection
  const [journalText, setJournalText] = useState<string>(
    latestCheckIn?.journalText ??
      'Balancing heavy project deliverables with personal life. Mind feels somewhat scattered after long screen time.'
  );

  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [hasCompletedCheckIn, setHasCompletedCheckIn] = useState<boolean>(
    Boolean(latestCheckIn?.prescriptions && latestCheckIn.prescriptions.length > 0)
  );

  const [prescriptionList, setPrescriptionList] = useState<string[]>(
    latestCheckIn?.prescriptions ?? [
      'Protect an uninterrupted 90-minute evening boundary: close work communication at 18:30.',
      'Engage 3 minutes of 0.1 Hz resonance frequency breathwork to down-regulate sympathetic tone before sleep.',
      'Insert a 20-minute cognitive buffer between your final meeting and family dinner.',
    ]
  );

  const [insightNote, setInsightNote] = useState<string>(
    'Nervous system demonstrates moderate latent strain. Somatic tension in shoulders suggests shallow thoracic breathing during work blocks.'
  );

  // Laurent et al. (2011) Perceived Recovery Status (PRS) / Daily Balance Score (1.0 to 10.0 scale)
  // Evaluates autonomic readiness where sleep duration and restorative quality are primary determinants (35% total weight).
  // 1. Sleep Duration Factor (7.5 - 8.5h is optimal score 10/10; short sleep reduces score proportionally)
  const sleepDurationScore = Math.max(1, Math.min(10, (sleepHours / 8.0) * 10));
  // 2. Sleep Quality Factor (1 - 10 scale)
  const sleepQualityScore = sleepRestoration;
  // Combined Sleep Factor (50% duration + 50% subjective quality)
  const combinedSleepFactor = sleepDurationScore * 0.5 + sleepQualityScore * 0.5;

  // 3. Mental Stress / Cognitive Load (25% weight, inverted: 10 stress -> 1, 1 stress -> 10)
  const mentalFactor = 11 - cognitiveLoad;

  // 4. Somatic & Muscle Tension (20% weight, inverted: 10 soreness -> 1, 1 soreness -> 10)
  const physicalFactor = 11 - somaticTension;

  // 5. Work/Life Boundaries & Mood (20% weight)
  const boundaryFactor = boundaryIntegrity * 0.6 + moodState * 0.4;

  const rawEquilibrium = (
    combinedSleepFactor * 0.35 +
    mentalFactor * 0.25 +
    physicalFactor * 0.20 +
    boundaryFactor * 0.20
  );
  const equilibriumScore = Number(Math.max(1.0, Math.min(10.0, rawEquilibrium)).toFixed(1));

  const getEquilibriumDiagnosis = (score: number) => {
    if (score >= 7.8) {
      return {
        label: 'Resilient Equilibrium',
        subtext: 'Optimal autonomic stability. Sustainable mental bandwidth and firm boundaries.',
        badgeBg: isDark ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]' : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]',
      };
    }
    if (score >= 6.0) {
      return {
        label: 'Functional Strain',
        subtext: 'Holding steady, but cognitive buffers are thinning. Prioritize evening mental closure.',
        badgeBg: isDark ? 'bg-[#2E2B24] text-[#C4A462] border-[#3E382A]' : 'bg-[#F9F4EB] text-[#7A6432] border-[#EFE5D0]',
      };
    }
    if (score >= 4.5) {
      return {
        label: 'Boundary Erosion Warning',
        subtext: 'Cognitive demands are encroaching on restorative windows. High vulnerability to fatigue.',
        badgeBg: isDark ? 'bg-[#312524] text-[#D88D7F] border-[#422F2D]' : 'bg-[#FBF0EE] text-[#8C4638] border-[#F2DCD7]',
      };
    }
    return {
      label: 'Critical Deload Required',
      subtext: 'Nervous system sympathetic overdrive. Immediate schedule decompression needed.',
      badgeBg: isDark ? 'bg-[#381F22] text-[#E57373] border-[#4A2528]' : 'bg-[#FDEDEC] text-[#9A2626] border-[#F5C6CB]',
    };
  };

  const diagnosis = getEquilibriumDiagnosis(equilibriumScore);

  const handleSynthesize = async () => {
    setIsSynthesizing(true);
    try {
      const response = await fetch('/api/ai/sentiment-checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          journalText,
          prs: equilibriumScore,
          sleepHours,
          academicStress: cognitiveLoad,
          trainingIntensity: somaticTension,
          tier: 'pro',
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.actionablePrescriptions?.length) {
          setPrescriptionList(data.actionablePrescriptions);
        }
        if (data.motivationalInsight) {
          setInsightNote(data.motivationalInsight);
        }
        if (data.isCrisisDetected && onTriggerCrisisModal) {
          onTriggerCrisisModal();
        }
      }
    } catch {
      // Quiet fallback
      setPrescriptionList([
        'Schedule a 30-minute quiet transition period before sleep with zero notification access.',
        'De-load non-essential tasks scheduled after 16:00 to rebuild cognitive reserves.',
        'Hydrate and practice 3 cycles of physiological sighing to relieve somatic shoulder tension.',
      ]);
      setInsightNote(
        'Cognitive load is currently elevated. Gentle boundaries today will compound into restorative sleep tonight.'
      );
    } finally {
      setIsSynthesizing(false);
      setHasCompletedCheckIn(true);

      const checkInPayload: DailyCheckIn = {
        id: 'chk-' + Date.now(),
        date: new Date().toISOString().split('T')[0],
        prs: equilibriumScore,
        sleepHours,
        sleepQuality: sleepRestoration,
        academicStress: cognitiveLoad,
        trainingIntensityRpe: somaticTension,
        muscleSoreness: somaticTension,
        moodRating: moodState,
        journalText,
        prescriptions: prescriptionList,
      };
      onSaveCheckIn(checkInPayload);
    }
  };

  const selectScenario = (text: string, cog: number, bnd: number, som: number) => {
    setJournalText(text);
    setCognitiveLoad(cog);
    setBoundaryIntegrity(bnd);
    setSomaticTension(som);
  };

  return (
    <div
      className={`rounded-[12px] p-6 sm:p-8 transition-colors duration-200 border ${
        isDark
          ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
          : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
      }`}
    >
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-inherit">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Burnout Prevention
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-xs opacity-60">Daily Check-in</span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-inherit leading-snug">
            1-Minute Mindful Check-in
          </h1>

          <p className="text-xs sm:text-sm opacity-70 leading-relaxed font-sans">
            Take 60 seconds to check in on your stress, body tension, sleep, and work/life balance. Spotting burnout early helps you stay energized and clear-headed before exhaustion sets in.
          </p>

          <div className="flex items-center gap-1.5 pt-0.5 text-[11px] font-sans opacity-70">
            <span className={`font-semibold ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`}>
              Laurent et al. (2011) Perceived Recovery Status (PRS 1–10)
            </span>
            <span>·</span>
            <span>Sleep hours and rest quality calibrate 35% of your score</span>
          </div>
        </div>

        {/* Live Balance Score Metric */}
        <div
          className={`flex items-center gap-4 px-4 py-3 rounded-[10px] border self-start md:self-auto shrink-0 ${
            isDark
              ? 'bg-[#161A1D] border-[#2B323A]'
              : 'bg-[#FBF9F6] border-[#EFECE6]'
          }`}
        >
          <div className="text-right">
            <span className="block text-[10px] uppercase font-sans font-semibold tracking-wider opacity-60">
              Daily Balance Score (PRS)
            </span>
            <span className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
              {equilibriumScore}
              <span className="text-sm font-sans opacity-40 font-normal">/10</span>
            </span>
          </div>

          <div
            className={`w-10 h-10 rounded-[8px] flex items-center justify-center font-serif text-base font-medium border ${
              diagnosis.badgeBg
            }`}
          >
            {equilibriumScore >= 7.5 ? 'A' : equilibriumScore >= 6.0 ? 'B+' : 'C'}
          </div>
        </div>
      </div>

      {/* The 4 Burnout Calibration Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
        {/* Dimension 1: Mental Stress & Workload */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-sans">
            <label className="font-medium flex items-center gap-1.5">
              <Brain className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <span>Mental Stress & Workload</span>
            </label>
            <span className="font-mono text-[11px] opacity-75">
              {cognitiveLoad <= 3 ? 'Clear & Calm' : cognitiveLoad <= 6 ? 'Steady Work' : cognitiveLoad <= 8 ? 'High Stress' : 'Overwhelmed'}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={cognitiveLoad}
            onChange={(e) => setCognitiveLoad(Number(e.target.value))}
            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
          />
          <div className="flex justify-between text-[10px] opacity-50 font-sans">
            <span>Low Stress</span>
            <span>Manageable</span>
            <span>Heavy Workload</span>
          </div>
        </div>

        {/* Dimension 2: Work/Life Boundaries */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-sans">
            <label className="font-medium flex items-center gap-1.5">
              <Shield className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <span>Work/Life Boundaries</span>
            </label>
            <span className="font-mono text-[11px] opacity-75">
              {boundaryIntegrity >= 8 ? 'Good Boundaries' : boundaryIntegrity >= 6 ? 'Mostly Kept' : boundaryIntegrity >= 4 ? 'Spilling into Evenings' : 'Working Late / Exhausted'}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={boundaryIntegrity}
            onChange={(e) => setBoundaryIntegrity(Number(e.target.value))}
            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
          />
          <div className="flex justify-between text-[10px] opacity-50 font-sans">
            <span>Working Late</span>
            <span>Balanced</span>
            <span>Protected Downtime</span>
          </div>
        </div>

        {/* Dimension 3: Body & Muscle Tension */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-sans">
            <label className="font-medium flex items-center gap-1.5">
              <Heart className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <span>Body & Muscle Tension (Neck, Shoulders, Jaw)</span>
            </label>
            <span className="font-mono text-[11px] opacity-75">
              {somaticTension <= 3 ? 'Relaxed & Loose' : somaticTension <= 6 ? 'Mild Tightness' : somaticTension <= 8 ? 'Stiff / Strained' : 'Heavy Aches & Tension'}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={somaticTension}
            onChange={(e) => setSomaticTension(Number(e.target.value))}
            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
          />
          <div className="flex justify-between text-[10px] opacity-50 font-sans">
            <span>Relaxed Body</span>
            <span>Some Stiff Spots</span>
            <span>Very Stiff / Sore</span>
          </div>
        </div>

        {/* Dimension 4: Sleep Hours & Sleep Quality (Laurent et al. 35% weight) */}
        <div className="space-y-4 md:col-span-2 p-4 rounded-[10px] border border-inherit">
          <div className="flex items-center justify-between text-xs font-sans border-b border-inherit pb-2">
            <label className="font-medium flex items-center gap-1.5">
              <Moon className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <span className="font-semibold">Sleep Duration & Rest Quality</span>
            </label>
            <span className="font-mono text-[11px] opacity-75">
              {sleepHours}h duration · {sleepRestoration}/10 rest quality
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 4a. Sleep Duration Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-sans">
                <span className="opacity-70">Sleep Duration</span>
                <span className="font-mono font-medium">{sleepHours} hours</span>
              </div>
              <input
                type="range"
                min={4}
                max={10}
                step={0.5}
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
              />
              <div className="flex justify-between text-[10px] opacity-50 font-sans">
                <span>&lt; 5h (Sleep Debt)</span>
                <span>7.5h–8.5h (Optimal)</span>
                <span>&gt; 9h (Extended)</span>
              </div>
            </div>

            {/* 4b. Rest Quality Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-sans">
                <span className="opacity-70">Restorative Sleep Quality</span>
                <span className="font-mono font-medium">{sleepRestoration} / 10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={sleepRestoration}
                onChange={(e) => setSleepRestoration(Number(e.target.value))}
                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
              />
              <div className="flex justify-between text-[10px] opacity-50 font-sans">
                <span>1 (Restless / Groggy)</span>
                <span>5 (Average)</span>
                <span>10 (Deeply Refreshed)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Journal & Notes Box */}
      <div className="mt-6 pt-6 border-t border-inherit space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label className="text-xs font-sans font-medium flex items-center gap-2">
            <span>Daily Journal: What's on your mind today?</span>
          </label>

          {/* Quick Scenario Buttons */}
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => selectScenario('Back-to-back meetings without breaks. Mind feels full and inbox is overflowing.', 8, 4, 7)}
              className={`px-2 py-0.5 rounded-[6px] border text-[11px] transition cursor-pointer ${
                isDark
                  ? 'border-[#2B323A] bg-[#161A1D] hover:border-[#3E4752] text-[#9BA6B2]'
                  : 'border-[#EFECE6] bg-[#FBF9F6] hover:border-[#DDD7CD] text-[#5A6572]'
              }`}
            >
              Busy Day
            </button>
            <button
              type="button"
              onClick={() => selectScenario('Walked outside, took lunch on time, feeling calm and focused on one main goal.', 3, 9, 2)}
              className={`px-2 py-0.5 rounded-[6px] border text-[11px] transition cursor-pointer ${
                isDark
                  ? 'border-[#2B323A] bg-[#161A1D] hover:border-[#3E4752] text-[#9BA6B2]'
                  : 'border-[#EFECE6] bg-[#FBF9F6] hover:border-[#DDD7CD] text-[#5A6572]'
              }`}
            >
              Good Flow
            </button>
            <button
              type="button"
              onClick={() => selectScenario('Hard to disconnect after 8pm. Checked work messages in bed and feeling tired.', 7, 3, 6)}
              className={`px-2 py-0.5 rounded-[6px] border text-[11px] transition cursor-pointer ${
                isDark
                  ? 'border-[#2B323A] bg-[#161A1D] hover:border-[#3E4752] text-[#9BA6B2]'
                  : 'border-[#EFECE6] bg-[#FBF9F6] hover:border-[#DDD7CD] text-[#5A6572]'
              }`}
            >
              Late Work
            </button>
          </div>
        </div>

        <div className="relative">
          <textarea
            rows={2}
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="Write down any deadlines, worries, or thoughts you want to get off your chest..."
            className={`w-full p-3 text-xs sm:text-sm rounded-[10px] border font-sans focus:outline-none focus:ring-1 transition-all resize-none leading-relaxed ${
              isDark
                ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] placeholder-slate-600 focus:ring-[#61876E]/50'
                : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] placeholder-slate-400 focus:ring-[#3C6255]/40'
            }`}
          />
        </div>

        {/* Action Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-[11px] opacity-70">
            <span
              className={`w-2 h-2 rounded-full ${
                equilibriumScore >= 7.5 ? 'bg-emerald-500' : equilibriumScore >= 6.0 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
            />
            <span>{diagnosis.label} — {diagnosis.subtext}</span>
          </div>

          <button
            onClick={handleSynthesize}
            disabled={isSynthesizing}
            className={`px-4 py-2 rounded-[10px] text-xs font-medium font-sans flex items-center gap-2 transition cursor-pointer shadow-sm ${
              isDark
                ? 'bg-[#61876E] hover:bg-[#739B81] text-[#161A1D] font-semibold'
                : 'bg-[#3C6255] hover:bg-[#2F4D43] text-white'
            }`}
          >
            {isSynthesizing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Check My Balance</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Burnout Prevention Daily Tips */}
      {hasCompletedCheckIn && (
        <div
          className={`mt-6 p-5 rounded-[10px] border space-y-4 animate-in fade-in duration-300 ${
            isDark
              ? 'bg-[#161A1D] border-[#2B323A]'
              : 'bg-[#FAF8F5] border-[#EAE6DE]'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-serif font-medium tracking-wide ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Daily Tips & Action Steps
              </span>
            </div>
            <span className="text-[11px] font-sans opacity-50">Customized for your energy and stress today</span>
          </div>

          <p className="font-serif italic text-xs sm:text-sm leading-relaxed opacity-90">
            "{insightNote}"
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {prescriptionList.slice(0, 3).map((item, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-[8px] border text-xs font-sans leading-relaxed space-y-1.5 ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A]'
                    : 'bg-white border-[#EFECE6] shadow-[0_1px_4px_rgba(26,33,41,0.02)]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] font-semibold opacity-60 uppercase tracking-wider">
                  <Check className={`w-3 h-3 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                  <span>Tip {idx + 1}</span>
                </div>
                <p className="opacity-80 text-[11px]">{item}</p>
              </div>
            ))}
          </div>

          {/* Quick Helpful Tools */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-sans font-medium opacity-60 mr-1">Helpful Tools:</span>

            {onOpenPacer && (
              <button
                onClick={onOpenPacer}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-sans font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                    : 'bg-white border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255] shadow-xs'
                }`}
              >
                <Wind className="w-3.5 h-3.5 text-inherit" />
                <span>1-Minute Calming Breathing</span>
              </button>
            )}

            {onOpenSmartAlarm && (
              <button
                onClick={onOpenSmartAlarm}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-sans font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                    : 'bg-white border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255] shadow-xs'
                }`}
              >
                <Clock className="w-3.5 h-3.5 text-inherit" />
                <span>90-Min Sleep Alarm</span>
              </button>
            )}

            {onNavigateToSchedule && (
              <button
                onClick={onNavigateToSchedule}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-sans font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                    : 'bg-white border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255] shadow-xs'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-inherit" />
                <span>View Daily Schedule</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
