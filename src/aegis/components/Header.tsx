import React from 'react';
import { AthleteProfile, UserTier } from '../types';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from './ThemeToggle';
import { NotificationDropdown } from './NotificationDropdown';
import { 
  Heart, Cpu, Moon, Clock, CheckSquare, Dumbbell, Utensils, 
  Calendar as CalendarIcon, TrendingUp, Database, Shield, ShieldCheck, Sparkles, Crown, BookOpen, DollarSign, Share2 
} from 'lucide-react';

interface HeaderProps {
  athlete: AthleteProfile;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onToggleTier: (newTier: UserTier) => void;
  onOpenEconomics: () => void;
  onOpenResearcherPortal: () => void;
  onOpenHipaaModal?: () => void;
  onOpenLovableExport?: () => void;
  onOpenSmartAlarm?: () => void;
  onOpenAiFlowchart?: () => void;
  onOpenCrisisModal?: () => void;
  onOpenClientExport?: () => void;
  onOpenWearableDocs?: () => void;
  onOpenSourcesModal?: () => void;
  isClientMode: boolean;
  onToggleClientMode: (clientMode: boolean) => void;
  latestPrs: number;
  batteryLevel?: number;
}

export const Header: React.FC<HeaderProps> = ({
  athlete,
  activeTab,
  setActiveTab,
  onToggleTier,
  onOpenEconomics,
  onOpenResearcherPortal,
  onOpenHipaaModal,
  onOpenLovableExport,
  onOpenCrisisModal,
  onOpenWearableDocs,
  onOpenSourcesModal,
  isClientMode,
  onToggleClientMode,
  latestPrs,
}) => {
  const { isDark } = useTheme();
  const isPro = athlete.tier === 'pro';

  // Dynamic greeting based on current time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
        isDark
          ? 'bg-[#161A1D]/95 border-[#2B323A] text-[#EAECEE]'
          : 'bg-[#FBF9F6]/95 border-[#EFECE6] text-[#1A2129]'
      } backdrop-blur-md`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Bar: Identity, Welcoming greeting, and Controls */}
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Left: Minimalist Brand & Welcoming Header */}
          <div className="flex items-center gap-4">
            {/* Subtle architectural emblem in muted sage */}
            <div
              className={`w-10 h-10 rounded-[10px] flex items-center justify-center font-serif text-lg font-medium border transition-colors ${
                isDark
                  ? 'bg-[#1F2429] border-[#2B323A] text-[#61876E]'
                  : 'bg-white border-[#EFECE6] text-[#3C6255] shadow-xs'
              }`}
            >
              Æ
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg sm:text-xl font-normal tracking-tight">
                  {getGreeting()}
                </span>
                <span className="text-slate-400 text-xs hidden sm:inline">·</span>
                <span className="text-[11px] font-sans opacity-60 hidden sm:inline">
                  {todayFormatted}
                </span>
              </div>
              <p className="text-xs font-sans opacity-60 hidden md:block">
                Burnout Prevention & Daily Balance · Work & Life Health
              </p>
            </div>
          </div>

          {/* Right: Crisp Dark/Light Mode Toggle + Key Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            
            {/* Dark / Light Mode Toggle Switch (Prominent in Top Right) */}
            <ThemeToggle />

            {/* Simulated Push Notification Tray & Settings */}
            <NotificationDropdown onNavigateTab={setActiveTab} />

            {/* Wearable APIs & Privacy Specs Guide */}
            {onOpenWearableDocs && (
              <button
                onClick={onOpenWearableDocs}
                className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-sans font-medium border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] hover:border-[#3E4752]'
                    : 'bg-white border-[#EFECE6] text-[#1A2129] hover:border-[#DDD7CD] shadow-xs'
                }`}
                title="Wearable APIs, Client-Side Encryption & Research Security Specs"
              >
                <Cpu className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span>Security & Specs</span>
              </button>
            )}

            {/* Scientific Sources & OpenStax Button */}
            {onOpenSourcesModal && (
              <button
                onClick={onOpenSourcesModal}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[10px] text-xs font-sans font-medium border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:border-[#61876E]'
                    : 'bg-white border-[#EFECE6] text-slate-700 hover:border-[#3C6255] shadow-xs'
                }`}
                title="Scientific Sources, OpenStax Anatomy 2e & .gov Clinical Database"
              >
                <BookOpen className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span className="hidden sm:inline">Sources & OpenStax</span>
              </button>
            )}

            {/* Caring Crisis / 988 Support Button */}
            {onOpenCrisisModal && (
              <button
                onClick={onOpenCrisisModal}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[10px] text-xs font-sans font-medium border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#291F21] border-[#3F2B2E] text-[#E57373] hover:border-[#593439]'
                    : 'bg-[#FDF3F2] border-[#F2D7D5] text-[#9A2626] hover:border-[#E8B4B0]'
                }`}
                title="988 Caring Lifeline & Compassionate Support"
              >
                <Heart className="w-3.5 h-3.5 fill-current opacity-70" />
                <span className="hidden sm:inline">988 Lifeline</span>
              </button>
            )}

            {/* Unit Economics & 70%+ Profit Margin Audit */}
            {onOpenEconomics && (
              <button
                onClick={onOpenEconomics}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[10px] text-xs font-sans font-medium border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:border-[#61876E]'
                    : 'bg-white border-[#EFECE6] text-slate-700 hover:border-[#3C6255] shadow-xs'
                }`}
                title="Unit Economics, Cost-per-Person & 70%+ Profit Margin Audit"
              >
                <DollarSign className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span className="hidden xl:inline">Economics (70%+ Margin)</span>
                <span className="xl:hidden hidden sm:inline">Economics</span>
              </button>
            )}

            {/* HIPAA Guidelines & Supabase Certification Center */}
            {onOpenHipaaModal && (
              <button
                onClick={onOpenHipaaModal}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[10px] text-xs font-sans font-medium border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#1C2620] border-[#284232] text-[#749C82] hover:bg-[#223329]'
                    : 'bg-[#F2F8F4] border-[#CDE3D5] text-[#3C6255] hover:bg-[#E5F2E9] shadow-xs'
                }`}
                title="HIPAA Guidelines, Supabase Certification, and Zero-Knowledge Encryption"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">HIPAA & Supabase</span>
                <span className="sm:hidden inline">HIPAA</span>
              </button>
            )}

            {/* Export / Share to Lovable.dev */}
            {onOpenLovableExport && (
              <button
                onClick={onOpenLovableExport}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[10px] text-xs font-sans font-medium border transition cursor-pointer ${
                  isDark
                    ? 'bg-[#2B2338] border-[#3F3152] text-[#D8B4FE] hover:bg-[#362B47]'
                    : 'bg-[#FAF5FF] border-[#E9D5FF] text-[#9333EA] hover:bg-[#F3E8FF] shadow-xs'
                }`}
                title="Share & Export this app to Lovable.dev (ZIP download & GitHub sync)"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export to Lovable</span>
                <span className="sm:hidden inline">Lovable</span>
              </button>
            )}

            {/* Client View Mode Switcher */}
            <button
              onClick={() => onToggleClientMode(!isClientMode)}
              className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-sans font-medium border transition cursor-pointer ${
                isDark
                  ? 'bg-[#1F2429] border-[#2B323A] text-[#9BA6B2] hover:text-[#EAECEE]'
                  : 'bg-white border-[#EFECE6] text-[#5A6572] hover:text-[#1A2129] shadow-xs'
              }`}
              title="Toggle between Client View and Research/Admin Architecture"
            >
              <Shield className="w-3.5 h-3.5 opacity-70" />
              <span>{isClientMode ? 'Client Mode' : 'Admin Mode'}</span>
            </button>

            {/* Pro / Free Tier Toggle */}
            <button
              onClick={() => onToggleTier(isPro ? 'free' : 'pro')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-sans font-medium border transition cursor-pointer ${
                isPro
                  ? isDark
                    ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]'
                    : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
                  : isDark
                  ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                  : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43] shadow-xs'
              }`}
            >
              {isPro ? (
                <>
                  <Crown className="w-3.5 h-3.5" />
                  <span>Pro Member</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Upgrade</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Clean Typographic Navigation Tabs */}
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 border-t border-inherit no-scrollbar text-xs font-sans">
          <button
            onClick={() => setActiveTab('checkin')}
            className={`px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium ${
              activeTab === 'checkin'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-65 hover:opacity-100'
            }`}
          >
            Daily Check-in
          </button>

          <button
            onClick={() => setActiveTab('sleep')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium ${
              activeTab === 'sleep'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-65 hover:opacity-100'
            }`}
          >
            <Moon className="w-3.5 h-3.5 opacity-70" />
            <span>Sleep & Rest</span>
          </button>

          <button
            onClick={() => setActiveTab('habits')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium ${
              activeTab === 'habits'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-65 hover:opacity-100'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5 opacity-70" />
            <span>Daily Habits</span>
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium ${
              activeTab === 'schedule'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-65 hover:opacity-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5 opacity-70" />
            <span>Daily Schedule</span>
          </button>

          <button
            onClick={() => setActiveTab('muscles')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium ${
              activeTab === 'muscles'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-65 hover:opacity-100'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5 opacity-70" />
            <span>Workout & Body</span>
          </button>

          <button
            onClick={() => setActiveTab('food')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium ${
              activeTab === 'food'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-65 hover:opacity-100'
            }`}
          >
            <Utensils className="w-3.5 h-3.5 opacity-70" />
            <span>Meals & Food</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium ${
              activeTab === 'calendar'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-65 hover:opacity-100'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5 opacity-70" />
            <span>Calendar</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium ${
              activeTab === 'reports'
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                : 'opacity-65 hover:opacity-100'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 opacity-70" />
            <span>Reports</span>
          </button>

          {!isClientMode && onOpenResearcherPortal && (
            <button
              onClick={onOpenResearcherPortal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] opacity-60 hover:opacity-100 transition whitespace-nowrap cursor-pointer font-medium ml-auto"
            >
              <Database className="w-3.5 h-3.5 opacity-70" />
              <span>IRB Research Data</span>
            </button>
          )}

          {onOpenHipaaModal && (
            <button
              onClick={onOpenHipaaModal}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium ${
                !isClientMode ? '' : 'ml-auto'
              } opacity-75 hover:opacity-100`}
              title="HIPAA Security & Privacy Guidelines, Supabase Certification, and Zero-Knowledge Encryption"
            >
              <ShieldCheck className={`w-3.5 h-3.5 ${isDark ? 'text-[#749C82]' : 'text-[#3C6255]'}`} />
              <span>HIPAA & Supabase</span>
            </button>
          )}

          {onOpenLovableExport && (
            <button
              onClick={onOpenLovableExport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition whitespace-nowrap cursor-pointer font-medium text-[#9333EA] dark:text-[#D8B4FE] opacity-80 hover:opacity-100"
              title="Export & Work in Lovable.dev"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Export to Lovable</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};
