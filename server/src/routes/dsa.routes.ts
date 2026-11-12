import { Router } from 'express';
import { DsaController } from '../controllers/dsa.controller';
import { authenticateUser } from '../middleware/auth.middleware';

const router = Router();

// Question Library
router.get('/problems', DsaController.listProblems);
router.get('/problems/:problemId', DsaController.getProblemById);

// Sessions
router.post('/sessions', authenticateUser, DsaController.createOrGetSession);
router.get('/sessions/:sessionId', authenticateUser, DsaController.getSession);
router.get('/sessions/:sessionId/history', authenticateUser, DsaController.getSessionHistory);

// AI Conversation (Reasoning Phase)
router.post('/sessions/:sessionId/messages', authenticateUser, DsaController.sendMessage);
router.get('/sessions/:sessionId/evaluation', authenticateUser, DsaController.getEvaluation);

// Coding Phase (Editor Progress, Execution & Submission)
router.post('/sessions/:sessionId/code', authenticateUser, DsaController.saveCode);
router.post('/sessions/:sessionId/run', authenticateUser, DsaController.runCode);
router.post('/sessions/:sessionId/submissions', authenticateUser, DsaController.submitCode);
router.get('/sessions/:sessionId/submissions', authenticateUser, DsaController.getSubmissions);

// Reference Solution (Protected)
router.get('/sessions/:sessionId/solution', authenticateUser, DsaController.getReferenceSolution);

export default router;

