import React, { useState } from 'react';
import { TaskItem, TaskCategory } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Clock, CheckCircle2, AlertOctagon, Sparkles, Plus, ArrowRight, RotateCcw, Loader2, Calendar } from 'lucide-react';
import { DeepWorkTimerCard } from './DeepWorkTimerCard';

interface ScheduleViewProps {
  tasks: TaskItem[];
  prs: number;
  onUpdateTasks: (tasks: TaskItem[]) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  tasks,
  prs,
  onUpdateTasks,
}) => {
  const { isDark } = useTheme();
  const [isRebalancing, setIsRebalancing] = useState(false);
  const [rebalanceSummary, setRebalanceSummary] = useState<string | null>(null);
  const [showAddTask, setShowAddTask] = useState(false);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('academic');
  const [newStartTime, setNewStartTime] = useState('15:00');
  const [newDuration, setNewDuration] = useState(60);
  const [newFriction, setNewFriction] = useState<'low' | 'medium' | 'high'>('medium');

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.isCompleted).length;
  const postponedTasks = tasks.filter((t) => t.isPostponed).length;

  // Actual vs planned duration
  const tasksWithVariance = tasks.filter((t) => t.actualDurationMinutes !== undefined);
  const totalPlannedMinutes = tasksWithVariance.reduce((acc, t) => acc + t.durationMinutes, 0);
  const totalActualMinutes = tasksWithVariance.reduce((acc, t) => acc + (t.actualDurationMinutes || t.durationMinutes), 0);
  const timeVarianceGap = totalActualMinutes - totalPlannedMinutes;

  const handleToggleComplete = (id: string) => {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, isCompleted: !t.isCompleted, isPostponed: false } : t
    );
    onUpdateTasks(updated);
  };

  const handleTogglePostpone = (id: string) => {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, isPostponed: !t.isPostponed, isCompleted: false } : t
    );
    onUpdateTasks(updated);
  };

  const handleSmartDeload = async () => {
    setIsRebalancing(true);
    try {
      const response = await fetch('/api/ai/rebalance-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentTasks: tasks,
          prs,
          burnoutRiskTier: prs < 5 ? 'critical_deload' : prs < 7 ? 'elevated_warning' : 'optimal',
        }),
      });

      if (!response.ok) throw new Error('Rebalance failed');
      const data = await response.json();

      if (data.rebalancedTasks) {
        onUpdateTasks(data.rebalancedTasks);
        setRebalanceSummary(
          `Schedule Adjusted: ${data.recoveryProtocol || 'Added a 20-minute break and shortened long work sessions by 20% to keep your evening clear.'}`
        );
      }
    } catch (err) {
      console.error(err);
      // Fallback local rebalance
      const rebalanced = tasks.map((t) => {
        if (t.category === 'academic' && t.durationMinutes > 60) {
          return {
            ...t,
            durationMinutes: 45,
            note: 'Adjusted: Trimmed to 45 minutes with a break to prevent mental fatigue.',
          };
        }
        return t;
      });

      // Add recovery block
      const withRecovery: TaskItem[] = [
        ...rebalanced,
        {
          id: 'rec-' + Date.now(),
          title: 'Rest & Breathing Break (Calm Down & Unplug)',
          category: 'recovery',
          startTime: '17:30',
          durationMinutes: 20,
          estimatedFriction: 'low',
          isCompleted: false,
          isPostponed: false,
          note: 'Scheduled evening buffer to disconnect from work before dinner.',
        },
      ];
      onUpdateTasks(withRecovery);
      setRebalanceSummary('Schedule Adjusted: Added a 20-minute evening breathing break to reset before dinner.');
    } finally {
      setIsRebalancing(false);
    }
  };

  const handleAddNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: TaskItem = {
      id: 'task-' + Date.now(),
      title: newTitle,
      category: newCategory,
      startTime: newStartTime,
      durationMinutes: newDuration,
      estimatedFriction: newFriction,
      isCompleted: false,
      isPostponed: false,
    };

    onUpdateTasks([...tasks, newTask]);
    setNewTitle('');
    setShowAddTask(false);
  };

  const getCategoryLabel = (category: TaskCategory) => {
    switch (category) {
      case 'training':
        return 'Workout';
      case 'academic':
        return 'Work / Study';
      case 'recovery':
        return 'Rest & Reset';
      default:
        return 'General Task';
    }
  };

  const getCategoryBadge = (category: TaskCategory) => {
    switch (category) {
      case 'training':
        return isDark
          ? 'text-[#C4A462] bg-[#2E2B24] border-[#3E382A]'
          : 'text-[#7A5F26] bg-[#FAF5EC] border-[#EBDDC5]';
      case 'academic':
        return isDark
          ? 'text-slate-300 bg-[#161A1D] border-[#2B323A]'
          : 'text-slate-700 bg-[#FBF9F6] border-[#EFECE6]';
      case 'recovery':
        return isDark
          ? 'text-[#749C82] bg-[#243028] border-[#2E3D33]'
          : 'text-[#3C6255] bg-[#EBF1EE] border-[#DCE5E0]';
      default:
        return isDark
          ? 'text-slate-400 bg-[#161A1D] border-[#2B323A]'
          : 'text-slate-600 bg-[#FBF9F6] border-[#EFECE6]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div
        className={`border rounded-[12px] p-6 transition-colors duration-200 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Daily Schedule
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-[4px] font-sans font-medium border ${
                  isDark
                    ? 'bg-[#161A1D] text-slate-300 border-[#2B323A]'
                    : 'bg-[#FBF9F6] text-slate-700 border-[#EFECE6]'
                }`}
              >
                {completedTasks} of {totalTasks} Done
              </span>
            </div>
            <h1 className="font-serif text-2xl font-normal tracking-tight">
              Daily Schedule & Tasks
            </h1>
            <p className="text-xs sm:text-sm opacity-70 mt-1 max-w-xl font-sans leading-relaxed">
              Track what you plan to do, spot when tasks take longer than expected, and avoid working late into the night.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowAddTask(!showAddTask)}
              className={`text-xs font-sans font-medium px-3.5 py-2 rounded-[8px] border transition flex items-center gap-1.5 cursor-pointer ${
                isDark
                  ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                  : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>

            <button
              onClick={handleSmartDeload}
              disabled={isRebalancing}
              className={`text-xs font-sans font-medium px-4 py-2 rounded-[8px] border transition flex items-center gap-2 cursor-pointer ${
                isDark
                  ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                  : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
              }`}
            >
              {isRebalancing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Adjusting...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Balance My Day</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Rebalance summary notice */}
        {rebalanceSummary && (
          <div
            className={`mt-4 p-3.5 rounded-[8px] border text-xs flex items-center justify-between font-sans ${
              isDark
                ? 'bg-[#243028] border-[#2E3D33] text-[#749C82]'
                : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{rebalanceSummary}</span>
            </div>
            <button
              onClick={() => setRebalanceSummary(null)}
              className="opacity-70 hover:opacity-100 text-xs cursor-pointer ml-3"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1 */}
        <div
          className={`border rounded-[10px] p-4 space-y-1 ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
              : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-xs'
          }`}
        >
          <div className="text-[10px] font-sans font-semibold uppercase opacity-60">Tasks Status</div>
          <div className="font-serif text-2xl font-normal mt-1 flex items-baseline gap-2">
            <span>{completedTasks} Done</span>
            <span className="text-xs font-sans opacity-50">
              ({postponedTasks} postponed)
            </span>
          </div>
          <p className="text-[11px] font-sans opacity-60 leading-tight">
            Postponing too many tasks is often an early sign that you're taking on too much.
          </p>
        </div>

        {/* Metric 2 */}
        <div
          className={`border rounded-[10px] p-4 space-y-1 ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
              : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-xs'
          }`}
        >
          <div className="text-[10px] font-sans font-semibold uppercase opacity-60">Time Difference</div>
          <div className="font-serif text-2xl font-normal mt-1 flex items-baseline gap-2">
            <span className={timeVarianceGap > 0 ? (isDark ? 'text-[#C4A462]' : 'text-[#7A5F26]') : (isDark ? 'text-[#749C82]' : 'text-[#3C6255]')}>
              {timeVarianceGap > 0 ? `+${timeVarianceGap} min` : `${timeVarianceGap} min`}
            </span>
            <span className="text-xs font-sans opacity-50">vs plan</span>
          </div>
          <p className="text-[11px] font-sans opacity-60 leading-tight">
            When tasks run overtime, your evening rest gets cut short.
          </p>
        </div>

        {/* Metric 3 */}
        <div
          className={`border rounded-[10px] p-4 space-y-1 ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
              : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-xs'
          }`}
        >
          <div className="text-[10px] font-sans font-semibold uppercase opacity-60">Today's Workload Balance</div>
          <div className="font-serif text-2xl font-normal mt-1 flex items-baseline gap-2">
            <span>{prs < 5 ? 'Heavy Load' : 'Balanced'}</span>
            <span className="text-xs font-sans opacity-50">(Score {prs.toFixed(1)}/10)</span>
          </div>
          <p className="text-[11px] font-sans opacity-60 leading-tight">
            {prs < 5
              ? 'Your body needs more recovery today. Try dropping 1 non-essential task.'
              : 'Workload fits your current energy. Keep up the steady pace.'}
          </p>
        </div>
      </div>

      {/* Add Task Form Inline */}
      {showAddTask && (
        <form
          onSubmit={handleAddNewTask}
          className={`p-5 rounded-[12px] border space-y-4 animate-in fade-in ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
              : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-md'
          }`}
        >
          <div className="flex items-center justify-between pb-2 border-b border-inherit">
            <h3 className="font-serif text-base font-normal">Add a Task</h3>
            <button
              type="button"
              onClick={() => setShowAddTask(false)}
              className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="text-[11px] opacity-70 block mb-1 font-sans">Task Name</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Read Chapter 4, 30-min Jog, Finish report"
                className={`w-full border rounded-[8px] p-2 text-xs font-sans ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                }`}
              />
            </div>

            <div>
              <label className="text-[11px] opacity-70 block mb-1 font-sans">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
                className={`w-full border rounded-[8px] p-2 text-xs font-sans ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                }`}
              >
                <option value="academic">Work / Study</option>
                <option value="training">Workout</option>
                <option value="recovery">Rest & Reset</option>
                <option value="essential">Daily Chores</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] opacity-70 block mb-1 font-sans">Start Time</label>
              <input
                type="time"
                value={newStartTime}
                onChange={(e) => setNewStartTime(e.target.value)}
                className={`w-full border rounded-[8px] p-2 text-xs font-sans ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                }`}
              />
            </div>

            <div>
              <label className="text-[11px] opacity-70 block mb-1 font-sans">Duration (Minutes)</label>
              <input
                type="number"
                min="10"
                max="300"
                step="5"
                value={newDuration}
                onChange={(e) => setNewDuration(parseInt(e.target.value, 10))}
                className={`w-full border rounded-[8px] p-2 text-xs font-sans ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                }`}
              />
            </div>

            <div>
              <label className="text-[11px] opacity-70 block mb-1 font-sans">Effort Level</label>
              <select
                value={newFriction}
                onChange={(e) => setNewFriction(e.target.value as 'low' | 'medium' | 'high')}
                className={`w-full border rounded-[8px] p-2 text-xs font-sans ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                }`}
              >
                <option value="low">Easy (Quick routine)</option>
                <option value="medium">Medium (Focus needed)</option>
                <option value="high">Hard (Draining / Complex)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className={`text-xs font-medium px-4 py-2 rounded-[8px] transition cursor-pointer border ${
                isDark
                  ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                  : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
              }`}
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Deep Work Pomodoro Timer & Focus Shield (PRS Tuned) */}
      <DeepWorkTimerCard prs={prs} />

      {/* Task List / Timeline Cards */}
      <div
        className={`border rounded-[12px] p-6 transition-colors duration-200 space-y-4 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-inherit">
          <h3 className="font-serif text-lg font-normal tracking-tight">Today's Schedule</h3>
          <span className="text-xs opacity-60 font-sans">
            {completedTasks} of {totalTasks} finished
          </span>
        </div>

        <div className="space-y-2.5">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`p-3.5 rounded-[10px] border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                task.isCompleted
                  ? isDark
                    ? 'bg-[#161A1D]/80 border-[#2B323A] opacity-65'
                    : 'bg-[#FBF9F6] border-[#EFECE6] opacity-70'
                  : task.isPostponed
                  ? isDark
                    ? 'bg-[#2E2424] border-[#442F2F]'
                    : 'bg-[#FDF4F4] border-[#F2D7D7]'
                  : isDark
                  ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#3E4752]'
                  : 'bg-[#FBF9F6] border-[#EFECE6] hover:border-[#DDD7CD]'
              }`}
            >
              {/* Task Details */}
              <div className="flex items-start gap-3 flex-1">
                <button
                  onClick={() => handleToggleComplete(task.id)}
                  className={`mt-0.5 w-5 h-5 rounded-[4px] flex items-center justify-center border transition cursor-pointer ${
                    task.isCompleted
                      ? isDark
                        ? 'bg-[#61876E] border-[#61876E] text-[#161A1D]'
                        : 'bg-[#3C6255] border-[#3C6255] text-white'
                      : isDark
                      ? 'border-[#2B323A] bg-[#1F2429]'
                      : 'border-[#EFECE6] bg-white'
                  }`}
                  title="Mark as done"
                >
                  {task.isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>

                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] font-sans font-medium px-2 py-0.5 rounded-[4px] border ${getCategoryBadge(task.category)}`}>
                      {getCategoryLabel(task.category)}
                    </span>
                    <span className="text-xs font-mono opacity-60 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {task.startTime} ({task.durationMinutes}m)
                    </span>
                    {task.actualDurationMinutes && task.actualDurationMinutes !== task.durationMinutes && (
                      <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
                        [Took: {task.actualDurationMinutes}m]
                      </span>
                    )}
                  </div>

                  <h4 className={`text-xs sm:text-sm font-medium font-sans ${task.isCompleted ? 'line-through opacity-60' : ''}`}>
                    {task.title}
                  </h4>

                  {task.note && (
                    <p className="text-[11px] opacity-70 leading-relaxed italic font-sans">
                      {task.note}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions: Postpone Toggle */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  onClick={() => handleTogglePostpone(task.id)}
                  className={`text-xs px-2.5 py-1 rounded-[6px] border transition cursor-pointer font-sans ${
                    task.isPostponed
                      ? isDark
                        ? 'bg-[#3E2525] border-[#502E2E] text-rose-300'
                        : 'bg-[#FDEDEC] border-[#F5C6CB] text-[#9A2626]'
                      : isDark
                      ? 'bg-[#1F2429] border-[#2B323A] text-slate-400 hover:text-white'
                      : 'bg-white border-[#EFECE6] text-slate-600 hover:text-[#1A2129]'
                  }`}
                  title="Move to another time"
                >
                  {task.isPostponed ? 'Postponed' : 'Postpone'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
