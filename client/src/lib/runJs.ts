import type { TestCase } from '../types/assessment';

// What happened with a test case (same names LeetCode uses)
export type CaseStatus = 'passed' | 'wrong' | 'error' | 'tle' | 'compile' | 'ole';

export interface CaseResult {
  testCaseId: string;
  passed: boolean;
  status: CaseStatus;
  actualOutput: string;
  expectedOutput: string;
  isHidden: boolean;
  error?: string;
  stdout?: string; // what the student printed with console.log
  executionTimeMs?: number;
}

export const TIME_LIMIT_MS = 2000; // per test case
const OUTPUT_LIMIT = 10000; // characters

// ---------------------------------------------------------------------------
// THE JUDGE. It runs on the MAIN thread, never inside the student's worker,
// so student code cannot tamper with how it is graded.
// ---------------------------------------------------------------------------

// Deep, TYPE-SENSITIVE comparison. 6 equals 6, but "6" does not equal 6.
// Numbers may differ by a tiny amount (1e-5), like LeetCode allows for decimals.
function deepEqual(a: any, b: any): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    return a === b || Math.abs(a - b) <= 1e-5 * Math.max(1, Math.abs(b));
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => k in b && deepEqual(a[k], b[k]));
  }
  return a === b;
}

// true only if the student's returned VALUE is exactly the expected value
export function judgeValue(actual: unknown, expectedText: string): boolean {
  if (actual === undefined) return false; // function returned nothing
  const expected = expectedText.trim();
  try {
    return deepEqual(actual, JSON.parse(expected)); // expected like 6, [0,1], "abc", true
  } catch {
    // Expected is not JSON (for example: hello). Then only an identical string counts.
    return typeof actual === 'string' && actual === expected;
  }
}

// Turn any value into readable text for the screen
export function show(v: unknown): string {
  if (v === undefined) return 'undefined (your function returned nothing)';
  if (typeof v === 'number' && !Number.isFinite(v)) return String(v);
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

// ---------------------------------------------------------------------------
// The worker only RUNS the student's function and sends back the raw value.
// ---------------------------------------------------------------------------
const WORKER_SOURCE = `
'use strict';
// Keep our own copy of postMessage BEFORE student code can replace it
const post = self.postMessage.bind(self);

self.onmessage = (e) => {
  const { code, functionName, input, token } = e.data;
  const fmt = (x) => { try { return typeof x === 'string' ? x : JSON.stringify(x); } catch (_) { return String(x); } };

  // Fake console that collects console.log output as "Stdout"
  const logs = [];
  const push = (...a) => logs.push(a.map(fmt).join(' '));
  const fakeConsole = { log: push, info: push, warn: push, error: push };
  const stdout = () => logs.join('\\n').slice(0, 2000);

  try {
    const run = new Function('console',
      code + '\\n;var __args__ = [' + input + '];' +
      'if (typeof ' + functionName + ' === "function") return ' + functionName + '.apply(null, __args__);' +
      'if (typeof Solution === "function") { var s = new Solution(); return s["' + functionName + '"].apply(s, __args__); }' +
      'throw new Error("Function ' + functionName + ' is not defined");'
    );
    const value = run(fakeConsole);
    try {
      post({ token, kind: 'ok', value, stdout: stdout() }); // copied as plain data
    } catch (_) {
      post({ token, kind: 'error', message: 'TypeError: your function must return plain data (numbers, strings, arrays, objects), not functions.', stdout: stdout() });
    }
  } catch (err) {
    // Line number in the student's code (Chrome, Edge, Brave). new Function adds 2 header lines.
    let line = '';
    const m = /<anonymous>:(\\d+):\\d+/.exec(String(err && err.stack));
    const n = m ? Number(m[1]) - 2 : 0;
    if (n >= 1 && n <= code.split('\\n').length) line = ' (line ' + n + ')';
    post({ token, kind: 'error', message: (err && err.name ? err.name : 'Error') + ': ' + (err && err.message) + line, stdout: stdout() });
  }
};
`;

// A random secret for each run. Only messages carrying it are believed,
// so student code cannot fake a "passed" message.
const newToken = () => Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');

function runOne(code: string, functionName: string, tc: TestCase): Promise<CaseResult> {
  return new Promise((resolve) => {
    const base = { testCaseId: tc.id, expectedOutput: tc.expectedOutput, isHidden: tc.isHidden };

    // A test case with no expected output can never be judged fairly, so it never passes.
    if (!tc.expectedOutput || tc.expectedOutput.trim() === '') {
      resolve({
        ...base,
        passed: false,
        status: 'error',
        actualOutput: 'Invalid test case: its expected output is empty. Tell your instructor.',
        error: 'Invalid test case',
      });
      return;
    }

    const token = newToken();
    const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'application/javascript' }));
    const worker = new Worker(url);
    const started = performance.now();

    const finish = (r: Omit<CaseResult, 'testCaseId' | 'expectedOutput' | 'isHidden'>) => {
      clearTimeout(timer);
      worker.terminate(); // kills the worker, even if stuck in a loop
      URL.revokeObjectURL(url);
      resolve({ ...base, executionTimeMs: Math.round(performance.now() - started), ...r });
    };

    const timer = setTimeout(
      () =>
        finish({
          passed: false,
          status: 'tle',
          actualOutput: `Time Limit Exceeded (more than ${TIME_LIMIT_MS / 1000}s)`,
          error: 'Time Limit Exceeded',
        }),
      TIME_LIMIT_MS
    );

    worker.onmessage = (e) => {
      const d = e.data;
      if (!d || d.token !== token) return; // not from our harness: ignore it
      if (d.kind === 'error') {
        finish({ passed: false, status: 'error', actualOutput: d.message, error: d.message, stdout: d.stdout });
        return;
      }
      const text = show(d.value);
      if (text.length > OUTPUT_LIMIT) {
        finish({ passed: false, status: 'ole', actualOutput: `Output Limit Exceeded (more than ${OUTPUT_LIMIT} characters)`, stdout: d.stdout });
        return;
      }
      const ok = judgeValue(d.value, tc.expectedOutput); // the judging happens HERE
      finish({ passed: ok, status: ok ? 'passed' : 'wrong', actualOutput: text, stdout: d.stdout });
    };
    worker.onerror = (e) =>
      finish({ passed: false, status: 'error', actualOutput: `Error: ${e.message}`, error: e.message });

    worker.postMessage({ code, functionName, input: tc.input, token });
  });
}

export async function runJavaScript(code: string, functionName: string, testCases: TestCase[]): Promise<CaseResult[]> {
  // Compile check: building a Function only PARSES the code, it does not run it
  try {
    new Function('console', code);
  } catch (err: any) {
    const msg = `${err.name || 'SyntaxError'}: ${err.message}`;
    return [{ testCaseId: 'compile', passed: false, status: 'compile', actualOutput: msg, expectedOutput: '', isHidden: false, error: msg }];
  }

  const results: CaseResult[] = [];
  for (const tc of testCases) results.push(await runOne(code, functionName, tc));
  return results;
}
