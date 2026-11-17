import { Router } from 'express';
import { Judge0Controller } from '../controllers/judge0.controller';

const router = Router();

// Health check and metadata
router.get('/status', Judge0Controller.getStatus);
router.get('/languages', Judge0Controller.getLanguages);

// Direct code execution
router.post('/run', Judge0Controller.runCode);

export default router;
