import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { dsaService } from '../../services/dsaService';
import {
  DsaSession,
  DsaProblemPublic,
  DsaMessage,
  SupportedLanguage,
} from '../../types/dsa';
import { ProblemPanel } from '../../components/dsa/ProblemPanel';
import { AssistantPanel } from '../../components/dsa/AssistantPanel';
import { CodePanel } from '../../components/dsa/CodePanel';
import { ReferenceSolutionModal } from '../../components/dsa/ReferenceSolutionModal';
import { Button } from '../../components/ui/Button';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Code2,
  Eye,
} from 'lucide-react';

export const DsaWorkspacePage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [session, setSession] = useState<DsaSession | null>(null);
  const [problem, setProblem] = useState<DsaProblemPublic | null>(null);
  const [messages, setMessages] = useState<DsaMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active view tab for mobile / tablet screens
  const [activeMobileTab, setActiveMobileTab] = useState<'problem' | 'assistant' | 'code'>('assistant');

  // Code state
  const [currentCode, setCurrentCode] = useState('');
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>('cpp');

  // Loading states
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [isSubmittingCode, setIsSubmittingCode] = useState(false);
  const [isSavingCode, setIsSavingCode] = useState(false);
  const [runResults, setRunResults] = useState<any | null>(null);

  // Reference Solution Modal state
  const [isSolutionModalOpen, setIsSolutionModalOpen] = useState(false);

  useEffect(() => {
    if (sessionId) {
      loadWorkspace();
    }
  }, [sessionId]);

  const loadWorkspace = async () => {
    try {
      setLoading(true);
      setError(null);
      const sessionData = await dsaService.getSession(sessionId!);
      setSession(sessionData);

      if (sessionData.problem) {
        setProblem(sessionData.problem);
        setCurrentLanguage(sessionData.currentLanguage || 'cpp');
        setCurrentCode(
          sessionData.currentCode ||
            sessionData.problem.starterCode[sessionData.currentLanguage || 'cpp'] ||
            ''
        );
      }

      const msgHistory = await dsaService.getSessionMessages(sessionId!);
      setMessages(msgHistory);
    } catch (err: any) {
      setError(err.message || 'Failed to load DSA Workspace session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (messageText: string) => {
    if (!sessionId) return;
    try {
      setIsSendingMessage(true);
      const isPseudocode = session?.currentPhase === 'pseudocode';
      const action = session?.currentPhase === 'coding'
        ? (messageText.toLowerCase().includes('generate') ? 'generate_code' : 'coding_help')
        : (isPseudocode ? 'evaluate_pseudocode' : 'reasoning_message');

      const result = await dsaService.sendMessage(
        sessionId,
        messageText,
        currentLanguage,
        currentCode,
        isPseudocode ? messageText : undefined,
        action
      );

      // Refresh messages
      const updatedMessages = await dsaService.getSessionMessages(sessionId);
      setMessages(updatedMessages);

      // Refresh session state to check if editor unlocked
      const updatedSession = await dsaService.getSession(sessionId);
      setSession(updatedSession);

      if (result.assistantOutput.editorUnlocked || result.assistantOutput.pseudocodePassed || updatedSession.status === 'coding_unlocked') {
        setActiveMobileTab('code');
      }
    } catch (err: any) {
      alert(`Message error: ${err.message}`);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleLanguageChange = (newLang: SupportedLanguage) => {
    setCurrentLanguage(newLang);
    if (problem && problem.starterCode) {
      setCurrentCode(problem.starterCode[newLang] || '');
    }
  };

  const handleResetCode = () => {
    if (problem && problem.starterCode) {
      setCurrentCode(problem.starterCode[currentLanguage] || '');
    }
  };

  const handleSaveCode = async () => {
    if (!sessionId) return;
    try {
      setIsSavingCode(true);
      await dsaService.saveCode(sessionId, currentCode, currentLanguage);
    } catch (err: any) {
      console.error('Auto-save error', err);
    } finally {
      setIsSavingCode(false);
    }
  };

  const handleRunCode = async () => {
    if (!sessionId) return;
    try {
      setIsRunningCode(true);
      const execution = await dsaService.runCode(sessionId, currentCode, currentLanguage, problem?.id);
      setRunResults(execution);
    } catch (err: any) {
      setRunResults({ verdict: 'INTERNAL_ERROR', error: err.message, passedCount: 0, totalCount: 0 });
    } finally {
      setIsRunningCode(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!sessionId) return;

    try {
      setIsSubmittingCode(true);
      const res = await dsaService.submitCode(sessionId, currentCode, currentLanguage, problem?.id);
      // Show results in the CodePanel results panel (LeetCode style)
      if (res.execution) {
        setRunResults(res.execution);
      } else {
        setRunResults(res);
      }

      // Reload session to pick up solution_unlocked / status changes
      const updatedSession = await dsaService.getSession(sessionId);
      setSession(updatedSession);
    } catch (err: any) {
      // Show error in results panel rather than alert
      setRunResults({ verdict: 'INTERNAL_ERROR', error: err.message, passedCount: 0, totalCount: 0 });
    } finally {
      setIsSubmittingCode(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0B1020] text-slate-400">
        <div className="text-center space-y-3">
          <div className="w-9 h-9 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium">Opening DSA Prompting Workspace...</p>
        </div>
      </div>
    );
  }

  if (error || !session || !problem) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0B1020] p-6">
        <div className="max-w-md w-full p-8 rounded-2xl bg-[#111827] border border-rose-500/40 text-center space-y-4">
          <h2 className="text-lg font-bold text-white">Workspace Error</h2>
          <p className="text-xs text-rose-400">{error || 'Session could not be located.'}</p>
          <Button variant="primary" size="sm" onClick={() => navigate('/dsa')}>
            Return to Question Library
          </Button>
        </div>
      </div>
    );
  }

  const isReasoningPassed = Boolean(session.reasoningPassed || session.currentPhase === 'pseudocode' || session.currentPhase === 'coding');
  const isPseudocodePassed = Boolean(session.pseudocodePassed || session.currentPhase === 'coding' || session.status === 'coding_unlocked');
  const isEditorUnlocked = isPseudocodePassed || session.status === 'coding_unlocked' || session.status === 'solution_unlocked';
  const isSolutionUnlocked = session.solutionUnlocked;

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-[#0B1020] overflow-hidden -m-4 lg:-m-8">
      {/* Workspace Top Navigation Bar */}
      <header className="h-12 bg-[#0F172A] border-b border-[#1E293B] px-4 flex items-center justify-between shrink-0 select-none z-10">
        {/* Left: Back & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dsa')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Return to Question Library"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-white truncate max-w-[180px] sm:max-w-xs">
              {problem.title}
            </span>
            <span className="text-[10px] font-semibold text-slate-400 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 hidden sm:inline">
              {problem.topic}
            </span>
          </div>
        </div>

        {/* Center: Stage Indicator */}
        <div className="hidden md:flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111827] border border-[#1E293B]">
            <span className={`w-2 h-2 rounded-full ${isReasoningPassed ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
            <span className="text-slate-300 font-medium">
              1. Reasoning ({isReasoningPassed ? 'Passed' : 'In Progress'})
            </span>
          </div>

          <span className="text-slate-600">➔</span>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111827] border border-[#1E293B]">
            <span className={`w-2 h-2 rounded-full ${isPseudocodePassed ? 'bg-emerald-400' : isReasoningPassed ? 'bg-amber-400 animate-pulse' : 'bg-slate-600'}`} />
            <span className="text-slate-300 font-medium">
              2. Pseudocode ({isPseudocodePassed ? 'Passed' : isReasoningPassed ? 'Active' : 'Locked'})
            </span>
          </div>

          <span className="text-slate-600">➔</span>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111827] border border-[#1E293B]">
            <span className={`w-2 h-2 rounded-full ${isEditorUnlocked ? 'bg-indigo-400' : 'bg-slate-600'}`} />
            <span className="text-slate-300 font-medium">
              3. Coding ({isEditorUnlocked ? 'Active' : 'Locked'})
            </span>
          </div>
        </div>

        {/* Right: Reference Solution Button & Mobile Tabs */}
        <div className="flex items-center gap-2">
          {isSolutionUnlocked && (
            <Button
              size="sm"
              variant="outline"
              className="border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 text-xs hidden sm:flex"
              leftIcon={<Eye className="w-3.5 h-3.5" />}
              onClick={() => setIsSolutionModalOpen(true)}
            >
              Reference Solution
            </Button>
          )}

          {/* Mobile Tab Switcher */}
          <div className="flex md:hidden items-center bg-[#111827] p-0.5 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setActiveMobileTab('problem')}
              className={`p-1.5 rounded-md ${activeMobileTab === 'problem' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              title="Problem"
            >
              <BookOpen className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setActiveMobileTab('assistant')}
              className={`p-1.5 rounded-md ${activeMobileTab === 'assistant' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              title="AI Assistant"
            >
              <Bot className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setActiveMobileTab('code')}
              className={`p-1.5 rounded-md ${activeMobileTab === 'code' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              title="Code Editor"
            >
              <Code2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Three-Panel Layout (Desktop) / Tab Content (Mobile) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Panel 1: Problem Statement */}
        <div
          className={`w-full md:w-3/12 lg:w-[28%] h-full shrink-0 ${
            activeMobileTab === 'problem' ? 'block' : 'hidden md:block'
          }`}
        >
          <ProblemPanel problem={problem} />
        </div>

        {/* Panel 2: AI Reasoning Assistant */}
        <div
          className={`w-full md:w-4/12 lg:w-[36%] h-full shrink-0 ${
            activeMobileTab === 'assistant' ? 'block' : 'hidden md:block'
          }`}
        >
          <AssistantPanel
            messages={messages}
            currentPhase={session.currentPhase || 'reasoning'}
            reasoningPassed={isReasoningPassed}
            pseudocodePassed={isPseudocodePassed}
            reasoningScore={session.reasoningScore}
            onSendMessage={handleSendMessage}
            isSending={isSendingMessage}
            onFocusEditor={() => setActiveMobileTab('code')}
          />
        </div>

        {/* Panel 3: Monaco Code Editor */}
        <div
          className={`w-full md:w-5/12 lg:w-[36%] h-full shrink-0 ${
            activeMobileTab === 'code' ? 'block' : 'hidden md:block'
          }`}
        >
          <CodePanel
            problem={problem}
            reasoningPassed={isEditorUnlocked}
            solutionUnlocked={isSolutionUnlocked}
            code={currentCode}
            language={currentLanguage}
            onCodeChange={setCurrentCode}
            onLanguageChange={handleLanguageChange}
            onRunCode={handleRunCode}
            onSubmitCode={handleSubmitCode}
            onResetCode={handleResetCode}
            onSaveCode={handleSaveCode}
            onOpenSolutionModal={() => setIsSolutionModalOpen(true)}
            isRunning={isRunningCode}
            isSubmitting={isSubmittingCode}
            isSaving={isSavingCode}
            runResults={runResults}
          />
        </div>
      </div>

      {/* Reference Solution Modal */}
      {isSolutionUnlocked && (
        <ReferenceSolutionModal
          isOpen={isSolutionModalOpen}
          sessionId={session.id}
          onClose={() => setIsSolutionModalOpen(false)}
        />
      )}
    </div>
  );
};
