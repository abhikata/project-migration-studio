// @ts-nocheck
import React from 'react';
import { DailyCheckIn, BiomarkerData, AdaptiveBufferAlert } from '../types';
import { useTheme } from '../context/ThemeContext';
import { MindfulCheckInCard } from './MindfulCheckInCard';
import { AdaptiveBufferCard } from './AdaptiveBufferCard';
import { DailyJournalCard } from './DailyJournalCard';
import { ConsistencyTracker } from './ConsistencyTracker';
import { Moon, Heart, Activity, Clock, ShieldCheck, ArrowRight, Zap, Check } from 'lucide-react';

interface DailyCheckInViewProps {
  onSaveCheckIn: (checkIn: DailyCheckIn) => void;
  latestCheckIn?: DailyCheckIn;
  biomarkers: BiomarkerData;
  onRefreshBiomarkers?: () => void;
  adaptiveBufferAlert: AdaptiveBufferAlert;
  onApproveAdaptiveBuffer: (id: string) => void;
  onOpenSmartAlarm?: () => void;
  onTriggerCrisisModal?: () => void;
  onNavigateToReports?: () => void;
  onNavigateToSleepTab?: () => void;
  tier?: string;
  journalText?: string;
  onSaveJournal?: (text:string)=>void;
}

export const DailyCheckInView: React.FC<DailyCheckInViewProps> = ({
  onSaveCheckIn,
  latestCheckIn,
  biomarkers,
  adaptiveBufferAlert,
  onApproveAdaptiveBuffer,
  onOpenSmartAlarm,
  onTriggerCrisisModal,
  onNavigateToSleepTab,
  journalText,
  onSaveJournal,
}) => {
  const { isDark } = useTheme();

  const handleJournalSave = (newText: string) => {
    if (latestCheckIn) {
      onSaveCheckIn({
        ...latestCheckIn,
        journalText: newText,
      });
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      
      {/* 1. Adaptive Buffer Notification Alert (Quiet & Actionable) */}
      {!adaptiveBufferAlert.isApproved&&<AdaptiveBufferCard
        alert={adaptiveBufferAlert}
        onApproveShift={onApproveAdaptiveBuffer}
      />}

      {/* 2. Primary Single Focus Component: 1-Minute Mindful Check-in */}
      <MindfulCheckInCard
        onSaveCheckIn={onSaveCheckIn}
        latestCheckIn={latestCheckIn}
        biomarkers={biomarkers}
        onOpenSmartAlarm={onOpenSmartAlarm}
        onTriggerCrisisModal={onTriggerCrisisModal}
        onNavigateToSchedule={onNavigateToSleepTab}
      />

      {/* 3. Thoughtful Daily Journaling with Non-Clinical Daily Prompt */}
      <DailyJournalCard
        initialText={journalText ?? latestCheckIn?.journalText ?? ''}
        onSaveJournal={onSaveJournal ?? handleJournalSave}
      />

      {/* 4. Visual Consistency Tracker (Check-in & Journal Streaks & Rewards) */}
      <ConsistencyTracker
        hasCompletedCheckInToday={Boolean(latestCheckIn?.prs)}
        hasCompletedJournalToday={Boolean(latestCheckIn?.journalText && latestCheckIn.journalText.length > 5)}
        onNavigateToCheckIn={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* 3. Quiet Editorial Baseline Snapshot: Autonomic Resilience & Sleep Health */}
      <div
        className={`rounded-[12px] p-6 transition-colors duration-200 border ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-inherit">
          <div className="space-y-1">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Body & Sleep Status
            </span>
            <h3 className="font-serif text-lg sm:text-xl font-medium tracking-tight">
              Rest, Energy & Heart Health
            </h3>
            <p className="text-xs font-sans opacity-60">
              Synced from your watch and phone · Heart rate, sleep duration, and daily activity
            </p>
          </div>

          {onNavigateToSleepTab && (
            <button
              onClick={onNavigateToSleepTab}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-sans font-medium border flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto ${
                isDark
                  ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                  : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255]'
              }`}
            >
              <span>View Sleep Details</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-70" />
            </button>
          )}
        </div>

        {/* 4 Telemetry Blocks in Regular English */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-5">
          {/* Metric 1: Resting HRV */}
          <div
            className={`p-3.5 rounded-[8px] border space-y-1 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-sans font-semibold uppercase opacity-60">Heart Rate Variability</span>
              <Heart className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            </div>
            <div className="font-serif text-2xl font-normal">
              {biomarkers.hrvMs} <span className="text-xs font-sans opacity-50">ms</span>
            </div>
            <p className="text-[10px] font-sans opacity-60">
              {biomarkers.hrvMs >= 65 ? 'Good stress recovery' : 'Normal daily range'}
            </p>
          </div>

          {/* Metric 2: Sleep Duration */}
          <div
            className={`p-3.5 rounded-[8px] border space-y-1 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-sans font-semibold uppercase opacity-60">Sleep Last Night</span>
              <Moon className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            </div>
            <div className="font-serif text-2xl font-normal">
              {biomarkers.sleepHours} <span className="text-xs font-sans opacity-50">hrs</span>
            </div>
            <p className="text-[10px] font-sans opacity-60">
              {biomarkers.sleepHours >= 7 ? 'Well rested' : 'Could use extra rest tonight'}
            </p>
          </div>

          {/* Metric 3: Restorative Battery */}
          <div
            className={`p-3.5 rounded-[8px] border space-y-1 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-sans font-semibold uppercase opacity-60">Energy Level</span>
              <Zap className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            </div>
            <div className="font-serif text-2xl font-normal">
              {biomarkers.batteryLevel}%
            </div>
            <p className="text-[10px] font-sans opacity-60">
              Ready for your daily tasks
            </p>
          </div>

          {/* Metric 4: Somatic Steps / Movement */}
          <div
            className={`p-3.5 rounded-[8px] border space-y-1 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-sans font-semibold uppercase opacity-60">Daily Steps</span>
              <Activity className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            </div>
            <div className="font-serif text-2xl font-normal">
              {biomarkers.steps.toLocaleString()} <span className="text-xs font-sans opacity-50">steps</span>
            </div>
            <p className="text-[10px] font-sans opacity-60">
              Light movement logged today
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
