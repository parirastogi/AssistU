import crypto from 'crypto';
import {
  CollegeAssessment,
  Question,
  AssessmentSubmission,
  AssessmentModuleType,
  TokenUsage,
  ProctoringViolationEvent,
} from '../types/assessment.types';
import { CodeExecutionService } from './codeExecution.service';
import { getSupabaseAdmin } from '../config/supabase';

// In-memory store fallback with mock pre-seeded assessments if needed
const assessmentsStore = new Map<string, CollegeAssessment>();
const testCodeIndex = new Map<string, string>(); // testCode -> assessmentId
const submissionsStore = new Map<string, AssessmentSubmission>();

export interface CreateAssessmentInput {
  title: string;
  description: string;
  durationMinutes: number;
  passingPercentage: number;
  creationMode: 'MANUAL' | 'AI';
  includedModules: AssessmentModuleType[];
  questions: Omit<Question, 'assessmentId'>[];
  tokenUsage?: TokenUsage;
  maxSwitches?: number;
  requireFullscreen?: boolean;
}

export interface SubmitAssessmentInput {
  testCode: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  answers: Record<string, any>;
  switchViolationsCount: number;
  violationLogs: ProctoringViolationEvent[];
  timeSpentSeconds: number;
  isAutoSubmittedTimeout?: boolean;
  isAutoSubmittedViolations?: boolean;
}

export class CollegeAssessmentService {
  /**
   * Generate an uppercase 6-character alphanumeric test code prefixed with 'COL-'
   */
  static generateTestCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'COL-';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  /**
   * Create a new college assessment
   */
  static createAssessment(
    input: CreateAssessmentInput,
    adminUser: { id: string; name?: string; email?: string }
  ): CollegeAssessment {
    const assessmentId = 'asm_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    let testCode = this.generateTestCode();

    // Ensure uniqueness
    while (testCodeIndex.has(testCode)) {
      testCode = this.generateTestCode();
    }

    const now = new Date().toISOString();

    const questionsWithIds: Question[] = input.questions.map((q, idx) => ({
      ...q,
      id: q.id || `q_${assessmentId}_${idx + 1}`,
      assessmentId,
      orderIndex: idx + 1,
    }));

    const assessment: CollegeAssessment = {
      id: assessmentId,
      testCode,
      title: input.title,
      description: input.description,
      createdBy: adminUser.id,
      createdByName: adminUser.name || adminUser.email?.split('@')[0] || 'College Admin',
      durationMinutes: input.durationMinutes || 60,
      passingPercentage: input.passingPercentage || 60,
      creationMode: input.creationMode,
      includedModules: input.includedModules,
      tokenUsage: input.tokenUsage,
      maxSwitches: input.maxSwitches ?? 3,
      requireFullscreen: input.requireFullscreen ?? true,
      isActive: true,
      questions: questionsWithIds,
      createdAt: now,
      updatedAt: now,
    };

    assessmentsStore.set(assessmentId, assessment);
    testCodeIndex.set(testCode, assessmentId);

    // Asynchronously sync to Supabase database
    try {
      const supabaseAdmin = getSupabaseAdmin();
      const isUuid = Boolean(
        adminUser.id &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(adminUser.id)
      );

      Promise.resolve(
        supabaseAdmin
          .from('college_assessments')
          .insert({
            id: assessment.id,
            test_code: assessment.testCode,
            title: assessment.title,
            description: assessment.description,
            created_by: isUuid ? adminUser.id : null,
            created_by_name: assessment.createdByName,
            duration_minutes: assessment.durationMinutes,
            passing_percentage: assessment.passingPercentage,
            creation_mode: assessment.creationMode,
            included_modules: assessment.includedModules,
            token_usage: assessment.tokenUsage || null,
            max_switches: assessment.maxSwitches,
            require_fullscreen: assessment.requireFullscreen,
            is_active: assessment.isActive,
            questions: assessment.questions,
            created_at: assessment.createdAt,
            updated_at: assessment.updatedAt,
          })
      )
        .then(({ error }: any) => {
          if (error) {
            console.warn('Backend Supabase sync warning:', error.message);
          } else {
            console.log('Backend assessment synced to Supabase database.');
          }
        })
        .catch((err: any) => console.warn('Supabase sync error:', err.message));
    } catch {
      // Supabase unconfigured or offline
    }

    console.log(`✅ Assessment created: "${assessment.title}" (Code: ${testCode}, ID: ${assessmentId})`);
    return assessment;
  }

  /**
   * Get assessment by ID
   */
  static getAssessmentById(id: string): CollegeAssessment | null {
    return assessmentsStore.get(id) || null;
  }

  /**
   * Get assessment by public Test Code (for student taking the test)
   */
  static getAssessmentByTestCode(testCode: string): CollegeAssessment | null {
    const normalizedCode = testCode.trim().toUpperCase();
    const id = testCodeIndex.get(normalizedCode);
    if (!id) return null;
    return assessmentsStore.get(id) || null;
  }

  /**
   * List all assessments created by an admin or all active ones
   */
  static listAssessments(adminId?: string): (CollegeAssessment & { submissionCount: number })[] {
    const list: (CollegeAssessment & { submissionCount: number })[] = [];
    for (const assessment of assessmentsStore.values()) {
      if (!adminId || assessment.createdBy === adminId || adminId === 'usr_guest') {
        const submissionCount = Array.from(submissionsStore.values()).filter(
          (s) => s.assessmentId === assessment.id
        ).length;

        list.push({
          ...assessment,
          submissionCount,
        });
      }
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  /**
   * Submit student assessment and evaluate all sections (supports Judge0 secure execution)
   */
  static async submitAssessment(input: SubmitAssessmentInput): Promise<AssessmentSubmission> {
    const assessment = this.getAssessmentByTestCode(input.testCode);
    if (!assessment) {
      throw new Error(`Assessment with code "${input.testCode}" not found.`);
    }

    const submissionId = 'sub_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    const now = new Date().toISOString();

    let totalScore = 0;
    let totalMarks = 0;

    const sectionScores: Record<
      string,
      { score: number; total: number; passedCases?: number; totalCases?: number }
    > = {
      coding: { score: 0, total: 0, passedCases: 0, totalCases: 0 },
      aptitude: { score: 0, total: 0 },
      sql: { score: 0, total: 0 },
    };

    const gradedAnswers: Record<string, any> = {};

    // Evaluate each question
    for (const question of assessment.questions) {
      totalMarks += question.marks;
      const studentAnswer = input.answers[question.id];

      if (question.moduleType === 'coding') {
        sectionScores.coding.total += question.marks;
        const code = studentAnswer?.code || '';
        const lang = studentAnswer?.language || 'javascript';
        const codingData = question.codingData;

        if (codingData && codingData.testCases && codingData.testCases.length > 0) {
          const runSummary = await CodeExecutionService.execute(
            code,
            lang,
            codingData.functionName,
            codingData.testCases
          );

          const totalCases = codingData.testCases.length;
          const passedCases = runSummary.passedCount;
          sectionScores.coding.totalCases = (sectionScores.coding.totalCases || 0) + totalCases;
          sectionScores.coding.passedCases = (sectionScores.coding.passedCases || 0) + passedCases;

          // Partial marks proportional to testcases passed
          const questionScore = Math.round((passedCases / totalCases) * question.marks);
          totalScore += questionScore;
          sectionScores.coding.score += questionScore;

          gradedAnswers[question.id] = {
            moduleType: 'coding',
            code,
            language: lang,
            scoreAwarded: questionScore,
            passed: runSummary.allPassed,
            testResults: runSummary.results,
          };
        } else {
          gradedAnswers[question.id] = {
            moduleType: 'coding',
            code,
            language: lang,
            scoreAwarded: 0,
            passed: false,
          };
        }
      } else if (question.moduleType === 'aptitude') {
        sectionScores.aptitude.total += question.marks;
        const selectedOption = studentAnswer?.selectedOption;
        const isCorrect = selectedOption === question.aptitudeData?.correctOption;
        const scoreAwarded = isCorrect ? question.marks : 0;

        totalScore += scoreAwarded;
        sectionScores.aptitude.score += scoreAwarded;

        gradedAnswers[question.id] = {
          moduleType: 'aptitude',
          selectedOption,
          scoreAwarded,
          passed: isCorrect,
          correctOption: question.aptitudeData?.correctOption,
          explanation: question.aptitudeData?.explanation,
        };
      } else if (question.moduleType === 'sql') {
        sectionScores.sql.total += question.marks;
        const query = (studentAnswer?.sqlQuery || '').trim().toLowerCase();
        // Check for presence of essential SQL keywords in query
        const hasSelect = query.includes('select');
        const hasFrom = query.includes('from');
        const hasWhere = query.includes('where');
        const isPass = hasSelect && hasFrom && (hasWhere || query.includes('group by') || query.includes('order by'));
        const scoreAwarded = isPass ? question.marks : Math.round(question.marks * 0.4);

        totalScore += scoreAwarded;
        sectionScores.sql.score += scoreAwarded;

        gradedAnswers[question.id] = {
          moduleType: 'sql',
          sqlQuery: studentAnswer?.sqlQuery || '',
          scoreAwarded,
          passed: isPass,
        };
      }
    }

    const percentage = totalMarks > 0 ? Math.round((totalScore / totalMarks) * 100) : 0;

    // Determine status based on violations or timeout
    let status: AssessmentSubmission['status'] = 'COMPLETED';
    if (input.isAutoSubmittedViolations || input.switchViolationsCount >= assessment.maxSwitches) {
      status = 'AUTO_SUBMITTED_VIOLATIONS';
    } else if (input.isAutoSubmittedTimeout) {
      status = 'AUTO_SUBMITTED_TIMEOUT';
    }

    const submission: AssessmentSubmission = {
      id: submissionId,
      assessmentId: assessment.id,
      testCode: assessment.testCode,
      studentId: input.studentId,
      studentName: input.studentName,
      studentEmail: input.studentEmail,
      totalScore,
      totalMarks,
      percentage,
      status,
      switchViolationsCount: input.switchViolationsCount,
      violationLogs: input.violationLogs || [],
      sectionScores,
      answers: gradedAnswers,
      startedAt: new Date(Date.now() - input.timeSpentSeconds * 1000).toISOString(),
      submittedAt: now,
      timeSpentSeconds: input.timeSpentSeconds,
    };

    submissionsStore.set(submissionId, submission);

    console.log(
      `📝 Submission recorded: Student "${submission.studentName}" on "${assessment.title}" — Score: ${percentage}% (${status})`
    );

    return submission;
  }

  /**
   * Get all submissions for an assessment (Admin view)
   */
  static getSubmissionsByAssessment(assessmentId: string): AssessmentSubmission[] {
    return Array.from(submissionsStore.values())
      .filter((s) => s.assessmentId === assessmentId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  /**
   * Get all submissions for a student (Student dashboard view)
   */
  static getSubmissionsByStudent(studentId: string): (AssessmentSubmission & { assessmentTitle: string })[] {
    return Array.from(submissionsStore.values())
      .filter((s) => s.studentId === studentId)
      .map((sub) => {
        const assessment = assessmentsStore.get(sub.assessmentId);
        return {
          ...sub,
          assessmentTitle: assessment?.title || 'College Assessment',
        };
      })
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }
}
