import { Router } from 'express';
import { PracticeController } from '../controllers/practice.controller';
import { optionalAuthenticateUser, authenticateUser } from '../middleware/auth.middleware';

const router = Router();

// Problem listing & problem details (supports optional auth to show progress)
router.get('/problems', optionalAuthenticateUser, PracticeController.getProblems);
router.get('/problems/:slug', optionalAuthenticateUser, PracticeController.getProblemBySlug);

// Running code tests (optional/public)
router.post('/problems/:slug/run', optionalAuthenticateUser, PracticeController.runTests);

// Submitting code solution (requires user session or guest)
router.post('/problems/:slug/submit', optionalAuthenticateUser, PracticeController.submitSolution);

// User metrics & stats
router.get('/stats', optionalAuthenticateUser, PracticeController.getUserStats);

export default router;
