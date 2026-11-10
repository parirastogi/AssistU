import { Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../types';
import { UserService } from '../services/user.service';

const syncProfileSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  role: z.enum(['STUDENT', 'ADMIN']).optional(),
});

export class AuthController {
  /**
   * POST /api/auth/profile
   * Creates or ensures public.profiles record matches authenticated user
   */
  static async syncProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const parseResult = syncProfileSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({
          success: false,
          error: 'Validation failed',
          issues: parseResult.error.issues,
        });
        return;
      }

      const name = parseResult.data.name || req.user.profile?.name || req.user.email.split('@')[0];
      const role = parseResult.data.role || req.user.role || 'STUDENT';

      const profile = await UserService.upsertProfile(
        req.user.id,
        req.user.email,
        name,
        role
      );

      res.status(200).json({
        success: true,
        message: 'Profile synchronized successfully',
        data: profile,
      });
    } catch (error: any) {
      console.error('Error in syncProfile:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to synchronize profile',
        message: error.message,
      });
    }
  }
}
