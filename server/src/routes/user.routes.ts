import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import { authorizeRole } from '../middleware/role.middleware';
import { AuthenticatedRequest } from '../types';

const router = Router();

// GET /api/user/profile - Protected: returns current user's profile
router.get('/profile', authenticateUser, UserController.getProfile);

// PUT /api/user/profile - Protected: updates current user's profile
router.put('/profile', authenticateUser, UserController.updateProfile);

// GET /api/user/admin-only - Protected: checks admin role authorization
router.get('/admin-only', authenticateUser, authorizeRole(['ADMIN']), (req: AuthenticatedRequest, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome College Admin! You have access to administrative controls.',
    user: req.user,
  });
});

export default router;
