import React, { useState } from 'react';
import { X, Smartphone, Layers, Copy, Check, ArrowRight, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ClientAppExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  isClientMode: boolean;
  onToggleClientMode: (clientOnly: boolean) => void;
}

export const ClientAppExportModal: React.FC<ClientAppExportModalProps> = ({
  isOpen,
  onClose,
  isClientMode,
  onToggleClientMode,
}) => {
  const { isDark } = useTheme();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'architecture' | 'code'>('architecture');

  if (!isOpen) return null;

  const clientAppEntryPointCode = `/**
 * STANDALONE CLIENT APP ENTRY POINT
 * "Aegis Life & Burnout Companion"
 * 
 * Free of researcher surveillance tools and administrative metrics.
 * Focuses 100% on personal user well-being, schedule balance,
 * natural sleep cycles, and daily journaling.
 */

import React, { useState } from 'react';
import { DailyCheckInView } from './components/DailyCheckInView';
import { ScheduleView } from './components/ScheduleView';
import { FoodScannerView } from './components/FoodScannerView';
import { BodyMuscleMap } from './components/BodyMuscleMap';
import { ReportsView } from './components/ReportsView';
import { FloatingAiCoachDock } from './components/FloatingAiCoachDock';
import { ConsistencyTracker } from './components/ConsistencyTracker';
import { DailyJournalCard } from './components/DailyJournalCard';

export default function StandaloneClientApp() {
  const [activeTab, setActiveTab] = useState('checkin');
  return (
    <div className="min-h-screen bg-[#FBF9F6] dark:bg-[#161A1D] text-[#1A2129] dark:text-[#EAECEE]">
      {/* Client Pure Quiet Premium Experience */}
      {/* 1. Daily Check-in & Glowing Energy Circle */}
      {/* 2. Non-Clinical Daily Journal with Thoughtful Prompts */}
      {/* 3. Consistency Tracker & Streak Heatmap */}
      {/* 4. Smart 90-Minute Sleep Alarm & Rest Schedule */}
      {/* 5. Muscle Map & Meal Refueling */}
      {/* 6. Reports & 30-Day Recovery Trends */}
      {/* 7. Floating AI Coach Dock */}
    </div>
  );
};`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(clientAppEntryPointCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div
        className={`border rounded-[12px] max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-inherit flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-[8px] border flex items-center justify-center ${
                isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-serif font-normal tracking-tight">Standalone Client App</h2>
                <span
                  className={`text-[10px] font-sans font-medium px-2 py-0.5 rounded-[4px] border uppercase ${
                    isDark
                      ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                      : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                  }`}
                >
                  Consumer Edition
                </span>
              </div>
              <p className="text-xs font-sans opacity-60 mt-0.5">
                Preview and export the pure consumer experience without researcher or admin tooling.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-[6px] opacity-60 hover:opacity-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Mode Toggle Banner */}
        <div
          className={`px-6 py-4 border-b border-inherit flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            isDark ? 'bg-[#161A1D]' : 'bg-[#FAF8F5]'
          }`}
        >
          <div>
            <span className="text-xs font-sans font-medium block">Active View Mode:</span>
            <div className="text-xs font-sans opacity-70 mt-0.5">
              {isClientMode ? (
                <span className={isDark ? 'text-[#749C82] font-semibold' : 'text-[#3C6255] font-semibold'}>
                  Client View Active · Admin and researcher panels hidden
                </span>
              ) : (
                <span className="text-[#C4A462] font-semibold">
                  Admin/Researcher View Active · All panels visible
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => onToggleClientMode(!isClientMode)}
            className={`px-4 py-2 rounded-[8px] text-xs font-sans font-medium border transition cursor-pointer flex items-center gap-1.5 ${
              isDark
                ? 'bg-[#243028] text-[#749C82] border-[#2E3D33] hover:border-[#61876E]'
                : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] hover:border-[#3C6255]'
            }`}
          >
            <span>Switch to {isClientMode ? 'Full Admin View' : 'Pure Client View'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-3 flex gap-2 border-b border-inherit text-xs font-sans font-medium">
          <button
            onClick={() => setActiveTab('architecture')}
            className={`pb-2.5 px-3 transition border-b-2 cursor-pointer ${
              activeTab === 'architecture'
                ? isDark
                  ? 'border-[#61876E] text-[#749C82]'
                  : 'border-[#3C6255] text-[#3C6255]'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            Client vs Admin Features
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`pb-2.5 px-3 transition border-b-2 cursor-pointer ${
              activeTab === 'code'
                ? isDark
                  ? 'border-[#61876E] text-[#749C82]'
                  : 'border-[#3C6255] text-[#3C6255]'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            Export Client App Code
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm font-sans">
          {activeTab === 'architecture' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                className={`p-4 rounded-[10px] border space-y-3 ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 font-medium text-xs uppercase tracking-wider ${
                    isDark ? 'text-[#749C82]' : 'text-[#3C6255]'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Included in Client App</span>
                </div>
                <ul className="space-y-2 text-xs opacity-80">
                  <li className="flex items-center gap-2">
                    <Check className={`w-3.5 h-3.5 ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`} />
                    <span>Daily Mindful Check-in & Energy Battery</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className={`w-3.5 h-3.5 ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`} />
                    <span>Thoughtful Daily Journal with Prompts of the Day</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className={`w-3.5 h-3.5 ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`} />
                    <span>Consistency Tracker & Visual Streak Rewards</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className={`w-3.5 h-3.5 ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`} />
                    <span>Smart 90-Minute Sleep Cycle Alarm</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className={`w-3.5 h-3.5 ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`} />
                    <span>Body Muscle Map & Meal Logging</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className={`w-3.5 h-3.5 ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`} />
                    <span>30-Day Long-Term Recovery Curves in Reports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className={`w-3.5 h-3.5 ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`} />
                    <span>Simulated Push Notifications & Gentle Alerts</span>
                  </li>
                </ul>
              </div>

              <div
                className={`p-4 rounded-[10px] border space-y-3 ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-medium text-xs uppercase tracking-wider opacity-60">
                  <Layers className="w-4 h-4" />
                  <span>Hidden from Client (Admin Only)</span>
                </div>
                <ul className="space-y-2 text-xs opacity-60">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    <span>IRB Study Consent & Investigator Export</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    <span>Unit Economics & Revenue Margin Simulator</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    <span>AI Information Pipeline Architecture Diagram</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    <span>Wearable Developer API Credentials Spec</span>
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs opacity-70">Single-file React component export:</span>
                <button
                  onClick={handleCopyCode}
                  className={`text-xs px-3 py-1.5 rounded-[6px] border transition flex items-center gap-1.5 cursor-pointer ${
                    copied
                      ? isDark ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]' : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                      : isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
                  }`}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Code Copied!' : 'Copy React Code'}</span>
                </button>
              </div>

              <pre
                className={`p-4 rounded-[8px] border text-xs font-mono overflow-x-auto max-h-80 leading-relaxed ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FAF8F5] border-[#EAE6DE] text-slate-800'
                }`}
              >
                {clientAppEntryPointCode}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-inherit flex justify-between items-center text-xs font-sans">
          <span className="opacity-60">
            Aegis Quiet Premium Architecture
          </span>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-[8px] border font-medium transition cursor-pointer ${
              isDark
                ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
