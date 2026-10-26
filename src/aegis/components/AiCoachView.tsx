import React, { useState, useRef, useEffect } from 'react';
import { AthleteProfile, ChatMessage, DailyCheckIn, TaskItem } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Send, Loader2, Sparkles, User, Bot, AlertCircle, Crown, ShieldCheck, ShieldAlert, RefreshCw } from 'lucide-react';

interface AiCoachViewProps {
  athlete: AthleteProfile;
  latestCheckIn?: DailyCheckIn;
  tasks: TaskItem[];
  onUseMessage: () => void;
  onUpgradeToPro: () => void;
  onOpenCrisisModal?: () => void;
  isAdBlockerActive?: boolean;
  onRecheckAdBlocker?: () => void;
}

export const AiCoachView: React.FC<AiCoachViewProps> = ({
  athlete,
  latestCheckIn,
  tasks,
  onUseMessage,
  onUpgradeToPro,
  onOpenCrisisModal,
  isAdBlockerActive = false,
  onRecheckAdBlocker,
}) => {
  const { isDark } = useTheme();
  const isPro = athlete.tier === 'pro';
  // Per-Day Soft Cap: 100 for Pro, 3 for ad-block free, 10 for normal free
  const effectiveLimit = isPro ? 100 : isAdBlockerActive ? 3 : 10;
  const remainingQuota = Math.max(0, effectiveLimit - athlete.dailyMessagesUsed);
  const isOutOfMessages = remainingQuota <= 0;

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      content: `Hello! I'm your Daily Wellness & Burnout Coach.\n\nI can help you pace your day, manage work stress, improve your sleep habits, or adjust your workouts.\n\n- Today's Balance Score: ${latestCheckIn?.prs ? `${latestCheckIn.prs}/10` : '7.2/10'}\n\nWhat would you like advice on today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: isPro ? 'Pro Active' : 'Daily Free Mode',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const quickPrompts = [
    "I have too many meetings today and feel drained. How should I pace my day?",
    "I'm stressed about a deadline tonight. How do I stop worrying and get to sleep?",
    "My body feels sore and tired. Should I work out or take a rest day?",
    "Give me 3 easy steps to reset after a stressful afternoon.",
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim() || loading || isOutOfMessages) return;

    const lower = messageText.toLowerCase();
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
      content: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    onUseMessage();

    const athleteContext = {
      sport: athlete.sport,
      prs: latestCheckIn?.prs ?? 7.2,
      sleepHours: latestCheckIn?.sleepHours ?? 7.5,
      sleepQuality: latestCheckIn?.sleepQuality ?? 7,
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
        throw new Error('Failed to get coach response');
      }

      const botMessage: ChatMessage = {
        id: 'msg-' + (Date.now() + 1),
        role: 'assistant',
        content: data?.reply || 'Make sure to get a solid break this evening. Prioritize rest and sleep.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data?.isCapExceeded
          ? 'Safety Soft-Cap Engine'
          : data?.modelUsed || (isPro ? 'Pro Active' : 'Daily Free Mode'),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error(err);
      const fallbackMsg: ChatMessage = {
        id: 'msg-err-' + Date.now(),
        role: 'assistant',
        content: `### 🌿 Practical Daily Advice\n\nBased on your balance score today:\n\n1. **Take Real Breaks**: Step away from your computer screen every 60–90 minutes for at least 5 minutes.\n2. **Set an Evening Boundary**: Pick a time to stop checking work emails or messages tonight.\n3. **Wind Down**: Spend 15 minutes doing something relaxing without screens before bed.\n\n*Notice: I am an AI helper, not a doctor or therapist. Please speak with a licensed health professional for medical or mental health concerns.*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: 'Daily Guidance Engine',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Coach Header */}
      <div
        className={`border rounded-[12px] p-6 transition-colors duration-200 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Wellness & Burnout Coach
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-[4px] font-sans font-medium border ${
                  isDark
                    ? 'bg-[#161A1D] text-slate-300 border-[#2B323A]'
                    : 'bg-[#FBF9F6] text-slate-700 border-[#EFECE6]'
                }`}
              >
                {isPro ? 'Pro Active' : 'Daily Free Mode'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-normal tracking-tight">
              Daily Wellness & Burnout Coach
            </h2>
            <p className="text-xs sm:text-sm opacity-70 mt-1 max-w-xl font-sans leading-relaxed">
              Clear, practical advice to help you manage work stress, improve sleep, and avoid burning out.
            </p>
          </div>

          {/* Quota Tracker */}
          <div
            className={`flex items-center gap-3 p-3 rounded-[8px] border shrink-0 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div className="text-right">
              <div className="text-[10px] font-sans uppercase opacity-60">Daily Messages</div>
              <div className="font-serif text-base sm:text-lg font-normal">
                {isPro ? 'Unlimited' : `${remainingQuota} of ${athlete.dailyMessagesLimit} left`}
              </div>
            </div>
            {!isPro && remainingQuota <= 3 && (
              <button
                onClick={onUpgradeToPro}
                className={`text-xs font-sans font-medium px-3 py-1.5 rounded-[6px] transition flex items-center gap-1 cursor-pointer ${
                  isDark ? 'bg-[#61876E] text-[#161A1D]' : 'bg-[#3C6255] text-white'
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Go Pro</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Chat Panel */}
      <div
        className={`border rounded-[12px] overflow-hidden flex flex-col h-[560px] transition-colors duration-200 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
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
                className={`p-4 rounded-[10px] text-xs sm:text-sm leading-relaxed border ${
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

                <div className="flex items-center justify-between text-[10px] mt-2 pt-2 border-t border-inherit opacity-50 font-sans">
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
              <span>Thinking of practical advice...</span>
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
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(p)}
              disabled={loading || isOutOfMessages}
              className={`text-[11px] px-3 py-1.5 rounded-[6px] border whitespace-nowrap transition cursor-pointer disabled:opacity-50 font-sans ${
                isDark
                  ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:border-[#61876E]'
                  : 'bg-white border-[#EFECE6] text-slate-700 hover:border-[#3C6255]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Message Input Box */}
        <div
          className={`p-3.5 border-t ${
            isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
          }`}
        >
          {isOutOfMessages ? (
            <div
              className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs p-3 rounded-[8px] border ${
                isDark
                  ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]'
                  : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
              }`}
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
                <span>
                  {isPro
                    ? '🛡️ Daily Safety Soft Cap reached (100/100 messages). Resets at midnight.'
                    : isAdBlockerActive
                    ? '🛡️ Ad-Blocker Active: Free limit throttled to 3 messages. Disable ad-blocker for 10/day.'
                    : "You've used all 10 free messages for today. Resets at midnight."}
                </span>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                {isAdBlockerActive && onRecheckAdBlocker && (
                  <button
                    onClick={onRecheckAdBlocker}
                    className="text-[11px] underline cursor-pointer mr-1 flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Re-check</span>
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
  );
};
