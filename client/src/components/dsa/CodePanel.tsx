import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { SupportedLanguage, DsaProblemPublic } from '../../types/dsa';
import {
  Lock,
  Play,
  RotateCcw,
  CheckCircle2,
  Eye,
  Terminal,
  Code2,
  Save,
  CheckSquare,
  ChevronUp,
  ChevronDown,
  Check,
  X,
  Sparkles,
  Copy,
  AlertTriangle,
} from 'lucide-react';

interface CodePanelProps {
  problem?: DsaProblemPublic;
  reasoningPassed: boolean;
  solutionUnlocked: boolean;
  code: string;
  language: SupportedLanguage;
  onCodeChange: (newCode: string) => void;
  onLanguageChange: (newLanguage: SupportedLanguage) => void;
  onRunCode: () => Promise<void>;
  onSubmitCode: () => Promise<void>;
  onResetCode: () => void;
  onSaveCode: () => Promise<void>;
  onOpenSolutionModal: () => void;
  isRunning: boolean;
  isSubmitting: boolean;
  isSaving: boolean;
  runResults: any | null;
}

export const CodePanel: React.FC<CodePanelProps> = ({
  problem,
  reasoningPassed,
  solutionUnlocked,
  code,
  language,
  onCodeChange,
  onLanguageChange,
  onRunCode,
  onSubmitCode,
  onResetCode,
  onSaveCode,
  onOpenSolutionModal,
  isRunning,
  isSubmitting,
  isSaving,
  runResults,
}) => {
  // Tabs: 'testcase' (input preview) or 'result' (execution output)
  const [activeBottomTab, setActiveBottomTab] = useState<'testcase' | 'result'>('testcase');
  const [selectedExampleIndex, setSelectedExampleIndex] = useState(0);
  const [selectedResultIndex, setSelectedResultIndex] = useState(0);
  const [isBottomPanelCollapsed, setIsBottomPanelCollapsed] = useState(false);
  const [hasCopiedError, setHasCopiedError] = useState(false);

  // Automatically switch to 'result' tab when execution begins or results arrive
  useEffect(() => {
    if (isRunning || isSubmitting) {
      setActiveBottomTab('result');
      setIsBottomPanelCollapsed(false);
    }
  }, [isRunning, isSubmitting]);

  useEffect(() => {
    if (runResults) {
      setActiveBottomTab('result');
      setIsBottomPanelCollapsed(false);
      setSelectedResultIndex(0);
    }
  }, [runResults]);

  const handleCopyError = (text: string) => {
    navigator.clipboard.writeText(text);
    setHasCopiedError(true);
    setTimeout(() => setHasCopiedError(false), 2000);
  };

  // Map language to Monaco language identifier
  const monacoLanguageMap: Record<SupportedLanguage, string> = {
    cpp: 'cpp',
    java: 'java',
    python: 'python',
    javascript: 'javascript',
  };

  const getTerminalCommand = (lang: SupportedLanguage) => {
    switch (lang) {
      case 'cpp':
        return 'g++ -O3 -Wall -Wextra solution.cpp -o solution && ./solution';
      case 'python':
        return 'python3 solution.py';
      case 'java':
        return 'javac Solution.java && java Main';
      case 'javascript':
        return 'node solution.js';
      default:
        return 'run solution';
    }
  };

  const examples = problem?.examples || [];

  return (
    <div className="h-full flex flex-col bg-[#090D1A] relative">
      {/* Editor Header Toolbar */}
      <div className="bg-[#0F172A] border-b border-[#1E293B] shrink-0">
        <div className="h-11 px-3 flex items-center justify-between gap-2">
          {/* Left: icon + title + language dropdown */}
          <div className="flex items-center gap-2 min-w-0">
            <Code2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="text-xs font-bold text-white uppercase tracking-wider hidden lg:block shrink-0">
              Code
            </span>

            {/* Language Selector */}
            <select
              value={language}
              disabled={!reasoningPassed}
              onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
              className="px-2 py-1 rounded-lg bg-[#0B1020] border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-50 max-w-[140px]"
            >
              <option value="cpp">C++ (GCC 9.2)</option>
              <option value="java">Java (OpenJDK)</option>
              <option value="python">Python 3.8</option>
              <option value="javascript">JavaScript</option>
            </select>
          </div>

          {/* Right: icon-only utility buttons + action buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {solutionUnlocked && (
              <button
                type="button"
                onClick={onOpenSolutionModal}
                className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/30 transition-colors text-xs flex items-center gap-1"
                title="View Reference Solution"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden xl:inline text-[11px]">Solution</span>
              </button>
            )}

            {reasoningPassed && (
              <>
                {/* Reset — icon only */}
                <button
                  type="button"
                  onClick={onResetCode}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Reset code to starter template"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                {/* Save — icon only */}
                <button
                  type="button"
                  onClick={onSaveCode}
                  disabled={isSaving}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-50"
                  title={isSaving ? 'Saving...' : 'Save'}
                >
                  <Save className="w-3.5 h-3.5" />
                </button>

                {/* Divider */}
                <div className="w-px h-5 bg-slate-700 mx-0.5" />

                {/* Run Code */}
                <button
                  type="button"
                  onClick={onRunCode}
                  disabled={isRunning || isSubmitting}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-medium transition-colors disabled:opacity-60 border border-slate-600 hover:border-slate-500"
                  title="Run code against test cases"
                >
                  <Play className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isRunning ? 'Running...' : 'Run'}</span>
                </button>

                {/* Submit Solution */}
                <button
                  type="button"
                  onClick={onSubmitCode}
                  disabled={isSubmitting || isRunning}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors disabled:opacity-60 shadow-md shadow-emerald-600/20"
                  title="Submit solution for final evaluation"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Submitting...' : 'Submit'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Workspace Area (Monaco Editor + Bottom Testcase / Results Drawer) */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {/* Monaco Editor Container */}
        <div className="flex-1 relative min-h-0">
          <Editor
            height="100%"
            language={monacoLanguageMap[language]}
            theme="vs-dark"
            value={code}
            onChange={(val) => onCodeChange(val || '')}
            options={{
              readOnly: !reasoningPassed,
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: "'Fira Code', 'Courier New', monospace",
              tabSize: 4,
              insertSpaces: true,
              scrollBeyondLastLine: false,
              automaticLayout: true,
              lineNumbers: 'on',
              padding: { top: 12, bottom: 12 },
              wordWrap: 'on',
            }}
          />

          {/* Locked State Overlay */}
          {!reasoningPassed && (
            <div className="absolute inset-0 bg-[#0B1020]/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20 animate-fade-in">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-4 shadow-xl shadow-amber-500/10">
                <Lock className="w-7 h-7" />
              </div>

              <h3 className="text-lg font-extrabold text-white mb-2">
                Code Editor Locked
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed mb-4">
                Complete the problem understanding and reasoning assessment in the <strong>AI Assistant Panel</strong> to unlock the coding environment.
              </p>

              <div className="p-3.5 rounded-xl bg-[#111827] border border-[#1E293B] text-left text-xs max-w-sm w-full space-y-1.5 text-slate-400">
                <p className="font-bold text-white text-[11px] uppercase tracking-wider mb-1">
                  Required Demonstrations:
                </p>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  <span>Problem understanding & constraints</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  <span>Algorithm choice & justification</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  <span>Step-by-step logic & edge cases</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  <span>Big-O Time & Space Complexity analysis</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* LeetCode-Style Persistent Bottom Test Panel */}
        {reasoningPassed && (
          <div className="bg-[#0E1526] border-t border-[#1E293B] flex flex-col shrink-0 shadow-2xl transition-all duration-200">
            {/* Header Tabs: ☑ Testcase | >_ Test Result */}
            <div className="px-3 py-2 bg-[#121B30] border-b border-[#1E293B] flex items-center justify-between text-xs select-none">
              <div className="flex items-center gap-2">
                {/* Tab 1: Testcase */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveBottomTab('testcase');
                    setIsBottomPanelCollapsed(false);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium text-xs transition-colors ${
                    activeBottomTab === 'testcase' && !isBottomPanelCollapsed
                      ? 'bg-slate-700/80 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Testcase</span>
                </button>

                <span className="text-slate-600">|</span>

                {/* Tab 2: Test Result */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveBottomTab('result');
                    setIsBottomPanelCollapsed(false);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium text-xs transition-colors ${
                    activeBottomTab === 'result' && !isBottomPanelCollapsed
                      ? 'bg-slate-700/80 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Test Result</span>
                  {runResults && (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        runResults.allPassed ? 'bg-emerald-400' : 'bg-rose-400'
                      }`}
                    />
                  )}
                </button>
              </div>

              {/* Right: Expand / Collapse Toggle Button */}
              <button
                type="button"
                onClick={() => setIsBottomPanelCollapsed(!isBottomPanelCollapsed)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title={isBottomPanelCollapsed ? 'Expand Test Panel' : 'Collapse Test Panel'}
              >
                {isBottomPanelCollapsed ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Panel Body (Collapsible) */}
            {!isBottomPanelCollapsed && (
              <div className="h-72 p-4 overflow-y-auto text-xs font-mono space-y-3">
                {/* VIEW 1: Testcase Tab (Inputs Preview) */}
                {activeBottomTab === 'testcase' && (
                  <div className="space-y-3">
                    {/* Test Case Selector Pills */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {examples.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedExampleIndex(idx)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                            selectedExampleIndex === idx
                              ? 'bg-slate-700 text-white font-semibold shadow'
                              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                          }`}
                        >
                          Case {idx + 1}
                        </button>
                      ))}
                    </div>

                    {/* Selected Example Details */}
                    {examples[selectedExampleIndex] ? (
                      <div className="space-y-3 font-sans">
                        {/* Input Box */}
                        <div>
                          <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                            Input
                          </span>
                          <div className="p-3 rounded-xl bg-[#0B1020] border border-slate-800 text-slate-200 font-mono text-xs overflow-x-auto">
                            {examples[selectedExampleIndex].input}
                          </div>
                        </div>

                        {/* Expected Output Box */}
                        <div>
                          <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                            Expected Output
                          </span>
                          <div className="p-3 rounded-xl bg-[#0B1020] border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto">
                            {examples[selectedExampleIndex].output}
                          </div>
                        </div>

                        {/* Explanation if present */}
                        {examples[selectedExampleIndex].explanation && (
                          <div>
                            <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                              Explanation
                            </span>
                            <div className="p-2.5 rounded-xl bg-[#0B1020]/60 border border-slate-800/60 text-slate-400 text-xs">
                              {examples[selectedExampleIndex].explanation}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-slate-400 font-sans">No test cases configured.</p>
                    )}
                  </div>
                )}

                {/* VIEW 2: Test Result Tab */}
                {activeBottomTab === 'result' && (
                  <div>
                    {/* State A: Running / Loading */}
                    {(isRunning || isSubmitting) && (
                      <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-3">
                        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                        <p className="text-xs font-mono">
                          Executing candidate code against Judge0 isolated sandbox...
                        </p>
                      </div>
                    )}

                    {/* State B: No runs yet */}
                    {!isRunning && !isSubmitting && !runResults && (
                      <div className="py-12 flex flex-col items-center justify-center text-slate-400 text-xs space-y-2 font-sans">
                        <Terminal className="w-8 h-8 text-slate-600 mb-1" />
                        <p className="font-semibold text-slate-300">You need to run your code first.</p>
                        <p className="text-slate-500 text-[11px]">
                          Click <strong className="text-slate-300">Run</strong> to execute against public & hidden test cases or <strong className="text-slate-300">Submit</strong> for final evaluation.
                        </p>
                      </div>
                    )}

                    {/* State C: Execution Results Available */}
                    {!isRunning && !isSubmitting && runResults && (
                      <div className="space-y-3">
                        {/* Summary Header (LeetCode exact style) */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                          <div className="flex items-center gap-3 flex-wrap">
                            {/* Big Verdict Label */}
                            <span
                              className={`text-base sm:text-lg font-bold font-sans ${
                                runResults.verdict === 'ACCEPTED'
                                  ? 'text-emerald-400'
                                  : runResults.verdict === 'COMPILATION_ERROR'
                                  ? 'text-amber-400'
                                  : runResults.verdict === 'TIME_LIMIT_EXCEEDED'
                                  ? 'text-orange-400'
                                  : 'text-rose-400'
                              }`}
                            >
                              {runResults.verdict === 'ACCEPTED'
                                ? 'Accepted'
                                : runResults.verdict === 'COMPILATION_ERROR'
                                ? 'Compile Error'
                                : runResults.verdict === 'WRONG_ANSWER'
                                ? 'Wrong Answer'
                                : runResults.verdict === 'TIME_LIMIT_EXCEEDED'
                                ? 'Time Limit Exceeded'
                                : runResults.verdict === 'RUNTIME_ERROR'
                                ? 'Runtime Error'
                                : runResults.verdict?.replace('_', ' ')}
                            </span>

                            {/* Pass Count (only if compilation succeeded) */}
                            {runResults.verdict !== 'COMPILATION_ERROR' && (
                              <span className="text-xs text-slate-400 font-mono">
                                {runResults.passedCount} / {runResults.totalCount} testcases passed
                              </span>
                            )}

                            {/* Runtime metric */}
                            {runResults.executionTimeMs !== undefined && runResults.verdict !== 'COMPILATION_ERROR' && (
                              <span className="text-xs text-slate-400 font-mono">
                                Runtime: <strong className="text-slate-200">{runResults.executionTimeMs} ms</strong>
                              </span>
                            )}

                            {/* Memory metric */}
                            {runResults.memoryUsedKb && runResults.verdict !== 'COMPILATION_ERROR' ? (
                              <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                                Memory: <strong className="text-slate-200">{Math.round((runResults.memoryUsedKb / 1024) * 10) / 10} MB</strong>
                              </span>
                            ) : null}
                          </div>

                          {/* LeetCode-style View Solution button if unlocked */}
                          {solutionUnlocked && (
                            <button
                              type="button"
                              onClick={onOpenSolutionModal}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-semibold transition-colors shrink-0"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>View Solution</span>
                            </button>
                          )}
                        </div>

                        {/* CASE 1: COMPILATION ERROR -> DEDICATED TERMINAL WINDOW */}
                        {runResults.verdict === 'COMPILATION_ERROR' && (
                          <div className="space-y-2">
                            <div className="rounded-xl overflow-hidden border border-rose-800/50 bg-[#080B11] shadow-2xl font-mono text-xs">
                              {/* Terminal Header Bar */}
                              <div className="bg-[#101622] px-3.5 py-2 flex items-center justify-between border-b border-slate-800 text-[11px] text-slate-400 select-none">
                                <div className="flex items-center gap-2">
                                  {/* macOS/Linux Terminal Dots */}
                                  <div className="flex items-center gap-1.5 mr-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                                  </div>
                                  <Terminal className="w-3.5 h-3.5 text-rose-400" />
                                  <span className="font-sans font-semibold text-slate-300">
                                    Compiler Diagnostic Terminal Output
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleCopyError(runResults.compilerError || '')}
                                  className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                                  title="Copy compiler output"
                                >
                                  {hasCopiedError ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-400" />
                                      <span className="text-emerald-400">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {/* Terminal Output */}
                              <div className="p-3.5 max-h-56 overflow-y-auto overflow-x-auto text-slate-200 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap select-text">
                                <div className="text-slate-500 mb-2 select-none">
                                  $ {getTerminalCommand(language)}
                                </div>
                                <div className="text-rose-300 font-mono">
                                  {runResults.compilerError || 'Compilation failed.'}
                                </div>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-400 font-sans italic">
                              Tip: Review the error message above to locate syntax errors, missing declarations, or mismatched types.
                            </p>
                          </div>
                        )}

                        {/* CASE 2: NON-COMPILATION-ERROR (WRONG ANSWER, RUNTIME ERROR, ACCEPTED) */}
                        {runResults.verdict !== 'COMPILATION_ERROR' && (
                          <>
                            {/* Test Case Selection Pills (Case 1, Case 2...) */}
                            {runResults.results && runResults.results.length > 0 && (
                              <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
                                {runResults.results.map((res: any, idx: number) => {
                                  const isSelected = selectedResultIndex === idx;
                                  return (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => setSelectedResultIndex(idx)}
                                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                                        isSelected
                                          ? 'bg-slate-700 text-white font-semibold shadow'
                                          : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                                      }`}
                                    >
                                      {res.passed ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                                      ) : (
                                        <X className="w-3.5 h-3.5 text-rose-400 stroke-[3]" />
                                      )}
                                      <span>Case {idx + 1}</span>
                                      {res.isHidden && (
                                        <span className="text-[10px] text-slate-400 font-sans">(Hidden)</span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Selected Test Case Detail */}
                            {runResults.results && runResults.results[selectedResultIndex] && (
                              (() => {
                                const cur = runResults.results[selectedResultIndex];

                                if (cur.isHidden) {
                                  return (
                                    <div className="p-4 rounded-xl bg-[#0B1020] border border-slate-800 text-slate-400 text-xs font-sans">
                                      <p className="italic">
                                        🔒 Hidden test case used for correctness verification.
                                      </p>
                                      <div className="mt-2 text-cyan-300 font-mono text-xs">
                                        Status: {cur.passed ? 'Passed (Hidden Case)' : 'Failed (Hidden Case)'}
                                      </div>
                                    </div>
                                  );
                                }

                                const hasRuntimeCrash = cur.verdict === 'RUNTIME_ERROR' || !!cur.error;

                                return (
                                  <div className="space-y-3 font-sans">
                                    {/* Runtime Crash Terminal Output if this testcase crashed */}
                                    {hasRuntimeCrash && (
                                      <div className="rounded-xl overflow-hidden border border-rose-800/50 bg-[#080B11] shadow-xl font-mono text-xs">
                                        <div className="bg-[#101622] px-3.5 py-1.5 flex items-center justify-between border-b border-slate-800 text-[11px] text-slate-400 select-none">
                                          <div className="flex items-center gap-2">
                                            <div className="flex items-center gap-1.5 mr-1">
                                              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                                              <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                                              <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                                            </div>
                                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                                            <span className="font-sans font-semibold text-slate-300">
                                              Runtime Crash / Terminal Trace
                                            </span>
                                          </div>

                                          <button
                                            type="button"
                                            onClick={() => handleCopyError(cur.error || cur.stderr || '')}
                                            className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                                          >
                                            <Copy className="w-3 h-3" />
                                            <span>Copy</span>
                                          </button>
                                        </div>

                                        <div className="p-3 text-rose-300 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap overflow-x-auto">
                                          <div className="text-slate-500 mb-1 select-none">
                                            $ {getTerminalCommand(language)}
                                          </div>
                                          {cur.error || cur.stderr || 'Runtime error occurred during execution.'}
                                        </div>
                                      </div>
                                    )}

                                    {/* Input Box */}
                                    {cur.input && (
                                      <div>
                                        <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                                          Input
                                        </span>
                                        <div className="p-3 rounded-xl bg-[#0B1020] border border-slate-800 text-slate-200 font-mono text-xs overflow-x-auto">
                                          {cur.input}
                                        </div>
                                      </div>
                                    )}

                                    {/* Output Box */}
                                    <div>
                                      <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                                        Output
                                      </span>
                                      <div
                                        className={`p-3 rounded-xl bg-[#0B1020] border font-mono text-xs overflow-x-auto ${
                                          cur.passed
                                            ? 'border-slate-800 text-slate-200'
                                            : 'border-rose-900/60 text-rose-300'
                                        }`}
                                      >
                                        {cur.actualOutput || (cur.passed ? '' : 'None / Empty')}
                                      </div>
                                    </div>

                                    {/* Expected Box */}
                                    <div>
                                      <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                                        Expected
                                      </span>
                                      <div className="p-3 rounded-xl bg-[#0B1020] border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto">
                                        {cur.expectedOutput}
                                      </div>
                                    </div>

                                    {/* Console Stdout (if candidate printed anything to terminal) */}
                                    {cur.stdout && cur.stdout !== cur.actualOutput && (
                                      <div>
                                        <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                                          Stdout (Console Terminal Output)
                                        </span>
                                        <div className="p-3 rounded-xl bg-[#080B11] border border-slate-800 text-cyan-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                                          {cur.stdout}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })()
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
