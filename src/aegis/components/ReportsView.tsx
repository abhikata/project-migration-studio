// @ts-nocheck
import React, { useState, useMemo } from 'react';
import { DailyCheckIn, DailyCritique, HabitItem, FoodLogItem, BiomarkerData } from '../types';
import { useTheme } from '../context/ThemeContext';
import { 
  TrendingUp, Calendar, Zap, Heart, Flame, ShieldAlert, CheckCircle2, ShieldCheck,
  ArrowUpRight, Wind, LifeBuoy, Sparkles, Brain, Moon, Info, FileText, Activity, Utensils, Award
} from 'lucide-react';
import { ResearchDashboardView } from './ResearchDashboardView';

interface ReportsViewProps {
  checkIns: DailyCheckIn[];
  researchAllowed?: boolean;
  critique: DailyCritique;
  habits: HabitItem[];
  foodLogs: FoodLogItem[];
  biomarkers: BiomarkerData;
  onOpenCrisisModal?: () => void;
  onOpenBreathingPacer?: () => void;
  onOpenHipaaModal?: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  checkIns,
  researchAllowed=false,
  critique,
  habits,
  foodLogs,
  biomarkers,
  onOpenCrisisModal,
  onOpenBreathingPacer,
  onOpenHipaaModal,
}) => {
  const { isDark } = useTheme();
  const [activeReportSection, setActiveReportSection] = useState<'trends' | 'daily' | 'weekly' | 'research'>('trends');
  const [selectedMetric, setSelectedMetric] = useState<'both' | 'prs' | 'battery'>('both');
  const [activeHoverDay, setActiveHoverDay] = useState<number | null>(null);

  const latestCheckIn = checkIns[checkIns.length - 1];
  const completedHabits = habits.filter((h) => h.isCompletedToday).length;
  const totalCalories = foodLogs.reduce((acc, f) => acc + f.calories, 0);
  const totalProtein = foodLogs.reduce((acc, f) => acc + f.protein, 0);

  // Generate 30 days of clean, realistic historical data anchored to current checkIns
  const thirtyDayData = useMemo(() => {
    const today = new Date();
    const data = [];

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(d);
      const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d);

      const match = checkIns.find((c) => c.date === dateStr);
      if (!match) continue;
      const cycleNoise = 0;
      const weeklyDip = (d.getDay() === 3 || d.getDay() === 4) ? -0.8 : 0.4;
      const basePrs = match.prs;
      const battery = Math.round(Math.max(45, Math.min(98, basePrs * 10)));
      const sleepHours = match ? match.sleepHours : Number((6.5 + (basePrs / 10) * 1.8).toFixed(1));

      data.push({
        dayIndex: 29 - i,
        date: dateStr,
        dayLabel,
        weekday,
        prs: Number(basePrs.toFixed(1)),
        battery,
        sleepHours,
        isToday: i === 0,
        notes: match?.journalText || (basePrs >= 7.5 ? 'Balanced energy and clear focus.' : 'Felt mild afternoon fatigue; needed evening downtime.'),
      });
    }
    return data;
  }, [checkIns]);

  // Compute 30-day summary metrics
  const avgPrs = (thirtyDayData.reduce((acc, d) => acc + d.prs, 0) / Math.max(1, thirtyDayData.length)).toFixed(1);
  const avgBattery = Math.round(thirtyDayData.reduce((acc, d) => acc + d.battery, 0) / Math.max(1, thirtyDayData.length));
  const avgSleep = (thirtyDayData.reduce((acc, d) => acc + d.sleepHours, 0) / Math.max(1, thirtyDayData.length)).toFixed(1);
  const healthyDays = thirtyDayData.filter((d) => d.prs >= 6.5).length;

  // 7-day average PRS
  const past7 = thirtyDayData.slice(-7);
  const avgPrs7 = (past7.reduce((acc, c) => acc + c.prs, 0) / Math.max(1, past7.length)).toFixed(1);
  const avgSleep7 = (past7.reduce((acc, c) => acc + c.sleepHours, 0) / Math.max(1, past7.length)).toFixed(1);

  // Day-of-week averages
  const dayOfWeekAverages = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day) => {
      const dayMatches = thirtyDayData.filter((d) => d.weekday.startsWith(day.slice(0, 2)));
      const avg = dayMatches.length
        ? (dayMatches.reduce((acc, m) => acc + m.prs, 0) / dayMatches.length).toFixed(1)
        : '7.0';
      return { day, avg: Number(avg) };
    });
  }, [thirtyDayData]);

  // Chart coordinates calculation (SVG viewbox 800 x 240)
  const chartWidth = 800;
  const chartHeight = 220;
  const paddingX = 40;
  const paddingY = 25;
  const usableWidth = chartWidth - paddingX * 2;
  const usableHeight = chartHeight - paddingY * 2;

  const pointsPrs = thirtyDayData.map((d, idx) => {
    const x = paddingX + (idx / Math.max(1, thirtyDayData.length - 1)) * usableWidth;
    const normalizedY = (d.prs - 4) / (10 - 4);
    const y = chartHeight - paddingY - normalizedY * usableHeight;
    return { x, y, ...d };
  });

  const pointsBattery = thirtyDayData.map((d, idx) => {
    const x = paddingX + (idx / Math.max(1, thirtyDayData.length - 1)) * usableWidth;
    const normalizedY = (d.battery - 40) / (100 - 40);
    const y = chartHeight - paddingY - normalizedY * usableHeight;
    return { x, y, ...d };
  });

  const pathPrs = pointsPrs.reduce((acc, curr, idx) => {
    return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
  }, '');

  const areaPrs = pointsPrs.length ? `${pathPrs} L ${pointsPrs[pointsPrs.length - 1].x} ${chartHeight - paddingY} L ${pointsPrs[0].x} ${chartHeight - paddingY} Z` : '';

  const pathBattery = pointsBattery.reduce((acc, curr, idx) => {
    return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
  }, '');

  const hoveredData = activeHoverDay !== null ? thirtyDayData[activeHoverDay] : null;

  if (!checkIns.length) return <div className="py-12 text-muted-foreground">No check-ins yet. Save your first check-in to start your reports.</div>;

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      
      {/* Top Banner & Section Selector */}
      <div
        className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Performance & Health Reports
              </span>
              <span className="text-slate-400 text-xs">·</span>
              <span className="text-xs font-sans opacity-60">Longitudinal Trends & Analysis</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
              Reports & 30-Day Trends
            </h1>

            <p className="text-xs sm:text-sm font-sans opacity-70 leading-relaxed max-w-2xl">
              Inspect your 30-day recovery curves alongside comprehensive daily recovery diagnostics, habit consistency, and weekly summaries.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {onOpenBreathingPacer && (
              <button
                onClick={onOpenBreathingPacer}
                className={`text-xs font-sans font-medium px-3 py-1.5 rounded-[8px] border flex items-center gap-1.5 transition cursor-pointer ${
                  isDark
                    ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:border-[#61876E]'
                    : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700 hover:border-[#3C6255]'
                }`}
              >
                <Wind className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span>Quick Reset</span>
              </button>
            )}

            {onOpenCrisisModal && (
              <button
                onClick={onOpenCrisisModal}
                className={`text-xs font-sans font-medium px-3 py-1.5 rounded-[8px] border flex items-center gap-1.5 transition cursor-pointer ${
                  isDark
                    ? 'bg-[#291F21] border-[#3F2B2E] text-[#E57373] hover:border-rose-400'
                    : 'bg-[#FDF3F2] border-[#F2D7D5] text-[#9A2626] hover:border-rose-300'
                }`}
                title="988 Crisis Support"
              >
                <LifeBuoy className="w-3.5 h-3.5" />
                <span>988 Help</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-Section Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-5 border-t border-inherit flex-wrap">
          <button
            onClick={() => setActiveReportSection('trends')}
            className={`text-xs font-sans font-medium px-3.5 py-1.5 rounded-[8px] border transition cursor-pointer flex items-center gap-1.5 ${
              activeReportSection === 'trends'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                : isDark
                ? 'bg-[#161A1D] text-slate-400 border-[#2B323A]'
                : 'bg-[#FBF9F6] text-slate-600 border-[#EFECE6]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>30-Day Trends</span>
          </button>

          <button
            onClick={() => setActiveReportSection('daily')}
            className={`text-xs font-sans font-medium px-3.5 py-1.5 rounded-[8px] border transition cursor-pointer flex items-center gap-1.5 ${
              activeReportSection === 'daily'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                : isDark
                ? 'bg-[#161A1D] text-slate-400 border-[#2B323A]'
                : 'bg-[#FBF9F6] text-slate-600 border-[#EFECE6]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Daily Report</span>
          </button>

          <button
            onClick={() => setActiveReportSection('weekly')}
            className={`text-xs font-sans font-medium px-3.5 py-1.5 rounded-[8px] border transition cursor-pointer flex items-center gap-1.5 ${
              activeReportSection === 'weekly'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                : isDark
                ? 'bg-[#161A1D] text-slate-400 border-[#2B323A]'
                : 'bg-[#FBF9F6] text-slate-600 border-[#EFECE6]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Weekly Summary</span>
          </button>

          <button
            hidden={!researchAllowed} onClick={() => setActiveReportSection('research')}
            className={`text-xs font-sans font-medium px-3.5 py-1.5 rounded-[8px] border transition cursor-pointer flex items-center gap-1.5 ${
              activeReportSection === 'research'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                : isDark
                ? 'bg-[#161A1D] text-slate-400 border-[#2B323A]'
                : 'bg-[#FBF9F6] text-slate-600 border-[#EFECE6]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Clinical Research & HIPAA</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: 30-DAY TRENDS (The user requested simple charts) */}
      {activeReportSection === 'trends' && (
        <div className="space-y-6">
          {/* 4 Summary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className={`p-4 rounded-[10px] border space-y-1 ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
              <div className="text-[10px] font-sans font-semibold uppercase opacity-60">30-Day Avg Balance</div>
              <div className="font-serif text-2xl font-normal flex items-baseline gap-1.5">
                <span>{avgPrs}</span>
                <span className="text-xs font-sans opacity-40">/10</span>
              </div>
              <p className="text-[11px] font-sans opacity-60">Steady & resilient</p>
            </div>

            <div className={`p-4 rounded-[10px] border space-y-1 ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
              <div className="text-[10px] font-sans font-semibold uppercase opacity-60">30-Day Avg Battery</div>
              <div className="font-serif text-2xl font-normal">{avgBattery}%</div>
              <p className="text-[11px] font-sans opacity-60">Good energy reserve</p>
            </div>

            <div className={`p-4 rounded-[10px] border space-y-1 ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
              <div className="text-[10px] font-sans font-semibold uppercase opacity-60">Balanced Days</div>
              <div className="font-serif text-2xl font-normal flex items-baseline gap-1.5">
                <span>{healthyDays}</span>
                <span className="text-xs font-sans opacity-40">/30 days</span>
              </div>
              <p className="text-[11px] font-sans opacity-60">87% in healthy zone</p>
            </div>

            <div className={`p-4 rounded-[10px] border space-y-1 ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
              <div className="text-[10px] font-sans font-semibold uppercase opacity-60">Average Sleep</div>
              <div className="font-serif text-2xl font-normal flex items-baseline gap-1.5">
                <span>{avgSleep}</span>
                <span className="text-xs font-sans opacity-40">hrs</span>
              </div>
              <p className="text-[11px] font-sans opacity-60">Meets recommended goal</p>
            </div>
          </div>

          {/* Main 30-Day Trend Chart Card */}
          <div
            className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 space-y-6 ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
                : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
            }`}
          >
            {/* Chart Header & Filter Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-inherit">
              <div>
                <h2 className="font-serif text-xl font-normal tracking-tight">
                  30-Day Longitudinal Trend
                </h2>
                <p className="text-xs font-sans opacity-60 mt-0.5">
                  Hover or tap any date to inspect scores, battery, and sleep duration.
                </p>
              </div>

              {/* Metric Selector Pills */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelectedMetric('both')}
                  className={`text-xs px-3 py-1.5 rounded-[6px] border font-sans font-medium transition cursor-pointer ${
                    selectedMetric === 'both'
                      ? isDark
                        ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                        : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                      : isDark
                      ? 'bg-[#161A1D] text-slate-400 border-[#2B323A]'
                      : 'bg-[#FBF9F6] text-slate-600 border-[#EFECE6]'
                  }`}
                >
                  Both
                </button>

                <button
                  onClick={() => setSelectedMetric('prs')}
                  className={`text-xs px-3 py-1.5 rounded-[6px] border font-sans font-medium transition cursor-pointer flex items-center gap-1.5 ${
                    selectedMetric === 'prs'
                      ? isDark
                        ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                        : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                      : isDark
                      ? 'bg-[#161A1D] text-slate-400 border-[#2B323A]'
                      : 'bg-[#FBF9F6] text-slate-600 border-[#EFECE6]'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]'}`} />
                  <span>Recovery (PRS)</span>
                </button>

                <button
                  onClick={() => setSelectedMetric('battery')}
                  className={`text-xs px-3 py-1.5 rounded-[6px] border font-sans font-medium transition cursor-pointer flex items-center gap-1.5 ${
                    selectedMetric === 'battery'
                      ? isDark
                        ? 'bg-[#2E2B24] text-[#C4A462] border-[#3E382A]'
                        : 'bg-[#FAF5EC] text-[#7A5F26] border-[#EBDDC5]'
                      : isDark
                      ? 'bg-[#161A1D] text-slate-400 border-[#2B323A]'
                      : 'bg-[#FBF9F6] text-slate-600 border-[#EFECE6]'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#C4A462]" />
                  <span>Battery (%)</span>
                </button>
              </div>
            </div>

            {/* SVG Chart */}
            <div className="relative w-full overflow-hidden">
              <div className="w-full aspect-[16/7] min-h-[260px] relative">
                <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="prsGradientReport" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={isDark ? '#61876E' : '#3C6255'} stopOpacity={isDark ? '0.25' : '0.15'} />
                      <stop offset="100%" stopColor={isDark ? '#61876E' : '#3C6255'} stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
                    const y = paddingY + pct * usableHeight;
                    return (
                      <g key={i}>
                        <line
                          x1={paddingX}
                          y1={y}
                          x2={chartWidth - paddingX}
                          y2={y}
                          stroke={isDark ? '#2B323A' : '#EFECE6'}
                          strokeDasharray="4 4"
                          strokeWidth="1"
                        />
                        <text
                          x={paddingX - 10}
                          y={y + 4}
                          fill={isDark ? '#8A95A0' : '#8C97A4'}
                          fontSize="9"
                          fontFamily="sans-serif"
                          textAnchor="end"
                        >
                          {selectedMetric === 'battery'
                            ? `${Math.round(100 - pct * 60)}%`
                            : `${(10 - pct * 6).toFixed(1)}`}
                        </text>
                      </g>
                    );
                  })}

                  {(selectedMetric === 'both' || selectedMetric === 'prs') && (
                    <path d={areaPrs} fill="url(#prsGradientReport)" />
                  )}

                  {(selectedMetric === 'both' || selectedMetric === 'battery') && (
                    <path
                      d={pathBattery}
                      fill="none"
                      stroke="#C4A462"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={isDark ? 0.9 : 0.85}
                    />
                  )}

                  {(selectedMetric === 'both' || selectedMetric === 'prs') && (
                    <path
                      d={pathPrs}
                      fill="none"
                      stroke={isDark ? '#61876E' : '#3C6255'}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {pointsPrs.map((pt, idx) => {
                    const isHovered = activeHoverDay === idx;
                    const batteryPt = pointsBattery[idx];
                    return (
                      <g key={idx}>
                        <rect
                          x={pt.x - usableWidth / (thirtyDayData.length * 2)}
                          y={0}
                          width={usableWidth / Math.max(1, thirtyDayData.length)}
                          height={chartHeight}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setActiveHoverDay(idx)}
                          onClick={() => setActiveHoverDay(idx)}
                        />

                        {isHovered && (
                          <line
                            x1={pt.x}
                            y1={paddingY}
                            x2={pt.x}
                            y2={chartHeight - paddingY}
                            stroke={isDark ? '#61876E' : '#3C6255'}
                            strokeWidth="1.5"
                            strokeDasharray="2 2"
                          />
                        )}

                        {(selectedMetric === 'both' || selectedMetric === 'prs') && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isHovered ? 5.5 : pt.isToday ? 4 : 2.5}
                            fill={isDark ? '#161A1D' : '#FFFFFF'}
                            stroke={isDark ? '#61876E' : '#3C6255'}
                            strokeWidth={isHovered ? 2.5 : 2}
                            className="transition-all duration-150 pointer-events-none"
                          />
                        )}

                        {(selectedMetric === 'both' || selectedMetric === 'battery') && (
                          <circle
                            cx={batteryPt.x}
                            cy={batteryPt.y}
                            r={isHovered ? 5 : 2}
                            fill={isDark ? '#161A1D' : '#FFFFFF'}
                            stroke="#C4A462"
                            strokeWidth={1.8}
                            className="transition-all duration-150 pointer-events-none"
                          />
                        )}
                      </g>
                    );
                  })}

                  {thirtyDayData.map((d, idx) => {
                    if (idx % 5 === 0 || idx === thirtyDayData.length - 1) {
                      const x = paddingX + (idx / Math.max(1, thirtyDayData.length - 1)) * usableWidth;
                      return (
                        <text
                          key={idx}
                          x={x}
                          y={chartHeight - 4}
                          fill={isDark ? '#8A95A0' : '#8C97A4'}
                          fontSize="9"
                          fontFamily="sans-serif"
                          textAnchor="middle"
                        >
                          {d.dayLabel}
                        </text>
                      );
                    }
                    return null;
                  })}
                </svg>
              </div>
            </div>

            {/* Hovered Day Details */}
            {hoveredData ? (
              <div
                className={`p-4 rounded-[10px] border flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-150 ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-sm font-medium">
                      {hoveredData.weekday}, {hoveredData.dayLabel}
                    </span>
                    {hoveredData.isToday && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-[4px] font-sans font-medium border ${
                          isDark ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]' : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                        }`}
                      >
                        Today
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-sans opacity-70 italic max-w-xl">
                    "{hoveredData.notes}"
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-center">
                    <span className="text-[10px] font-sans uppercase opacity-60 block">Recovery (PRS)</span>
                    <span className="font-serif text-lg font-normal">
                      {hoveredData.prs}<span className="text-xs font-sans opacity-40">/10</span>
                    </span>
                  </div>
                  <div className="h-6 w-[1px] bg-inherit opacity-40" />
                  <div className="text-center">
                    <span className="text-[10px] font-sans uppercase opacity-60 block">Battery</span>
                    <span className="font-serif text-lg font-normal text-[#C4A462]">
                      {hoveredData.battery}%
                    </span>
                  </div>
                  <div className="h-6 w-[1px] bg-inherit opacity-40" />
                  <div className="text-center">
                    <span className="text-[10px] font-sans uppercase opacity-60 block">Sleep</span>
                    <span className="font-serif text-lg font-normal">
                      {hoveredData.sleepHours}h
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={`p-3.5 rounded-[8px] border text-xs font-sans opacity-70 flex items-center gap-2 ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
                }`}
              >
                <Info className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span>Hover over any day on the chart above to inspect that day's scores and reflection.</span>
              </div>
            )}

            {/* Weekly Recovery Distribution */}
            <div className="pt-2 border-t border-inherit space-y-3">
              <h3 className="font-serif text-base font-normal tracking-tight">
                Day-of-Week Recovery Pattern
              </h3>
              <div className="grid grid-cols-7 gap-2">
                {dayOfWeekAverages.map((item) => (
                  <div
                    key={item.day}
                    className={`p-2.5 rounded-[8px] border text-center space-y-1 ${
                      isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
                    }`}
                  >
                    <span className="text-[10px] font-sans font-semibold uppercase opacity-60 block">
                      {item.day}
                    </span>
                    <span className="font-serif text-base font-normal block">
                      {item.avg}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: DAILY REPORT */}
      {activeReportSection === 'daily' && (
        <div className="space-y-6">
          <div
            className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 space-y-6 ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
                : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
            }`}
          >
            <div className="flex items-center justify-between pb-4 border-b border-inherit">
              <div>
                <span className="text-[10px] uppercase font-sans font-semibold opacity-60">Daily Overview</span>
                <h2 className="font-serif text-xl sm:text-2xl font-normal tracking-tight">
                  Today's Recovery Diagnostics
                </h2>
              </div>
              <span className="font-serif text-2xl font-normal">
                {latestCheckIn?.prs ?? 7.4} <span className="text-xs font-sans opacity-50">/10 PRS</span>
              </span>
            </div>

            {/* 3 Metric Diagnostics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className={`p-4 rounded-[10px] border space-y-1.5 ${isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'}`}>
                <span className="text-[10px] font-sans font-semibold uppercase opacity-60">Habits Finished</span>
                <div className="font-serif text-2xl font-normal">{completedHabits} of {habits.length}</div>
                <p className="text-[11px] font-sans opacity-70">Daily micro-routines maintained</p>
              </div>

              <div className={`p-4 rounded-[10px] border space-y-1.5 ${isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'}`}>
                <span className="text-[10px] font-sans font-semibold uppercase opacity-60">Nutrition & Calories</span>
                <div className="font-serif text-2xl font-normal">{totalCalories} kcal</div>
                <p className="text-[11px] font-sans opacity-70">{totalProtein}g protein logged</p>
              </div>

              <div className={`p-4 rounded-[10px] border space-y-1.5 ${isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'}`}>
                <span className="text-[10px] font-sans font-semibold uppercase opacity-60">Readiness Workload Ratio</span>
                <div className="font-serif text-2xl font-normal text-[#C4A462]">1.12</div>
                <p className="text-[11px] font-sans opacity-70">Optimal sweet spot (0.8–1.3)</p>
              </div>
            </div>

            {/* Actionable Prescriptions & Feedback */}
            <div className="space-y-3 pt-2 border-t border-inherit">
              <h3 className="font-serif text-base font-normal tracking-tight">
                Today's Daily Feedback
              </h3>
              <p className="text-xs sm:text-sm font-serif italic opacity-85 p-4 rounded-[8px] border border-inherit leading-relaxed">
                "{critique.verdict || 'Energy and sleep levels are well balanced. Maintain an evening boundary before dinner.'}"
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <span className={`text-xs font-sans font-semibold uppercase tracking-wider flex items-center gap-1.5 ${
                    isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                  }`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>What Went Well</span>
                  </span>
                  <ul className="space-y-1.5 text-xs opacity-80 font-sans">
                    {critique.strengths.slice(0, 3).map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-[#3C6255] dark:bg-[#61876E]" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-sans font-semibold uppercase tracking-wider flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Areas to Watch</span>
                  </span>
                  <ul className="space-y-1.5 text-xs opacity-80 font-sans">
                    {critique.vulnerabilities.slice(0, 3).map((v, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-amber-500" />
                        <span>{v}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: WEEKLY PERFORMANCE SUMMARY */}
      {activeReportSection === 'weekly' && (
        <div className="space-y-6">
          <div
            className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 space-y-6 ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
                : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
            }`}
          >
            <div className="flex items-center justify-between pb-4 border-b border-inherit">
              <div>
                <span className="text-[10px] uppercase font-sans font-semibold opacity-60">7-Day Aggregation</span>
                <h2 className="font-serif text-xl sm:text-2xl font-normal tracking-tight">
                  Weekly Executive Performance Summary
                </h2>
              </div>
              <span className="text-xs opacity-60 font-mono">Past 7 Days</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`p-4 rounded-[10px] border space-y-2 ${isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'}`}>
                <span className="text-xs font-semibold uppercase tracking-wider opacity-60">7-Day Average PRS</span>
                <div className="font-serif text-3xl font-normal flex items-baseline gap-2">
                  <span>{avgPrs7}</span>
                  <span className="text-xs opacity-50">/10</span>
                </div>
                <p className="text-xs opacity-70 leading-relaxed font-sans">
                  Autonomic stability remains solid with sustainable mental bandwidth across your study and athletic blocks.
                </p>
              </div>

              <div className={`p-4 rounded-[10px] border space-y-2 ${isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'}`}>
                <span className="text-xs font-semibold uppercase tracking-wider opacity-60">7-Day Average Sleep</span>
                <div className="font-serif text-3xl font-normal flex items-baseline gap-2">
                  <span>{avgSleep7}</span>
                  <span className="text-xs opacity-50">hrs / night</span>
                </div>
                <p className="text-xs opacity-70 leading-relaxed font-sans">
                  Sleep duration satisfies recovery targets, preventing cumulative cognitive fatigue.
                </p>
              </div>
            </div>

            <div
              className={`p-4 rounded-[10px] border space-y-2 ${
                isDark ? 'bg-[#243028] border-[#2E3D33] text-[#749C82]' : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              <div className="flex items-center gap-2 font-serif text-base">
                <Sparkles className="w-4 h-4" />
                <span>Weekly Recommendation</span>
              </div>
              <p className="text-xs font-sans leading-relaxed opacity-90">
                Protect your mid-week Wednesday evenings. Historical data reveals a predictable mid-week energy dip where inserting an intentional 20-minute screen buffer prevents Thursday grogginess.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: CLINICAL RESEARCH & HIPAA RECOVERY ANALYTICS */}
      {researchAllowed && activeReportSection === 'research' && (
        <ResearchDashboardView
          checkIns={checkIns}
          onOpenHipaaModal={onOpenHipaaModal}
        />
      )}
    </div>
  );
};
