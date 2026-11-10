import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateUser } from '../middleware/auth.middleware';

const router = Router();

// POST /api/auth/profile - Protected: Syncs/creates profile in database
router.post('/profile', authenticateUser, AuthController.syncProfile);

export default router;
