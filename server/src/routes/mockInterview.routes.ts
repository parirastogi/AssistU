import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { MockInterviewController } from '../controllers/mockInterview.controller';
import { authenticateMockInterviewUser } from '../middleware/mockInterviewAuth.middleware';
import { RESUME_MAX_FILE_SIZE_BYTES } from '../services/resumeParser.service';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: RESUME_MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const isPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
    const isPdfMime =
      file.mimetype === 'application/pdf' ||
      file.mimetype === 'application/x-pdf' ||
      file.mimetype === 'application/octet-stream';

    if (!isPdfExt || !isPdfMime) {
      cb(new Error('Only PDF files (.pdf) are allowed for resume upload.'));
      return;
    }
    cb(null, true);
  },
});

function handleResumeUploadMiddleware(req: Request, res: Response, next: NextFunction): void {
  upload.single('resume')(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }

    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Resume PDF exceeds the maximum allowed size of 5 MB.'
          : `Upload failed: ${err.message}`;
      res.status(400).json({ success: false, error: message });
      return;
    }

    const message = err instanceof Error ? err.message : 'Invalid file upload.';
    res.status(400).json({ success: false, error: message });
  });
}

// All Mock Interview routes require strict authenticated user identity
router.use(authenticateMockInterviewUser);

// Resume parsing
router.post('/resume/parse', handleResumeUploadMiddleware, MockInterviewController.parseResume);

// Interview sessions & history
router.post('/sessions', MockInterviewController.createSession);
router.get('/sessions', MockInterviewController.listSessions);
router.get('/sessions/:sessionId', MockInterviewController.getSession);
router.delete('/sessions/:sessionId', MockInterviewController.deleteSession);

// Conversational interview flow & evaluation
router.post('/sessions/:sessionId/answers', MockInterviewController.submitAnswer);
router.post('/sessions/:sessionId/evaluate', MockInterviewController.evaluateAnswer);
router.post('/sessions/:sessionId/follow-up', MockInterviewController.generateFollowUp);

// Completion & final results
router.post('/sessions/:sessionId/complete', MockInterviewController.completeSession);
router.get('/sessions/:sessionId/results', MockInterviewController.getResults);

export default router;
