import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  Play,
  Send,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Sparkles,
  Building2,
  Code2,
  Copy,
  Check,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import {
  practiceService,
  PracticeProblem,
  CodeRunSummary,
  UserProblemProgress,
} from '../../services/practiceService';

export const ProblemWorkspacePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [problem, setProblem] = useState<PracticeProblem | null>(null);
  const [userProgress, setUserProgress] = useState<UserProblemProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Editor states
  const [language, setLanguage] = useState<'javascript' | 'typescript' | 'python' | 'java' | 'cpp'>('javascript');
  const [code, setCode] = useState<string>('');
  const [codeByLang, setCodeByLang] = useState<Record<string, string>>({});

  // Hints progressive disclosure
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});

  // Execution states
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<CodeRunSummary | null>(null);
  const [submissionFeedback, setSubmissionFeedback] = useState<{
    isOpen: boolean;
    isPassed: boolean;
    passedCount: number;
    totalCount: number;
    runtimeMs: number;
  } | null>(null);

  // Active bottom tab
  const [activeTab, setActiveTab] = useState<'cases' | 'results' | 'console'>('cases');
  const [selectedCaseIndex, setSelectedCaseIndex] = useState(0);

  // Copy feedback
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;

    const loadData = async () => {
      try {
        setIsLoading(true);
        const res = await practiceService.getProblem(slug);
        setProblem(res.problem);
        setUserProgress(res.userProgress);

        // Initialize code
        const initialCode =
          res.userProgress?.lastCode ||
          res.problem.starterTemplates[language] ||
          res.problem.starterTemplates.javascript ||
          '';

        setCode(initialCode);
        setCodeByLang({
          [language]: initialCode,
        });
      } catch (err) {
        console.error('Failed to load problem:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [slug]);

  // Handle language switch
  const handleLanguageChange = (newLang: 'javascript' | 'typescript' | 'python' | 'java' | 'cpp') => {
    // Save current code
    const updated = { ...codeByLang, [language]: code };
    setCodeByLang(updated);
    setLanguage(newLang);

    // Load code for new language or default starter
    if (updated[newLang]) {
      setCode(updated[newLang]);
    } else if (problem?.starterTemplates?.[newLang]) {
      setCode(problem.starterTemplates[newLang]);
    }
  };

  // Reset code to starter template
  const handleResetCode = () => {
    if (!problem) return;
    const starter = problem.starterTemplates[language] || '';
    setCode(starter);
    setCodeByLang({ ...codeByLang, [language]: starter });
  };

  // Run sample test cases
  const handleRunCode = async () => {
    if (!slug || !code) return;
    try {
      setIsRunning(true);
      setActiveTab('results');
      const result = await practiceService.runTests(slug, language, code);
      setRunResult(result);
    } catch (err: any) {
      console.error('Run code error:', err);
    } finally {
      setIsRunning(false);
    }
  };

  // Submit solution
  const handleSubmitCode = async () => {
    if (!slug || !code) return;
    try {
      setIsSubmitting(true);
      setActiveTab('results');
      const res = await practiceService.submitSolution(slug, language, code);
      setRunResult(res.runResult);

      setSubmissionFeedback({
        isOpen: true,
        isPassed: res.isPassed,
        passedCount: res.runResult.passedCount,
        totalCount: res.runResult.totalCount,
        runtimeMs: res.submission.runtimeMs,
      });

      if (res.isPassed) {
        setUserProgress((prev) => ({
          ...(prev || { userId: '', problemId: slug }),
          status: 'SOLVED',
          lastCode: code,
          lastLanguage: language,
        }));
      }
    } catch (err) {
      console.error('Submit error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Copy code
  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getDifficultyColor = (diff?: string) => {
    switch (diff) {
      case 'Easy':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'Medium':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'Hard':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0E1A] flex items-center justify-center text-slate-300">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm">Loading problem workspace...</p>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-[#0A0E1A] flex flex-col items-center justify-center text-slate-300 space-y-4">
        <p className="text-lg font-semibold text-rose-400">Problem not found</p>
        <Button onClick={() => navigate('/practice')}>Back to Coding Practice</Button>
      </div>
    );
  }

  const sampleCases = problem.exampleTestCases || [];

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-200 flex flex-col h-screen overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 border-b border-[#1E293B] bg-[#0E1526] px-4 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/practice')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Problems</span>
          </button>

          <div className="h-4 w-px bg-slate-800" />

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-500">#{problem.leetcodeId}</span>
            <h1 className="text-sm font-bold text-white truncate max-w-xs sm:max-w-md">
              {problem.title}
            </h1>
            <span className={`text-[11px] px-2 py-0.5 rounded font-semibold border ${getDifficultyColor(problem.difficulty)}`}>
              {problem.difficulty}
            </span>
            {userProgress?.status === 'SOLVED' && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" /> Solved
              </span>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value as any)}
            className="text-xs bg-[#0B1020] border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python 3</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>

          <Button
            size="sm"
            variant="outline"
            onClick={handleResetCode}
            title="Reset to starter code"
            className="text-xs px-2.5 border-slate-700 hover:bg-slate-800 text-slate-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleRunCode}
            disabled={isRunning || isSubmitting}
            className="text-xs px-3 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10 flex items-center gap-1.5"
          >
            <Play className={`w-3.5 h-3.5 ${isRunning ? 'animate-pulse' : ''}`} />
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </Button>

          <Button
            size="sm"
            onClick={handleSubmitCode}
            disabled={isRunning || isSubmitting}
            className="text-xs px-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-700/20"
          >
            <Send className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-pulse' : ''}`} />
            <span>{isSubmitting ? 'Submitting...' : 'Submit'}</span>
          </Button>
        </div>
      </header>

      {/* Main Split Body */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Pane: Problem Description & Hints */}
        <div className="w-full md:w-1/2 border-r border-[#1E293B] flex flex-col overflow-y-auto bg-[#0A0E1A] p-6 space-y-6">
          {/* Header Info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
                {problem.category}
              </span>
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Building2 className="w-3 h-3 text-slate-500" />
                <span>Companies: {problem.companies.join(', ')}</span>
              </div>
            </div>
            <h2 className="text-xl font-bold text-white">{problem.title}</h2>
          </div>

          {/* Problem Statement */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">01 Problem Statement</h3>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-[#0E1526] p-4 rounded-xl border border-[#1E293B]">
              {problem.description}
            </p>
          </div>

          {/* Example Test Cases */}
          {sampleCases.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">02 Example Test Cases</h3>
              <div className="space-y-3">
                {sampleCases.map((ex, idx) => (
                  <div key={idx} className="bg-[#0E1526] p-4 rounded-xl border border-[#1E293B] space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between text-slate-400 text-[11px] font-sans font-semibold">
                      <span>Example {idx + 1}</span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-slate-300">
                        <strong className="text-slate-500 font-sans">Input: </strong>
                        <span className="text-cyan-300">{ex.input}</span>
                      </p>
                      <p className="text-slate-300">
                        <strong className="text-slate-500 font-sans">Output: </strong>
                        <span className="text-emerald-300">{ex.output}</span>
                      </p>
                      {ex.explanation && (
                        <p className="text-slate-400 font-sans pt-1 text-[11px]">
                          <strong className="text-slate-500">Explanation: </strong>
                          {ex.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Special / Boundary Cases */}
          {problem.specialTestCases && problem.specialTestCases.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">03 Special Edge Cases</h3>
              <div className="bg-amber-500/5 border border-amber-500/20 p-4 rounded-xl space-y-1.5 text-xs text-amber-300/90 font-mono">
                {problem.specialTestCases.map((stc, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{stc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Constraints */}
          {problem.constraints && problem.constraints.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">04 Constraints</h3>
              <ul className="bg-[#0E1526] p-4 rounded-xl border border-[#1E293B] space-y-1 text-xs font-mono text-slate-300">
                {problem.constraints.map((c, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-cyan-400">•</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Progressive Hints */}
          {problem.hints && problem.hints.length > 0 && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                05 Conceptual Hints (Progressive)
              </h3>
              <div className="space-y-2">
                {problem.hints.map((hint, idx) => {
                  const isRevealed = revealedHints[idx];
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3 text-xs transition-all"
                    >
                      {isRevealed ? (
                        <div className="space-y-1 text-indigo-200">
                          <span className="font-semibold text-indigo-400">Hint {idx + 1}: </span>
                          <span>{hint}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => setRevealedHints({ ...revealedHints, [idx]: true })}
                          className="w-full flex items-center justify-between text-indigo-400 hover:text-indigo-300 font-medium py-0.5"
                        >
                          <span className="flex items-center gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            Click to reveal Hint {idx + 1}
                          </span>
                          <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-800 px-2 py-0.5 rounded">
                            Reveal
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Pane: Code Editor & Console Output */}
        <div className="w-full md:w-1/2 flex flex-col bg-[#070A12] h-full overflow-hidden">
          {/* Editor Header */}
          <div className="px-4 py-2 border-b border-[#1E293B] bg-[#0A0E1A] flex items-center justify-between text-xs text-slate-400 shrink-0">
            <span className="flex items-center gap-2 font-mono text-cyan-400">
              <Code2 className="w-3.5 h-3.5" />
              solution.{language === 'python' ? 'py' : language === 'cpp' ? 'cpp' : language === 'java' ? 'java' : 'ts'}
            </span>
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Code Textarea with line numbers */}
          <div className="flex-1 relative flex overflow-hidden">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="flex-1 bg-transparent p-4 font-mono text-xs text-slate-100 resize-none focus:outline-none leading-relaxed selection:bg-indigo-500/30 whitespace-pre"
              placeholder="// Write your solution here..."
            />
          </div>

          {/* Bottom Console Panel */}
          <div className="h-64 border-t border-[#1E293B] bg-[#0A0E1A] flex flex-col shrink-0">
            {/* Console Tab Header */}
            <div className="flex items-center justify-between border-b border-[#1E293B] px-4 bg-[#0E1526]">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveTab('cases')}
                  className={`text-xs px-3 py-2 font-semibold border-b-2 transition-all ${
                    activeTab === 'cases'
                      ? 'border-cyan-400 text-cyan-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Testcases
                </button>
                <button
                  onClick={() => setActiveTab('results')}
                  className={`text-xs px-3 py-2 font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                    activeTab === 'results'
                      ? 'border-indigo-400 text-indigo-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Results
                  {runResult && (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        runResult.allPassed ? 'bg-emerald-400' : 'bg-rose-400'
                      }`}
                    />
                  )}
                </button>
              </div>

              {runResult && (
                <div className="text-[11px] text-slate-400 flex items-center gap-2">
                  <span className="font-mono text-slate-300">
                    Passed: {runResult.passedCount} / {runResult.totalCount}
                  </span>
                </div>
              )}
            </div>

            {/* Console Body */}
            <div className="flex-1 overflow-y-auto p-4 font-mono text-xs">
              {activeTab === 'cases' && (
                <div className="space-y-3">
                  {/* Case Tabs */}
                  <div className="flex items-center gap-2">
                    {sampleCases.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedCaseIndex(idx)}
                        className={`text-xs px-3 py-1 rounded-lg border font-medium transition-all ${
                          selectedCaseIndex === idx
                            ? 'bg-slate-700 text-white border-slate-600'
                            : 'bg-[#0E1526] text-slate-400 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        Case {idx + 1}
                      </button>
                    ))}
                  </div>

                  {sampleCases[selectedCaseIndex] && (
                    <div className="space-y-3 pt-1">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 font-sans">Input</span>
                        <div className="p-2.5 rounded-lg bg-[#0E1526] border border-slate-800 text-cyan-300 mt-1">
                          {sampleCases[selectedCaseIndex].input}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 font-sans">Expected Output</span>
                        <div className="p-2.5 rounded-lg bg-[#0E1526] border border-slate-800 text-emerald-300 mt-1">
                          {sampleCases[selectedCaseIndex].output}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'results' && (
                <div>
                  {!runResult ? (
                    <div className="text-center py-8 text-slate-500 font-sans text-xs">
                      Run your code or submit to view testcase results here.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <div className="flex items-center gap-2">
                          {runResult.allPassed ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold font-sans">
                              <CheckCircle2 className="w-4 h-4" />
                              Accepted ({runResult.passedCount}/{runResult.totalCount} passed)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-bold font-sans">
                              <XCircle className="w-4 h-4" />
                              Wrong Answer ({runResult.passedCount}/{runResult.totalCount} passed)
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Test case results */}
                      <div className="space-y-2">
                        {runResult.results.map((r, idx) => (
                          <div
                            key={idx}
                            className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                              r.passed
                                ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-200'
                                : 'bg-rose-500/5 border-rose-500/20 text-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold flex items-center gap-1.5 font-sans">
                                {r.passed ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                                )}
                                Testcase #{idx + 1}
                              </span>
                              <span className="text-[11px] text-slate-500">{r.executionTimeMs} ms</span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                              <div>
                                <span className="text-slate-500 font-sans">Expected: </span>
                                <span className="text-emerald-300 font-mono">{r.expectedOutput}</span>
                              </div>
                              <div>
                                <span className="text-slate-500 font-sans">Your Output: </span>
                                <span className={r.passed ? 'text-emerald-300 font-mono' : 'text-rose-400 font-mono'}>
                                  {r.actualOutput}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Submission Feedback Modal */}
      {submissionFeedback?.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-6 max-w-md w-full text-center space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            {submissionFeedback.isPassed ? (
              <>
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white">Solution Accepted!</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Congratulations! You solved <strong className="text-white">#{problem.leetcodeId} {problem.title}</strong> and passed all testcases.
                </p>
                <div className="grid grid-cols-2 gap-3 py-2 text-xs">
                  <div className="p-3 rounded-lg bg-[#0B1020] border border-slate-800">
                    <span className="text-slate-500">Test Cases</span>
                    <p className="text-base font-bold text-emerald-400">
                      {submissionFeedback.passedCount} / {submissionFeedback.totalCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B1020] border border-slate-800">
                    <span className="text-slate-500">Runtime</span>
                    <p className="text-base font-bold text-cyan-400">{submissionFeedback.runtimeMs} ms</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1 text-xs"
                    onClick={() => setSubmissionFeedback(null)}
                  >
                    Keep Practicing
                  </Button>
                  <Button
                    className="flex-1 text-xs bg-indigo-600 hover:bg-indigo-500"
                    onClick={() => navigate('/practice')}
                  >
                    Next Problem
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="w-14 h-14 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto">
                  <XCircle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white">Tests Failed</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Your code passed {submissionFeedback.passedCount} of {submissionFeedback.totalCount} testcases.
                  Check the results console to inspect failing test cases and constraints.
                </p>
                <Button
                  className="w-full text-xs"
                  onClick={() => setSubmissionFeedback(null)}
                >
                  Review Code & Try Again
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
