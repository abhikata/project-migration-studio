import React, { useState } from 'react';
import { MuscleId, MuscleGroupInfo, TaskItem, CalendarEvent } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Dumbbell, BookOpen, ChevronDown, Sparkles, CheckCircle2 } from 'lucide-react';
import { SportGoalAdvisorCard } from './SportGoalAdvisorCard';

interface BodyMuscleMapProps {
  muscles: Record<MuscleId, MuscleGroupInfo>;
  onUpdateMuscle: (id: MuscleId, updated: Partial<MuscleGroupInfo>) => void;
  onLogWorkoutForMuscle?: (id: MuscleId) => void;
  onAcceptRoutine?: (tasks: TaskItem[], events: CalendarEvent[]) => void;
}

export const BodyMuscleMap: React.FC<BodyMuscleMapProps> = ({
  muscles,
  onUpdateMuscle,
  onLogWorkoutForMuscle,
  onAcceptRoutine,
}) => {
  const { isDark } = useTheme();
  const [activeView, setActiveView] = useState<'front' | 'back'>('front');
  const [selectedMuscleId, setSelectedMuscleId] = useState<MuscleId>('quads');
  const [showSources, setShowSources] = useState(false);

  const selectedMuscle = muscles[selectedMuscleId];

  // Editorial palette for muscle status
  const getMuscleColor = (muscle: MuscleGroupInfo) => {
    switch (muscle.status) {
      case 'sore':
        return {
          fill: isDark ? '#D88D7F' : '#B85347',
          hover: isDark ? 'hover:fill-[#E6A498]' : 'hover:fill-[#A34338]',
          stroke: isDark ? '#F0B6AD' : '#8A3228',
          text: isDark ? 'text-[#D88D7F]' : 'text-[#8C4638]',
          badge: isDark ? 'bg-[#312524] text-[#D88D7F] border-[#422F2D]' : 'bg-[#FBF0EE] text-[#8C4638] border-[#F2DCD7]',
          label: 'Sore / Rest Needed',
        };
      case 'worked':
        return {
          fill: isDark ? '#C4A462' : '#9E7830',
          hover: isDark ? 'hover:fill-[#D4B87C]' : 'hover:fill-[#8A6726]',
          stroke: isDark ? '#E5CA8F' : '#73531B',
          text: isDark ? 'text-[#C4A462]' : 'text-[#7A5F26]',
          badge: isDark ? 'bg-[#2E2B24] text-[#C4A462] border-[#3E382A]' : 'bg-[#FAF5EC] text-[#7A5F26] border-[#EBDDC5]',
          label: 'Worked Today',
        };
      case 'recovering':
        return {
          fill: isDark ? '#7098B2' : '#476E87',
          hover: isDark ? 'hover:fill-[#8AB0C9]' : 'hover:fill-[#385B72]',
          stroke: isDark ? '#A6C5DB' : '#2A4B61',
          text: isDark ? 'text-[#7098B2]' : 'text-[#365A73]',
          badge: isDark ? 'bg-[#1E262C] text-[#7098B2] border-[#2A363E]' : 'bg-[#EEF4F8] text-[#365A73] border-[#DCE7EF]',
          label: 'Recovering (70%)',
        };
      default:
        return {
          fill: isDark ? '#61876E' : '#3C6255',
          hover: isDark ? 'hover:fill-[#749C82]' : 'hover:fill-[#2F4D43]',
          stroke: isDark ? '#8CB399' : '#253D35',
          text: isDark ? 'text-[#61876E]' : 'text-[#3C6255]',
          badge: isDark ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]' : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]',
          label: 'Fresh & Ready',
        };
    }
  };

  const handleSorenessChange = (val: number) => {
    let newStatus: MuscleGroupInfo['status'] = 'fresh';
    if (val >= 6) newStatus = 'sore';
    else if (val >= 3) newStatus = 'worked';
    else if (val >= 1) newStatus = 'recovering';

    onUpdateMuscle(selectedMuscleId, {
      sorenessLevel: val,
      status: newStatus,
    });
  };

  const selectedTheme = getMuscleColor(selectedMuscle);

  return (
    <div
      className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 space-y-6 ${
        isDark
          ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
          : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
      }`}
    >
      {/* Header and Perspective View Toggle */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-inherit">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Interactive Body Map
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-xs font-sans opacity-60">Soreness & Recovery</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-normal tracking-tight">
            Muscle Fatigue & Recovery Tracker
          </h2>
          <p className="text-xs sm:text-sm font-sans opacity-70 mt-0.5 max-w-xl leading-relaxed">
            Tap any body region to inspect soreness, view exercises to stretch or train it, and see ideal recovery foods.
          </p>
        </div>

        {/* Front / Back Toggle Buttons */}
        <div
          className={`flex items-center gap-1 p-1 rounded-[8px] border shrink-0 ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
          }`}
        >
          <button
            onClick={() => setActiveView('front')}
            className={`px-3 py-1.5 text-xs font-sans font-medium rounded-[6px] transition cursor-pointer ${
              activeView === 'front'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            Front View
          </button>
          <button
            onClick={() => setActiveView('back')}
            className={`px-3 py-1.5 text-xs font-sans font-medium rounded-[6px] transition cursor-pointer ${
              activeView === 'back'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            Back View
          </button>
        </div>
      </div>

      {/* Main Body Map Layout: SVG Diagram on Left, Selected Muscle Card on Right */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        
        {/* SVG Interactive Body Diagram */}
        <div
          className={`md:col-span-5 flex flex-col items-center justify-center relative p-5 rounded-[10px] border min-h-[380px] ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
          }`}
        >
          {/* Quick Legend at Top of Body Map */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-sans opacity-70 mb-3">
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]'}`} /> Fresh
            </span>
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isDark ? 'bg-[#7098B2]' : 'bg-[#476E87]'}`} /> Recovering
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C4A462]" /> Worked
            </span>
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isDark ? 'bg-[#D88D7F]' : 'bg-[#B85347]'}`} /> Sore
            </span>
          </div>

          {/* Body SVG */}
          <svg viewBox="0 0 240 380" className="w-56 h-80 drop-shadow-sm cursor-pointer">
            {/* Silhouette Outline Base */}
            <path
              d="M120,20 C130,20 138,28 138,38 C138,48 130,56 120,56 C110,56 102,48 102,38 C102,28 110,20 120,20 Z"
              fill={isDark ? '#2B323A' : '#E5E1D8'}
              stroke={isDark ? '#3E4752' : '#D0CAC0'}
              strokeWidth="1.5"
            />
            {/* Neck */}
            <path d="M112,56 L128,56 L130,68 L110,68 Z" fill={isDark ? '#2B323A' : '#E5E1D8'} />

            {/* FRONT VIEW MUSCLES */}
            {activeView === 'front' && (
              <g id="front-muscles">
                {/* Shoulders */}
                <path
                  d="M75,76 C85,68 105,68 112,70 L108,98 C95,95 85,92 75,98 Z"
                  fill={getMuscleColor(muscles.shoulders).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.shoulders).hover} ${
                    selectedMuscleId === 'shoulders' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('shoulders')}
                >
                  <title>Shoulders (Deltoids)</title>
                </path>
                <path
                  d="M165,76 C155,68 135,68 128,70 L132,98 C145,95 155,92 165,98 Z"
                  fill={getMuscleColor(muscles.shoulders).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.shoulders).hover} ${
                    selectedMuscleId === 'shoulders' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('shoulders')}
                >
                  <title>Shoulders (Deltoids)</title>
                </path>

                {/* Chest */}
                <path
                  d="M102,74 C112,72 128,72 138,74 C142,98 124,114 120,115 C116,114 98,98 102,74 Z"
                  fill={getMuscleColor(muscles.chest).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.chest).hover} ${
                    selectedMuscleId === 'chest' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('chest')}
                >
                  <title>Chest (Pectorals)</title>
                </path>

                {/* Biceps */}
                <rect
                  x="68"
                  y="102"
                  width="18"
                  height="42"
                  rx="6"
                  fill={getMuscleColor(muscles.biceps).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.biceps).hover} ${
                    selectedMuscleId === 'biceps' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('biceps')}
                >
                  <title>Front of Arms (Biceps)</title>
                </rect>
                <rect
                  x="154"
                  y="102"
                  width="18"
                  height="42"
                  rx="6"
                  fill={getMuscleColor(muscles.biceps).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.biceps).hover} ${
                    selectedMuscleId === 'biceps' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('biceps')}
                >
                  <title>Front of Arms (Biceps)</title>
                </rect>

                {/* Core / Abs */}
                <path
                  d="M106,120 L134,120 L132,185 C126,192 114,192 108,185 Z"
                  fill={getMuscleColor(muscles.core).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.core).hover} ${
                    selectedMuscleId === 'core' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('core')}
                >
                  <title>Core & Abs</title>
                </path>

                {/* Quads */}
                <path
                  d="M94,195 C102,192 115,192 117,200 L113,275 C105,278 98,276 92,270 Z"
                  fill={getMuscleColor(muscles.quads).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.quads).hover} ${
                    selectedMuscleId === 'quads' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('quads')}
                >
                  <title>Front of Thighs (Quads)</title>
                </path>
                <path
                  d="M146,195 C138,192 125,192 123,200 L127,275 C135,278 142,276 148,270 Z"
                  fill={getMuscleColor(muscles.quads).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.quads).hover} ${
                    selectedMuscleId === 'quads' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('quads')}
                >
                  <title>Front of Thighs (Quads)</title>
                </path>

                {/* Calves (Front View) */}
                <path
                  d="M93,285 C98,282 112,282 113,288 L110,350 C104,354 97,354 94,350 Z"
                  fill={getMuscleColor(muscles.calves).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.calves).hover} ${
                    selectedMuscleId === 'calves' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('calves')}
                >
                  <title>Calves (Lower Legs)</title>
                </path>
                <path
                  d="M147,285 C142,282 128,282 127,288 L130,350 C136,354 143,354 146,350 Z"
                  fill={getMuscleColor(muscles.calves).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.calves).hover} ${
                    selectedMuscleId === 'calves' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('calves')}
                >
                  <title>Calves (Lower Legs)</title>
                </path>
              </g>
            )}

            {/* BACK VIEW MUSCLES */}
            {activeView === 'back' && (
              <g id="back-muscles">
                {/* Upper Back / Traps */}
                <path
                  d="M95,72 L145,72 L140,118 L100,118 Z"
                  fill={getMuscleColor(muscles.upper_back).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.upper_back).hover} ${
                    selectedMuscleId === 'upper_back' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('upper_back')}
                >
                  <title>Upper Back (Trapezius)</title>
                </path>

                {/* Lower Back / Lats */}
                <path
                  d="M98,118 L142,118 L134,168 L106,168 Z"
                  fill={getMuscleColor(muscles.lower_back).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.lower_back).hover} ${
                    selectedMuscleId === 'lower_back' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('lower_back')}
                >
                  <title>Middle & Lower Back</title>
                </path>

                {/* Glutes */}
                <path
                  d="M96,178 C106,174 134,174 144,178 C148,205 136,220 120,222 C104,220 92,205 96,178 Z"
                  fill={getMuscleColor(muscles.glutes).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.glutes).hover} ${
                    selectedMuscleId === 'glutes' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('glutes')}
                >
                  <title>Hips & Glutes</title>
                </path>

                {/* Hamstrings */}
                <path
                  d="M96,220 C104,218 116,218 118,225 L114,276 C106,278 98,276 94,272 Z"
                  fill={getMuscleColor(muscles.hamstrings).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.hamstrings).hover} ${
                    selectedMuscleId === 'hamstrings' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('hamstrings')}
                >
                  <title>Back of Thighs (Hamstrings)</title>
                </path>
                <path
                  d="M144,220 C136,218 124,218 122,225 L126,276 C134,278 142,276 146,272 Z"
                  fill={getMuscleColor(muscles.hamstrings).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.hamstrings).hover} ${
                    selectedMuscleId === 'hamstrings' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('hamstrings')}
                >
                  <title>Back of Thighs (Hamstrings)</title>
                </path>

                {/* Calves (Back View) */}
                <path
                  d="M93,288 C98,285 112,285 113,290 L110,355 C104,358 97,358 94,355 Z"
                  fill={getMuscleColor(muscles.calves).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.calves).hover} ${
                    selectedMuscleId === 'calves' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('calves')}
                >
                  <title>Calves (Lower Legs)</title>
                </path>
                <path
                  d="M147,288 C142,285 128,285 127,290 L130,355 C136,358 143,358 146,355 Z"
                  fill={getMuscleColor(muscles.calves).fill}
                  className={`transition-all duration-200 ${getMuscleColor(muscles.calves).hover} ${
                    selectedMuscleId === 'calves' ? 'stroke-white stroke-2' : ''
                  }`}
                  onClick={() => setSelectedMuscleId('calves')}
                >
                  <title>Calves (Lower Legs)</title>
                </path>
              </g>
            )}
          </svg>

          <span className="text-[11px] font-sans opacity-60 mt-3">
            Click any colored muscle on the body to inspect
          </span>
        </div>

        {/* Selected Muscle Card on Right */}
        <div className="md:col-span-7 space-y-4">
          <div
            className={`border rounded-[10px] p-5 space-y-4 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            {/* Title & Status Badge */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-inherit">
              <div>
                <span className="text-[10px] uppercase font-sans font-semibold opacity-60">Selected Region</span>
                <h3 className="font-serif text-xl font-normal mt-0.5">{selectedMuscle.commonName}</h3>
                <span className="text-xs font-mono opacity-60">
                  {selectedMuscle.formalName}
                </span>
              </div>
              <span className={`text-xs px-3 py-1 rounded-[6px] font-sans font-medium border ${selectedTheme.badge}`}>
                {selectedTheme.label}
              </span>
            </div>

            {/* Interactive Soreness Slider */}
            <div
              className={`p-3.5 rounded-[8px] border space-y-1.5 ${
                isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
              }`}
            >
              <div className="flex justify-between text-xs font-sans">
                <span className="font-medium">Soreness / Tension Level</span>
                <span className="font-mono font-medium">{selectedMuscle.sorenessLevel}/10</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={selectedMuscle.sorenessLevel}
                onChange={(e) => handleSorenessChange(parseInt(e.target.value, 10))}
                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
              />
              <div className="flex justify-between text-[10px] opacity-50 font-sans">
                <span>0 (Fresh & Loose)</span>
                <span>5 (Normal Workout Strain)</span>
                <span>10 (Very Sore)</span>
              </div>
            </div>

            {/* Recommended Exercises to Train or Stretch */}
            <div className="space-y-1.5">
              <span className="text-xs font-sans font-medium opacity-80 block">
                Recommended Exercises & Stretches:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedMuscle.recommendedExercises.map((ex, idx) => (
                  <span
                    key={idx}
                    className={`text-xs px-2.5 py-1 rounded-[6px] border font-sans ${
                      isDark
                        ? 'bg-[#1F2429] border-[#2B323A] text-slate-300'
                        : 'bg-white border-[#EFECE6] text-slate-700'
                    }`}
                  >
                    {ex}
                  </span>
                ))}
              </div>
            </div>

            {/* Nutrition & Refuel Tip */}
            <div
              className={`p-3 rounded-[8px] border space-y-1 ${
                isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#749C82]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Nutrition & Recovery Advice:</span>
              </div>
              <p className="text-xs opacity-90 leading-relaxed font-sans">
                {selectedMuscle.refuelAdvice}
              </p>
            </div>

            {/* Action Buttons: Log Workout & Mark Fresh */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={() => onLogWorkoutForMuscle && onLogWorkoutForMuscle(selectedMuscleId)}
                className={`text-xs font-sans font-medium px-4 py-2 rounded-[8px] transition flex items-center gap-1.5 cursor-pointer border ${
                  isDark
                    ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                    : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
                }`}
              >
                <Dumbbell className="w-3.5 h-3.5" />
                <span>Log Exercise for {selectedMuscle.commonName}</span>
              </button>

              <button
                onClick={() => handleSorenessChange(0)}
                className={`text-xs font-sans font-medium px-3 py-2 rounded-[8px] border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:text-white'
                    : 'bg-white border-[#EFECE6] text-slate-700 hover:text-[#1A2129]'
                }`}
              >
                Reset to Fresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sport Conditioning & Training Goal Advisor (OpenStax & .gov Grounded) */}
      <SportGoalAdvisorCard
        muscles={muscles}
        onAcceptRoutine={onAcceptRoutine || (() => {})}
      />

      {/* Science Sources Accordion */}
      <div className="pt-2 border-t border-inherit">
        <button
          onClick={() => setShowSources(!showSources)}
          className="text-xs opacity-70 hover:opacity-100 flex items-center justify-between w-full py-1 cursor-pointer font-sans"
        >
          <span className="flex items-center gap-1.5">
            <BookOpen className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            <span>Anatomy & Recovery References (OpenStax Anatomy)</span>
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${showSources ? 'rotate-180' : ''}`} />
        </button>

        {showSources && (
          <div
            className={`mt-3 p-4 rounded-[8px] border text-xs opacity-80 space-y-2 animate-in fade-in leading-relaxed font-sans ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <p className="font-semibold">Anatomy & Muscle Recovery Principles:</p>
            <ul className="list-disc pl-4 space-y-1 text-[11px]">
              <li>
                <strong>Anatomy and Physiology Reference:</strong> Chapter 11 (The Muscular System). Muscle groupings, common functions, and recovery timelines follow standard physiology curricula.
              </li>
              <li>
                <strong>Delayed Onset Muscle Soreness (DOMS):</strong> Mild muscle tightness typically peaks 24–48 hours after novel or strenuous movements; light walking, gentle stretching, and hydration accelerate recovery.
              </li>
              <li>
                <strong>Nutrient Timing:</strong> Combining protein (20–30g) and complex carbohydrates within a few hours of exertion helps replenish muscle glycogen and support repair.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
