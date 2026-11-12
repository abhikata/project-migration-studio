import React, { useState, useRef, useEffect } from 'react';
import { AthleteProfile, ChatMessage, DailyCheckIn, TaskItem, BiomarkerData } from '../types';
import { useTheme } from '../context/ThemeContext';
import {useAccountState} from '../cloud/useCloudState';
import { 
  Zap, Send, Loader2, Sparkles, User, Bot, AlertCircle, Crown, ChevronUp, ChevronDown, 
  X, MessageSquare, HeartHandshake, ShieldCheck, ShieldAlert, RefreshCw, Layers 
} from 'lucide-react';

interface FloatingAiCoachDockProps {
  athlete: AthleteProfile;
  latestCheckIn?: DailyCheckIn;
  tasks: TaskItem[];
  biomarkers: BiomarkerData;
  onUseMessage: () => void;
  onUpgradeToPro: () => void;
  onOpenAiFlowchart?: () => void;
  onOpenCrisisModal?: () => void;
  isAdBlockerActive?: boolean;
  onRecheckAdBlocker?: () => void;
}

export const FloatingAiCoachDock: React.FC<FloatingAiCoachDockProps> = ({
  athlete,
  latestCheckIn,
  tasks,
  biomarkers,
  onUseMessage,
  onUpgradeToPro,
  onOpenAiFlowchart,
  onOpenCrisisModal,
  isAdBlockerActive = false,
  onRecheckAdBlocker,
}) => {
  const { isDark } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const isPro = athlete.tier === 'pro';
  // Per-Day Soft Cap & Ad-Blocker Throttling:
  // - Pro tier: 100 messages/day soft cap (safeguards against automated scrapers & bots)
  // - Free tier with ad-blocker: throttled to 3 messages/day
  // - Free tier normal: 10 messages/day
  const effectiveLimit = isPro ? 100 : isAdBlockerActive ? 3 : 10;
  const remainingQuota = Math.max(0, effectiveLimit - athlete.dailyMessagesUsed);
  const isOutOfMessages = remainingQuota <= 0;

  const [messages, setMessages] = useAccountState<ChatMessage[]>('coachMessages',[
    {
      id: 'init-floating',
      role: 'assistant',
      content: `Hi! I'm your **Wellness & Burnout Coach**.\n\nI'm active in the background to help protect your daily balance: **Energy: ${biomarkers.batteryLevel}%**, **Daily Balance: ${
        latestCheckIn?.prs ? `${latestCheckIn.prs}/10` : '7.2/10'
      }**, and **${biomarkers.steps.toLocaleString()} steps**.\n\nWhether you are dealing with stress, trouble sleeping, work overload, or workout pacing, I'm here to help with practical advice.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: isPro ? 'Gemini 3.5 Flash (Pro)' : 'Gemini 2.5 Flash Lite (Free)',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  const quickChips = [
    "How can I wind down and stop worrying about work tonight?",
    "Feeling overwhelmed by deadlines. How should I pace my day?",
    "My energy is low today. What should I do for workouts?",
    "Give me 3 simple steps to reset when I feel burned out.",
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || loading || isOutOfMessages) return;

    // Check for crisis text to immediately pop up Compassionate 988 modal
    const lower = text.toLowerCase();
    if (
      lower.includes('suicid') ||
      lower.includes('end my life') ||
      lower.includes('want to die') ||
      lower.includes('kill myself') ||
      lower.includes('better off dead')
    ) {
      if (onOpenCrisisModal) {
        onOpenCrisisModal();
      }
    }

    const userMessage: ChatMessage = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    onUseMessage();

    // Context payload
    const athleteContext = {
      sport: athlete.sport,
      prs: latestCheckIn?.prs ?? 7.2,
      batteryLevel: biomarkers.batteryLevel,
      sleepHours: biomarkers.sleepHours,
      restingHeartRate: biomarkers.restingHeartRate,
      steps: biomarkers.steps,
      academicLoad: latestCheckIn?.academicStress ?? 6,
      burnoutRisk: latestCheckIn?.burnoutRiskTier ?? 'moderate',
      tasksCount: tasks.length,
    };

    try {
      const response = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          athleteContext,
          tier: athlete.tier,
          adBlockerActive: !!isAdBlockerActive,
          athleteId: athlete.id,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok && (!data || !data.reply)) {
        throw new Error('Coach failed');
      }

      const botMessage: ChatMessage = {
        id: 'msg-' + (Date.now() + 1),
        role: 'assistant',
        content:
          data?.reply ||
          'Checked your load and readiness. Prioritize recovery and sleep tonight.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data?.isCapExceeded
          ? 'Safety Soft-Cap Engine'
          : data?.modelUsed || (isPro ? 'Gemini 3.5 Flash' : 'Gemini 2.5 Flash Lite'),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error(err);
      const fallbackMsg: ChatMessage = {
        id: 'msg-err-' + Date.now(),
        role: 'assistant',
        content: `### 🌿 Daily Tips\n\nWith your **Energy at ${biomarkers.batteryLevel}%** and **Daily Balance Score at ${athleteContext.prs}/10**:\n\n1. **Pacing**: Take a 5-minute break between long work sessions to avoid mental burnout.\n2. **Hydration**: Drink a glass of water to keep your physical energy steady.\n3. **Evening Downtime**: Stop checking work messages 30 minutes before bed to sleep soundly tonight.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: 'Daily Advice Mode',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-auto">
      
      {/* EXPANDED DRAWER */}
      {isOpen && (
        <div className="max-w-4xl mx-auto px-4 animate-in slide-in-from-bottom duration-300">
          <div
            className={`border rounded-t-[14px] overflow-hidden flex flex-col h-[520px] transition-colors ${
              isDark
                ? 'bg-[#1F2429]/98 backdrop-blur-xl border-[#2B323A] text-[#EAECEE] shadow-2xl'
                : 'bg-white/98 backdrop-blur-xl border-[#EFECE6] text-[#1A2129] shadow-[0_-8px_32px_rgba(26,33,41,0.08)]'
            }`}
          >
            {/* Drawer Header */}
            <div
              className={`p-4 border-b flex items-center justify-between transition-colors ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-[8px] border flex items-center justify-center font-bold text-xs ${
                    isDark
                      ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                      : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-sm font-normal tracking-tight">
                      Wellness & Burnout Coach
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-[4px] font-sans font-medium border ${
                        isDark
                          ? 'bg-[#1F2429] border-[#2B323A] text-slate-300'
                          : 'bg-white border-[#EFECE6] text-slate-700'
                      }`}
                    >
                      {isPro ? 'Pro Active' : 'Free Daily Coach'}
                    </span>
                  </div>
                  <span className="text-[11px] opacity-70 font-sans">
                    Energy: {biomarkers.batteryLevel}% · Ready to help anytime
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                {onOpenAiFlowchart && (
                  <button
                    onClick={onOpenAiFlowchart}
                    className={`text-[11px] px-2.5 py-1 rounded-[6px] border hidden sm:inline transition cursor-pointer font-sans font-medium ${
                      isDark
                        ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:border-[#61876E]'
                        : 'bg-white border-[#EFECE6] text-slate-700 hover:border-[#3C6255]'
                    }`}
                    title="How the Coach works"
                  >
                    AI System
                  </button>
                )}
                {onOpenCrisisModal && (
                  <button
                    onClick={onOpenCrisisModal}
                    className={`text-[11px] px-2.5 py-1 rounded-[6px] border hidden sm:inline transition cursor-pointer font-sans font-medium ${
                      isDark
                        ? 'bg-[#291F21] border-[#3F2B2E] text-[#E57373]'
                        : 'bg-[#FDF3F2] border-[#F2D7D5] text-[#9A2626]'
                    }`}
                    title="988 Lifeline"
                  >
                    988 Crisis Help
                  </button>
                )}
                <div className="text-right text-xs font-sans hidden sm:block">
                  {isPro ? (
                    <span
                      className="flex items-center gap-1 opacity-80"
                      title="Daily soft cap of 100 messages safeguards $8.99/mo plan against scrapers & bots"
                    >
                      <ShieldCheck className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                      <span>{remainingQuota} / 100 left today</span>
                    </span>
                  ) : isAdBlockerActive ? (
                    <span
                      className="flex items-center gap-1 text-amber-500 font-medium"
                      title="Throttled to 3 msgs/day because an ad-blocker is active"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{remainingQuota} / 3 left (Ad-blocker active)</span>
                    </span>
                  ) : (
                    <span className="opacity-70">{remainingQuota} / 10 free messages left</span>
                  )}
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`p-1.5 rounded-[6px] border transition cursor-pointer ${
                    isDark
                      ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:text-white'
                      : 'bg-white border-[#EFECE6] text-slate-700 hover:text-[#1A2129]'
                  }`}
                  title="Close Coach"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-3 max-w-2xl ${m.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-7 h-7 rounded-[6px] flex items-center justify-center shrink-0 border ${
                      m.role === 'user'
                        ? isDark
                          ? 'bg-[#61876E] border-[#61876E] text-[#161A1D]'
                          : 'bg-[#3C6255] border-[#3C6255] text-white'
                        : isDark
                        ? 'bg-[#161A1D] border-[#2B323A] text-[#61876E]'
                        : 'bg-[#FBF9F6] border-[#EFECE6] text-[#3C6255]'
                    }`}
                  >
                    {m.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>

                  <div
                    className={`p-3.5 rounded-[10px] text-xs sm:text-sm leading-relaxed border ${
                      m.role === 'user'
                        ? isDark
                          ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] font-medium'
                          : 'bg-[#3C6255] border-[#3C6255] text-white'
                        : isDark
                        ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] space-y-2'
                        : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] space-y-2'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{m.content}</div>
                    <div className="text-[10px] pt-1 flex justify-between opacity-50 font-sans">
                      <span>{m.timestamp}</span>
                      {m.modelUsed && <span>{m.modelUsed}</span>}
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div
                  className={`flex gap-2.5 items-center text-xs p-3 rounded-[8px] border max-w-sm ${
                    isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
                  }`}
                >
                  <Loader2 className={`w-3.5 h-3.5 animate-spin ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                  <span>Thinking...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div
              className={`px-4 py-2 border-t overflow-x-auto flex gap-2 no-scrollbar ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
              }`}
            >
              {quickChips.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  disabled={loading || isOutOfMessages}
                  className={`text-[11px] px-3 py-1.5 rounded-[6px] border whitespace-nowrap transition cursor-pointer disabled:opacity-50 font-sans ${
                    isDark
                      ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:border-[#61876E]'
                      : 'bg-white border-[#EFECE6] text-slate-700 hover:border-[#3C6255]'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div
              className={`p-3 border-t ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
              }`}
            >
              {/* Safety & Quota Status Indicator */}
              {isAdBlockerActive && !isPro && (
                <div
                  className={`mb-2 px-3 py-1.5 rounded-[6px] border text-[11px] flex items-center justify-between ${
                    isDark
                      ? 'bg-amber-950/20 border-amber-800/30 text-amber-300'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                    <span>Ad-blocker active: Free coach throttled to 3 msgs/day. Disable to unlock 10 msgs.</span>
                  </span>
                  {onRecheckAdBlocker && (
                    <button
                      onClick={onRecheckAdBlocker}
                      className="underline font-medium hover:opacity-100 cursor-pointer ml-2 shrink-0 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Re-check</span>
                    </button>
                  )}
                </div>
              )}

              {isPro && (
                <div
                  className={`mb-2 px-3 py-1 rounded-[6px] border text-[10px] flex items-center justify-between opacity-80 ${
                    isDark
                      ? 'bg-[#1F2429] border-[#2B323A] text-slate-300'
                      : 'bg-white border-[#EFECE6] text-slate-600'
                  }`}
                >
                  <span className="flex items-center gap-1.5 font-mono">
                    <ShieldCheck className={`w-3 h-3 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                    <span>Sliding Context Window Active (10-msg roll) · 100/day Soft Cap Protected</span>
                  </span>
                  <span className="font-sans font-medium text-[10px]">$8.99/mo Pro</span>
                </div>
              )}

              {isOutOfMessages ? (
                <div
                  className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs p-3 rounded-[8px] border ${
                    isDark
                      ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]'
                      : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
                  }`}
                >
                  <div className="space-y-0.5">
                    {isPro ? (
                      <span className="font-medium">
                        🛡️ Daily Safety Soft Cap Reached (100/100 messages). Resets tonight at midnight.
                      </span>
                    ) : isAdBlockerActive ? (
                      <span>
                        🛡️ <strong>Ad-Blocker Active:</strong> Daily 3-message limit reached. Disable ad-blocker for 10 daily messages.
                      </span>
                    ) : (
                      <span>Daily free limit (10 messages) reached. Resets at midnight.</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {isAdBlockerActive && onRecheckAdBlocker && (
                      <button
                        onClick={onRecheckAdBlocker}
                        className="text-[11px] underline cursor-pointer mr-1"
                      >
                        Re-check
                      </button>
                    )}
                    {!isPro && (
                      <button
                        onClick={onUpgradeToPro}
                        className={`font-medium px-3 py-1 rounded-[6px] text-xs cursor-pointer shadow-xs ${
                          isDark ? 'bg-[#61876E] text-[#161A1D]' : 'bg-[#3C6255] text-white'
                        }`}
                      >
                        Go Pro ($8.99/mo)
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about stress, routines, sleep, or workouts..."
                    disabled={loading}
                    className={`flex-1 border rounded-[8px] px-3.5 py-2 text-xs sm:text-sm font-sans focus:outline-none focus:ring-1 ${
                      isDark
                        ? 'bg-[#1F2429] border-[#2B323A] text-white placeholder-slate-500 focus:ring-[#61876E]/50'
                        : 'bg-white border-[#EFECE6] text-[#1A2129] placeholder-slate-400 focus:ring-[#3C6255]/40'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className={`font-medium px-4 py-2 rounded-[8px] transition text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40 border ${
                      isDark
                        ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                        : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COLLAPSED BOTTOM BAR (Follows user across every screen) */}
      {!isOpen && (
        <div className="max-w-4xl mx-auto px-4 pb-3">
          <div
            onClick={() => setIsOpen(true)}
            className={`border rounded-[10px] p-3 shadow-sm cursor-pointer transition-all flex items-center justify-between gap-4 group ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE] hover:border-[#61876E]'
                : 'bg-white border-[#EFECE6] text-[#1A2129] hover:border-[#3C6255] shadow-xs'
            }`}
          >
            {/* Left Side: Status */}
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div
                className={`w-8 h-8 rounded-[8px] border flex items-center justify-center shrink-0 ${
                  isDark
                    ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                    : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-serif font-normal tracking-tight">
                    Wellness & Burnout Coach
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-[4px] font-mono border ${
                      isDark
                        ? 'bg-[#161A1D] text-[#749C82] border-[#2E3D33]'
                        : 'bg-[#FBF9F6] text-[#3C6255] border-[#DCE5E0]'
                    }`}
                  >
                    Energy: {biomarkers.batteryLevel}%
                  </span>
                </div>
                <p className="text-[11px] opacity-70 transition truncate max-w-xs sm:max-w-md font-sans">
                  Tap to chat about stress, sleep, routines, or workouts...
                </p>
              </div>
            </div>

            {/* Right Side: Quick Action Button */}
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-xs font-medium hidden md:inline ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Open Coach
              </span>
              <div
                className={`w-7 h-7 rounded-[6px] border flex items-center justify-center transition ${
                  isDark
                    ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 group-hover:text-white'
                    : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-600 group-hover:text-[#1A2129]'
                }`}
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
