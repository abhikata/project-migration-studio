import React, { useState } from 'react';
import { MuscleId, MuscleGroupInfo } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Dumbbell, X, CheckCircle2 } from 'lucide-react';

interface QuickWorkoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  muscles: Record<MuscleId, MuscleGroupInfo>;
  onSaveWorkout: (data: {
    muscleId: MuscleId;
    workoutType: string;
    durationMinutes: number;
    rpe: number;
    notes: string;
  }) => void;
}

const WORKOUT_TYPES = [
  { id: 'strength', name: 'Strength Training (3-6 reps)', icon: '🏋️' },
  { id: 'hypertrophy', name: 'Muscle Building (8-12 reps)', icon: '💪' },
  { id: 'hiit', name: 'Interval Training (HIIT)', icon: '⚡' },
  { id: 'zone2', name: 'Steady Cardio & Jogging', icon: '🏃' },
  { id: 'mobility', name: 'Stretching & Mobility', icon: '🧘' },
];

export const QuickWorkoutModal: React.FC<QuickWorkoutModalProps> = ({
  isOpen,
  onClose,
  muscles,
  onSaveWorkout,
}) => {
  const { isDark } = useTheme();
  const [selectedMuscleId, setSelectedMuscleId] = useState<MuscleId>('quads');
  const [workoutType, setWorkoutType] = useState('hypertrophy');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [rpe, setRpe] = useState(7);
  const [notes, setNotes] = useState('');
  const [loggedSuccess, setLoggedSuccess] = useState(false);

  if (!isOpen) return null;

  const selectedMuscle = muscles[selectedMuscleId];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const typeObj = WORKOUT_TYPES.find((w) => w.id === workoutType);
    const typeLabel = typeObj ? typeObj.name : 'Training Session';

    onSaveWorkout({
      muscleId: selectedMuscleId,
      workoutType: typeLabel,
      durationMinutes,
      rpe,
      notes: notes.trim() || `Trained ${selectedMuscle?.commonName || 'Muscle'} (${typeLabel}).`,
    });

    setLoggedSuccess(true);
    setTimeout(() => {
      setLoggedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className={`border rounded-[12px] max-w-xl w-full p-6 sm:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-[6px] opacity-60 hover:opacity-100 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-inherit">
          <div
            className={`w-10 h-10 rounded-[8px] border flex items-center justify-center shrink-0 ${
              isDark
                ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
            }`}
          >
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Quick Action
              </span>
              <span className="text-slate-400 text-xs">·</span>
              <span className="text-xs font-sans opacity-60">Log Exercise</span>
            </div>
            <h3 className="text-xl font-serif font-normal tracking-tight">
              Log Workout Session
            </h3>
          </div>
        </div>

        {loggedSuccess ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div
              className={`w-12 h-12 rounded-full border flex items-center justify-center animate-bounce ${
                isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#749C82]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-serif font-normal">Workout Logged</h4>
            <p className="text-xs font-sans opacity-70 max-w-sm">
              Updated <strong>{selectedMuscle.commonName}</strong> in your body map, added to daily schedule, and recorded in calendar.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Target Muscle Group Selection */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-sans opacity-70 block">
                Primary Muscle Trained
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(Object.keys(muscles) as MuscleId[]).map((mId) => {
                  const m = muscles[mId];
                  const isSelected = selectedMuscleId === mId;
                  return (
                    <button
                      type="button"
                      key={mId}
                      onClick={() => setSelectedMuscleId(mId)}
                      className={`text-left p-2.5 rounded-[8px] border text-xs transition cursor-pointer flex flex-col gap-0.5 ${
                        isSelected
                          ? isDark
                            ? 'bg-[#243028] border-[#61876E] text-[#749C82] font-medium'
                            : 'bg-[#EBF1EE] border-[#3C6255] text-[#3C6255] font-medium'
                          : isDark
                          ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:border-[#3E4752]'
                          : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700 hover:border-[#DDD7CD]'
                      }`}
                    >
                      <span className="truncate">{m.commonName}</span>
                      <span className="text-[10px] opacity-60 truncate capitalize font-mono">
                        {m.status} · {m.sorenessLevel}/10
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Workout Style */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-sans opacity-70 block">
                Exercise Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {WORKOUT_TYPES.map((type) => {
                  const isSelected = workoutType === type.id;
                  return (
                    <button
                      type="button"
                      key={type.id}
                      onClick={() => setWorkoutType(type.id)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-[8px] border text-xs text-left transition cursor-pointer ${
                        isSelected
                          ? isDark
                            ? 'bg-[#243028] border-[#61876E] text-[#749C82] font-medium'
                            : 'bg-[#EBF1EE] border-[#3C6255] text-[#3C6255] font-medium'
                          : isDark
                          ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:border-[#3E4752]'
                          : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700 hover:border-[#DDD7CD]'
                      }`}
                    >
                      <span>{type.icon}</span>
                      <span className="truncate">{type.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration and Effort Level */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-sans">
                  <span className="opacity-70">Duration</span>
                  <span className="font-mono">{durationMinutes} minutes</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="120"
                  step="5"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-sans">
                  <span className="opacity-70">Effort Level (1-10)</span>
                  <span className="font-mono">{rpe}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={rpe}
                  onChange={(e) => setRpe(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#3C6255] dark:accent-[#61876E] bg-slate-200 dark:bg-slate-800"
                />
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-sans opacity-70 block">
                Session Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. 4 sets of back squats, felt strong and clean"
                className={`w-full p-2.5 rounded-[8px] border text-xs font-sans ${
                  isDark
                    ? 'bg-[#161A1D] border-[#2B323A] text-white'
                    : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                }`}
              />
            </div>

            {/* Submit & Cancel */}
            <div className="flex justify-end gap-2 pt-2 border-t border-inherit">
              <button
                type="button"
                onClick={onClose}
                className={`text-xs px-3.5 py-2 rounded-[8px] border transition cursor-pointer ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`text-xs font-sans font-medium px-4 py-2 rounded-[8px] border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                    : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
                }`}
              >
                Save Workout
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
