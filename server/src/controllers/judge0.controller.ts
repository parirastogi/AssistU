import { Request, Response } from 'express';
import { env } from '../config/env';
import { Judge0Service } from '../services/judge0.service';
import { CodeExecutionService } from '../services/codeExecution.service';
import { TestCase } from '../types/assessment.types';

export class Judge0Controller {
  /**
   * GET /api/judge0/status
   * Check Judge0 sandbox connectivity, version, provider, and active mode
   */
  static async getStatus(_req: Request, res: Response): Promise<void> {
    try {
      const health = await Judge0Service.checkHealth();
      res.status(200).json({
        success: true,
        data: {
          enabled: env.USE_JUDGE0,
          ...health,
          activeEngine: env.USE_JUDGE0 && health.isOnline ? 'judge0' : 'local_sandbox',
        },
      });
    } catch (err: any) {
      res.status(200).json({
        success: true,
        data: {
          enabled: env.USE_JUDGE0,
          isOnline: false,
          url: env.JUDGE0_API_URL,
          error: err.message,
          activeEngine: 'local_sandbox',
        },
      });
    }
  }

  /**
   * GET /api/judge0/languages
   * List available programming languages from Judge0
   */
  static async getLanguages(_req: Request, res: Response): Promise<void> {
    try {
      const languages = await Judge0Service.getLanguages();
      res.status(200).json({
        success: true,
        data: languages,
      });
    } catch (err: any) {
      // Fallback default languages list
      res.status(200).json({
        success: true,
        data: [
          { id: 63, name: 'JavaScript (Node.js 12.14.0)' },
          { id: 93, name: 'JavaScript (Node.js 18.15.0)' },
          { id: 71, name: 'Python (3.8.1)' },
          { id: 92, name: 'Python (3.11.2)' },
          { id: 54, name: 'C++ (GCC 9.2.0)' },
          { id: 62, name: 'Java (OpenJDK 13.0.1)' },
          { id: 74, name: 'TypeScript (3.7.4)' },
          { id: 50, name: 'C (GCC 9.2.0)' },
          { id: 60, name: 'Go (1.13.5)' },
          { id: 73, name: 'Rust (1.40.0)' },
        ],
        fallback: true,
        error: err.message,
      });
    }
  }

  /**
   * POST /api/judge0/run
   * Direct execution endpoint for code testing and sandboxing
   */
  static async runCode(req: Request, res: Response): Promise<void> {
    try {
      const { code, language = 'javascript', functionName = 'solve', testCases, stdin, expectedOutput } = req.body;

      if (!code || typeof code !== 'string') {
        res.status(400).json({ success: false, error: 'Source code is required' });
        return;
      }

      // If explicit testCases array is provided, run as LeetCode/AssistU testcases
      if (Array.isArray(testCases) && testCases.length > 0) {
        const summary = await CodeExecutionService.execute(code, language, functionName, testCases as TestCase[]);
        res.status(200).json({
          success: true,
          data: summary,
        });
        return;
      }

      // Otherwise, run single submission with stdin / expectedOutput
      const defaultTestCase: TestCase = {
        id: 'tc-direct-1',
        input: stdin || '',
        expectedOutput: expectedOutput || '',
        isHidden: false,
      };

      const summary = await CodeExecutionService.execute(code, language, functionName, [defaultTestCase]);
      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (err: any) {
      console.error('Error in /api/judge0/run:', err);
      res.status(500).json({
        success: false,
        error: 'Execution failed',
        message: err.message,
      });
    }
  }
}
