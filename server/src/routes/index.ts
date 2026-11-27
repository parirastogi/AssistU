import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import collegeRoutes from './college.routes';
import judge0Routes from './judge0.routes';
import dsaRoutes from './dsa.routes';
import practiceRoutes from './practice.routes';
import codeRoutes from './code.routes';
import mockInterviewRoutes from './mockInterview.routes';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'AssistU API',
    version: '1.0.0',
    phase: 'DSA Prompting Round + Coding Practice Active',
  });
});

// Mount modules
router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/college', collegeRoutes);
router.use('/judge0', judge0Routes);
router.use('/dsa', dsaRoutes);
router.use('/practice', practiceRoutes);
router.use('/code', codeRoutes);
router.use('/mock-interview', mockInterviewRoutes);

export default router;
