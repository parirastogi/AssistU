import React, { useState, useRef, useEffect } from 'react';
import { DsaMessage } from '../../types/dsa';
import { Button } from '../ui/Button';
import {
  Bot,
  User,
  Send,
  ShieldAlert,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface AssistantPanelProps {
  messages: DsaMessage[];
  currentPhase?: 'reasoning' | 'pseudocode' | 'coding';
  reasoningPassed: boolean;
  pseudocodePassed?: boolean;
  reasoningScore: number | null;
  onSendMessage: (message: string) => Promise<void>;
  isSending: boolean;
  onFocusEditor?: () => void;
}

export const AssistantPanel: React.FC<AssistantPanelProps> = ({
  messages,
  currentPhase = 'reasoning',
  reasoningPassed,
  pseudocodePassed = false,
  reasoningScore,
  onSendMessage,
  isSending,
  onFocusEditor,
}) => {
  const [inputText, setInputText] = useState('');
  const [showRubricDetails, setShowRubricDetails] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isSending) return;

    const text = inputText;
    setInputText('');
    await onSendMessage(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isCodingActive = currentPhase === 'coding' || pseudocodePassed;
  const isPseudocodeActive = currentPhase === 'pseudocode';

  return (
    <div className="h-full flex flex-col bg-[#0B1020] border-r border-[#1E293B]">
      {/* Header with Phase & Score */}
      <div className="px-4 py-3 bg-[#0F172A] border-b border-[#1E293B] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                {isCodingActive
                  ? 'AI Coding Assistant'
                  : isPseudocodeActive
                  ? 'AI Pseudocode Evaluator'
                  : 'AI Reasoning Evaluator'}
              </h2>
              {isCodingActive ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-indigo-400" /> Editor Unlocked
                </span>
              ) : isPseudocodeActive ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  Phase 2: Pseudocode
                </span>
              ) : reasoningPassed ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Reasoning Passed
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                  Phase 1: Reasoning
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              {isCodingActive
                ? 'Ask for hints, step-by-step code explanation, debugging, or code generation'
                : isPseudocodeActive
                ? 'Evaluates initialization, loop boundaries, data structures, and edge cases'
                : 'Evaluates algorithm choice, decomposition, and complexity analysis'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {reasoningScore !== null && (
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Score</span>
              <span className={`text-sm font-extrabold font-mono ${reasoningPassed ? 'text-emerald-400' : 'text-amber-400'}`}>
                {reasoningScore}/100
              </span>
            </div>
          )}

          <button
            onClick={() => setShowRubricDetails((prev) => !prev)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors text-xs flex items-center gap-1"
            title="Toggle rubric breakdown"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showRubricDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Rubric Criteria Dropdown */}
      {showRubricDetails && (
        <div className="p-3 bg-[#111827] border-b border-[#1E293B] text-[11px] space-y-2 animate-fade-in shrink-0">
          <div className="flex items-center justify-between font-bold text-slate-300">
            <span>Evaluation Rubric (Passing threshold: 80/100)</span>
            <span className="text-indigo-400 font-mono">Total: 100 Marks</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-slate-400">
            <div className="p-2 rounded bg-[#0A0E1A] border border-slate-800">
              <span className="block font-medium text-slate-300">1. Problem Understanding</span>
              <span className="text-cyan-400 font-mono text-[10px]">15 marks</span>
            </div>
            <div className="p-2 rounded bg-[#0A0E1A] border border-slate-800">
              <span className="block font-medium text-slate-300">2. Algorithm Selection</span>
              <span className="text-cyan-400 font-mono text-[10px]">20 marks</span>
            </div>
            <div className="p-2 rounded bg-[#0A0E1A] border border-slate-800">
              <span className="block font-medium text-slate-300">3. Step-by-Step Approach</span>
              <span className="text-cyan-400 font-mono text-[10px]">20 marks</span>
            </div>
            <div className="p-2 rounded bg-[#0A0E1A] border border-slate-800">
              <span className="block font-medium text-slate-300">4. Algorithm Correctness</span>
              <span className="text-cyan-400 font-mono text-[10px]">15 marks</span>
            </div>
            <div className="p-2 rounded bg-[#0A0E1A] border border-slate-800">
              <span className="block font-medium text-slate-300">5. Base & Edge Cases</span>
              <span className="text-cyan-400 font-mono text-[10px]">10 marks</span>
            </div>
            <div className="p-2 rounded bg-[#0A0E1A] border border-slate-800">
              <span className="block font-medium text-slate-300">6. Time & Space Complexity</span>
              <span className="text-cyan-400 font-mono text-[10px]">20 marks</span>
            </div>
          </div>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isGuardrail = msg.metadata?.isGuardrail;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : isGuardrail
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    : 'bg-[#1E293B] text-cyan-400 border border-slate-700'
                }`}
              >
                {isUser ? <User className="w-3.5 h-3.5" /> : isGuardrail ? <ShieldAlert className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed space-y-2 ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : isGuardrail
                    ? 'bg-rose-950/20 text-slate-200 border border-rose-500/40 rounded-tl-none'
                    : 'bg-[#111827] text-slate-300 border border-[#1E293B] rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-line font-sans">
                  {msg.content}
                </div>

                {msg.metadata?.evaluationTriggered && msg.metadata?.totalScore !== undefined && (
                  <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-mono">
                      Reasoning Score: <strong className="text-white">{msg.metadata.totalScore}/100</strong>
                    </span>
                    {msg.metadata.isPassing ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Editor Unlocked
                      </span>
                    ) : (
                      <span className="text-amber-400 font-medium">Follow-up needed</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-2.5 text-xs text-slate-400 italic py-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
            <span>AI Evaluator is analyzing your response against the rubric...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Editor Unlocked Quick Bar */}
      {isCodingActive && (
        <div className="p-3 bg-emerald-950/30 border-t border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300 shrink-0">
          <span className="flex items-center gap-1.5 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Reasoning & Pseudocode approved! Monaco Code Editor is unlocked.
          </span>
          {onFocusEditor && (
            <Button size="sm" variant="primary" className="text-[11px] h-7" onClick={onFocusEditor}>
              Go to Code Editor
            </Button>
          )}
        </div>
      )}

      {/* Chat Input Bar */}
      <form onSubmit={handleSubmit} className="p-3 bg-[#0F172A] border-t border-[#1E293B] space-y-2 shrink-0">
        <div className="relative">
          <textarea
            rows={3}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isCodingActive
                ? 'Ask AI coding assistant for hints, debugging, code generation, or optimizations...'
                : isPseudocodeActive
                ? 'Enter your step-by-step pseudocode (initialization, loop conditions, data structures, return values)...'
                : 'Explain your algorithmic strategy, step-by-step logic, base cases, edge cases, and time/space complexity...'
            }
            className="w-full p-3 rounded-xl bg-[#090D1A] border border-[#1E293B] text-white text-xs placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">Ctrl+Enter</kbd> to send</span>

          <Button
            type="submit"
            size="sm"
            variant="primary"
            isLoading={isSending}
            disabled={!inputText.trim() || isSending}
            rightIcon={<Send className="w-3.5 h-3.5" />}
          >
            {isCodingActive
              ? 'Send Message'
              : isPseudocodeActive
              ? 'Submit Pseudocode'
              : 'Submit Reasoning'}
          </Button>
        </div>
      </form>
    </div>
  );
};
