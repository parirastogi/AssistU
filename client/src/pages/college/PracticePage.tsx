import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Play, XCircle } from 'lucide-react';
import { collegeService } from '../../services/collegeService';
import Editor from '@monaco-editor/react';
import { runJavaScript, CaseResult } from '../../lib/runJs';
import { VERDICTS, withStatus } from '../../lib/verdict';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import type { CollegeAssessment, Question } from '../../types/assessment';

type Lang = 'javascript' | 'python' | 'cpp' | 'java';
const LANG_LABEL: Record<Lang, string> = { javascript: 'JavaScript', python: 'Python', cpp: 'C++', java: 'Java' };

export const PracticePage: React.FC = () => {
  const { testCode } = useParams<{ testCode: string }>();
  const [assessment, setAssessment] = useState<CollegeAssessment | null>(null);
  const [error, setError] = useState('');
  const [qIndex, setQIndex] = useState(0);
  const [lang, setLang] = useState<Lang>('javascript');
  const [codes, setCodes] = useState<Record<string, string>>({}); // key: "<questionId>:<lang>"
  const [results, setResults] = useState<CaseResult[] | null>(null);
  const [running, setRunning] = useState(false);
  const [activeCase, setActiveCase] = useState(0);
  const [engine, setEngine] = useState<string | null>(null);

  // Load the assessment you created (from the backend, or the local copy)
  useEffect(() => {
    collegeService
      .getTestByCode(testCode || '')
      .then(setAssessment)
      .catch((e) => setError(e.message));
  }, [testCode]);

  // Only coding questions that have coding data
  const questions: Question[] = useMemo(
    () => (assessment?.questions || []).filter((q) => q.moduleType === 'coding' && q.codingData),
    [assessment]
  );
  const q = questions[qIndex];

  if (error) return <p className="p-8 text-red-400">{error}</p>;
  if (!assessment) return <p className="p-8 text-slate-400">Loading...</p>;
  if (!q || !q.codingData) return <p className="p-8 text-slate-400">This assessment has no coding questions.</p>;

  const data = q.codingData;
  const key = `${q.id}:${lang}`;
  const code = codes[key] ?? data.starterCode[lang] ?? ''; // student's edits, else starter code
  const visibleCases = data.testCases.filter((tc) => !tc.isHidden);
  const passedCount = results?.filter((r) => r.passed).length ?? 0;

  const switchQuestion = (i: number) => {
    setQIndex(i);
    setResults(null);
    setActiveCase(0);
  };

  // Save results and jump to the first failing case
  const showResults = (r: CaseResult[]) => {
    setResults(r);
    const visible = r.filter((x) => !x.isHidden || x.testCaseId === 'err');
    const i = visible.findIndex((x) => !x.passed);
    setActiveCase(i >= 0 ? i : 0);
  };

  const handleRun = async () => {
    if (data.testCases.length === 0) {
      showResults([{ testCaseId: 'err', passed: false, status: 'error', actualOutput: 'This question has no test cases, so it cannot be judged.', expectedOutput: '', isHidden: false }]);
      return;
    }
    setRunning(true);
    setResults(null);
    try {
      // Execute through Judge0 / backend execution sandbox
      const res = await collegeService.runCode(testCode || '', q.id, code, lang, data.functionName);
      setEngine(res.executionEngine || 'judge0');
      showResults(res.results.map(withStatus));
    } catch (e: any) {
      if (lang === 'javascript') {
        try {
          setEngine('local_sandbox');
          showResults(await runJavaScript(code, data.functionName, data.testCases));
          return;
        } catch {}
      }
      showResults([
        { testCaseId: 'err', passed: false, status: 'error', actualOutput: e.message, expectedOutput: '', isHidden: false, error: e.message },
      ]);
    } finally {
      setRunning(false);
    }
  };

  // Like LeetCode: the verdict comes from the FIRST case that did not pass
  const firstFail = results?.find((r) => !r.passed);
  const verdict = !results ? null : { ...VERDICTS[firstFail?.status ?? 'passed'], ok: !firstFail };

  const shown = results ? results.filter((r) => !r.isHidden || r.testCaseId === 'err') : null;
  const current = shown?.[activeCase];

  return (
    <div className="flex h-screen flex-col bg-[#0B1020] text-[#F8FAFC]">
      {/* Top bar */}
      <header className="flex items-center gap-3 border-b border-[#1E293B] px-4 py-2">
        <Link to="/dashboard" className="text-slate-400 hover:text-white">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <span className="font-semibold">{assessment.title}</span>
        <div className="ml-4 flex gap-1">
          {questions.map((qq, i) => (
            <button
              key={qq.id}
              onClick={() => switchQuestion(i)}
              className={`h-7 w-7 rounded text-xs ${i === qIndex ? 'bg-[#6366F1] text-white' : 'bg-slate-800 text-slate-300'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2">
        {/* LEFT: problem description */}
        <section className="overflow-y-auto border-r border-[#1E293B] p-5">
          <div className="mb-3 flex items-center gap-3">
            <h1 className="text-xl font-bold">{q.title}</h1>
            <Badge variant={q.difficulty === 'Easy' ? 'success' : q.difficulty === 'Medium' ? 'warning' : 'primary'}>
              {q.difficulty}
            </Badge>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{q.description}</p>

          {data.examples?.map((ex, i) => (
            <div key={i} className="mt-4 rounded-lg bg-slate-900 p-3 font-mono text-xs">
              <div className="mb-1 font-sans text-sm font-semibold">Example {i + 1}</div>
              <div>Input: {ex.input}</div>
              <div>Output: {ex.output}</div>
              {ex.explanation && <div className="text-slate-400">Explanation: {ex.explanation}</div>}
            </div>
          ))}

          {!!data.constraints?.length && (
            <div className="mt-4">
              <div className="mb-1 text-sm font-semibold">Constraints</div>
              <ul className="list-disc pl-5 text-sm text-slate-300">
                {data.constraints.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* RIGHT: editor + test cases */}
        <section className="flex min-h-0 flex-col">
          <div className="flex items-center justify-between border-b border-[#1E293B] px-4 py-2">
            <div className="flex items-center gap-3">
              <select
                value={lang}
                onChange={(e) => {
                  setLang(e.target.value as Lang);
                  setResults(null);
                }}
                className="rounded bg-slate-800 px-2 py-1 text-sm text-slate-200 border border-slate-700"
              >
                {(Object.keys(LANG_LABEL) as Lang[])
                  .filter((l) => data.starterCode[l] !== undefined)
                  .map((l) => (
                    <option key={l} value={l}>
                      {LANG_LABEL[l]}
                    </option>
                  ))}
              </select>
              {engine && (
                <span className={`text-[11px] px-2 py-0.5 rounded font-mono flex items-center gap-1 border ${
                  engine === 'judge0'
                    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
                    : 'bg-indigo-950/40 text-indigo-300 border-indigo-800/60'
                }`}>
                  ⚡ {engine === 'judge0' ? 'Judge0 Sandbox' : 'Local Sandbox'}
                </span>
              )}
            </div>
            <Button size="sm" isLoading={running} onClick={handleRun} leftIcon={<Play className="h-4 w-4" />}>
              Run Code
            </Button>
          </div>

          <div className="min-h-0 flex-1">
            <Editor
              height="100%"
              language={lang} // 'javascript' | 'python' | 'cpp' | 'java' are all Monaco language ids
              theme="vs-dark"
              value={code}
              onChange={(v?: string) => setCodes({ ...codes, [key]: v ?? '' })}
              options={{ fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false, tabSize: 2, automaticLayout: true }}
            />
          </div>

          {/* Test cases panel */}
          <div className="h-64 overflow-y-auto border-t border-[#1E293B] p-4">
            {results && verdict && (
              <div className={`mb-3 rounded-lg border px-3 py-2 ${verdict.ok ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-red-500/30 bg-red-500/10'}`}>
                <div className="flex items-center justify-between">
                  <div className={`text-base font-bold ${verdict.ok ? 'text-emerald-400' : 'text-red-400'}`}>{verdict.text}</div>
                  {current?.executionTimeMs !== undefined && (
                    <span className="text-[11px] font-mono text-slate-400">⏱️ {current.executionTimeMs} ms</span>
                  )}
                </div>
                <div className="text-xs text-slate-300">
                  {firstFail?.status === 'compile' ? '' : `${passedCount} / ${results.length} test cases passed. `}
                  {verdict.hint}{firstFail?.isHidden ? ' This happened on a hidden test case.' : ''}
                </div>
              </div>
            )}
            <div className="mb-3 flex flex-wrap gap-2">
              {(shown ?? visibleCases.map((tc) => ({ testCaseId: tc.id, passed: null as boolean | null }))).map((r, i) => (
                <button
                  key={r.testCaseId}
                  onClick={() => setActiveCase(i)}
                  className={`flex items-center gap-1 rounded px-2 py-1 text-xs ${i === activeCase ? 'bg-slate-700' : 'bg-slate-800'}`}
                >
                  {r.passed === true && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                  {r.passed === false && <XCircle className="h-3 w-3 text-red-400" />}
                  {'status' in r && r.status === 'compile' ? 'Error' : `Case ${i + 1}`}
                </button>
              ))}
            </div>
            {(() => {
              const tc = current ?? null;
              const base = visibleCases[activeCase];
              const input = base?.input;
              const expected = tc?.expectedOutput ?? base?.expectedOutput;
              return (
                <div className="space-y-2 font-mono text-xs">
                  {input !== undefined && tc?.status !== 'compile' && <Field label="Input" value={input} />}
                  {tc?.status !== 'compile' && <Field label="Expected" value={expected ?? ''} />}
                  {tc && (
                    <Field
                      label={{ compile: 'Compile Error', error: 'Runtime Error', tle: 'Result', ole: 'Output Limit Exceeded', passed: 'Your output', wrong: 'Your output' }[tc.status]}
                      value={tc.actualOutput}
                      bad={!tc.passed}
                    />
                  )}
                  {tc?.stdout && <Field label="Stdout (console.log)" value={tc.stdout} />}
                </div>
              );
            })()}
          </div>
        </section>
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; value: string; bad?: boolean }> = ({ label, value, bad }) => (
  <div>
    <div className="mb-0.5 font-sans text-slate-400">{label}</div>
    <pre className={`whitespace-pre-wrap rounded bg-slate-900 p-2 ${bad ? 'text-red-400' : ''}`}>{value || ' '}</pre>
  </div>
);
