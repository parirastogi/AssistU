import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { DsaService } from '../services/dsa.service';
import { DsaAssistantService } from '../services/dsaAssistant.service';
import { CodeExecutionService } from '../services/codeExecution.service';
import { CodeController } from './code.controller';
import { SupportedLanguage } from '../types/dsa.types';

export class DsaController {
  /**
   * GET /api/dsa/problems
   * List all predefined DSA problems
   */
  static async listProblems(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { difficulty, topic, search } = req.query as {
        difficulty?: string;
        topic?: string;
        search?: string;
      };

      const problems = await DsaService.listProblems(userId, {
        difficulty,
        topic,
        search,
      });

      res.status(200).json({
        success: true,
        count: problems.length,
        problems,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to retrieve problems',
      });
    }
  }

  /**
   * GET /api/dsa/problems/:problemId
   * Get single problem by ID (Public sanitized view)
   */
  static async getProblemById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const problemId = String(req.params.problemId);
      const problem = DsaService.getProblemById(problemId);

      if (!problem) {
        res.status(404).json({
          success: false,
          error: `Problem with ID '${problemId}' not found`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        problem,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to retrieve problem',
      });
    }
  }

  /**
   * POST /api/dsa/sessions
   * Create or resume session
   */
  static async createOrGetSession(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id || 'usr_guest';
      const { problemId } = req.body;

      if (!problemId) {
        res.status(400).json({
          success: false,
          error: 'problemId is required in request body',
        });
        return;
      }

      const session = await DsaService.createOrGetSession(userId, problemId);
      const sessionWithProblem = await DsaService.getSessionAsync(session.id, userId);

      res.status(200).json({
        success: true,
        session: sessionWithProblem || session,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to create or retrieve session',
      });
    }
  }

  /**
   * GET /api/dsa/sessions/:sessionId
   * Get session details — loads from Supabase if not in memory (handles server restarts)
   */
  static async getSession(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id || 'usr_guest';
      const sessionId = String(req.params.sessionId);

      // Use async version so sessions survive server restarts
      const session = await DsaService.getSessionAsync(sessionId, userId);
      if (!session) {
        res.status(404).json({
          success: false,
          error: `Session '${sessionId}' not found or unauthorized`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        session,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to retrieve session',
      });
    }
  }

  /**
   * GET /api/dsa/sessions/:sessionId/history
   * Get message history for session — loads from Supabase if not in memory
   */
  static async getSessionHistory(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id || 'usr_guest';
      const sessionId = String(req.params.sessionId);

      const messages = await DsaService.getSessionMessagesAsync(sessionId, userId);

      res.status(200).json({
        success: true,
        count: messages.length,
        messages,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to retrieve message history',
      });
    }
  }

  /**
   * POST /api/dsa/sessions/:sessionId/messages
   * Candidate sends reasoning, pseudocode, or coding query to AI Assistant
   */
  static async sendMessage(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id || 'usr_guest';
      const sessionId = String(req.params.sessionId);
      const { message, language, code, pseudocode, action } = req.body;

      if (!message || !message.trim()) {
        res.status(400).json({
          success: false,
          error: 'message text is required',
        });
        return;
      }

      // Ensure session exists — hydrate from Supabase if needed (handles server restarts)
      const sessionCheck = await DsaService.getSessionAsync(sessionId, userId);
      if (!sessionCheck) {
        res.status(404).json({
          success: false,
          error: `Session '${sessionId}' not found. Please start a new session from the problem library.`,
        });
        return;
      }

      // Add user message to session
      const userMsg = await DsaService.addMessage(sessionId, 'user', message.trim());

      // Process via AI Assistant service
      const assistantOutput = await DsaAssistantService.processCandidateMessage({
        sessionId,
        userId,
        message: message.trim(),
        language: language || 'cpp',
        code,
        pseudocode,
        action,
      });

      res.status(200).json({
        success: true,
        userMessage: userMsg,
        assistantOutput,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to process message',
      });
    }
  }

  /**
   * GET /api/dsa/sessions/:sessionId/evaluation
   * Get reasoning evaluation report
   */
  static async getEvaluation(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id || 'usr_guest';
      const sessionId = String(req.params.sessionId);

      const evaluation = DsaService.getEvaluation(sessionId, userId);

      res.status(200).json({
        success: true,
        evaluation,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to retrieve evaluation',
      });
    }
  }

  /**
   * POST /api/dsa/sessions/:sessionId/code
   * Save candidate draft code & language
   */
  static async saveCode(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id || 'usr_guest';
      const sessionId = String(req.params.sessionId);
      const { code, language } = req.body;

      const session = await DsaService.saveCodeProgress(
        sessionId,
        userId,
        code || '',
        (language as SupportedLanguage) || 'cpp'
      );

      res.status(200).json({
        success: true,
        session,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to save code progress',
      });
    }
  }

  /**
   * POST /api/dsa/sessions/:sessionId/run
   * Test code against test cases using Judge0
   */
  static async runCode(req: AuthenticatedRequest, res: Response): Promise<void> {
    return CodeController.executeCode(req, res);
  }

  /**
   * POST /api/dsa/sessions/:sessionId/submissions
   * Submit candidate code solution using Judge0
   */
  static async submitCode(req: AuthenticatedRequest, res: Response): Promise<void> {
    return CodeController.executeCode(req, res);
  }

  /**
   * GET /api/dsa/sessions/:sessionId/submissions
   * Get submission history
   */
  static async getSubmissions(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id || 'usr_guest';
      const sessionId = String(req.params.sessionId);

      const submissions = DsaService.getSubmissions(sessionId, userId);

      res.status(200).json({
        success: true,
        count: submissions.length,
        submissions,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to retrieve submissions',
      });
    }
  }

  /**
   * GET /api/dsa/sessions/:sessionId/solution
   * PROTECTED: Reference solution only returned if solution_unlocked === true
   */
  static async getReferenceSolution(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id || 'usr_guest';
      const sessionId = String(req.params.sessionId);

      const solution = DsaService.getReferenceSolution(sessionId, userId);

      res.status(200).json({
        success: true,
        solution,
      });
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      res.status(statusCode).json({
        success: false,
        error: err.message || 'Failed to retrieve reference solution',
      });
    }
  }
}
