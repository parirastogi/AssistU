import { Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../types';
import { UserService } from '../services/user.service';

const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
});

export class UserController {
  /**
   * GET /api/user/profile
   * Retrieves profile of currently authenticated user
   */
  static async getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      let profile = req.user.profile;
      if (!profile) {
        profile = await UserService.getProfileById(req.user.id) || undefined;
      }

      if (!profile) {
        // Fallback profile if row hasn't been created yet
        profile = await UserService.upsertProfile(
          req.user.id,
          req.user.email,
          req.user.email.split('@')[0],
          req.user.role
        );
      }

      res.status(200).json({
        success: true,
        data: profile,
      });
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve profile',
        message: error.message,
      });
    }
  }

  /**
   * PUT /api/user/profile
   * Updates current user's profile details
   */
  static async updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const parseResult = updateProfileSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({
          success: false,
          error: 'Validation failed',
          issues: parseResult.error.issues,
        });
        return;
      }

      const updated = await UserService.updateProfile(req.user.id, {
        name: parseResult.data.name,
      });

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: updated,
      });
    } catch (error: any) {
      console.error('Error updating profile:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update profile',
        message: error.message,
      });
    }
  }
}
