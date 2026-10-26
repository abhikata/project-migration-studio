import React, { useState } from 'react';
import { X, Network, Database, HeartPulse, Brain, Utensils, ShieldCheck, ArrowDown, Sparkles, BookOpen } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface AiInformationFlowchartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AiInformationFlowchartModal: React.FC<AiInformationFlowchartModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { isDark } = useTheme();
  const [selectedNode, setSelectedNode] = useState<string>('triage');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div
        className={`border rounded-[12px] max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-inherit flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-[8px] border flex items-center justify-center ${
                isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              <Network className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-serif font-normal tracking-tight">AI Data Flowchart & Architecture</h2>
                <span
                  className={`text-[10px] uppercase font-sans font-medium px-2 py-0.5 rounded-[4px] border ${
                    isDark
                      ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                      : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                  }`}
                >
                  Transparent System
                </span>
              </div>
              <p className="text-xs font-sans opacity-60 mt-0.5">
                Diagram of how passive biomarkers, daily check-in notes, and physiology references are analyzed.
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

        {/* Modal Body: Interactive Flowchart Visualizer */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm font-sans">
          {/* Top Stage Indicators */}
          <div className="grid grid-cols-4 gap-2 text-center text-xs font-medium">
            <div
              className={`p-2.5 rounded-[8px] border ${
                isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FAF8F5] border-[#EAE6DE] text-slate-700'
              }`}
            >
              Step 1: Input Data
            </div>
            <div
              className={`p-2.5 rounded-[8px] border ${
                isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FAF8F5] border-[#EAE6DE] text-slate-700'
              }`}
            >
              Step 2: Safety Check
            </div>
            <div
              className={`p-2.5 rounded-[8px] border ${
                isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FAF8F5] border-[#EAE6DE] text-slate-700'
              }`}
            >
              Step 3: Reasoning
            </div>
            <div
              className={`p-2.5 rounded-[8px] border ${
                isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FAF8F5] border-[#EAE6DE] text-slate-700'
              }`}
            >
              Step 4: Daily Guidance
            </div>
          </div>

          {/* Interactive Flowchart Diagram */}
          <div
            className={`p-6 rounded-[10px] border space-y-6 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            {/* ROW 1: Raw Data Sources */}
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold opacity-60 mb-3 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5" />
                <span>1. Data Collection Sources</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div
                  onClick={() => setSelectedNode('wearables')}
                  className={`p-3.5 rounded-[8px] border cursor-pointer transition ${
                    selectedNode === 'wearables'
                      ? isDark
                        ? 'bg-[#243028] border-[#61876E] text-[#749C82]'
                        : 'bg-[#EBF1EE] border-[#3C6255] text-[#3C6255]'
                      : isDark
                      ? 'bg-[#1F2429] border-[#2B323A]'
                      : 'bg-white border-[#EFECE6]'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <HeartPulse className="w-4 h-4" />
                    <span className="text-xs font-semibold">Wearable Sync</span>
                  </div>
                  <p className="text-[11px] opacity-70">
                    Smart watches, pedometers, and sleep trackers.
                  </p>
                </div>

                <div
                  onClick={() => setSelectedNode('journal')}
                  className={`p-3.5 rounded-[8px] border cursor-pointer transition ${
                    selectedNode === 'journal'
                      ? isDark
                        ? 'bg-[#243028] border-[#61876E] text-[#749C82]'
                        : 'bg-[#EBF1EE] border-[#3C6255] text-[#3C6255]'
                      : isDark
                      ? 'bg-[#1F2429] border-[#2B323A]'
                      : 'bg-white border-[#EFECE6]'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Brain className="w-4 h-4" />
                    <span className="text-xs font-semibold">Daily Check-In & Journal</span>
                  </div>
                  <p className="text-[11px] opacity-70">
                    Self-reported energy, mental load, and journal notes.
                  </p>
                </div>

                <div
                  onClick={() => setSelectedNode('food')}
                  className={`p-3.5 rounded-[8px] border cursor-pointer transition ${
                    selectedNode === 'food'
                      ? isDark
                        ? 'bg-[#243028] border-[#61876E] text-[#749C82]'
                        : 'bg-[#EBF1EE] border-[#3C6255] text-[#3C6255]'
                      : isDark
                      ? 'bg-[#1F2429] border-[#2B323A]'
                      : 'bg-white border-[#EFECE6]'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Utensils className="w-4 h-4" />
                    <span className="text-xs font-semibold">Nutrition Log</span>
                  </div>
                  <p className="text-[11px] opacity-70">
                    Logged meals, calorie estimates, and protein tracking.
                  </p>
                </div>

                <div
                  onClick={() => setSelectedNode('textbook')}
                  className={`p-3.5 rounded-[8px] border cursor-pointer transition ${
                    selectedNode === 'textbook'
                      ? isDark
                        ? 'bg-[#243028] border-[#61876E] text-[#749C82]'
                        : 'bg-[#EBF1EE] border-[#3C6255] text-[#3C6255]'
                      : isDark
                      ? 'bg-[#1F2429] border-[#2B323A]'
                      : 'bg-white border-[#EFECE6]'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-xs font-semibold">Physiology Principles</span>
                  </div>
                  <p className="text-[11px] opacity-70">
                    Muscle recovery timelines and sleep architecture standards.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-center opacity-40">
              <ArrowDown className="w-4 h-4" />
            </div>

            {/* ROW 2: Triage */}
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold opacity-60 mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>2. Safety Screening & Context Triage</span>
              </div>
              <div
                onClick={() => setSelectedNode('triage')}
                className={`p-4 rounded-[8px] border cursor-pointer transition ${
                  selectedNode === 'triage'
                    ? isDark
                      ? 'bg-[#243028] border-[#61876E] text-[#749C82]'
                      : 'bg-[#EBF1EE] border-[#3C6255] text-[#3C6255]'
                    : isDark
                    ? 'bg-[#1F2429] border-[#2B323A]'
                    : 'bg-white border-[#EFECE6]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold">Safety & Burnout Evaluation</span>
                </div>
                <p className="text-xs opacity-75">
                  Detects acute burnout, excessive fatigue, or distress signs and offers calming resets or 988 lifeline support if needed.
                </p>
              </div>
            </div>

            <div className="flex justify-center opacity-40">
              <ArrowDown className="w-4 h-4" />
            </div>

            {/* ROW 3: AI Engine */}
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold opacity-60 mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>3. Daily Plan & Recommendations</span>
              </div>
              <div
                className={`p-4 rounded-[8px] border ${
                  isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
                }`}
              >
                <p className="text-xs opacity-75">
                  Synthesizes your fatigue levels and schedules practical recommendations: suggests breaks between back-to-back meetings, recommends recovery exercises for sore muscles, and sets smart 90-minute sleep cycle alarms.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-inherit flex justify-between items-center text-xs font-sans">
          <span className="opacity-60">
            Open & transparent health architecture
          </span>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-[8px] border font-medium transition cursor-pointer ${
              isDark
                ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
            }`}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
