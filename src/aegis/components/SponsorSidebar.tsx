import React, { useState } from 'react';
import { UserTier } from '../types';
import { useTheme } from '../context/ThemeContext';
import { ShieldCheck, Info, ExternalLink, Sparkles, ChevronRight, X, ShieldAlert, RefreshCw } from 'lucide-react';

interface SponsorSidebarProps {
  tier: UserTier;
  onUpgradeToPro: () => void;
  onOpenEconomics: () => void;
  isClientMode?: boolean;
  isAdBlockerActive?: boolean;
  onRecheckAdBlocker?: () => void;
}

export const SponsorSidebar: React.FC<SponsorSidebarProps> = ({
  tier,
  onUpgradeToPro,
  onOpenEconomics,
  isClientMode = false,
  isAdBlockerActive = false,
  onRecheckAdBlocker,
}) => {
  const { isDark } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [sessionImpressions] = useState(14); // live simulated impression count for this user session

  if (tier === 'pro') {
    return (
      <div className="hidden lg:block w-72 shrink-0 p-4">
        <div
          className={`border rounded-[10px] p-5 transition-colors ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
              : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-xs'
          }`}
        >
          <div className="flex items-center gap-2 font-medium mb-2 text-xs">
            <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            <span className={`font-serif text-sm ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`}>
              Quiet Premium Unlocked
            </span>
          </div>
          <p className="text-xs opacity-70 mb-4 leading-relaxed font-sans">
            Distraction-free focus environment. Priority reasoning models allocated for restorative circadian synthesis.
          </p>
          <div className="space-y-2 text-xs font-sans">
            <div className="flex justify-between py-1.5 border-b border-inherit opacity-80">
              <span className="opacity-60">Membership:</span>
              <span className="font-medium">$8.99 / Month</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-inherit opacity-80">
              <span className="opacity-60">Environment:</span>
              <span className={isDark ? 'text-[#61876E] font-medium' : 'text-[#3C6255] font-medium'}>
                100% Sponsor-Free
              </span>
            </div>
            <div className="flex justify-between py-1.5 opacity-80">
              <span className="opacity-60">Reasoning Core:</span>
              <span className="font-medium">Gemini 3.5 Flash</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (collapsed) {
    return (
      <div className="hidden lg:block fixed right-2 top-24 z-30">
        <button
          onClick={() => setCollapsed(false)}
          className={`border px-2 py-3 rounded-l-[8px] text-xs flex flex-col items-center gap-1 shadow-xs transition-colors cursor-pointer ${
            isDark
              ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
              : 'bg-white border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255]'
          }`}
        >
          <span className={`text-[10px] tracking-wider uppercase font-semibold ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`}>
            Curated
          </span>
          <ChevronRight className="w-4 h-4 rotate-180 opacity-70" />
        </button>
      </div>
    );
  }

  return (
    <aside className="hidden lg:block w-72 shrink-0 space-y-4">
      {/* Curated Partner Container */}
      <div
        className={`border rounded-[10px] p-4 transition-colors relative overflow-hidden ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-xs'
        }`}
      >
        {/* Top header bar */}
        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-inherit text-[11px] opacity-75">
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]'}`}></span>
            <span className="font-semibold tracking-wide uppercase text-[10px]">
              {isClientMode ? 'Vetted Lifestyle Partners' : 'Curated Wellbeing'}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="p-1 hover:opacity-100 transition cursor-pointer"
              title="Editorial partner standards"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCollapsed(true)}
              className="p-1 hover:opacity-100 transition cursor-pointer"
              title="Minimize panel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Explainability Callout */}
        {showInfo && (
          <div
            className={`p-3 rounded-[8px] border mb-3 text-xs leading-relaxed ${
              isDark ? 'bg-[#161A1D] border-[#2B323A] text-[#B0B8C1]' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#55606E]'
            }`}
          >
            <p className="font-serif font-medium text-sm mb-1 opacity-90">Quiet Editorial Standards</p>
            {isClientMode ? (
              <p>We feature vetted solutions in restorative sleep architecture, clean hydration, and nervous system de-escalation.</p>
            ) : (
              <>
                To ensure continuous availability while supporting research-grade Gemini model costs, we highlight NSF-certified, evidence-based recovery essentials.
                <button
                  onClick={onOpenEconomics}
                  className={`block mt-1 font-medium underline ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`}
                >
                  View unit economics breakdown →
                </button>
              </>
            )}
          </div>
        )}

        {/* Ad-Blocker Detected Throttle Notice */}
        {isAdBlockerActive && (
          <div
            className={`p-3.5 rounded-[8px] border mb-3 text-xs leading-relaxed transition-all ${
              isDark
                ? 'bg-amber-950/30 border-amber-800/40 text-amber-200'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-1.5 font-semibold text-xs mb-1">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Ad-Blocker Detected</span>
            </div>
            <p className="text-[11px] opacity-90 leading-normal mb-2">
              Please disable your ad-blocker to support our free AI tier. Free coach usage is currently throttled to <strong>3 messages/day</strong>.
            </p>
            <div className="flex flex-col gap-1.5 pt-1 border-t border-amber-500/20">
              {onRecheckAdBlocker && (
                <button
                  onClick={onRecheckAdBlocker}
                  className="text-[10px] flex items-center gap-1 font-medium underline text-left cursor-pointer hover:opacity-100"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Re-check (Restores 10 daily messages)</span>
                </button>
              )}
              <button
                onClick={onUpgradeToPro}
                className={`text-[10px] px-2.5 py-1 rounded-[6px] text-center font-medium border cursor-pointer transition ${
                  isDark
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-200 hover:bg-amber-500/30'
                    : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-100'
                }`}
              >
                Upgrade to Pro ($8.99/mo) for 100% Ad-Free
              </button>
            </div>
          </div>
        )}

        {/* High-Fidelity Quiet Brand Unit 1 */}
        <div
          className={`ad-banner adsbox pub_300x250 pub_300x250m sponsor-ad-banner border rounded-[8px] p-3.5 text-left group transition-all ${
            isDark
              ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#3E4752]'
              : 'bg-[#FBF9F6] border-[#EFECE6] hover:border-[#DDD7CD]'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span
              className={`text-[9px] font-sans font-semibold tracking-widest uppercase px-1.5 py-0.5 rounded-[4px] border ${
                isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
              }`}
            >
              NSF Certified
            </span>
            <ExternalLink className="w-3.5 h-3.5 opacity-40 group-hover:opacity-80 transition" />
          </div>

          <h4 className="font-serif text-sm font-medium tracking-tight">
            Electrolyte & Glycogen Equilibrium
          </h4>
          <p className="text-[11px] font-sans opacity-70 mt-1 leading-relaxed">
            Bio-available magnesium bisglycinate and sodium citrate formulated for parasympathetic restoration.
          </p>

          <div className="mt-2.5 pt-2 border-t border-inherit flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 opacity-70 text-[11px]">
              <ShieldCheck className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <span>Lab Verified</span>
            </div>
            <span className={`font-medium text-xs ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`}>
              Details
            </span>
          </div>
        </div>

        {/* High-Fidelity Quiet Brand Unit 2 */}
        <div
          className={`ad-banner adsbox pub_300x250 pub_300x250m sponsor-ad-banner border rounded-[8px] p-3.5 text-left group mt-3 transition-all ${
            isDark
              ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#3E4752]'
              : 'bg-[#FBF9F6] border-[#EFECE6] hover:border-[#DDD7CD]'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span
              className={`text-[9px] font-sans font-semibold tracking-widest uppercase px-1.5 py-0.5 rounded-[4px] border ${
                isDark
                  ? 'bg-[#262A36] text-[#8EA2CD] border-[#32394A]'
                  : 'bg-[#EEF2F9] text-[#3E5C8D] border-[#D7E0EE]'
              }`}
            >
              Chronobiology
            </span>
            <ExternalLink className="w-3.5 h-3.5 opacity-40 group-hover:opacity-80 transition" />
          </div>

          <h4 className="font-serif text-sm font-medium tracking-tight">
            Circadian Blue-Blocker Optics
          </h4>
          <p className="text-[11px] font-sans opacity-70 mt-1 leading-relaxed">
            550nm optical notch filtering for evening screen transition. Protects melatonin release and slow-wave sleep.
          </p>

          <div className="mt-2.5 pt-2 border-t border-inherit flex items-center justify-between text-xs">
            <span className="opacity-60 text-[11px]">Collegiate Proven</span>
            <span className={`font-medium text-xs ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`}>
              Protocol
            </span>
          </div>
        </div>

        {/* Live Ad Revenue Offset Stats - ONLY shown in researcher/dev mode, NEVER to clients */}
        {!isClientMode && (
          <div className="mt-3.5 pt-2.5 border-t border-inherit text-[11px] opacity-70 space-y-1 font-sans">
            <div className="flex justify-between">
              <span>Session Impressions:</span>
              <span className="font-mono">{sessionImpressions}</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated eCPM:</span>
              <span className="font-mono">$1.10</span>
            </div>
            <div className="flex justify-between font-medium">
              <span>Model Coverage:</span>
              <span className={isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}>100% Self-Sustaining</span>
            </div>
          </div>
        )}

        {/* Pro Upgrade Promotion */}
        <div
          className={`mt-4 p-3.5 border rounded-[8px] text-center ${
            isDark
              ? 'bg-[#161A1D] border-[#2B323A]'
              : 'bg-[#FBF9F6] border-[#EFECE6]'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium mb-1">
            <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            <span className="font-serif text-sm">Quiet Pro Experience</span>
          </div>
          <p className="text-[11px] opacity-70 mb-3">
            Sponsor-free sanctuary with unrestricted clinical study telemetry and export tools.
          </p>
          <button
            onClick={onUpgradeToPro}
            className={`w-full font-medium text-xs py-2 rounded-[6px] border transition cursor-pointer ${
              isDark
                ? 'bg-[#61876E] text-[#161A1D] border-[#61876E] hover:bg-[#729A80]'
                : 'bg-[#3C6255] text-white border-[#3C6255] hover:bg-[#2F4D43] shadow-xs'
            }`}
          >
            Upgrade to Pro ($8.99/mo)
          </button>
        </div>
      </div>
    </aside>
  );
};
