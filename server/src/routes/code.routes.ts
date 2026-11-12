import { Router } from 'express';
import { CodeController } from '../controllers/code.controller';
import { authenticateUser } from '../middleware/auth.middleware';

const router = Router();

// POST /api/code/execute
router.post('/execute', authenticateUser, CodeController.executeCode);

export default router;

