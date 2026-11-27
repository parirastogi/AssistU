import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import {
  CreateSessionRequestSchema,
  EvaluateAnswerRequestSchema,
  GenerateFollowUpRequestSchema,
  SubmitAnswerRequestSchema,
} from '../types/mockInterview.types';
import { MockInterviewService, MockInterviewServiceError } from '../services/mockInterview.service';
import {
  RESUME_RETENTION_POLICY,
  ResumeParserService,
  ResumeValidationError,
} from '../services/resumeParser.service';
import { AiProviderError } from '../services/mockInterviewAi.service';

function handleControllerError(res: Response, err: unknown, fallbackMessage: string): void {
  if (err instanceof ResumeValidationError || err instanceof MockInterviewServiceError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
    return;
  }

  if (err instanceof AiProviderError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code,
    });
    return;
  }

  const message = err instanceof Error ? err.message : fallbackMessage;
  res.status(500).json({
    success: false,
    error: message || fallbackMessage,
  });
}

function getAuthenticatedUserId(req: AuthenticatedRequest, res: Response): string | null {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({
      success: false,
      error: 'Unauthorized: Authenticated user identity missing.',
    });
    return null;
  }
  return userId;
}

export class MockInterviewController {
  /**
   * POST /api/mock-interview/resume/parse
   * Accepts a single PDF file, extracts grounded resume profile, discards raw file immediately.
   */
  static async parseResume(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      if (!req.file) {
        res.status(400).json({
          success: false,
          error: 'No PDF file received. Please select a valid .pdf resume under 5 MB.',
        });
        return;
      }

      const parsed = await ResumeParserService.parseUploadedPdf(userId, req.file);
      res.status(200).json({
        success: true,
        resumeId: parsed.resumeId,
        profile: parsed.profile,
        retentionPolicy: RESUME_RETENTION_POLICY,
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to parse uploaded resume PDF.');
    }
  }

  /**
   * POST /api/mock-interview/sessions
   * Creates a new interview session and generates Turn 1.
   */
  static async createSession(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      const parsed = CreateSessionRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
          issues: parsed.error.issues,
        });
        return;
      }

      const created = await MockInterviewService.createSession(userId, parsed.data);
      res.status(201).json({
        success: true,
        session: created.session,
        currentTurn: created.currentTurn,
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to create mock interview session.');
    }
  }

  /**
   * GET /api/mock-interview/sessions
   * Lists interview history strictly for the authenticated user.
   */
  static async listSessions(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      const sessions = await MockInterviewService.listUserSessions(userId);
      res.status(200).json({
        success: true,
        count: sessions.length,
        sessions,
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to load interview history.');
    }
  }

  /**
   * GET /api/mock-interview/sessions/:sessionId
   * Retrieves session details, turns, answers, and evaluations (ownership verified).
   */
  static async getSession(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      const sessionId = String(req.params.sessionId);
      const detail = await MockInterviewService.getSessionDetail(sessionId, userId);

      res.status(200).json({
        success: true,
        ...detail,
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to retrieve interview session.');
    }
  }

  /**
   * DELETE /api/mock-interview/sessions/:sessionId
   * Deletes an owned interview session and its associated extracted resume metadata.
   */
  static async deleteSession(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      const sessionId = String(req.params.sessionId);
      await MockInterviewService.deleteSession(sessionId, userId);

      res.status(200).json({
        success: true,
        message: 'Interview session and extracted profile deleted.',
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to delete interview session.');
    }
  }

  /**
   * POST /api/mock-interview/sessions/:sessionId/answers
   * Submits candidate answer, runs Gemini AI evaluation, adapts difficulty,
   * and generates the next contextual/follow-up question.
   */
  static async submitAnswer(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      const parsed = SubmitAnswerRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join('; '),
          issues: parsed.error.issues,
        });
        return;
      }

      const sessionId = String(req.params.sessionId);
      const outcome = await MockInterviewService.submitAndEvaluateAnswer(
        sessionId,
        userId,
        parsed.data
      );

      res.status(200).json({
        success: true,
        ...outcome,
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to process candidate answer.');
    }
  }

  /**
   * POST /api/mock-interview/sessions/:sessionId/evaluate
   * Evaluates a specific submitted turn if not yet evaluated.
   */
  static async evaluateAnswer(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      const parsed = EvaluateAnswerRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join('; '),
        });
        return;
      }

      const sessionId = String(req.params.sessionId);
      const evaluation = await MockInterviewService.evaluateSpecificTurn(
        sessionId,
        userId,
        parsed.data.turnId
      );

      res.status(200).json({
        success: true,
        evaluation,
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to evaluate answer.');
    }
  }

  /**
   * POST /api/mock-interview/sessions/:sessionId/follow-up
   * Generates the next adaptive or follow-up question on demand.
   */
  static async generateFollowUp(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      const parsed = GenerateFollowUpRequestSchema.safeParse(req.body || {});
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join('; '),
        });
        return;
      }

      const sessionId = String(req.params.sessionId);
      const nextTurn = await MockInterviewService.generateNextTurnOnDemand(
        sessionId,
        userId,
        parsed.data.turnId
      );

      res.status(200).json({
        success: true,
        nextTurn,
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to generate follow-up question.');
    }
  }

  /**
   * POST /api/mock-interview/sessions/:sessionId/complete
   * Completes the interview, computes final scores, generates holistic report, and saves in Supabase.
   */
  static async completeSession(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      const sessionId = String(req.params.sessionId);
      const result = await MockInterviewService.completeSession(sessionId, userId);

      res.status(200).json({
        success: true,
        result,
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to complete mock interview.');
    }
  }

  /**
   * GET /api/mock-interview/sessions/:sessionId/results
   * Retrieves saved final interview results (ownership verified).
   */
  static async getResults(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = getAuthenticatedUserId(req, res);
      if (!userId) return;

      const sessionId = String(req.params.sessionId);
      const payload = await MockInterviewService.getSessionResults(sessionId, userId);

      res.status(200).json({
        success: true,
        ...payload,
      });
    } catch (err) {
      handleControllerError(res, err, 'Failed to retrieve interview results.');
    }
  }
}
