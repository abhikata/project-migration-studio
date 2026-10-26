import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { BookOpen, Sparkles, RotateCcw, Check, PenLine, Heart } from 'lucide-react';

interface DailyJournalCardProps {
  initialText?: string;
  onSaveJournal?: (text: string) => void;
}

const THOUGHTFUL_PROMPTS = [
  "What is one thing that gave you genuine energy today, and what silently drained it?",
  "What is an expectation—from yourself or someone else—that you can give yourself permission to release tonight?",
  "If you could pause all demands for just 10 minutes right now, what would your mind or body ask for?",
  "What was the most peaceful moment of your day, even if it only lasted 30 seconds?",
  "What thought has taken up the most room in your head today, and does it truly need solving before tomorrow?",
  "Where did you feel tension or stiffness today, and what was happening right before you noticed it?",
  "What is one small thing you did today purely for your own comfort, enjoyment, or peace of mind?",
  "How did you treat yourself when something didn't go according to plan today?",
];

export const DailyJournalCard: React.FC<DailyJournalCardProps> = ({
  initialText = '',
  onSaveJournal,
}) => {
  const { isDark } = useTheme();
  const [promptIndex, setPromptIndex] = useState(0);
  const [journalContent, setJournalContent] = useState(
    initialText ||
      'Felt a bit rushed in the afternoon between meetings. Taking the evening to decompress, step away from screens, and restore some quiet.'
  );
  const [isSaved, setIsSaved] = useState(false);
  const [selectedMood, setSelectedMood] = useState<string>('Reflective');

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  const currentPrompt = THOUGHTFUL_PROMPTS[promptIndex % THOUGHTFUL_PROMPTS.length];

  const handleNextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % THOUGHTFUL_PROMPTS.length);
  };

  const handleSave = () => {
    if (onSaveJournal) {
      onSaveJournal(journalContent);
    }
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 3000);
  };

  const wordCount = journalContent.trim() ? journalContent.trim().split(/\s+/).length : 0;

  return (
    <div
      className={`rounded-[12px] p-6 sm:p-8 transition-colors duration-200 border ${
        isDark
          ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
          : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
      }`}
    >
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-inherit">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Daily Reflection
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-xs font-sans opacity-60">{todayFormatted}</span>
          </div>

          <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-tight">
            Evening Journal & Mental Offload
          </h3>

          <p className="text-xs sm:text-sm font-sans opacity-70 leading-relaxed max-w-xl">
            Writing down what's on your mind creates space between you and your thoughts, helping your nervous system switch into resting mode before sleep.
          </p>
        </div>

        {/* State indicator */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div
            className={`px-3 py-1.5 rounded-[8px] text-xs font-sans font-medium border flex items-center gap-1.5 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
            }`}
          >
            <PenLine className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            <span>{wordCount} words</span>
          </div>
        </div>
      </div>

      {/* Thought-Provoking Prompt Box */}
      <div
        className={`mt-6 p-4 sm:p-5 rounded-[10px] border space-y-3 transition-colors ${
          isDark
            ? 'bg-[#161A1D] border-[#2B323A]'
            : 'bg-[#FAF8F5] border-[#EAE6DE]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[10px] font-sans font-semibold uppercase tracking-wider flex items-center gap-1.5 ${
              isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Prompt of the Day</span>
          </span>

          <button
            type="button"
            onClick={handleNextPrompt}
            className={`text-xs font-sans font-medium px-2.5 py-1 rounded-[6px] border flex items-center gap-1.5 transition cursor-pointer ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:border-[#61876E]'
                : 'bg-white border-[#EFECE6] text-slate-700 hover:border-[#3C6255]'
            }`}
            title="Try another reflection prompt"
          >
            <RotateCcw className="w-3 h-3 opacity-70" />
            <span>Another Prompt</span>
          </button>
        </div>

        <p className="font-serif italic text-sm sm:text-base leading-relaxed opacity-90">
          "{currentPrompt}"
        </p>
      </div>

      {/* Journal Entry Textarea */}
      <div className="mt-5 space-y-3">
        <textarea
          rows={5}
          value={journalContent}
          onChange={(e) => setJournalContent(e.target.value)}
          placeholder="Take your time to write openly without editing yourself. What did you notice today? What feels heavy, and what felt light?"
          className={`w-full p-4 rounded-[10px] border font-sans text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-1 transition-all resize-y min-h-[120px] ${
            isDark
              ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] placeholder-slate-600 focus:ring-[#61876E]/50'
              : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] placeholder-slate-400 focus:ring-[#3C6255]/40'
          }`}
        />

        {/* Bottom Toolbar: Mood & Save */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
          {/* Subtle Tone Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-sans opacity-60 mr-1">Current state:</span>
            {['Reflective', 'Calm', 'Tired', 'Grounded', 'Full Mind'].map((mood) => (
              <button
                key={mood}
                type="button"
                onClick={() => setSelectedMood(mood)}
                className={`text-[11px] px-2.5 py-1 rounded-[6px] border transition cursor-pointer font-sans ${
                  selectedMood === mood
                    ? isDark
                      ? 'bg-[#243028] text-[#749C82] border-[#2E3D33] font-medium'
                      : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] font-medium'
                    : isDark
                    ? 'bg-[#161A1D] border-[#2B323A] text-slate-400 hover:text-slate-200'
                    : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-600 hover:text-slate-900'
                }`}
              >
                {mood}
              </button>
            ))}
          </div>

          {/* Save Action */}
          <button
            type="button"
            onClick={handleSave}
            className={`px-4 py-2 rounded-[8px] text-xs font-sans font-medium flex items-center gap-1.5 transition cursor-pointer border ${
              isSaved
                ? isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#749C82]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
                : isDark
                ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80] font-semibold'
                : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43] shadow-xs'
            }`}
          >
            {isSaved ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Reflection Saved</span>
              </>
            ) : (
              <>
                <BookOpen className="w-3.5 h-3.5" />
                <span>Save Entry</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
