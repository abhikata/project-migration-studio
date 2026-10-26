import React, { useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Flame, PenLine, Sparkles, Award, Check, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';

interface ConsistencyTrackerProps {
  hasCompletedCheckInToday: boolean;
  hasCompletedJournalToday: boolean;
  onNavigateToCheckIn?: () => void;
}

export const ConsistencyTracker: React.FC<ConsistencyTrackerProps> = ({
  hasCompletedCheckInToday,
  hasCompletedJournalToday,
  onNavigateToCheckIn,
}) => {
  const { isDark } = useTheme();

  // 14 days of realistic streak history leading up to today
  const streakHistory = useMemo(() => {
    const days = [];
    const today = new Date();

    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const isToday = i === 0;

      // Realistic historical completion
      // Let day 5 be a partial day (checked in, didn't journal) to feel authentic
      const checkInDone = isToday ? hasCompletedCheckInToday : true;
      const journalDone = isToday ? hasCompletedJournalToday : i !== 5;

      days.push({
        dayIndex: 13 - i,
        date: d.toISOString().split('T')[0],
        dayLetter: new Intl.DateTimeFormat('en-US', { weekday: 'narrow' }).format(d),
        dayNum: d.getDate(),
        isToday,
        checkInDone,
        journalDone,
        fullyComplete: checkInDone && journalDone,
      });
    }
    return days;
  }, [hasCompletedCheckInToday, hasCompletedJournalToday]);

  const checkInStreakCount = hasCompletedCheckInToday ? 13 : 12;
  const journalStreakCount = hasCompletedJournalToday ? 9 : 8;

  const milestones = [
    { title: '3-Day Foundation', unlocked: true, desc: 'Built the first intentional pause.' },
    { title: '7-Day Rhythm', unlocked: true, desc: 'Consistent baseline check-ins.' },
    { title: '14-Day Habit', unlocked: checkInStreakCount >= 14, desc: 'Nervous system calibration becomes second nature.' },
    { title: '30-Day Equanimity', unlocked: checkInStreakCount >= 30, desc: 'Sustained burnout protection.' },
  ];

  return (
    <div
      className={`border rounded-[12px] p-6 sm:p-7 transition-colors duration-200 space-y-6 ${
        isDark
          ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
          : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-inherit">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Consistency Tracker
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-xs font-sans opacity-60">Daily Rhythms</span>
          </div>

          <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-tight">
            Mindful Check-in & Journaling Streaks
          </h3>

          <p className="text-xs sm:text-sm font-sans opacity-70 leading-relaxed max-w-xl">
            Gentle consistency compounds over time. Checking in daily helps you catch exhaustion before it becomes structural.
          </p>
        </div>

        {/* Streaks Badges */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Check-in Streak */}
          <div
            className={`p-3 rounded-[8px] border text-center min-w-[95px] ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center justify-center gap-1 text-[#C4A462] mb-0.5">
              <Flame className="w-4 h-4 fill-current" />
              <span className="font-serif text-xl font-normal">{checkInStreakCount}</span>
            </div>
            <span className="text-[10px] font-sans opacity-60 uppercase tracking-wider block">
              Check-in Days
            </span>
          </div>

          {/* Journal Streak */}
          <div
            className={`p-3 rounded-[8px] border text-center min-w-[95px] ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center justify-center gap-1 text-[#7098B2] mb-0.5">
              <PenLine className="w-4 h-4" />
              <span className="font-serif text-xl font-normal">{journalStreakCount}</span>
            </div>
            <span className="text-[10px] font-sans opacity-60 uppercase tracking-wider block">
              Journal Days
            </span>
          </div>
        </div>
      </div>

      {/* 14-Day Micro Heatmap */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-sans">
          <span className="font-medium opacity-80">Last 14 Days Activity</span>
          <div className="flex items-center gap-3 text-[11px] opacity-60">
            <span className="flex items-center gap-1">
              <span className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]'}`} />
              Both Done
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C4A462]" />
              Check-in Only
            </span>
          </div>
        </div>

        {/* The 14 Day Grid */}
        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
          {streakHistory.map((day) => {
            const isFull = day.checkInDone && day.journalDone;
            const isPartial = day.checkInDone && !day.journalDone;

            return (
              <div
                key={day.date}
                className={`p-2 rounded-[8px] border text-center space-y-1.5 transition ${
                  day.isToday
                    ? isDark
                      ? 'ring-1 ring-[#61876E] border-[#61876E]/60 bg-[#161A1D]'
                      : 'ring-1 ring-[#3C6255] border-[#3C6255]/60 bg-[#FBF9F6]'
                    : isDark
                    ? 'bg-[#161A1D] border-[#2B323A]'
                    : 'bg-[#FBF9F6] border-[#EFECE6]'
                }`}
              >
                <div className="flex justify-between items-center text-[10px] font-mono opacity-60">
                  <span>{day.dayLetter}</span>
                  <span>{day.dayNum}</span>
                </div>

                {/* Completion Indicator Dot */}
                <div className="flex justify-center items-center py-1">
                  {isFull ? (
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-white ${
                        isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]'
                      }`}
                      title={`${day.date}: Check-in & Journal completed`}
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  ) : isPartial ? (
                    <div
                      className="w-5 h-5 rounded-full bg-[#C4A462] flex items-center justify-center text-[#161A1D]"
                      title={`${day.date}: Check-in completed`}
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  ) : (
                    <div
                      className="w-5 h-5 rounded-full border border-dashed border-inherit opacity-40"
                      title={`${day.date}: Pending`}
                    />
                  )}
                </div>

                <span className="text-[9px] font-sans opacity-50 block truncate">
                  {day.isToday ? 'Today' : isFull ? 'Complete' : 'Checked'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Milestone Rewards & Today's Achievement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        
        {/* Today's Checklist */}
        <div
          className={`p-4 rounded-[10px] border space-y-3 ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-sans font-semibold opacity-60 tracking-wider">
              Today's Rituals
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-[4px] font-sans font-medium border ${
                hasCompletedCheckInToday && hasCompletedJournalToday
                  ? isDark
                    ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                    : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                  : isDark
                  ? 'bg-[#2E2B24] text-[#C4A462] border-[#3E382A]'
                  : 'bg-[#FAF5EC] text-[#7A5F26] border-[#EBDDC5]'
              }`}
            >
              {hasCompletedCheckInToday && hasCompletedJournalToday ? 'Both Done' : 'In Progress'}
            </span>
          </div>

          <div className="space-y-2 text-xs font-sans">
            {/* Mindful Check-in item */}
            <div className="flex items-center justify-between p-2 rounded-[6px] border border-inherit">
              <div className="flex items-center gap-2">
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center ${
                    hasCompletedCheckInToday
                      ? isDark ? 'bg-[#61876E] text-[#161A1D]' : 'bg-[#3C6255] text-white'
                      : 'border border-inherit'
                  }`}
                >
                  {hasCompletedCheckInToday && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
                <span>1-Minute Mindful Check-in</span>
              </div>
              <span className="text-[11px] opacity-60">
                {hasCompletedCheckInToday ? 'Logged' : 'Pending'}
              </span>
            </div>

            {/* Daily Journal item */}
            <div className="flex items-center justify-between p-2 rounded-[6px] border border-inherit">
              <div className="flex items-center gap-2">
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center ${
                    hasCompletedJournalToday
                      ? isDark ? 'bg-[#61876E] text-[#161A1D]' : 'bg-[#3C6255] text-white'
                      : 'border border-inherit'
                  }`}
                >
                  {hasCompletedJournalToday && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
                <span>Evening Journal Reflection</span>
              </div>
              <span className="text-[11px] opacity-60">
                {hasCompletedJournalToday ? 'Saved' : 'Pending'}
              </span>
            </div>
          </div>
        </div>

        {/* Milestone Badges */}
        <div
          className={`p-4 rounded-[10px] border space-y-3 ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-sans font-semibold opacity-60 tracking-wider">
              Milestone Badges
            </span>
            <span className="text-[10px] opacity-50 font-sans">Quiet Achievements</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {milestones.map((m) => (
              <div
                key={m.title}
                className={`p-2.5 rounded-[6px] border space-y-1 transition ${
                  m.unlocked
                    ? isDark
                      ? 'bg-[#1F2429] border-[#2E3D33]'
                      : 'bg-white border-[#DCE5E0]'
                    : isDark
                    ? 'bg-[#161A1D] border-[#2B323A] opacity-40'
                    : 'bg-[#FBF9F6] border-[#EFECE6] opacity-40'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Award
                    className={`w-3.5 h-3.5 ${
                      m.unlocked
                        ? isDark ? 'text-[#749C82]' : 'text-[#3C6255]'
                        : 'opacity-40'
                    }`}
                  />
                  <span className="font-serif text-xs font-medium tracking-tight">
                    {m.title}
                  </span>
                </div>
                <p className="text-[10px] font-sans opacity-70 leading-tight">
                  {m.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
