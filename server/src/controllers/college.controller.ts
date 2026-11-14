import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { AiGeneratorService } from '../services/aiGenerator.service';
import { CollegeAssessmentService } from '../services/collegeAssessment.service';
import { CodeExecutionService } from '../services/codeExecution.service';
import { TestCase } from '../types/assessment.types';

export class CollegeController {
  /**
   * POST /api/college/generate-ai
   * AI Question Generation with n8n workflow integration & token tracking
   */
  static async generateAi(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const {
        topics,
        referenceQuestion,
        includedModules,
        difficulty,
        codingCount,
        aptitudeCount,
        sqlCount,
        n8nWebhookUrl,
        customInstructions,
      } = req.body;

      if (!topics) {
        res.status(400).json({
          success: false,
          error: 'Please specify the topics or concepts for the assessment questions.',
        });
        return;
      }

      if (!includedModules || !Array.isArray(includedModules) || includedModules.length === 0) {
        res.status(400).json({
          success: false,
          error: 'Please select at least one module (e.g. coding, aptitude, sql).',
        });
        return;
      }

      const result = await AiGeneratorService.generateAssessment({
        topics,
        referenceQuestion,
        includedModules,
        difficulty: difficulty || 'Medium',
        codingCount: codingCount ?? 1,
        aptitudeCount: aptitudeCount ?? 2,
        sqlCount: sqlCount ?? 1,
        n8nWebhookUrl,
        customInstructions,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error generating AI assessment:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate assessment questions with AI',
        message: error.message,
      });
    }
  }

  /**
   * POST /api/college/assessments
   * Create new assessment (manual or AI)
   */
  static async createAssessment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const {
        title,
        description,
        durationMinutes,
        passingPercentage,
        creationMode,
        includedModules,
        questions,
        tokenUsage,
        maxSwitches,
        requireFullscreen,
      } = req.body;

      if (!title) {
        res.status(400).json({
          success: false,
          error: 'Assessment title is required.',
        });
        return;
      }

      if (!questions || !Array.isArray(questions) || questions.length === 0) {
        res.status(400).json({
          success: false,
          error: 'Assessment must contain at least one question.',
        });
        return;
      }

      const user = req.user || { id: 'usr_guest', email: 'admin@college.edu', role: 'ADMIN' };

      const assessment = CollegeAssessmentService.createAssessment(
        {
          title,
          description: description || '',
          durationMinutes: Number(durationMinutes) || 60,
          passingPercentage: Number(passingPercentage) || 60,
          creationMode: creationMode || 'MANUAL',
          includedModules: includedModules || ['coding'],
          questions,
          tokenUsage,
          maxSwitches: maxSwitches ?? 3,
          requireFullscreen: requireFullscreen ?? true,
        },
        user
      );

      res.status(201).json({
        success: true,
        data: assessment,
        message: 'Assessment created successfully! Link generated.',
      });
    } catch (error: any) {
      console.error('Error creating assessment:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create assessment',
        message: error.message,
      });
    }
  }

  /**
   * GET /api/college/assessments
   * List all assessments created by the admin
   */
  static async listAssessments(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const adminId = req.user?.id;
      const list = CollegeAssessmentService.listAssessments(adminId);
      res.status(200).json({
        success: true,
        data: list,
      });
    } catch (error: any) {
      console.error('Error listing assessments:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve assessments',
      });
    }
  }

  /**
   * GET /api/college/assessments/:id
   * Get single assessment by ID (Admin)
   */
  static async getAssessmentById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const assessment = CollegeAssessmentService.getAssessmentById(id);
      if (!assessment) {
        res.status(404).json({
          success: false,
          error: 'Assessment not found',
        });
        return;
      }
      res.status(200).json({
        success: true,
        data: assessment,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch assessment',
      });
    }
  }

  /**
   * GET /api/college/assessments/:id/results
   * Get student results and proctoring logs for an assessment
   */
  static async getAssessmentResults(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const assessment = CollegeAssessmentService.getAssessmentById(id);
      if (!assessment) {
        res.status(404).json({
          success: false,
          error: 'Assessment not found',
        });
        return;
      }

      const submissions = CollegeAssessmentService.getSubmissionsByAssessment(id);
      res.status(200).json({
        success: true,
        data: {
          assessment,
          submissions,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch assessment results',
      });
    }
  }

  /**
   * GET /api/college/test/:testCode
   * Student loads the test using the link or code
   */
  static async getTestByCode(req: Request, res: Response): Promise<void> {
    try {
      const testCode = req.params.testCode as string;
      const assessment = CollegeAssessmentService.getAssessmentByTestCode(testCode);

      if (!assessment) {
        res.status(404).json({
          success: false,
          error: `Assessment with code "${testCode}" does not exist or has expired.`,
        });
        return;
      }

      if (!assessment.isActive) {
        res.status(403).json({
          success: false,
          error: 'This assessment is currently disabled by the instructor.',
        });
        return;
      }

      // Return questions with hidden test cases obscured for integrity
      const studentSafeQuestions = assessment.questions.map((q) => {
        if (q.moduleType === 'coding' && q.codingData) {
          return {
            ...q,
            codingData: {
              ...q.codingData,
              testCases: q.codingData.testCases.map((tc) => ({
                id: tc.id,
                input: tc.isHidden ? '[Hidden]' : tc.input,
                expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
                isHidden: tc.isHidden,
                explanation: tc.isHidden ? undefined : tc.explanation,
              })),
            },
          };
        }
        return q;
      });

      res.status(200).json({
        success: true,
        data: {
          ...assessment,
          questions: studentSafeQuestions,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve test details',
      });
    }
  }

  /**
   * POST /api/college/test/:testCode/run-code
   * Run candidate code against sample test cases
   */
  static async runCode(req: Request, res: Response): Promise<void> {
    try {
      const testCode = req.params.testCode as string;
      const { code, language, functionName, questionId } = req.body;

      const assessment = CollegeAssessmentService.getAssessmentByTestCode(testCode);
      if (!assessment) {
        res.status(404).json({ success: false, error: 'Assessment not found' });
        return;
      }

      const question = assessment.questions.find((q) => q.id === questionId);
      if (!question || !question.codingData) {
        res.status(404).json({ success: false, error: 'Coding question not found' });
        return;
      }

      // Run against visible test cases for real-time feedback
      const visibleTestCases = question.codingData.testCases.filter((tc) => !tc.isHidden);
      const testCasesToRun = visibleTestCases.length > 0 ? visibleTestCases : question.codingData.testCases.slice(0, 3);

      const summary = await CodeExecutionService.execute(
        code,
        language || 'javascript',
        functionName || question.codingData.functionName,
        testCasesToRun
      );

      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error: any) {
      console.error('Error running code:', error);
      res.status(500).json({
        success: false,
        error: 'Error executing code in sandbox',
        message: error.message,
      });
    }
  }

  /**
   * POST /api/college/test/:testCode/submit
   * Submit student answers (supports regular submission, 3 switch auto-submit, and timer expiry auto-submit)
   */
  static async submitAssessment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const testCode = req.params.testCode as string;
      const {
        answers,
        switchViolationsCount,
        violationLogs,
        timeSpentSeconds,
        isAutoSubmittedTimeout,
        isAutoSubmittedViolations,
        studentId,
        studentName,
        studentEmail,
      } = req.body;

      // Extract student identification
      const resolvedStudentId = studentId || req.user?.id || 'usr_' + Date.now();
      const resolvedStudentName = studentName || req.user?.profile?.name || req.user?.email?.split('@')[0] || 'Candidate';
      const resolvedStudentEmail = studentEmail || req.user?.email || 'candidate@college.edu';

      const submission = await CollegeAssessmentService.submitAssessment({
        testCode,
        studentId: resolvedStudentId,
        studentName: resolvedStudentName,
        studentEmail: resolvedStudentEmail,
        answers: answers || {},
        switchViolationsCount: Number(switchViolationsCount) || 0,
        violationLogs: violationLogs || [],
        timeSpentSeconds: Number(timeSpentSeconds) || 0,
        isAutoSubmittedTimeout: Boolean(isAutoSubmittedTimeout),
        isAutoSubmittedViolations: Boolean(isAutoSubmittedViolations),
      });

      res.status(200).json({
        success: true,
        data: submission,
        message: 'Assessment submitted successfully.',
      });
    } catch (error: any) {
      console.error('Error submitting assessment:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to submit assessment',
        message: error.message,
      });
    }
  }

  /**
   * GET /api/college/student/submissions
   * Get all submissions completed by the authenticated student
   */
  static async getStudentSubmissions(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const studentId = req.user?.id || req.query.studentId as string;
      if (!studentId) {
        res.status(400).json({ success: false, error: 'Student ID is required' });
        return;
      }

      const submissions = CollegeAssessmentService.getSubmissionsByStudent(studentId);
      res.status(200).json({
        success: true,
        data: submissions,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve student submissions',
      });
    }
  }
}
