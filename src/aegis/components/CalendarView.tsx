// @ts-nocheck
import React, { useState } from 'react';
import { CalendarEvent, MuscleId } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Clock, Dumbbell, BookOpen, Utensils, HeartPulse, CheckCircle2 } from 'lucide-react';

interface CalendarViewProps {
  events: CalendarEvent[];
  onAddEvent: (event: CalendarEvent) => void;
  onToggleEventComplete?: (id: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  onAddEvent,
  onToggleEventComplete,
}) => {
  const { isDark } = useTheme();
  const [selectedDate, setSelectedDate] = useState('2026-10-05');
  const [currentMonth, setCurrentMonth] = useState('October 2026');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Event Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CalendarEvent['category']>('workout');
  const [newTime, setNewTime] = useState('16:00');
  const [newDuration, setNewDuration] = useState(60);
  const [newMuscles, setNewMuscles] = useState<MuscleId[]>(['quads', 'calves']);

  // Days of current view month (October 2026 starting Thursday Oct 1)
  const daysInMonth = Array.from({ length: 31 }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = `2026-10-${dayNum < 10 ? '0' + dayNum : dayNum}`;
    const dayEvents = events.filter((e) => e.date === dateStr);
    return {
      dayNum,
      dateStr,
      events: dayEvents,
    };
  });

  const selectedEvents = events.filter((e) => e.date === selectedDate);

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newEv: CalendarEvent = {
      id: 'ev-' + Date.now(),
      date: selectedDate,
      title: newTitle,
      category: newCategory,
      time: newTime,
      durationMinutes: newDuration,
      completed: false,
      musclesWorked: newCategory === 'workout' ? newMuscles : undefined,
    };

    onAddEvent(newEv);
    setNewTitle('');
    setShowAddModal(false);
  };

  const getCategoryBadge = (category: CalendarEvent['category']) => {
    switch (category) {
      case 'workout':
        return {
          icon: <Dumbbell className={`w-3.5 h-3.5 ${isDark ? 'text-[#C4A462]' : 'text-[#7A5F26]'}`} />,
          color: isDark ? 'text-[#C4A462] bg-[#2E2B24] border-[#3E382A]' : 'text-[#7A5F26] bg-[#FAF5EC] border-[#EBDDC5]',
          dot: isDark ? 'bg-[#C4A462]' : 'bg-[#7A5F26]',
        };
      case 'study':
        return {
          icon: <BookOpen className={`w-3.5 h-3.5 ${isDark ? 'text-[#7098B2]' : 'text-[#365A73]'}`} />,
          color: isDark ? 'text-[#7098B2] bg-[#1E262C] border-[#2A363E]' : 'text-[#365A73] bg-[#EEF4F8] border-[#DCE7EF]',
          dot: isDark ? 'bg-[#7098B2]' : 'bg-[#365A73]',
        };
      case 'meal':
        return {
          icon: <Utensils className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />,
          color: isDark ? 'text-[#749C82] bg-[#243028] border-[#2E3D33]' : 'text-[#3C6255] bg-[#EBF1EE] border-[#DCE5E0]',
          dot: isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]',
        };
      default:
        return {
          icon: <HeartPulse className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />,
          color: isDark ? 'text-[#749C82] bg-[#243028] border-[#2E3D33]' : 'text-[#3C6255] bg-[#EBF1EE] border-[#DCE5E0]',
          dot: isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div
        className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Daily Schedule & Planning
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-xs font-sans opacity-60">Monthly View</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
            Schedule & Events Calendar
          </h1>
          <p className="text-xs sm:text-sm font-sans opacity-70 mt-1 max-w-xl leading-relaxed">
            Plan your workouts, study sessions, and recovery breaks in advance so work doesn't spill over into your evenings.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className={`text-xs font-sans font-medium px-4 py-2.5 rounded-[8px] transition flex items-center gap-2 cursor-pointer border shrink-0 ${
            isDark
              ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
              : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Add Event</span>
        </button>
      </div>

      {/* Main Grid: Calendar Month Grid on Left, Day Agenda on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Month Matrix */}
        <div
          className={`lg:col-span-8 border rounded-[12px] p-6 transition-colors duration-200 space-y-4 ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
              : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
          }`}
        >
          {/* Month Header Switcher */}
          <div className="flex items-center justify-between pb-3 border-b border-inherit">
            <h2 className="font-serif text-lg font-normal tracking-tight">{currentMonth}</h2>
            <div className="flex items-center gap-1">
              <button
                className={`p-1.5 rounded-[6px] border transition cursor-pointer ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                className={`p-1.5 rounded-[6px] border transition cursor-pointer ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Names Header */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-sans font-medium opacity-60 uppercase tracking-wider py-1">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Offset for Thursday Oct 1 (4 empty cells: Sun, Mon, Tue, Wed) */}
            <div className={`h-16 sm:h-20 rounded-[8px] opacity-25 border ${isDark ? 'border-[#2B323A] bg-[#161A1D]' : 'border-[#EFECE6] bg-[#FBF9F6]'}`} />
            <div className={`h-16 sm:h-20 rounded-[8px] opacity-25 border ${isDark ? 'border-[#2B323A] bg-[#161A1D]' : 'border-[#EFECE6] bg-[#FBF9F6]'}`} />
            <div className={`h-16 sm:h-20 rounded-[8px] opacity-25 border ${isDark ? 'border-[#2B323A] bg-[#161A1D]' : 'border-[#EFECE6] bg-[#FBF9F6]'}`} />
            <div className={`h-16 sm:h-20 rounded-[8px] opacity-25 border ${isDark ? 'border-[#2B323A] bg-[#161A1D]' : 'border-[#EFECE6] bg-[#FBF9F6]'}`} />

            {daysInMonth.map((d) => {
              const isSelected = d.dateStr === selectedDate;
              const isToday = d.dateStr === '2026-10-05';

              return (
                <button
                  key={d.dayNum}
                  onClick={() => setSelectedDate(d.dateStr)}
                  className={`h-16 sm:h-20 p-2 rounded-[8px] border text-left flex flex-col justify-between transition cursor-pointer ${
                    isSelected
                      ? isDark
                        ? 'bg-[#243028] border-[#61876E] shadow-sm'
                        : 'bg-[#EBF1EE] border-[#3C6255] shadow-xs'
                      : isToday
                      ? isDark
                        ? 'bg-[#161A1D] border-[#61876E]/50'
                        : 'bg-[#FBF9F6] border-[#3C6255]/50'
                      : isDark
                      ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#3E4752]'
                      : 'bg-[#FBF9F6] border-[#EFECE6] hover:border-[#DDD7CD]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono font-medium ${
                        isToday
                          ? isDark ? 'text-[#61876E] font-bold' : 'text-[#3C6255] font-bold'
                          : ''
                      }`}
                    >
                      {d.dayNum}
                    </span>
                    {d.events.length > 0 && (
                      <span className="text-[10px] opacity-50 font-mono">
                        {d.events.length}
                      </span>
                    )}
                  </div>

                  {/* Tiny Event Category Dots */}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {d.events.slice(0, 3).map((ev) => (
                      <span
                        key={ev.id}
                        className={`w-1.5 h-1.5 rounded-full ${getCategoryBadge(ev.category).dot}`}
                      />
                    ))}
                    {d.events.length > 3 && (
                      <span className="text-[9px] opacity-50 leading-none">+</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Day Details & Agenda */}
        <div
          className={`lg:col-span-4 border rounded-[12px] p-6 transition-colors duration-200 space-y-4 ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
              : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-inherit">
            <div>
              <span className="text-[10px] uppercase font-sans font-semibold opacity-60">Selected Day</span>
              <h3 className="font-serif text-base font-normal">{selectedDate}</h3>
            </div>
            <span
              className={`text-xs px-2.5 py-1 rounded-[6px] border font-mono ${
                isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
              }`}
            >
              {selectedEvents.length} events
            </span>
          </div>

          {selectedEvents.length === 0 ? (
            <div className="text-center py-12 opacity-60 text-xs font-sans">
              <CalendarIcon className="w-7 h-7 mx-auto mb-2 opacity-40" />
              <p>No events scheduled for this day.</p>
              <button
                onClick={() => setShowAddModal(true)}
                className={`mt-3 text-xs font-medium cursor-pointer ${
                  isDark ? 'text-[#61876E] hover:underline' : 'text-[#3C6255] hover:underline'
                }`}
              >
                + Schedule a task or event
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {selectedEvents.map((ev) => {
                const badge = getCategoryBadge(ev.category);
                return (
                  <div
                    key={ev.id}
                    className={`p-3.5 rounded-[10px] border transition space-y-2 ${
                      ev.completed
                        ? isDark
                          ? 'bg-[#161A1D]/60 border-[#2B323A] opacity-60'
                          : 'bg-[#FBF9F6] border-[#EFECE6] opacity-60'
                        : isDark
                        ? 'bg-[#161A1D] border-[#2B323A]'
                        : 'bg-[#FBF9F6] border-[#EFECE6]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {badge.icon}
                        <span className={`text-[10px] font-sans font-medium uppercase tracking-wider px-2 py-0.5 rounded-[4px] border ${badge.color}`}>
                          {ev.category}
                        </span>
                      </div>
                      <span className="text-xs opacity-60 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {ev.time} ({ev.durationMinutes}m)
                      </span>
                    </div>

                    <h4 className={`text-xs sm:text-sm font-sans font-medium ${ev.completed ? 'line-through opacity-60' : ''}`}>
                      {ev.title}
                    </h4>

                    {/* Targeted Muscles if workout */}
                    {ev.musclesWorked && ev.musclesWorked.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {ev.musclesWorked.map((m) => (
                          <span
                            key={m}
                            className={`text-[10px] border px-2 py-0.5 rounded-[4px] capitalize font-sans ${
                              isDark ? 'bg-[#1F2429] border-[#2B323A] text-slate-300' : 'bg-white border-[#EFECE6] text-slate-700'
                            }`}
                          >
                            {m.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateEvent}
            className={`border rounded-[12px] p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
                : 'bg-white border-[#EFECE6] text-[#1A2129]'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-inherit">
              <h3 className="font-serif text-lg font-normal">Add Event</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-xs font-sans">
              <div>
                <label className="opacity-70 block mb-1">Event Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. 30-min Jog, Team Presentation, Evening Walk"
                  className={`w-full border rounded-[8px] p-2.5 text-xs ${
                    isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="opacity-70 block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CalendarEvent['category'])}
                    className={`w-full border rounded-[8px] p-2.5 text-xs ${
                      isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                    }`}
                  >
                    <option value="workout">Workout / Exercise</option>
                    <option value="study">Work / Study Block</option>
                    <option value="recovery">Rest & Reset</option>
                    <option value="meal">Meal / Nutrition</option>
                  </select>
                </div>

                <div>
                  <label className="opacity-70 block mb-1">Start Time</label>
                  <input
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className={`w-full border rounded-[8px] p-2.5 text-xs ${
                      isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="opacity-70 block mb-1">Duration (Minutes)</label>
                <input
                  type="number"
                  min="10"
                  max="300"
                  step="5"
                  value={newDuration}
                  onChange={(e) => setNewDuration(parseInt(e.target.value, 10))}
                  className={`w-full border rounded-[8px] p-2.5 text-xs ${
                    isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                  }`}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-inherit">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className={`text-xs px-3.5 py-2 rounded-[8px] border transition cursor-pointer ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`text-xs font-medium px-4 py-2 rounded-[8px] border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                    : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
                }`}
              >
                Add Event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
