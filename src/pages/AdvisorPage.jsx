import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  MessageSquareText,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import BentoCard from '../components/BentoCard';
import {
  ADVISOR_INFO,
  askPrivacyAdvisor,
  getConfiguredWorkerUrl,
  resolveAdvisorUiState,
} from '../advisor/index.js';
import { loadAssessmentState } from '../utils/assessmentStorage.js';

const CHAT_STORAGE_KEY = 'privacylens_advisor_history_v1';

const STARTER_PROMPTS = [
  'How safe am I?',
  'What is my biggest risk?',
  'Create my 7-day privacy plan',
  'How do I improve my security?',
];

function getWeakestCategory(assessment) {
  if (!assessment?.categories) return null;
  const list = Object.values(assessment.categories);
  if (list.length === 0) return null;
  return [...list].sort((a, b) => a.score - b.score)[0];
}

function createWelcomeMessage(assessment) {
  if (assessment) {
    const weakest = getWeakestCategory(assessment);
    return {
      id: 'welcome-assessed',
      role: 'advisor',
      text: `Hi there — I'm your PrivacyLens companion. I can see your latest ${assessment.score}/100 (${assessment.riskLevel}) assessment${
        weakest ? `, with ${weakest.name} (${weakest.score}%) as your main area to strengthen` : ''
      }.\n\nAsk me anything in plain language, or pick a prompt below to get started.`,
      highlights: [`Score: ${assessment.score}/100`],
      followUps: ['How safe am I?', 'What is my biggest risk?', 'Create my 7-day privacy plan'],
    };
  }
  return {
    id: 'welcome-empty',
    role: 'advisor',
    text: "Hi there — I'm your PrivacyLens companion. You haven't taken the Privacy Audit yet, so I don't have personal results on file — but we can still talk through any digital privacy topic or build a foundational 7-day plan.",
    highlights: ['Ready for your questions'],
    followUps: [
      'How do I improve my security?',
      'Create my 7-day privacy plan',
      'Why is app-based 2FA safer than SMS?',
    ],
  };
}

function loadChatState(assessment) {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
        return {
          messages: parsed.messages,
          context: parsed.context || {},
        };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return {
    messages: [createWelcomeMessage(assessment)],
    context: {},
  };
}

export default function AdvisorPage() {
  const navigate = useNavigate();
  const assessment = loadAssessmentState().result;
  const weakestCategory = getWeakestCategory(assessment);
  const hasWorkerEndpoint = Boolean(getConfiguredWorkerUrl());

  const initialChat = loadChatState(assessment);
  const [messages, setMessages] = useState(initialChat.messages);
  const [sessionContext, setSessionContext] = useState(initialChat.context);
  const [input, setInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fallbackNotice, setFallbackNotice] = useState('');
  const initialUiState = resolveAdvisorUiState({ hasWorkerEndpoint });
  const [activeMode, setActiveMode] = useState(initialUiState.mode);
  const [diagnosticStatus, setDiagnosticStatus] = useState(initialUiState.diagnosticStatus);
  const [isThinking, setIsThinking] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify({
          messages: messages.slice(-30),
          context: sessionContext,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sessionContext, isThinking]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === CHAT_STORAGE_KEY && event.newValue === null) {
        setMessages([createWelcomeMessage(assessment)]);
        setSessionContext({});
        setErrorMsg('');
        setFallbackNotice('');
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [assessment]);

  const handleSend = async (promptText) => {
    const textToSend = typeof promptText === 'string' ? promptText : input;
    setErrorMsg('');
    setFallbackNotice('');

    if (!textToSend || !textToSend.trim()) {
      setErrorMsg('Please enter a question or click one of the suggestions.');
      return;
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSend.trim(),
    };

    if (typeof promptText !== 'string') setInput('');
    const priorHistory = messages;
    setMessages([...messages, userMessage]);
    setIsThinking(true);

    const reply = await askPrivacyAdvisor(textToSend, assessment, {
      context: sessionContext,
      history: priorHistory,
    });
    setIsThinking(false);

    if (!reply.ok) {
      const errorUiState = resolveAdvisorUiState({ hasWorkerEndpoint, reply });
      setActiveMode(errorUiState.mode);
      setDiagnosticStatus(errorUiState.diagnosticStatus);
      setErrorMsg(reply.error || 'Unable to process your question.');
      return;
    }

    if (reply.context) {
      setSessionContext(reply.context);
    }

    const nextUiState = resolveAdvisorUiState({ hasWorkerEndpoint, reply });
    setActiveMode(nextUiState.mode);
    setDiagnosticStatus(nextUiState.diagnosticStatus);

    if (reply.fallbackUsed) {
      setFallbackNotice(reply.fallbackMessage || 'Switched to local rule-based advisor.');
    }

    const advisorMessage = {
      id: `advisor-${Date.now() + 1}`,
      role: 'advisor',
      text: reply.text,
      highlights: reply.highlights || [],
      followUps: reply.followUps || [],
    };

    setMessages((prev) => [...prev, advisorMessage]);
  };

  const handleClearChat = () => {
    const fresh = [createWelcomeMessage(assessment)];
    setMessages(fresh);
    setSessionContext({});
    setErrorMsg('');
    setFallbackNotice('');
    const resetUiState = resolveAdvisorUiState({ hasWorkerEndpoint });
    setActiveMode(resetUiState.mode);
    setDiagnosticStatus(resetUiState.diagnosticStatus);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const lastMessage = messages[messages.length - 1];
  const activeFollowUps =
    !isThinking && lastMessage?.role === 'advisor' && lastMessage.followUps?.length > 0
      ? lastMessage.followUps
      : STARTER_PROMPTS;

  const modeBadge =
    activeMode === 'gemini'
      ? ADVISOR_INFO.geminiBadge
      : activeMode === 'fallback'
        ? ADVISOR_INFO.fallbackBadge
        : ADVISOR_INFO.ruleBasedBadge;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
      {/* Main Conversational Panel */}
      <div className="lg:col-span-8 flex flex-col">
        <BentoCard className="p-5 sm:p-6 flex-1 flex flex-col justify-between min-h-[560px]">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#A8BDB0]/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[16px] bg-[#34483F] text-[#E9EEE7] flex items-center justify-center shrink-0 shadow-sm">
                <MessageSquareText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-bold text-[#34443B]">
                    {ADVISOR_INFO.name}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#E9DDC7] text-[#5E4A35] border border-[#C99B70]/45">
                    {modeBadge}
                  </span>
                </div>
                <p className="text-xs text-[#78857B] mt-0.5">{ADVISOR_INFO.description}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClearChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full surface-recessed text-[11px] font-semibold text-[#34443B] hover:border-[#769F98] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          </div>

          {/* Fallback / Quota Notice */}
          {fallbackNotice && (
            <div className="mt-3 rounded-[14px] bg-[#E9DDC7] border border-[#C99B70]/50 px-3.5 py-2 flex items-center gap-2 text-xs text-[#5E4A35]">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#C99B70]" />
              <span>{fallbackNotice}</span>
            </div>
          )}

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-3.5 max-h-[380px] pr-1">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col transition-all duration-200 ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[80%] rounded-[20px] px-4 py-3 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#34483F] text-[#E9EEE7] rounded-br-[6px] shadow-[0_8px_18px_-8px_rgba(52,72,63,0.45)]'
                        : 'surface-recessed text-[#34443B] rounded-bl-[6px]'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {!isUser && Array.isArray(msg.highlights) && msg.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {msg.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#E9DDC7] text-[#5E4A35] border border-[#C99B70]/35"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {isThinking && (
              <div className="flex items-start">
                <div className="surface-recessed rounded-[20px] rounded-bl-[6px] px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#769F98] animate-bounce" />
                  <span
                    className="w-2 h-2 rounded-full bg-[#769F98] animate-bounce"
                    style={{ animationDelay: '120ms' }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-[#769F98] animate-bounce"
                    style={{ animationDelay: '240ms' }}
                  />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Interactive Follow-Up Chips & Input Bar */}
          <div className="pt-3 border-t border-[#A8BDB0]/40 flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {activeFollowUps.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isThinking}
                  onClick={() => handleSend(prompt)}
                  className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[#EFF3ED] border border-[#A8BDB0]/60 text-[#34443B] hover:bg-[#D3DED4] hover:border-[#34483F]/50 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {errorMsg && (
              <div className="rounded-[14px] bg-[#ECD5D2] border border-[#B85C52]/45 px-3.5 py-2 flex items-center gap-2 text-xs text-[#8E3F37]">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#B85C52]" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isThinking}
                placeholder="Ask naturally — e.g. 'How safe am I?' or 'How do I fix that?'"
                aria-label="Ask PrivacyLens Companion"
                className="flex-1 rounded-[16px] surface-recessed px-4 py-2.5 text-xs sm:text-sm text-[#34443B] placeholder:text-[#78857B] focus:outline-none focus:border-[#34483F]"
              />
              <button
                type="submit"
                disabled={isThinking}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[16px] bg-[#34483F] text-[#E9EEE7] text-xs font-semibold hover:bg-[#2B3C34] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </BentoCard>
      </div>

      {/* Contextual Assessment Summary & Safety Card */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <BentoCard variant="beige" className="p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#34443B]">Your Privacy Context</h2>
            <ShieldCheck className="w-4 h-4 text-[#34483F]" />
          </div>

          {assessment ? (
            <>
              <div className="rounded-[18px] bg-[#EFF3ED] border border-[#A8BDB0]/45 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#78857B] font-semibold">
                    Current Score
                  </p>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-3xl font-extrabold text-[#34483F] tabular-nums">
                      {assessment.score}
                    </span>
                    <span className="text-xs font-semibold text-[#78857B]">/ 100</span>
                  </div>
                  <p className="text-xs font-semibold text-[#769F98] mt-0.5">
                    {assessment.riskLevel}
                  </p>
                </div>

                {weakestCategory && (
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-[#78857B] font-semibold">
                      Weakest Area
                    </p>
                    <p className="text-xs font-bold text-[#34443B] mt-0.5">
                      {weakestCategory.name}
                    </p>
                    <p className="text-xs font-bold text-[#C99B70] tabular-nums">
                      {weakestCategory.score}%
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                {Object.values(assessment.categories).map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between text-xs px-3 py-1.5 rounded-[12px] bg-[#EFF3ED]/80"
                  >
                    <span className="text-[#34443B] font-medium truncate">{cat.name}</span>
                    <span className="font-bold text-[#34483F] tabular-nums">{cat.score}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-[18px] bg-[#EFF3ED] border border-[#A8BDB0]/45 p-4 flex flex-col gap-3">
              <p className="text-xs text-[#34443B] leading-relaxed">
                No assessment saved yet. Take the 14-question audit to unlock personalized score
                explanations and tailored 7-day plans.
              </p>
              <button
                type="button"
                onClick={() => navigate('/audit')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#34483F] text-[#E9EEE7] text-xs font-semibold hover:bg-[#2B3C34] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E9DDC7]" />
                <span>Start Privacy Audit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </BentoCard>

        <BentoCard className="p-5 flex flex-col gap-2">
          <h2 className="text-sm font-bold text-[#34443B]">Transparency & Safety</h2>
          <p className="text-xs text-[#78857B] leading-relaxed">
            {hasWorkerEndpoint
              ? 'Connected to your Cloudflare Worker Gemini proxy with automatic local rule-based fallback. Only sanitized score summaries are sent when you chat.'
              : 'Running locally with the rule-based knowledge base. Configure VITE_ADVISOR_API_URL to enable your Cloudflare Worker Gemini proxy.'}
          </p>
          <div className="rounded-[12px] surface-recessed px-3 py-1.5 text-[11px] font-medium text-[#34443B]">
            Status: {diagnosticStatus}
          </div>
          <p className="text-[11px] font-semibold text-[#8E3F37] mt-1">
            Never share passwords, OTPs, PINs, or recovery codes in chat.
          </p>
        </BentoCard>
      </div>
    </div>
  );
}
