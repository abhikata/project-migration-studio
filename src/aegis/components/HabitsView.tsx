import React, { useState, useEffect } from 'react';
import { HabitItem, HabitCategory, DailyCritique, TaskItem } from '../types';
import { useTheme } from '../context/ThemeContext';
import {useAccountState} from '../cloud/useCloudState';
import { 
  CheckCircle2, Flame, Plus, Sparkles, Droplets, Utensils, 
  RotateCcw, ShieldAlert, Award, Play, Pause, Square, 
  Timer, Compass
} from 'lucide-react';

interface HabitsViewProps {
  habits: HabitItem[];
  onUpdateHabits: (habits: HabitItem[]) => void;
  critique: DailyCritique;
  onUpdateCritique: (critique: DailyCritique) => void;
  prs: number;
  tasks: TaskItem[];
  journalText: string;
}

export const HabitsView: React.FC<HabitsViewProps> = ({
  habits,
  onUpdateHabits,
  critique,
  onUpdateCritique,
  prs,
  tasks,
  journalText,
}) => {
  const { isDark } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isGeneratingCritique, setIsGeneratingCritique] = useState(false);
  const [waterGlasses, setWaterGlasses] = useAccountState<number>('waterGlasses',0);
  const [showAddHabit, setShowAddHabit] = useState(false);

  // New habit form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<HabitCategory>('recovery');
  const [newTargetDesc, setNewTargetDesc] = useState('');

  // Focus Timer state (Veya / Critique AI focus session)
  const [focusDuration, setFocusDuration] = useState<number>(25); // minutes
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [focusCompletedCount, setFocusCompletedCount] = useAccountState<number>('focusCompletedCount',0);

  // Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timeLeftSeconds > 0) {
      interval = setInterval(() => {
        setTimeLeftSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timeLeftSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      setFocusCompletedCount((c) => c + 1);
      setTimeLeftSeconds(focusDuration * 60);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeftSeconds, focusDuration]);

  const handleStartTimer = (mins: number) => {
    setFocusDuration(mins);
    setTimeLeftSeconds(mins * 60);
    setIsTimerRunning(true);
  };

  const handleToggleHabit = (id: string) => {
    const updated = habits.map((h) => {
      if (h.id === id) {
        const nextState = !h.isCompletedToday;
        return {
          ...h,
          isCompletedToday: nextState,
          streak: nextState ? h.streak + 1 : Math.max(0, h.streak - 1),
        };
      }
      return h;
    });
    onUpdateHabits(updated);
  };

  const handleRefreshCritique = async () => {
    setIsGeneratingCritique(true);
    try {
      const response = await fetch('/api/ai/daily-critique', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habits,
          prs,
          tasks,
          journal: journalText,
        }),
      });

      if (!response.ok) throw new Error('Critique request failed');
      const data = await response.json();
      onUpdateCritique(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingCritique(false);
    }
  };

  const handleAddCustomHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newHabit: HabitItem = {
      id: 'hab-' + Date.now(),
      title: newTitle,
      category: newCategory,
      targetDescription: newTargetDesc || 'Small daily routine to stay consistent.',
      streak: 1,
      isCompletedToday: true,
      xpReward: 25,
    };

    onUpdateHabits([...habits, newHabit]);
    setNewTitle('');
    setNewTargetDesc('');
    setShowAddHabit(false);
  };

  const completedCount = habits.filter((h) => h.isCompletedToday).length;
  const completionPercent = Math.round((completedCount / (habits.length || 1)) * 100);

  const filteredHabits = habits.filter(
    (h) => selectedCategory === 'all' || h.category === selectedCategory
  );

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Daily Habits Overview */}
      <div
        className={`border rounded-[12px] p-6 transition-colors duration-200 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Daily Habits
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-[4px] font-sans font-medium border ${
                  isDark
                    ? 'bg-[#161A1D] text-slate-300 border-[#2B323A]'
                    : 'bg-[#FBF9F6] text-slate-700 border-[#EFECE6]'
                }`}
              >
                {completionPercent}% Done Today
              </span>
            </div>
            <h1 className="font-serif text-2xl font-normal tracking-tight mt-1">
              Daily Habits & Routines
            </h1>
            <p className="text-xs sm:text-sm opacity-70 mt-1 max-w-xl font-sans leading-relaxed">
              Small habits done every day keep your energy up and prevent fatigue from building up.
            </p>
          </div>

          {/* Quick Stats: Done & Streak */}
          <div
            className={`flex items-center gap-4 p-3 rounded-[8px] border shrink-0 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-serif font-normal">
                {completedCount}<span className="text-xs font-sans opacity-50">/{habits.length}</span>
              </div>
              <span className="text-[10px] font-sans opacity-60 uppercase tracking-wider">Completed</span>
            </div>
            <div className="h-7 w-[1px] bg-inherit opacity-40" />
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-serif font-normal flex items-center justify-center gap-1 text-[#C4A462]">
                <Flame className="w-4 h-4 fill-current" />
                <span>12</span>
              </div>
              <span className="text-[10px] font-sans opacity-60 uppercase tracking-wider">Day Streak</span>
            </div>
          </div>
        </div>

        {/* Quick Fuel & Hydration Bar */}
        <div className="mt-5 pt-4 border-t border-inherit grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {/* Water Tracker */}
          <div
            className={`flex items-center justify-between p-3 rounded-[8px] border ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Droplets className={`w-4 h-4 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <div>
                <span className="font-medium block">Water Tracker</span>
                <span className="text-[11px] opacity-70">{waterGlasses} of 8 glasses (~{waterGlasses * 300}ml)</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setWaterGlasses((w) => Math.max(0, w - 1))}
                className={`w-7 h-7 rounded-[6px] border text-xs flex items-center justify-center font-bold transition cursor-pointer ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:border-[#3E4752]'
                    : 'bg-white border-[#EFECE6] text-slate-700 hover:border-[#DDD7CD]'
                }`}
              >
                -
              </button>
              <button
                onClick={() => setWaterGlasses((w) => Math.min(12, w + 1))}
                className={`w-7 h-7 rounded-[6px] border text-xs flex items-center justify-center font-bold transition cursor-pointer ${
                  isDark
                    ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                    : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
                }`}
              >
                +
              </button>
            </div>
          </div>

          {/* Post-Workout Meal / Snack Window */}
          <div
            className={`flex items-center justify-between p-3 rounded-[8px] border ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Utensils className={`w-4 h-4 ${isDark ? 'text-[#C4A462]' : 'text-[#7A5F26]'}`} />
              <div>
                <span className="font-medium block">Meal & Fuel Status</span>
                <span className="text-[11px] opacity-70">Nutrition & energy replenish</span>
              </div>
            </div>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-[4px] font-medium border ${
                isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
              }`}
            >
              On Track
            </span>
          </div>
        </div>
      </div>

      {/* Daily Review & Feedback */}
      <div
        className={`border rounded-[12px] p-6 transition-colors duration-200 space-y-4 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-inherit">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-[8px] flex items-center justify-center border shrink-0 ${
                isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-normal tracking-tight">Daily Habit Feedback</h3>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-[4px] font-sans font-medium border ${
                    isDark
                      ? 'bg-[#161A1D] border-[#2B323A] text-slate-300'
                      : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
                  }`}
                >
                  Score: {critique.score}/100
                </span>
              </div>
              <p className="text-xs opacity-70 font-sans mt-0.5">{critique.headline}</p>
            </div>
          </div>

          <button
            onClick={handleRefreshCritique}
            disabled={isGeneratingCritique}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-[8px] border transition cursor-pointer self-start sm:self-auto ${
              isDark
                ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255]'
            }`}
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isGeneratingCritique ? 'animate-spin' : ''}`} />
            <span>{isGeneratingCritique ? 'Checking...' : 'Refresh Feedback'}</span>
          </button>
        </div>

        {/* Verdict paragraph */}
        <p
          className={`text-xs sm:text-sm leading-relaxed italic p-3.5 rounded-[8px] border font-serif ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
          }`}
        >
          "{critique.verdict}"
        </p>

        {/* Strengths & Vulnerabilities Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span
              className={`text-[11px] font-sans font-semibold uppercase tracking-wider flex items-center gap-1.5 ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>What Went Well</span>
            </span>
            <ul className="space-y-1.5 text-xs opacity-85">
              {critique.strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                      isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                    }`}
                  />
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-sans font-semibold text-rose-500 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Things to Watch Out For</span>
            </span>
            <ul className="space-y-1.5 text-xs opacity-85">
              {critique.vulnerabilities.map((vuln, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                  <span>{vuln}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Priority Fix Callout */}
        <div
          className={`p-3 rounded-[8px] border text-xs flex items-start gap-2 ${
            isDark
              ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]'
              : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Top Action For Today: </span>
            <span>{critique.priorityFix}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Habit Tracker on Left, Focus Mode Timer on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Habits List */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className={`border rounded-[12px] p-6 transition-colors duration-200 space-y-4 ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
                : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-serif text-lg font-normal tracking-tight flex items-center gap-2">
                <CheckCircle2 className={`w-4 h-4 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span>My Daily Habits</span>
              </h3>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAddHabit(!showAddHabit)}
                  className={`text-xs px-3 py-1.5 rounded-[8px] border transition flex items-center gap-1 cursor-pointer font-medium ${
                    isDark
                      ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                      : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Habit</span>
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5 pb-2">
              {['all', 'recovery', 'mental', 'nutrition', 'focus'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-3 py-1 rounded-[6px] capitalize transition cursor-pointer border font-sans ${
                    selectedCategory === cat
                      ? isDark
                        ? 'bg-[#243028] text-[#749C82] border-[#2E3D33] font-medium'
                        : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] font-medium'
                      : isDark
                      ? 'bg-[#161A1D] text-slate-400 hover:text-white border-[#2B323A]'
                      : 'bg-[#FBF9F6] text-slate-600 hover:text-[#1A2129] border-[#EFECE6]'
                  }`}
                >
                  {cat === 'all' ? 'All Habits' : cat}
                </button>
              ))}
            </div>

            {/* Add Habit Form Modal/Drawer */}
            {showAddHabit && (
              <form
                onSubmit={handleAddCustomHabit}
                className={`p-4 rounded-[10px] border space-y-3 animate-in fade-in ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
                }`}
              >
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span>Create Custom Habit</span>
                  <button
                    type="button"
                    onClick={() => setShowAddHabit(false)}
                    className="opacity-60 hover:opacity-100 cursor-pointer text-xs"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] opacity-70 block mb-1 font-sans">Habit Name</label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. 10-minute Evening Walk"
                      className={`w-full border rounded-[8px] p-2 text-xs font-sans ${
                        isDark ? 'bg-[#1F2429] border-[#2B323A] text-white' : 'bg-white border-[#EFECE6] text-[#1A2129]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] opacity-70 block mb-1 font-sans">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as HabitCategory)}
                      className={`w-full border rounded-[8px] p-2 text-xs font-sans ${
                        isDark ? 'bg-[#1F2429] border-[#2B323A] text-white' : 'bg-white border-[#EFECE6] text-[#1A2129]'
                      }`}
                    >
                      <option value="recovery">Recovery & Rest</option>
                      <option value="mental">Mental & Calm</option>
                      <option value="nutrition">Meals & Water</option>
                      <option value="focus">Focus & Work</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] opacity-70 block mb-1 font-sans">What to do</label>
                  <input
                    type="text"
                    value={newTargetDesc}
                    onChange={(e) => setNewTargetDesc(e.target.value)}
                    placeholder="e.g. Step outside without screens for 10 minutes"
                    className={`w-full border rounded-[8px] p-2 text-xs font-sans ${
                      isDark ? 'bg-[#1F2429] border-[#2B323A] text-white' : 'bg-white border-[#EFECE6] text-[#1A2129]'
                    }`}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className={`text-xs font-medium px-4 py-2 rounded-[8px] transition cursor-pointer border ${
                      isDark
                        ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                        : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
                    }`}
                  >
                    Save Habit
                  </button>
                </div>
              </form>
            )}

            {/* Habits List */}
            <div className="space-y-2.5">
              {filteredHabits.map((habit) => (
                <div
                  key={habit.id}
                  onClick={() => handleToggleHabit(habit.id)}
                  className={`p-3.5 rounded-[10px] border cursor-pointer transition flex items-center justify-between gap-3 ${
                    habit.isCompletedToday
                      ? isDark
                        ? 'bg-[#161A1D]/80 border-[#2B323A] opacity-70'
                        : 'bg-[#FBF9F6] border-[#EFECE6] opacity-75'
                      : isDark
                      ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#3E4752]'
                      : 'bg-white border-[#EFECE6] hover:border-[#DDD7CD] shadow-xs'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-5 h-5 rounded-[4px] mt-0.5 flex items-center justify-center border transition ${
                        habit.isCompletedToday
                          ? isDark
                            ? 'bg-[#61876E] border-[#61876E] text-[#161A1D]'
                            : 'bg-[#3C6255] border-[#3C6255] text-white'
                          : isDark
                          ? 'border-[#2B323A] bg-[#1F2429]'
                          : 'border-[#EFECE6] bg-[#FBF9F6]'
                      }`}
                    >
                      {habit.isCompletedToday && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-medium font-sans ${habit.isCompletedToday ? 'line-through opacity-70' : ''}`}>
                          {habit.title}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-[4px] capitalize border font-sans ${
                            isDark
                              ? 'bg-[#1F2429] border-[#2B323A] text-slate-400'
                              : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-600'
                          }`}
                        >
                          {habit.category}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-70 leading-tight font-sans">
                        {habit.targetDescription}
                      </p>
                    </div>
                  </div>

                  {/* Streak Badge */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1 text-xs font-mono text-[#C4A462]">
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      <span>{habit.streak}d</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Focus Timer */}
        <div className="lg:col-span-5 space-y-4">
          <div
            className={`border rounded-[12px] p-6 transition-colors duration-200 space-y-4 ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
                : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-normal tracking-tight flex items-center gap-2">
                <Timer className={`w-4 h-4 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span>Focus Timer</span>
              </h3>
              <span className="text-xs opacity-60 font-sans">
                {focusCompletedCount} sessions today
              </span>
            </div>

            <p className="text-xs opacity-70 leading-relaxed font-sans">
              Set a timer for uninterrupted work or study. Focus on one task at a time without checking notifications.
            </p>

            {/* Big Countdown Timer Card */}
            <div
              className={`p-6 rounded-[10px] border text-center space-y-4 ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
              }`}
            >
              <div className="text-5xl font-normal font-serif tracking-tight">
                {formatTimer(timeLeftSeconds)}
              </div>

              {/* Preset buttons */}
              <div className="flex justify-center gap-2">
                {[15, 25, 45].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => handleStartTimer(mins)}
                    className={`text-xs px-3 py-1.5 rounded-[6px] font-sans font-medium transition cursor-pointer border ${
                      focusDuration === mins && !isTimerRunning
                        ? isDark
                          ? 'bg-[#61876E] border-[#61876E] text-[#161A1D]'
                          : 'bg-[#3C6255] border-[#3C6255] text-white'
                        : isDark
                        ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:border-[#3E4752]'
                        : 'bg-white border-[#EFECE6] text-slate-700 hover:border-[#DDD7CD]'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              {/* Timer Controls */}
              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className={`flex items-center gap-2 text-xs font-sans font-medium px-6 py-2.5 rounded-[8px] transition cursor-pointer border ${
                    isTimerRunning
                      ? isDark
                        ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]'
                        : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
                      : isDark
                      ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                      : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43] shadow-xs'
                  }`}
                >
                  {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isTimerRunning ? 'Pause' : 'Start Focus'}</span>
                </button>

                <button
                  onClick={() => {
                    setIsTimerRunning(false);
                    setTimeLeftSeconds(focusDuration * 60);
                  }}
                  className={`p-2.5 rounded-[8px] border transition cursor-pointer ${
                    isDark
                      ? 'bg-[#1F2429] border-[#2B323A] text-slate-400 hover:text-white'
                      : 'bg-white border-[#EFECE6] text-slate-600 hover:text-[#1A2129]'
                  }`}
                  title="Reset Timer"
                >
                  <Square className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Focus Tip */}
            <div
              className={`p-3 rounded-[8px] border text-[11px] leading-relaxed font-sans ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
              }`}
            >
              <span className="font-semibold block mb-0.5">Quick Tip:</span>
              Put your phone in another room or turn on Do Not Disturb. It takes about 20 minutes to get back into deep concentration after a single distraction.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
