import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import collegeRoutes from './college.routes';
import dsaRoutes from './dsa.routes';
import codeRoutes from './code.routes';
import practiceRoutes from './practice.routes';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'AssistU API',
    version: '1.0.0',
    phase: 'College Assessment & DSA Prompting Round Active',
  });
});

// Mount modules
router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/college', collegeRoutes);
router.use('/dsa', dsaRoutes);
router.use('/code', codeRoutes);
router.use('/practice', practiceRoutes);

export default router;
