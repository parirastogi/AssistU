import type { TestCase } from '../types/assessment';
import { CaseResult, TIME_LIMIT_MS, judgeValue, show } from './runJs';

// Python code that runs INSIDE the browser's Python (Pyodide).
// It compiles the student's code, calls the function, and returns the result as JSON text.
const PY_SETUP = `
import json, sys, io
_dumps = json.dumps
_loads = json.loads

def __judge(code, fname, inp):
    out = io.StringIO()
    old = sys.stdout
    try:
        try:
            compiled = compile(code, '<solution>', 'exec')
        except SyntaxError as e:
            return _dumps({'kind': 'compile', 'message': 'SyntaxError: %s (line %s)' % (e.msg, e.lineno)})
        ns = {'__name__': 'solution'}
        sys.stdout = out
        exec(compiled, ns)
        args = _loads('[' + inp + ']')
        fn = ns.get(fname)
        if fn is None and 'Solution' in ns:
            fn = getattr(ns['Solution'](), fname)
        if fn is None:
            raise NameError('Function %s is not defined' % fname)
        val = fn(*args)
        sys.stdout = old
        return _dumps({'kind': 'ok', 'value': val, 'stdout': out.getvalue()[:2000]})
    except BaseException as e:
        sys.stdout = old
        tb = e.__traceback__
        line = None
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == '<solution>':
                line = tb.tb_lineno
            tb = tb.tb_next
        msg = '%s: %s' % (type(e).__name__, e)
        if line:
            msg += ' (line %d)' % line
        return _dumps({'kind': 'error', 'message': msg, 'stdout': out.getvalue()[:2000]})
    finally:
        sys.stdout = old
`;

// Worker that loads Pyodide once and answers one test case per message.
// The expected output is never sent here, only the input.
const WORKER_SOURCE = `
importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
const post = self.postMessage.bind(self);
let py = null;
loadPyodide()
  .then((p) => { py = p; py.runPython(${JSON.stringify(PY_SETUP)}); post({ kind: 'ready' }); })
  .catch((e) => post({ kind: 'initfail', message: String(e) }));

self.onmessage = (e) => {
  const { code, functionName, input, token } = e.data;
  try {
    const judge = py.globals.get('__judge');
    post({ token, kind: 'done', json: judge(code, functionName, input) });
  } catch (err) {
    post({ token, kind: 'error', message: String((err && err.message) || err) });
  }
};
`;

let worker: Worker | null = null;
let ready: Promise<void> | null = null;

// Start the Python worker if needed (the first time downloads about 10 MB)
function ensureWorker(): Promise<void> {
  if (worker && ready) return ready;
  const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'application/javascript' }));
  const w = new Worker(url);
  worker = w;
  ready = new Promise<void>((resolve, reject) => {
    const fail = (msg: string) => {
      w.terminate();
      if (worker === w) {
        worker = null;
        ready = null;
      }
      reject(new Error(`Could not load the Python runtime (it needs internet the first time). ${msg}`));
    };
    w.addEventListener('message', function onMsg(e: MessageEvent) {
      if (e.data?.kind === 'ready') {
        w.removeEventListener('message', onMsg);
        resolve();
      } else if (e.data?.kind === 'initfail') fail(e.data.message);
    });
    w.onerror = (e) => fail(e.message);
  });
  return ready;
}

const newToken = () => Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');

async function runOne(code: string, functionName: string, tc: TestCase): Promise<CaseResult> {
  const base = { testCaseId: tc.id, expectedOutput: tc.expectedOutput, isHidden: tc.isHidden };
  if (!tc.expectedOutput || tc.expectedOutput.trim() === '') {
    return { ...base, passed: false, status: 'error', actualOutput: 'Invalid test case: its expected output is empty. Tell your instructor.', error: 'Invalid test case' };
  }
  await ensureWorker(); // the time limit starts only after Python is ready
  const w = worker!;
  const token = newToken();
  const started = performance.now();

  return new Promise<CaseResult>((resolve) => {
    const finish = (r: Omit<CaseResult, 'testCaseId' | 'expectedOutput' | 'isHidden'>) => {
      clearTimeout(timer);
      w.removeEventListener('message', onMsg);
      resolve({ ...base, executionTimeMs: Math.round(performance.now() - started), ...r });
    };
    const timer = setTimeout(() => {
      w.terminate(); // stuck in a loop: kill Python (it restarts on the next run)
      if (worker === w) {
        worker = null;
        ready = null;
      }
      finish({ passed: false, status: 'tle', actualOutput: `Time Limit Exceeded (more than ${TIME_LIMIT_MS / 1000}s)`, error: 'Time Limit Exceeded' });
    }, TIME_LIMIT_MS);

    const onMsg = (e: MessageEvent) => {
      const d = e.data;
      if (!d || d.token !== token) return; // not from our harness: ignore
      if (d.kind === 'error') return finish({ passed: false, status: 'error', actualOutput: d.message, error: d.message });
      let r: any;
      try {
        r = JSON.parse(d.json);
      } catch {
        return finish({ passed: false, status: 'error', actualOutput: 'Error: could not read your return value (is it plain data?)', error: 'bad result' });
      }
      if (r.kind === 'compile') return finish({ passed: false, status: 'compile', actualOutput: r.message, error: r.message });
      if (r.kind === 'error') return finish({ passed: false, status: 'error', actualOutput: r.message, error: r.message, stdout: r.stdout });
      const ok = judgeValue(r.value, tc.expectedOutput); // judged here, outside the student's code
      finish({ passed: ok, status: ok ? 'passed' : 'wrong', actualOutput: show(r.value), stdout: r.stdout });
    };
    w.addEventListener('message', onMsg);
    w.postMessage({ code, functionName, input: tc.input, token });
  });
}

export async function runPython(code: string, functionName: string, testCases: TestCase[]): Promise<CaseResult[]> {
  const results: CaseResult[] = [];
  for (const tc of testCases) {
    const r = await runOne(code, functionName, tc);
    // A syntax error is the same for every case: report it once and stop
    if (r.status === 'compile') return [{ ...r, testCaseId: 'compile', isHidden: false, expectedOutput: '' }];
    results.push(r);
    // After a timeout Python must restart, so skip the rest instead of waiting again
    if (r.status === 'tle') {
      for (const rest of testCases.slice(results.length)) {
        results.push({ testCaseId: rest.id, expectedOutput: rest.expectedOutput, isHidden: rest.isHidden, passed: false, status: 'tle', actualOutput: 'Skipped: an earlier test case exceeded the time limit.' });
      }
      break;
    }
  }
  return results;
}
