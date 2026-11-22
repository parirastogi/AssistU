import { Judge0ExecutionResult, ExecutionVerdict } from './judge0.service';
import { CodeHarnessService } from './codeHarness.service';

export interface TestCaseInput {
  id: string;
  problem_id: string;
  input: string;
  expected_output: string;
  is_hidden: boolean;
  explanation?: string;
}

export interface EvaluatedTestCaseResult {
  testCaseId: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  input?: string;
  isHidden: boolean;
  executionTimeMs: number;
  memoryUsedKb: number;
  error?: string;
  stdout?: string;
  stderr?: string;
  verdict: ExecutionVerdict;
}

export interface EvaluationSummary {
  verdict: ExecutionVerdict;
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  passPercentage: number;
  executionTimeMs: number;
  memoryUsedKb: number;
  results: EvaluatedTestCaseResult[];
  compilerError?: string;
  runtimeError?: string;
}

export class CodeEvaluationService {
  /**
   * Compare outputs with normalization and JSON equivalence
   */
  static compareOutputs(
    actualRaw: string,
    expectedRaw: string,
    problemSlug: string,
    testInput: string
  ): boolean {
    const actual = (actualRaw || '').trim();
    const expected = (expectedRaw || '').trim();

    // 1. Direct exact or whitespace-normalized match
    if (actual === expected) return true;
    const normActual = actual.replace(/\s+/g, '');
    const normExpected = expected.replace(/\s+/g, '');
    if (normActual === normExpected) return true;

    // 2. Case-insensitive boolean comparison
    if (
      (normActual.toLowerCase() === 'true' && normExpected.toLowerCase() === 'true') ||
      (normActual.toLowerCase() === 'false' && normExpected.toLowerCase() === 'false')
    ) {
      return true;
    }

    // 3. Problem-specific validator: Two Sum
    if (problemSlug.includes('two-sum')) {
      const isTwoSumValid = this.validateTwoSum(actual, expected, testInput);
      if (isTwoSumValid) return true;
    }

    // 4. JSON Array / Object Equivalence
    try {
      const aJson = JSON.parse(actual);
      const eJson = JSON.parse(expected);

      if (JSON.stringify(aJson) === JSON.stringify(eJson)) return true;

      // Unordered array equivalence (e.g. [0, 1] vs [1, 0])
      if (Array.isArray(aJson) && Array.isArray(eJson) && aJson.length === eJson.length) {
        const aSorted = [...aJson].sort();
        const eSorted = [...eJson].sort();
        if (JSON.stringify(aSorted) === JSON.stringify(eSorted)) return true;
      }
    } catch {
      // Not valid JSON
    }

    return false;
  }

  /**
   * Two Sum specific mathematical validator:
   * Validates whether returned indices [i, j] correctly sum to target
   */
  private static validateTwoSum(actual: string, expected: string, testInput: string): boolean {
    try {
      const actualIndices: number[] = JSON.parse(actual);
      if (!Array.isArray(actualIndices) || actualIndices.length !== 2) {
        return false;
      }

      const [i, j] = actualIndices;
      if (typeof i !== 'number' || typeof j !== 'number' || i === j) {
        return false;
      }

      const parsed = CodeHarnessService.parseInputString(testInput);
      const nums: number[] = parsed.params.nums;
      const target: number = parsed.params.target;

      if (!Array.isArray(nums) || target === undefined) {
        // Fallback to expected indices comparison
        const expectedIndices: number[] = JSON.parse(expected);
        return (
          (i === expectedIndices[0] && j === expectedIndices[1]) ||
          (i === expectedIndices[1] && j === expectedIndices[0])
        );
      }

      if (i < 0 || i >= nums.length || j < 0 || j >= nums.length) {
        return false;
      }

      return nums[i] + nums[j] === target;
    } catch {
      return false;
    }
  }

  /**
   * Evaluate a single test case result from Judge0
   */
  static evaluateTestCase(
    tc: TestCaseInput,
    judgeRes: Judge0ExecutionResult,
    problemSlug: string
  ): EvaluatedTestCaseResult {
    const statusId = judgeRes.status?.id || 0;
    const timeSec = parseFloat(judgeRes.time || '0');
    const executionTimeMs = Math.round(timeSec * 1000);
    const memoryUsedKb = judgeRes.memory || 0;

    let verdict: ExecutionVerdict;
    let passed = false;
    const stdout = (judgeRes.stdout || '').trim();
    const stderr = (judgeRes.stderr || '').trim();
    const compileOutput = (judgeRes.compile_output || '').trim();
    let actualOutput = stdout;
    let error: string | undefined = undefined;

    if (statusId === 6) {
      verdict = 'COMPILATION_ERROR';
      error = compileOutput || judgeRes.message || 'Compilation failed';
      actualOutput = error;
    } else if (statusId === 5) {
      verdict = 'TIME_LIMIT_EXCEEDED';
      error = 'Time limit exceeded';
      actualOutput = 'Time Limit Exceeded';
    } else if (statusId >= 7 && statusId <= 12) {
      // Check if stderr contains SyntaxError or IndentationError (Python/Node syntax error)
      const isSyntaxErr = stderr && (stderr.includes('SyntaxError') || stderr.includes('IndentationError'));
      verdict = isSyntaxErr ? 'COMPILATION_ERROR' : 'RUNTIME_ERROR';
      error = stderr || judgeRes.message || 'Runtime error';
      actualOutput = error;
    } else if (statusId === 3) {
      // Judge0 accepted execution without crashes -> now compare output
      const matches = this.compareOutputs(actualOutput, tc.expected_output, problemSlug, tc.input);
      if (matches) {
        verdict = 'ACCEPTED';
        passed = true;
      } else {
        verdict = 'WRONG_ANSWER';
        passed = false;
      }
    } else {
      verdict = 'INTERNAL_ERROR';
      error = judgeRes.message || 'Unknown execution status';
      actualOutput = `Internal Error: ${error}`;
    }

    // NEVER reveal hidden testcase input or expected output to frontend
    if (tc.is_hidden) {
      return {
        testCaseId: tc.id,
        passed,
        actualOutput: passed ? 'Passed (Hidden Case)' : 'Failed (Hidden Case)',
        expectedOutput: '[Hidden Testcase]',
        input: undefined,
        isHidden: true,
        executionTimeMs,
        memoryUsedKb,
        error: passed ? undefined : (error || 'Test case failed'),
        stdout: undefined,
        stderr: undefined,
        verdict,
      };
    }

    return {
      testCaseId: tc.id,
      passed,
      actualOutput,
      expectedOutput: tc.expected_output,
      input: tc.input,
      isHidden: false,
      executionTimeMs,
      memoryUsedKb,
      error,
      stdout: stdout || undefined,
      stderr: stderr || compileOutput || undefined,
      verdict,
    };
  }

  /**
   * Aggregate individual test case evaluations into final submission summary
   */
  static aggregateResults(
    results: EvaluatedTestCaseResult[],
    compilerError?: string,
    runtimeError?: string
  ): EvaluationSummary {
    const totalCount = results.length;
    const passedCount = results.filter((r) => r.passed).length;
    const allPassed = totalCount > 0 && passedCount === totalCount;
    const passPercentage = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;

    let totalTimeMs = 0;
    let maxMemoryKb = 0;

    for (const r of results) {
      totalTimeMs += r.executionTimeMs;
      if (r.memoryUsedKb > maxMemoryKb) {
        maxMemoryKb = r.memoryUsedKb;
      }
    }

    // Determine overall verdict
    let overallVerdict: ExecutionVerdict = 'ACCEPTED';
    const compErr = results.find((r) => r.verdict === 'COMPILATION_ERROR');
    const runErr = results.find((r) => r.verdict === 'RUNTIME_ERROR');
    const tle = results.find((r) => r.verdict === 'TIME_LIMIT_EXCEEDED');
    const mle = results.find((r) => r.verdict === 'MEMORY_LIMIT_EXCEEDED');

    if (compErr) {
      overallVerdict = 'COMPILATION_ERROR';
    } else if (tle) {
      overallVerdict = 'TIME_LIMIT_EXCEEDED';
    } else if (runErr) {
      overallVerdict = 'RUNTIME_ERROR';
    } else if (mle) {
      overallVerdict = 'MEMORY_LIMIT_EXCEEDED';
    } else if (!allPassed) {
      overallVerdict = 'WRONG_ANSWER';
    }

    return {
      verdict: overallVerdict,
      allPassed,
      passedCount,
      totalCount,
      passPercentage,
      executionTimeMs: totalTimeMs,
      memoryUsedKb: maxMemoryKb,
      results,
      compilerError: compilerError || compErr?.error,
      runtimeError: runtimeError || runErr?.error,
    };
  }
}

