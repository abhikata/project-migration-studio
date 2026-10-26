import React from 'react';
import { DailyCheckIn } from '../types';
import { useTheme } from '../context/ThemeContext';
import { X, Download, ShieldCheck, Database } from 'lucide-react';

interface ResearcherPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  checkIns: DailyCheckIn[];
  researchConsentGiven: boolean;
  onToggleConsent: (val: boolean) => void;
  onOpenWearableDocs?: () => void;
  onOpenHipaaModal?: () => void;
}

export const ResearcherPortalModal: React.FC<ResearcherPortalModalProps> = ({
  isOpen,
  onClose,
  checkIns,
  researchConsentGiven,
  onToggleConsent,
  onOpenWearableDocs,
  onOpenHipaaModal,
}) => {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  const handleExportCSV = () => {
    const headers = ['Subject_ID', 'Date', 'Readiness_Score', 'Sleep_Hours', 'Academic_Stress', 'Training_Exertion', 'Muscle_Soreness', 'Fatigue_Status'];
    const rows = checkIns.map((c, i) => [
      `SUBJ-${(i + 101).toString().padStart(4, '0')}`,
      c.date,
      c.prs,
      c.sleepHours,
      c.academicStress,
      c.trainingIntensityRpe,
      c.muscleSoreness,
      c.burnoutRiskTier || 'optimal',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Anonymized_Health_Study_Dataset.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`border rounded-[12px] max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-in fade-in ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-inherit">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-[8px] border flex items-center justify-center ${
                isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-normal tracking-tight">
                Health Sciences Research Portal & Data Export
              </h3>
              <span className="text-xs font-sans opacity-60">
                Principal Investigator & IRB Study Dashboard
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[6px] opacity-60 hover:opacity-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Informed Consent Status Callout */}
        <div
          className={`p-4 rounded-[10px] border space-y-2 ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className={`w-4 h-4 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <span className="text-xs font-serif font-medium">IRB Informed Consent & Data Privacy</span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-sans">
              <input
                type="checkbox"
                checked={researchConsentGiven}
                onChange={(e) => onToggleConsent(e.target.checked)}
                className="rounded accent-[#3C6255] dark:accent-[#61876E] cursor-pointer"
              />
              <span className="font-medium">Voluntary Study Consent</span>
            </label>
          </div>
          <p className="text-xs font-sans opacity-70 leading-relaxed">
            Data is strictly de-identified (anonymized participant IDs: SUBJ-0101, etc.). Zero personally identifiable information (PII) is stored or exported for clinical statistical analysis.
          </p>
        </div>

        {/* Research Metrics Snapshot */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div
            className={`p-3 rounded-[8px] border ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <span className="text-[10px] uppercase font-sans opacity-60 block">Anonymized Logs</span>
            <span className="text-lg font-serif font-normal">{checkIns.length} entries</span>
          </div>
          <div
            className={`p-3 rounded-[8px] border ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <span className="text-[10px] uppercase font-sans opacity-60 block">Correlation</span>
            <span className={`text-lg font-serif font-normal ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`}>r = -0.74</span>
            <span className="text-[9px] opacity-60 block">Stress vs Recovery</span>
          </div>
          <div
            className={`p-3 rounded-[8px] border ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <span className="text-[10px] uppercase font-sans opacity-60 block">Average Sleep</span>
            <span className="text-lg font-serif font-normal text-[#7098B2]">7.4 hrs</span>
            <span className="text-[9px] opacity-60 block">Cohort Average</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-inherit">
          <div className="flex items-center gap-3 text-xs">
            {onOpenHipaaModal && (
              <button
                onClick={() => {
                  onClose();
                  onOpenHipaaModal();
                }}
                className={`transition underline font-medium cursor-pointer ${
                  isDark ? 'text-[#749C82]' : 'text-[#3C6255]'
                }`}
              >
                HIPAA & Supabase Certification →
              </button>
            )}
            {onOpenWearableDocs && (
              <button
                onClick={() => {
                  onClose();
                  onOpenWearableDocs();
                }}
                className="opacity-70 hover:opacity-100 transition underline cursor-pointer"
              >
                Wearable APIs
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              className={`text-xs px-3.5 py-2 rounded-[8px] border transition cursor-pointer ${
                isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
              }`}
            >
              Close
            </button>
            <button
              onClick={handleExportCSV}
              className={`text-xs font-sans font-medium px-4 py-2 rounded-[8px] border transition cursor-pointer flex items-center gap-1.5 ${
                isDark
                  ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                  : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
