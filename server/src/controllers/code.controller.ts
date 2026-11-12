import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { SupportedLanguage } from '../types/dsa.types';
import { getSupabaseAdmin } from '../config/supabase';
import { Judge0Service } from '../services/judge0.service';
import { CodeHarnessService } from '../services/codeHarness.service';
import { CodeEvaluationService, TestCaseInput, EvaluatedTestCaseResult } from '../services/codeEvaluation.service';

const SUPPORTED_LANGUAGES = new Set<string>(['cpp', 'java', 'python', 'javascript']);
const MAX_CODE_BYTES = 64 * 1024; // 64 KB

export class CodeController {
  /**
   * POST /api/code/execute
   * Executes candidate code against public & hidden test cases using Judge0
   */
  static async executeCode(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const sessionId = req.body.sessionId || req.params.sessionId;
      const requestedProblemId = req.body.problemId;
      const { code, language } = req.body;

      // 1. Validate required fields
      if (!sessionId || typeof sessionId !== 'string') {
        res.status(400).json({ success: false, error: 'sessionId is required and must be a string' });
        return;
      }

      // 2. Validate language
      const normLang = (language || '').toLowerCase().trim();
      if (!SUPPORTED_LANGUAGES.has(normLang)) {
        res.status(400).json({
          success: false,
          error: `Unsupported language: '${language}'. Supported languages: cpp, java, python, javascript`,
        });
        return;
      }

      // 3. Validate code presence and size
      if (!code || typeof code !== 'string' || !code.trim()) {
        res.status(400).json({ success: false, error: 'Source code cannot be empty' });
        return;
      }

      if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) {
        res.status(400).json({
          success: false,
          error: `Code size exceeds maximum limit of 64KB (${Buffer.byteLength(code, 'utf8')} bytes submitted)`,
        });
        return;
      }

      // 4. Validate session exists and belongs to problem
      const supabase = getSupabaseAdmin();
      const { data: session, error: sessionErr } = await supabase
        .from('dsa_sessions')
        .select('*')
        .eq('id', sessionId)
        .maybeSingle();

      if (sessionErr || !session) {
        res.status(404).json({
          success: false,
          error: `Session '${sessionId}' not found.`,
        });
        return;
      }

      const problemId = requestedProblemId || session.problem_id;
      if (requestedProblemId && session.problem_id !== requestedProblemId) {
        res.status(400).json({
          success: false,
          error: `Session belongs to problem '${session.problem_id}', not '${requestedProblemId}'.`,
        });
        return;
      }

      // 5. Phase & prerequisite validations
      // Verify current_phase is 'coding'
      if (session.current_phase !== 'coding' && session.status !== 'coding_unlocked') {
        res.status(403).json({
          success: false,
          error: `Code execution rejected: current session phase is '${session.current_phase || session.status}'. Phase must be 'coding'.`,
        });
        return;
      }

      // Verify reasoning_passed = true
      if (!session.reasoning_passed) {
        res.status(403).json({
          success: false,
          error: 'Code execution rejected: reasoning assessment must be passed before executing code.',
        });
        return;
      }

      // Verify pseudocode_passed = true
      if (!session.pseudocode_passed) {
        res.status(403).json({
          success: false,
          error: 'Code execution rejected: pseudocode assessment must be passed before executing code.',
        });
        return;
      }

      // Note: solution_unlocked = false does NOT block normal candidate execution

      // 6. Retrieve problem details for slug / metadata
      const { data: problem } = await supabase
        .from('dsa_problems')
        .select('id, title, problem_slug, examples')
        .eq('id', problemId)
        .maybeSingle();

      const problemSlug = problem?.problem_slug || problem?.title || 'two-sum';

      // 7. Retrieve test cases securely from Supabase
      const { data: dbTestCases, error: tcError } = await supabase
        .from('dsa_test_cases')
        .select('id, problem_id, input, expected_output, is_hidden, explanation')
        .eq('problem_id', problemId)
        .order('is_hidden', { ascending: true }) // public cases first
        .order('created_at', { ascending: true });

      let testCases: TestCaseInput[] = (dbTestCases || []) as TestCaseInput[];

      // Fallback to problem examples if no test cases in dsa_test_cases table
      if (testCases.length === 0 && problem?.examples && Array.isArray(problem.examples)) {
        testCases = problem.examples.map((ex: any, idx: number) => ({
          id: `tc_fallback_${idx + 1}`,
          problem_id: problemId,
          input: ex.input,
          expected_output: ex.output,
          is_hidden: false,
          explanation: ex.explanation,
        }));
      }

      if (testCases.length === 0) {
        res.status(400).json({
          success: false,
          error: `No test cases configured for problem '${problemSlug}'.`,
        });
        return;
      }

      // 8. Execute test cases against Judge0 in parallel
      const executionPromises = testCases.map(async (tc) => {
        try {
          const harnessSource = CodeHarnessService.generateSource(
            code,
            normLang as SupportedLanguage,
            problemSlug,
            tc.input
          );

          const judgeRes = await Judge0Service.execute({
            source_code: harnessSource,
            language: normLang as SupportedLanguage,
            cpu_time_limit: 2.5,
            memory_limit: 128000,
          });

          return CodeEvaluationService.evaluateTestCase(tc, judgeRes, problemSlug);
        } catch (err: any) {
          // If Judge0 call failed
          return {
            testCaseId: tc.id,
            passed: false,
            actualOutput: tc.is_hidden ? 'Failed (Hidden Case)' : `Execution Error: ${err.message}`,
            expectedOutput: tc.is_hidden ? '[Hidden Testcase]' : tc.expected_output,
            input: tc.is_hidden ? undefined : tc.input,
            isHidden: tc.is_hidden,
            executionTimeMs: 0,
            memoryUsedKb: 0,
            error: err.message,
            verdict: 'INTERNAL_ERROR' as const,
          };
        }
      });

      const evaluatedResults: EvaluatedTestCaseResult[] = await Promise.all(executionPromises);
      const summary = CodeEvaluationService.aggregateResults(evaluatedResults);

      // 9. Persist submission in dsa_submissions
      let savedSubmission: any = null;
      try {
        const insertPayload = {
          session_id: sessionId,
          problem_id: problemId,
          language: normLang,
          source_code: code,
          verdict: summary.verdict,
          execution_status: summary.verdict,
          passed_test_cases: summary.passedCount,
          total_test_cases: summary.totalCount,
          execution_time: summary.executionTimeMs,
          memory_used: summary.memoryUsedKb,
          test_results: summary.results,
          created_at: new Date().toISOString(),
        };

        const { data: inserted } = await supabase
          .from('dsa_submissions')
          .insert(insertPayload)
          .select('*')
          .maybeSingle();

        savedSubmission = inserted || insertPayload;

        // If all test cases passed (ACCEPTED), unlock reference solution
        if (summary.allPassed) {
          await supabase
            .from('dsa_sessions')
            .update({
              solution_unlocked: true,
              status: 'completed',
              updated_at: new Date().toISOString(),
            })
            .eq('id', sessionId);
        }
      } catch (dbErr: any) {
        console.error('[CodeController] Failed to persist submission:', dbErr.message);
      }

      // 10. Return structured response to frontend
      const message = summary.allPassed
        ? 'Accepted! All test cases passed. Reference solution is unlocked.'
        : `Submission Result: ${summary.verdict} (${summary.passedCount}/${summary.totalCount} passed)`;

      res.status(200).json({
        success: true,
        verdict: summary.verdict,
        allPassed: summary.allPassed,
        passedCount: summary.passedCount,
        totalCount: summary.totalCount,
        passPercentage: summary.passPercentage,
        executionTimeMs: summary.executionTimeMs,
        memoryUsedKb: summary.memoryUsedKb,
        results: summary.results,
        compilerError: summary.compilerError,
        runtimeError: summary.runtimeError,
        solutionUnlocked: summary.allPassed,
        // Compatibility aliases for existing UI hooks
        message,
        execution: {
          allPassed: summary.allPassed,
          passedCount: summary.passedCount,
          totalCount: summary.totalCount,
          verdict: summary.verdict,
          results: summary.results,
          executionTimeMs: summary.executionTimeMs,
          memoryUsedKb: summary.memoryUsedKb,
          compilerError: summary.compilerError,
          runtimeError: summary.runtimeError,
        },
        submission: savedSubmission,
      });
    } catch (err: any) {
      console.error('[CodeController] Execution error:', err);
      res.status(500).json({
        success: false,
        error: err.message || 'Internal server error executing code',
      });
    }
  }
}
