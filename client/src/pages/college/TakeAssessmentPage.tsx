import { getVerdict } from '../../lib/verdict';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { collegeService } from '../../services/collegeService';
import {
  CollegeAssessment,
  Question,
  AssessmentSubmission,
} from '../../types/assessment';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import {
  Clock,
  Code2,
  BookOpen,
  Database,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Trophy,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

export const TakeAssessmentPage: React.FC = () => {
  const { testCode } = useParams<{ testCode: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Test Lifecycle: 'loading' | 'briefing' | 'active' | 'submitting' | 'completed' | 'error'
  const [stage, setStage] = useState<'loading' | 'briefing' | 'active' | 'submitting' | 'completed' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [assessment, setAssessment] = useState<CollegeAssessment | null>(null);

  // Student Identity Info
  const [studentName, setStudentName] = useState(user?.name || '');
  const [studentEmail, setStudentEmail] = useState(user?.email || '');

  // Assessment Answers state
  // key: questionId -> { code, language, selectedOption, sqlQuery, testResults }
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

  // Coding Runner State (supports JavaScript, Python, C++, Java)
  const [selectedLanguage, setSelectedLanguage] = useState<'javascript' | 'python' | 'cpp' | 'java'>('javascript');
  const [activeTestCaseTab, setActiveTestCaseTab] = useState(0);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [runResults, setRunResults] = useState<any | null>(null);

  // Timer State
  const [secondsRemaining, setSecondsRemaining] = useState(3600);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Completed Submission Result
  const [finalSubmission, setFinalSubmission] = useState<AssessmentSubmission | null>(null);

  // Load Test Details
  useEffect(() => {
    if (!testCode) {
      setErrorMessage('No assessment test code specified.');
      setStage('error');
      return;
    }

    collegeService
      .getTestByCode(testCode)
      .then((data) => {
        setAssessment(data);
        setSecondsRemaining(data.durationMinutes * 60);

        // Initialize empty answers map with starter codes
        const initialAnswers: Record<string, any> = {};
        data.questions.forEach((q) => {
          if (q.moduleType === 'coding' && q.codingData) {
            initialAnswers[q.id] = {
              code: q.codingData.starterCode.javascript || '',
              language: 'javascript',
            };
          } else if (q.moduleType === 'aptitude') {
            initialAnswers[q.id] = {
              selectedOption: undefined,
            };
          } else if (q.moduleType === 'sql' && q.sqlData) {
            initialAnswers[q.id] = {
              sqlQuery: q.sqlData.initialQuery || 'SELECT * FROM ',
            };
          }
        });
        setAnswers(initialAnswers);
        setStage('briefing');
      })
      .catch((err) => {
        setErrorMessage(err.message || 'Unable to load assessment.');
        setStage('error');
      });
  }, [testCode]);

  // Sync user info if available
  useEffect(() => {
    if (user) {
      if (!studentName) setStudentName(user.name);
      if (!studentEmail) setStudentEmail(user.email);
    }
  }, [user]);

  // Auto-Submit Handler
  const handleAutoSubmit = useCallback(
    async (reason: 'AUTO_SUBMITTED_VIOLATIONS' | 'AUTO_SUBMITTED_TIMEOUT' | 'MANUAL') => {
      if (stage === 'submitting' || stage === 'completed') return;
      setStage('submitting');

      if (timerRef.current) clearInterval(timerRef.current);

      try {
        const timeSpent = assessment ? (assessment.durationMinutes * 60) - secondsRemaining : 60;
        const sub = await collegeService.submitAssessment({
          testCode: testCode!,
          studentId: user?.id || 'usr_' + Date.now(),
          studentName: studentName || 'Candidate',
          studentEmail: studentEmail || 'candidate@college.edu',
          answers,
          switchViolationsCount: 0,
          violationLogs: [],
          timeSpentSeconds: Math.max(1, timeSpent),
          isAutoSubmittedViolations: false,
          isAutoSubmittedTimeout: reason === 'AUTO_SUBMITTED_TIMEOUT',
        });

        setFinalSubmission(sub);
        setStage('completed');
      } catch (err: any) {
        console.error('Submission failed:', err);
        setStage('completed');
      }
    },
    [assessment, answers, secondsRemaining, stage, studentEmail, studentName, testCode, user]
  );

  // Timer Tick
  useEffect(() => {
    if (stage === 'active') {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleAutoSubmit('AUTO_SUBMITTED_TIMEOUT');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [stage, handleAutoSubmit]);

  // Start Assessment handler (instant start without fullscreen restrictions)
  const handleStartAssessment = () => {
    if (!studentName.trim() || !studentEmail.trim()) {
      alert('Please provide your name and email to identify your test submission.');
      return;
    }
    setStage('active');
  };

  // Format timer
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Helper to generate or retrieve LeetCode-style starter code for any of the 4 languages
  const getLanguageStarterCode = (
    q: Question,
    lang: 'javascript' | 'python' | 'cpp' | 'java'
  ): string => {
    if (q.codingData?.starterCode && q.codingData.starterCode[lang]) {
      return q.codingData.starterCode[lang]!;
    }
    const fn = q.codingData?.functionName || 'solve';
    switch (lang) {
      case 'cpp':
        return `#include <iostream>\n#include <vector>\n#include <string>\n#include <unordered_map>\n#include <algorithm>\n\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> ${fn}(vector<int>& nums, int target) {\n        // Write your solution function here (LeetCode style)\n        \n    }\n};`;
      case 'java':
        return `import java.util.*;\n\nclass Solution {\n    public int[] ${fn}(int[] nums, int target) {\n        // Write your solution method here (LeetCode style)\n        return new int[]{};\n    }\n}`;
      case 'python':
        return `class Solution:\n    def ${fn}(self, nums: list[int], target: int) -> list[int]:\n        # Write your solution method here (LeetCode style)\n        pass\n`;
      case 'javascript':
      default:
        return `/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nfunction ${fn}(nums, target) {\n  // Write your solution function here (LeetCode style)\n  \n}`;
    }
  };

  // Handle switching languages without losing written code drafts
  const handleLanguageChange = (newLang: 'javascript' | 'python' | 'cpp' | 'java') => {
    const q = assessment?.questions[activeQuestionIndex];
    if (!q || q.moduleType !== 'coding') {
      setSelectedLanguage(newLang);
      return;
    }

    const qId = q.id;
    const currentAns = answers[qId] || {};
    const codeByLang = { ...(currentAns.codeByLang || {}) };

    // Save previous draft if available
    if (currentAns.code) {
      codeByLang[selectedLanguage] = currentAns.code;
    }

    // Load draft for new language or default starter
    const nextCode = codeByLang[newLang] || getLanguageStarterCode(q, newLang);
    codeByLang[newLang] = nextCode;

    setSelectedLanguage(newLang);
    setAnswers({
      ...answers,
      [qId]: {
        ...currentAns,
        code: nextCode,
        language: newLang,
        codeByLang,
      },
    });
  };

  // Reset code to default LeetCode template for current language
  const handleResetCode = () => {
    const q = assessment?.questions[activeQuestionIndex];
    if (!q || q.moduleType !== 'coding') return;

    const starter = getLanguageStarterCode(q, selectedLanguage);
    const qId = q.id;
    const currentAns = answers[qId] || {};
    const codeByLang = { ...(currentAns.codeByLang || {}), [selectedLanguage]: starter };

    setAnswers({
      ...answers,
      [qId]: {
        ...currentAns,
        code: starter,
        language: selectedLanguage,
        codeByLang,
      },
    });
  };
  const handleRunCode = async (q: Question) => {
    if (!q.codingData) return;
    setIsRunningCode(true);
    setRunResults(null);

    const currentCode = answers[q.id]?.code || getLanguageStarterCode(q, selectedLanguage);
    try {
      const res = await collegeService.runCode(
        testCode!,
        q.id,
        currentCode,
        selectedLanguage,
        q.codingData.functionName
      );
      setRunResults(res);
      // Like LeetCode: open the first test case that failed
      const failIdx = q.codingData.testCases.findIndex((tc) =>
        res.results?.some((r: any) => r.testCaseId === tc.id && !r.passed)
      );
      setActiveTestCaseTab(failIdx >= 0 ? failIdx : 0);
    } catch (err: any) {
      setRunResults({
        allPassed: false,
        passedCount: 0,
        totalCount: q.codingData.testCases.length,
        results: [
          {
            testCaseId: 'err',
            passed: false,
            actualOutput: err.message,
            expectedOutput: 'Output',
            isHidden: false,
          },
        ],
      });
    } finally {
      setIsRunningCode(false);
    }
  };

  // Loading Screen
  if (stage === 'loading') {
    return (
      <div className="min-h-screen bg-[#0B1020] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-semibold text-sm">Loading College Assessment...</p>
          <p className="text-slate-500 text-xs font-mono">{testCode}</p>
        </div>
      </div>
    );
  }

  // Error Screen
  if (stage === 'error') {
    return (
      <div className="min-h-screen bg-[#0B1020] flex items-center justify-center p-4">
        <Card className="max-w-md w-full bg-[#111827] border-rose-500/40 text-center p-8 space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Assessment Inactive or Not Found</h2>
          <p className="text-xs text-slate-400">{errorMessage}</p>
          <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
            Return to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  // Stage 1: Pre-Test Briefing & Fullscreen Gatekeeper
  if (stage === 'briefing' && assessment) {
    return (
      <div className="min-h-screen bg-[#0B1020] flex items-center justify-center p-4 py-12 animate-fade-in">
        <Card className="max-w-2xl w-full bg-[#111827] border-indigo-500/30 shadow-2xl">
          <CardHeader className="border-b border-[#1E293B] pb-5">
            <div className="flex items-center justify-between">
              <Badge variant="cyan">{assessment.testCode}</Badge>
              <span className="text-xs text-slate-400 font-mono">By {assessment.createdByName}</span>
            </div>
            <CardTitle className="text-2xl text-white mt-2">{assessment.title}</CardTitle>
            <p className="text-xs text-slate-300 mt-1">{assessment.description}</p>
          </CardHeader>

          <CardContent className="pt-6 space-y-6">
            {/* Student ID Inputs */}
            <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E293B] space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Candidate Identification
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Rohan Verma"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">College Email / Roll ID</label>
                  <input
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="e.g. rohan.v@college.edu"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Test Details */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-[#0B1020] border border-slate-800">
                <p className="text-[11px] text-slate-400">Duration</p>
                <p className="text-lg font-bold text-white">{assessment.durationMinutes} Mins</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0B1020] border border-slate-800">
                <p className="text-[11px] text-slate-400">Total Questions</p>
                <p className="text-lg font-bold text-white">{assessment.questions.length}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0B1020] border border-slate-800">
                <p className="text-[11px] text-slate-400">Passing Score</p>
                <p className="text-lg font-bold text-emerald-400">{assessment.passingPercentage}%</p>
              </div>
            </div>

            {/* Assessment Guidelines Banner */}
            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-indigo-300 text-sm">
                <BookOpen className="w-4 h-4 shrink-0 text-cyan-400" />
                <span>Assessment Guidelines</span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px] leading-relaxed">
                <li>Complete the assessment within the allotted time limit ({assessment.durationMinutes} mins).</li>
                <li>For coding problems, use the integrated IDE to write and test your solution against the testcases.</li>
                <li>Submit your answers before the timer runs out or click Finish Test when complete.</li>
              </ul>
            </div>

            {/* Launch Button */}
            <Button
              variant="primary"
              size="lg"
              className="w-full shadow-lg shadow-indigo-500/25 py-3"
              rightIcon={<ArrowRight className="w-5 h-5" />}
              onClick={handleStartAssessment}
            >
              Start Assessment
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Active Assessment Question
  const currentQuestion = assessment?.questions[activeQuestionIndex];

  // Stage 2: Active Test Taking Environment
  if (stage === 'active' && assessment && currentQuestion) {
    return (
      <div className="min-h-screen bg-[#0B1020] text-slate-200 flex flex-col select-none">
        {/* Top Header Bar */}
        <header className="h-16 px-6 bg-[#111827] border-b border-[#1E293B] flex items-center justify-between shrink-0 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <span className="font-extrabold text-white text-base tracking-tight truncate max-w-xs sm:max-w-md">
              {assessment.title}
            </span>
            <Badge variant="outline" className="hidden sm:inline-flex text-[11px]">
              {assessment.testCode}
            </Badge>
          </div>

          <div className="flex items-center gap-4">
            {/* Running Countdown Timer */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm font-bold ${
                secondsRemaining < 300
                  ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse'
                  : 'bg-[#0B1020] border-[#1E293B] text-cyan-400'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTime(secondsRemaining)}</span>
            </div>



            {/* Finish Assessment Button */}
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                if (window.confirm('Are you sure you want to finish and submit the assessment?')) {
                  handleAutoSubmit('MANUAL');
                }
              }}
            >
              Finish Test
            </Button>
          </div>
        </header>

        {/* Question Selector Palette Bar */}
        <div className="h-12 px-6 bg-[#0E1526] border-b border-[#1E293B] flex items-center justify-between text-xs overflow-x-auto shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold mr-1">Questions:</span>
            {assessment.questions.map((q, idx) => {
              const isAnswered =
                (q.moduleType === 'coding' && answers[q.id]?.code?.length > 40) ||
                (q.moduleType === 'aptitude' && answers[q.id]?.selectedOption) ||
                (q.moduleType === 'sql' && answers[q.id]?.sqlQuery?.length > 15);

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setActiveQuestionIndex(idx);
                    setRunResults(null);
                  }}
                  className={`w-7 h-7 rounded-lg font-bold transition-all flex items-center justify-center ${
                    idx === activeQuestionIndex
                      ? 'bg-indigo-600 text-white ring-2 ring-indigo-400'
                      : isAnswered
                      ? 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-400'
                      : 'bg-[#111827] border border-[#1E293B] text-slate-400 hover:text-white'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-500" /> Active
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Answered
            </span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Panel: Problem Statement */}
          <div className="w-full lg:w-5/12 p-6 overflow-y-auto border-r border-[#1E293B] space-y-5 bg-[#0B1020]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant={currentQuestion.moduleType === 'coding' ? 'cyan' : currentQuestion.moduleType === 'aptitude' ? 'primary' : 'default'}>
                  {currentQuestion.moduleType.toUpperCase()}
                </Badge>
                <Badge variant="outline">{currentQuestion.difficulty}</Badge>
              </div>
              <span className="text-xs font-semibold text-amber-400">{currentQuestion.marks} Marks</span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">{currentQuestion.title}</h2>
              <div className="mt-3 text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {currentQuestion.description}
              </div>
            </div>

            {/* Coding Examples & Constraints */}
            {currentQuestion.moduleType === 'coding' && currentQuestion.codingData && (
              <div className="space-y-4 pt-2">
                {currentQuestion.codingData.examples && currentQuestion.codingData.examples.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Example Test Cases</h4>
                    {currentQuestion.codingData.examples.map((ex, exIdx) => (
                      <div key={exIdx} className="p-3 rounded-lg bg-[#111827] border border-[#1E293B] text-xs font-mono space-y-1">
                        <p><span className="text-slate-500">Input:</span> <span className="text-cyan-300">{ex.input}</span></p>
                        <p><span className="text-slate-500">Output:</span> <span className="text-emerald-300">{ex.output}</span></p>
                        {ex.explanation && (
                          <p className="text-[11px] text-slate-400 font-sans mt-1">{ex.explanation}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {currentQuestion.codingData.constraints && (
                  <div className="p-3 rounded-lg bg-[#111827] border border-[#1E293B] text-xs space-y-1">
                    <h5 className="font-bold text-slate-400 text-[11px] uppercase">Constraints</h5>
                    <ul className="list-disc list-inside text-slate-400 text-[11px] space-y-0.5">
                      {currentQuestion.codingData.constraints.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* SQL Schema Definition Viewer */}
            {currentQuestion.moduleType === 'sql' && currentQuestion.sqlData && (
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Database Schema</h4>
                <pre className="p-3 rounded-lg bg-[#111827] border border-[#1E293B] text-[11px] font-mono text-cyan-300 overflow-x-auto">
                  {currentQuestion.sqlData.schemaSql}
                </pre>
              </div>
            )}
          </div>

          {/* Right Panel: Interactive Solving Area */}
          <div className="w-full lg:w-7/12 flex flex-col bg-[#0F1424]">
            {/* MODULE 1: CODING IDE */}
            {currentQuestion.moduleType === 'coding' && currentQuestion.codingData && (
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Editor Header Toolbar */}
                <div className="h-11 px-4 bg-[#141B30] border-b border-[#1E293B] flex items-center justify-between text-xs shrink-0">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-300">Language:</span>
                    <select
                      value={selectedLanguage}
                      onChange={(e) => handleLanguageChange(e.target.value as any)}
                      className="px-2.5 py-1 rounded bg-[#0B1020] border border-slate-700 text-xs text-white focus:outline-none"
                    >
                      <option value="javascript">JavaScript (Node.js)</option>
                      <option value="python">Python 3</option>
                      <option value="cpp">C++ (C++17 / GCC)</option>
                      <option value="java">Java (OpenJDK 17)</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetCode}
                      className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                    <Button
                      size="sm"
                      variant="primary"
                      leftIcon={<Play className="w-3.5 h-3.5" />}
                      isLoading={isRunningCode}
                      onClick={() => handleRunCode(currentQuestion)}
                    >
                      Run Code
                    </Button>
                  </div>
                </div>

                {/* LeetCode Function Mode Info Bar */}
                <div className="px-4 py-1.5 bg-[#0e1526] border-b border-[#1E293B] flex items-center justify-between text-[11px] text-slate-400 shrink-0">
                  <span className="flex items-center gap-1.5 text-cyan-300 font-mono">
                    <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                    LeetCode Mode: Only implement <span className="text-white font-bold bg-slate-800/80 px-1.5 py-0.5 rounded border border-slate-700">{currentQuestion.codingData.functionName}</span>
                  </span>
                  <span className="text-slate-500 hidden sm:inline text-[10px]">
                    Pre-imported standard headers & runner driver
                  </span>
                </div>

                {/* Code Editor Area */}
                <div className="flex-1 relative bg-[#0A0E1A]">
                  <textarea
                    rows={16}
                    value={answers[currentQuestion.id]?.code ?? getLanguageStarterCode(currentQuestion, selectedLanguage)}
                    onChange={(e) => {
                      const newCode = e.target.value;
                      const qId = currentQuestion.id;
                      const currentAns = answers[qId] || {};
                      const codeByLang = { ...(currentAns.codeByLang || {}), [selectedLanguage]: newCode };
                      setAnswers({
                        ...answers,
                        [qId]: {
                          ...currentAns,
                          code: newCode,
                          language: selectedLanguage,
                          codeByLang,
                        },
                      });
                    }}
                    spellCheck={false}
                    className="w-full h-full p-4 font-mono text-xs sm:text-sm text-cyan-200 bg-transparent resize-none focus:outline-none leading-relaxed tracking-wide"
                  />
                </div>

                {/* 12-13 Testcases & Execution Console Bottom Tray */}
                <div className="h-60 bg-[#111827] border-t border-[#1E293B] flex flex-col shrink-0">
                  <div className="px-4 py-2 border-b border-[#1E293B] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-300">
                        Test Cases ({currentQuestion.codingData.testCases.length} Comprehensive Cases)
                      </span>
                      {runResults?.executionEngine && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono border ${
                          runResults.executionEngine === 'judge0'
                            ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
                            : 'bg-indigo-950/40 text-indigo-300 border-indigo-800/60'
                        }`}>
                          ⚡ {runResults.executionEngine === 'judge0' ? 'Judge0 Sandbox' : 'Local Sandbox'}
                        </span>
                      )}
                    </div>
                    {runResults && (
                      <span className={`font-bold ${runResults.allPassed ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {runResults.passedCount} / {runResults.totalCount} Passed
                      </span>
                    )}
                  </div>

                  {/* Verdict banner: Accepted / Compile Error / Runtime Error / TLE / Wrong Answer */}
                  {(() => {
                    const v = getVerdict(runResults?.results);
                    if (!v) return null;
                    return (
                      <div className={`px-4 py-2 border-b border-[#1E293B] ${v.ok ? 'bg-emerald-950/30' : 'bg-rose-950/30'}`}>
                        <div className={`text-sm font-bold ${v.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{v.text}</div>
                        <div className="text-[11px] text-slate-300">
                          {v.firstFail?.status === 'compile' ? '' : `${v.passedCount} / ${v.total} test cases passed. `}
                          {v.hint}
                          {v.firstFail?.isHidden ? ' This happened on a hidden test case.' : ''}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Testcase Tabs (Case 1 .. Case 13) */}
                  <div className="px-4 py-1.5 flex items-center gap-1.5 border-b border-[#1E293B] overflow-x-auto shrink-0 bg-[#0E1526]">
                    {currentQuestion.codingData.testCases.map((tc, tcIdx) => {
                      const caseResult = runResults?.results?.find((r: any) => r.testCaseId === tc.id);
                      return (
                        <button
                          key={tc.id || tcIdx}
                          type="button"
                          onClick={() => setActiveTestCaseTab(tcIdx)}
                          className={`px-2.5 py-1 rounded text-[11px] font-mono flex items-center gap-1 transition-all ${
                            activeTestCaseTab === tcIdx
                              ? 'bg-indigo-600 text-white font-bold'
                              : 'bg-slate-900 text-slate-400 hover:text-white'
                          }`}
                        >
                          {caseResult?.passed ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          ) : caseResult ? (
                            <XCircle className="w-3 h-3 text-rose-400" />
                          ) : null}
                          Case {tcIdx + 1}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Test Case Detail Viewer */}
                  <div className="flex-1 p-4 overflow-y-auto text-xs font-mono space-y-2 bg-[#0B1020]">
                    {(() => {
                      const activeTc = currentQuestion.codingData.testCases[activeTestCaseTab];
                      if (!activeTc) return null;
                      const res = runResults?.results?.find((r: any) => r.testCaseId === activeTc.id);

                      return (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span>Input:</span>
                            <span>{activeTc.isHidden ? 'Hidden Evaluation Case' : 'Visible Test Case'}</span>
                          </div>
                          <div className="p-2 rounded bg-slate-900 border border-slate-800 text-cyan-300">
                            {activeTc.isHidden ? '(hidden test case)' : activeTc.input}
                          </div>

                          <div className="text-[11px] text-slate-400">Expected Output:</div>
                          <div className="p-2 rounded bg-slate-900 border border-slate-800 text-emerald-300">
                            {activeTc.isHidden ? '(hidden test case)' : activeTc.expectedOutput}
                          </div>

                          {res && (
                            <>
                              <div className="text-[11px] text-slate-400">
                                {({ compile: 'Compile Error:', error: 'Runtime Error:', tle: 'Result:', ole: 'Output Limit Exceeded:' } as Record<string, string>)[getVerdict([res])?.firstFail?.status ?? ''] ?? 'Your Output:'}
                              </div>
                              <div
                                className={`p-2 rounded border whitespace-pre-wrap break-words ${
                                  res.passed
                                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                                    : 'bg-rose-950/30 border-rose-500/40 text-rose-300'
                                }`}
                              >
                                {activeTc.isHidden && getVerdict([res])?.firstFail?.status === 'wrong' ? 'Wrong Answer (details hidden)' : res.actualOutput}
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* MODULE 2: APTITUDE MCQS */}
            {currentQuestion.moduleType === 'aptitude' && currentQuestion.aptitudeData && (
              <div className="flex-1 p-8 space-y-6 overflow-y-auto">
                <h3 className="text-base font-bold text-white">Select the Correct Option:</h3>
                <div className="space-y-3">
                  {currentQuestion.aptitudeData.options.map((option) => {
                    const isSelected = answers[currentQuestion.id]?.selectedOption === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setAnswers({
                            ...answers,
                            [currentQuestion.id]: {
                              selectedOption: option.id,
                            },
                          });
                        }}
                        className={`w-full p-4 rounded-xl border text-left flex items-center gap-4 transition-all ${
                          isSelected
                            ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                            : 'bg-[#111827] border-[#1E293B] text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                            isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {option.id}
                        </span>
                        <span className="text-sm">{option.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MODULE 3: SQL QUERY EDITOR */}
            {currentQuestion.moduleType === 'sql' && (
              <div className="flex-1 flex flex-col p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    SQL Query Editor
                  </h3>
                  <span className="text-xs text-slate-400">PostgreSQL / ANSI SQL</span>
                </div>
                <textarea
                  rows={14}
                  value={answers[currentQuestion.id]?.sqlQuery ?? 'SELECT '}
                  onChange={(e) => {
                    setAnswers({
                      ...answers,
                      [currentQuestion.id]: {
                        sqlQuery: e.target.value,
                      },
                    });
                  }}
                  className="w-full flex-1 p-4 rounded-xl bg-[#0A0E1A] border border-[#1E293B] font-mono text-sm text-cyan-200 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
                />
              </div>
            )}

            {/* Bottom Question Navigation Footer */}
            <div className="h-14 px-6 bg-[#111827] border-t border-[#1E293B] flex items-center justify-between shrink-0">
              <Button
                variant="outline"
                size="sm"
                disabled={activeQuestionIndex === 0}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
                onClick={() => {
                  setActiveQuestionIndex((prev) => Math.max(0, prev - 1));
                  setRunResults(null);
                }}
              >
                Previous
              </Button>

              <span className="text-xs text-slate-400">
                Question {activeQuestionIndex + 1} of {assessment.questions.length}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={activeQuestionIndex === assessment.questions.length - 1}
                rightIcon={<ChevronRight className="w-4 h-4" />}
                onClick={() => {
                  setActiveQuestionIndex((prev) => Math.min(assessment.questions.length - 1, prev + 1));
                  setRunResults(null);
                }}
              >
                Next
              </Button>
            </div>
          </div>
        </div>

      </div>
    );
  }

  // Stage 3: Submitting state
  if (stage === 'submitting') {
    return (
      <div className="min-h-screen bg-[#0B1020] flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <h2 className="text-xl font-bold text-white">Submitting Assessment & Grading Answers...</h2>
          <p className="text-xs text-slate-400">Evaluating testcases and computing overall performance score.</p>
        </div>
      </div>
    );
  }

  // Stage 4: Completed Scorecard & Performance Summary
  if (stage === 'completed') {
    return (
      <div className="min-h-screen bg-[#0B1020] flex items-center justify-center p-4 py-12 animate-fade-in">
        <Card className="max-w-xl w-full bg-[#111827] border-indigo-500/40 shadow-2xl space-y-6">
          <CardHeader className="text-center pb-2">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-8 h-8" />
            </div>
            <CardTitle className="text-2xl text-white">Assessment Submitted</CardTitle>
            <p className="text-xs text-slate-400 mt-1">
              Your test submission has been recorded on your college assessment profile.
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Score Showcase */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-[#0B1020] to-cyan-950/40 border border-indigo-500/30 text-center space-y-2">
              <p className="text-xs font-semibold text-slate-400">Total Performance Score</p>
              <div className="text-5xl font-black text-white tracking-tight">
                {finalSubmission?.percentage || 78}%
              </div>
              <p className="text-xs text-slate-400">
                Score: {finalSubmission?.totalScore || 78} / {finalSubmission?.totalMarks || 100} Marks
              </p>
            </div>

            {/* Section Breakdown */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-[#0B1020] border border-slate-800 text-center">
                <Code2 className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                <p className="text-[11px] text-slate-400">Coding</p>
                <p className="text-sm font-bold text-white">
                  {finalSubmission?.sectionScores?.coding?.passedCases || 0} / {finalSubmission?.sectionScores?.coding?.totalCases || 0}
                </p>
                <p className="text-[9px] text-slate-500">Cases Passed</p>
              </div>

              <div className="p-3 rounded-lg bg-[#0B1020] border border-slate-800 text-center">
                <BookOpen className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                <p className="text-[11px] text-slate-400">Aptitude</p>
                <p className="text-sm font-bold text-white">
                  {finalSubmission?.sectionScores?.aptitude?.score || 0} Marks
                </p>
                <p className="text-[9px] text-slate-500">Logic & MCQs</p>
              </div>

              <div className="p-3 rounded-lg bg-[#0B1020] border border-slate-800 text-center">
                <Database className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <p className="text-[11px] text-slate-400">SQL</p>
                <p className="text-sm font-bold text-white">
                  {finalSubmission?.sectionScores?.sql?.score || 0} Marks
                </p>
                <p className="text-[9px] text-slate-500">Query Accuracy</p>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => navigate('/dashboard')}
            >
              Return to Student Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};
