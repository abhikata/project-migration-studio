import React from 'react';
import { Heart, Phone, MessageSquare, Wind, X, ExternalLink } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface CompassionateCrisisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBreathingPacer?: () => void;
}

export const CompassionateCrisisModal: React.FC<CompassionateCrisisModalProps> = ({
  isOpen,
  onClose,
  onOpenBreathingPacer,
}) => {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div
        className={`border rounded-[12px] max-w-lg w-full p-6 sm:p-7 shadow-2xl relative space-y-5 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-[6px] opacity-60 hover:opacity-100 transition cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Heart Icon & Compassionate Header */}
        <div className="space-y-3">
          <div
            className={`w-10 h-10 rounded-[8px] border flex items-center justify-center ${
              isDark
                ? 'bg-[#312524] border-[#422F2D] text-[#D88D7F]'
                : 'bg-[#FDF3F2] border-[#F2D7D5] text-[#9A2626]'
            }`}
          >
            <Heart className="w-5 h-5 fill-current" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                  isDark ? 'text-[#D88D7F]' : 'text-[#9A2626]'
                }`}
              >
                Caring Support
              </span>
              <span className="text-slate-400 text-xs">·</span>
              <span className="text-xs font-sans opacity-60">24/7 Free & Confidential</span>
            </div>
            <h2 className="text-xl font-serif font-normal tracking-tight mt-1">
              You are not alone. People are here to listen.
            </h2>
          </div>

          {/* Reassurance Message */}
          <div
            className={`p-4 rounded-[10px] border space-y-2 text-xs font-sans leading-relaxed ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <p className="font-medium">
              Whatever heavy burden you are carrying right now—exhaustion, work stress, anxiety, or feeling overwhelmed—you do not have to carry it by yourself.
            </p>
            <p className="opacity-75">
              Trained, compassionate counselors are available right now to speak or text with you for free, without judgment.
            </p>
          </div>
        </div>

        {/* Lifeline Direct Access Buttons */}
        <div className="space-y-2.5">
          <span className="text-[11px] font-sans uppercase font-semibold opacity-60 tracking-wider block">
            Direct Access Lines:
          </span>

          {/* 988 Suicide & Crisis Lifeline */}
          <a
            href="tel:988"
            className={`flex items-center justify-between p-3 rounded-[8px] border transition group ${
              isDark
                ? 'bg-[#312524] border-[#422F2D] text-[#EAECEE] hover:border-[#D88D7F]'
                : 'bg-[#FDF3F2] border-[#F2D7D5] text-[#1A2129] hover:border-[#9A2626]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-[6px] border flex items-center justify-center ${
                  isDark ? 'bg-[#1F2429] border-[#422F2D]' : 'bg-white border-[#F2D7D5]'
                }`}
              >
                <Phone className={`w-4 h-4 ${isDark ? 'text-[#D88D7F]' : 'text-[#9A2626]'}`} />
              </div>
              <div className="text-left font-sans">
                <div className="text-xs font-semibold">Call or Text 988</div>
                <div className="text-[11px] opacity-70">988 Suicide & Crisis Lifeline (US & Canada)</div>
              </div>
            </div>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-[4px] border font-mono ${
                isDark ? 'bg-[#1F2429] border-[#422F2D]' : 'bg-white border-[#F2D7D5]'
              }`}
            >
              24/7 Free
            </span>
          </a>

          {/* Crisis Text Line */}
          <a
            href="sms:741741?body=HOME"
            className={`flex items-center justify-between p-3 rounded-[8px] border transition ${
              isDark
                ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-[6px] border flex items-center justify-center ${
                  isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
                }`}
              >
                <MessageSquare className={`w-4 h-4 ${isDark ? 'text-[#7098B2]' : 'text-[#365A73]'}`} />
              </div>
              <div className="text-left font-sans">
                <div className="text-xs font-semibold">Text HOME to 741741</div>
                <div className="text-[11px] opacity-70">Crisis Text Line (Free text support)</div>
              </div>
            </div>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-[4px] border font-mono ${
                isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
              }`}
            >
              Text Free
            </span>
          </a>

          {/* Additional Helplines */}
          <div className="grid grid-cols-2 gap-2 text-xs font-sans">
            <a
              href="tel:18664887386"
              className={`p-2 rounded-[6px] border flex items-center justify-between transition ${
                isDark
                  ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:border-[#3E4752]'
                  : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700 hover:border-[#DDD7CD]'
              }`}
            >
              <span>The Trevor Project</span>
              <Phone className="w-3.5 h-3.5 opacity-60" />
            </a>

            <a
              href="https://findahelpline.com"
              target="_blank"
              rel="noopener noreferrer"
              className={`p-2 rounded-[6px] border flex items-center justify-between transition ${
                isDark
                  ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:border-[#3E4752]'
                  : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700 hover:border-[#DDD7CD]'
              }`}
            >
              <span>Global Helplines</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60" />
            </a>
          </div>
        </div>

        {/* Immediate Calming Option */}
        <div className="pt-2 border-t border-inherit flex flex-col sm:flex-row items-center justify-between gap-2.5">
          {onOpenBreathingPacer && (
            <button
              onClick={() => {
                onClose();
                onOpenBreathingPacer();
              }}
              className={`w-full sm:w-auto text-xs font-sans font-medium flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-[8px] border transition cursor-pointer ${
                isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33] hover:border-[#61876E]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] hover:border-[#3C6255]'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Take a Guided Calming Breath</span>
            </button>
          )}

          <button
            onClick={onClose}
            className={`w-full sm:w-auto text-xs font-sans px-4 py-2 rounded-[8px] border transition cursor-pointer ml-auto ${
              isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
