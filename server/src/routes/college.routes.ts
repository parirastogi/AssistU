import { Router } from 'express';
import { CollegeController } from '../controllers/college.controller';
import { authenticateUser } from '../middleware/auth.middleware';

const router = Router();

// AI Assessment Generation (with n8n webhook and token tracking)
router.post('/generate-ai', authenticateUser, CollegeController.generateAi);

// Admin Assessment Management
router.post('/assessments', authenticateUser, CollegeController.createAssessment);
router.get('/assessments', authenticateUser, CollegeController.listAssessments);
router.get('/assessments/:id', authenticateUser, CollegeController.getAssessmentById);
router.get('/assessments/:id/results', authenticateUser, CollegeController.getAssessmentResults);

// Public / Student Test Links
router.get('/test/:testCode', CollegeController.getTestByCode);
router.post('/test/:testCode/run-code', CollegeController.runCode);
router.post('/test/:testCode/submit', CollegeController.submitAssessment);

// Student Dashboard History
router.get('/student/submissions', authenticateUser, CollegeController.getStudentSubmissions);

export default router;
