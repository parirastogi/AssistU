import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { PracticeService } from '../services/practice.service';

export class PracticeController {
  /**
   * GET /api/practice/problems
   * Fetch all practice problems with filters
   */
  static async getProblems(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { category, difficulty, company, search, status } = req.query;
      const userId = req.user?.id;

      const result = await PracticeService.getProblems({
        category: category as string,
        difficulty: difficulty as string,
        company: company as string,
        search: search as string,
        status: status as string,
        userId,
      });

      res.status(200).json({
        success: true,
        data: result.problems,
        stats: result.stats,
      });
    } catch (error: any) {
      console.error('Error fetching practice problems:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve practice problems',
        message: error?.message,
      });
    }
  }

  /**
   * GET /api/practice/problems/:slug
   * Fetch problem details and user's saved solution
   */
  static async getProblemBySlug(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const slug = req.params.slug as string;
      const userId = req.user?.id;

      const result = await PracticeService.getProblemBySlug(slug, userId);
      if (!result) {
        res.status(404).json({
          success: false,
          error: `Problem '${slug}' not found`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: result.problem,
        userProgress: result.userProgress,
      });
    } catch (error: any) {
      console.error(`Error fetching problem ${req.params.slug}:`, error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve problem details',
        message: error?.message,
      });
    }
  }

  /**
   * POST /api/practice/problems/:slug/run
   * Execute sample test cases without persisting
   */
  static async runTests(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const slug = req.params.slug as string;
      const { language, code } = req.body;

      if (!code || typeof code !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Code string is required',
        });
        return;
      }

      const summary = await PracticeService.runTests(slug, language || 'javascript', code);

      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error: any) {
      console.error(`Error running tests for ${req.params.slug}:`, error);
      res.status(500).json({
        success: false,
        error: 'Test execution failed',
        message: error?.message,
      });
    }
  }

  /**
   * POST /api/practice/problems/:slug/submit
   * Evaluate solution against all test cases and record progress
   */
  static async submitSolution(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const slug = req.params.slug as string;
      const { language, code } = req.body;
      const userId = req.user?.id || 'usr_guest';

      if (!code || typeof code !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Code string is required',
        });
        return;
      }

      const result = await PracticeService.submitSolution(slug, language || 'javascript', code, userId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error(`Error submitting solution for ${req.params.slug}:`, error);
      res.status(500).json({
        success: false,
        error: 'Submission failed',
        message: error?.message,
      });
    }
  }

  /**
   * GET /api/practice/stats
   * Fetch current user's practice metrics
   */
  static async getUserStats(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id || 'usr_guest';
      const stats = await PracticeService.getUserStats(userId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      console.error('Error fetching user stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve stats',
        message: error?.message,
      });
    }
  }
}
