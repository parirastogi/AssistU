import type { CaseResult, CaseStatus } from './runJs';

// The text shown in the banner for each kind of result (same names as LeetCode)
export const VERDICTS: Record<CaseStatus, { text: string; hint: string }> = {
  passed: { text: 'Accepted', hint: 'All test cases passed.' },
  compile: { text: 'Compile Error', hint: 'Fix the error below. Your code did not run.' },
  error: { text: 'Runtime Error', hint: 'Your code crashed while running.' },
  tle: { text: 'Time Limit Exceeded', hint: 'Your code took too long. Check for infinite loops or a faster approach.' },
  ole: { text: 'Output Limit Exceeded', hint: 'Your code returned far too much output.' },
  wrong: { text: 'Wrong Answer', hint: 'Your code ran, but the output is not what was expected.' },
};

// Results from the backend have no "status", so work it out from the message text
export function withStatus(r: any): CaseResult {
  if (r.status) return r as CaseResult;
  const text = `${r.error || ''}\n${r.actualOutput || ''}`;
  const status: CaseStatus = r.passed
    ? 'passed'
    : /compilation error|compile error|SyntaxError|IndentationError/i.test(text)
    ? 'compile'
    : /ETIMEDOUT|timed out|time limit|timeout/i.test(text)
    ? 'tle'
    : r.error
    ? 'error'
    : 'wrong';
  return { ...r, status } as CaseResult;
}

// Like LeetCode, the verdict comes from the FIRST test case that did not pass
export function getVerdict(results: any[] | null | undefined) {
  if (!results) return null;
  const list = results.map(withStatus);
  const firstFail = list.find((r) => !r.passed);
  return {
    ...VERDICTS[firstFail?.status ?? 'passed'],
    ok: !firstFail && list.length > 0,
    firstFail,
    passedCount: list.filter((r) => r.passed).length,
    total: list.length,
  };
}
