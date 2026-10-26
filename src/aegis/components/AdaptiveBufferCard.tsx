import React from 'react';
import { AdaptiveBufferAlert } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Clock, Check, ArrowRight, ShieldAlert } from 'lucide-react';

interface AdaptiveBufferCardProps {
  alert: AdaptiveBufferAlert;
  onApproveShift: (id: string) => void;
  onDismiss?: (id: string) => void;
}

export const AdaptiveBufferCard: React.FC<AdaptiveBufferCardProps> = ({
  alert,
  onApproveShift,
}) => {
  const { isDark } = useTheme();

  return (
    <div
      className={`border rounded-[10px] p-4 sm:p-5 transition-all duration-200 ${
        alert.isApproved
          ? isDark
            ? 'bg-[#1F2429] border-[#2E3D33] text-[#EAECEE]'
            : 'bg-[#F4F8F5] border-[#DCE5E0] text-[#1A2129]'
          : isDark
          ? 'bg-[#25221B] border-[#3E382A] text-[#EAECEE]'
          : 'bg-[#FCF9F2] border-[#EBDDC5] text-[#1A2129] shadow-xs'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left Side: Notice & Details */}
        <div className="flex items-start gap-3">
          <div
            className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 mt-0.5 border ${
              alert.isApproved
                ? isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
                : isDark
                ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]'
                : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
            }`}
          >
            {alert.isApproved ? (
              <Check className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <Clock className="w-4 h-4" />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-sans font-semibold uppercase tracking-wider ${
                  alert.isApproved
                    ? isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                    : isDark ? 'text-[#C4A462]' : 'text-[#7A5F26]'
                }`}
              >
                {alert.isApproved ? 'Schedule Buffer Active' : 'Suggested Schedule Buffer'}
              </span>
              <span className="text-slate-400 text-xs">·</span>
              <span className="text-[11px] font-mono opacity-70">
                +{alert.shiftMinutes} min break
              </span>
            </div>

            <h4 className="font-serif text-sm font-medium tracking-tight">
              {alert.isApproved ? 'Morning Break Added' : alert.message}
            </h4>

            <p className="text-xs font-sans opacity-70 leading-relaxed max-w-2xl">
              {alert.isApproved
                ? 'Your morning schedule was shifted 20 minutes to give you time to breathe and relax before your first meeting.'
                : alert.suggestedAction}
            </p>
          </div>
        </div>

        {/* Right Side: Approval Action Button */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {!alert.isApproved ? (
            <button
              onClick={() => onApproveShift(alert.id)}
              className={`px-3.5 py-2 rounded-[8px] text-xs font-sans font-medium flex items-center gap-1.5 transition cursor-pointer ${
                isDark
                  ? 'bg-[#61876E] text-[#161A1D] hover:bg-[#739B81] font-semibold'
                  : 'bg-[#3C6255] text-white hover:bg-[#2F4D43] shadow-xs'
              }`}
            >
              <span>Add 20-Min Break</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div
              className={`flex items-center gap-1.5 text-xs font-sans font-medium px-3 py-1.5 rounded-[8px] border ${
                isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
              }`}
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Buffer Engaged</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
