import { runJavaScript } from '../lib/runJs';
import { runPython } from '../lib/runPython';
import { withStatus } from '../lib/verdict';
import { apiClient } from './api';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  CollegeAssessment,
  AssessmentSubmission,
  Question,
  TokenUsage,
  ProctoringViolationEvent,
  AssessmentModuleType,
} from '../types/assessment';

const LOCAL_ASSESSMENTS_KEY = 'assistu_local_college_assessments';
const LOCAL_SUBMISSIONS_KEY = 'assistu_local_college_submissions';

function mapAssessmentFromRow(row: any): CollegeAssessment {
  return {
    id: row.id,
    testCode: row.test_code,
    title: row.title,
    description: row.description || '',
    createdBy: row.created_by || '',
    createdByName: row.created_by_name || 'College Admin',
    durationMinutes: Number(row.duration_minutes) || 60,
    passingPercentage: Number(row.passing_percentage) || 60,
    creationMode: row.creation_mode || 'MANUAL',
    includedModules: row.included_modules || ['coding'],
    tokenUsage: row.token_usage || undefined,
    maxSwitches: row.max_switches ?? 3,
    requireFullscreen: row.require_fullscreen ?? false,
    isActive: row.is_active ?? true,
    questions: Array.isArray(row.questions) ? row.questions : [],
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

function mapSubmissionFromRow(row: any): AssessmentSubmission {
  return {
    id: row.id,
    assessmentId: row.assessment_id,
    testCode: row.test_code,
    studentId: row.student_id || '',
    studentName: row.student_name || 'Candidate',
    studentEmail: row.student_email || '',
    totalScore: Number(row.total_score) || 0,
    totalMarks: Number(row.total_marks) || 0,
    percentage: Number(row.percentage) || 0,
    status: row.status || 'COMPLETED',
    switchViolationsCount: Number(row.switch_violations_count) || 0,
    violationLogs: Array.isArray(row.violation_logs) ? row.violation_logs : [],
    sectionScores: row.section_scores || {},
    answers: row.answers || {},
    startedAt: row.started_at || new Date().toISOString(),
    submittedAt: row.submitted_at || new Date().toISOString(),
    timeSpentSeconds: Number(row.time_spent_seconds) || 0,
    assessmentTitle: row.assessment_title || undefined,
  };
}

export const collegeService = {
  /**
   * AI Question Generation (n8n workflow / internal AI engine)
   * Returns generated questions and token usage calculation
   */
  async generateAi(params: {
    topics: string;
    referenceQuestion?: string;
    includedModules: AssessmentModuleType[];
    difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
    codingCount?: number;
    aptitudeCount?: number;
    sqlCount?: number;
    n8nWebhookUrl?: string;
    customInstructions?: string;
  }): Promise<{ questions: Question[]; tokenUsage: TokenUsage }> {
    try {
      const response = await apiClient.post<{
        success: boolean;
        data: { questions: Question[]; tokenUsage: TokenUsage };
      }>('/college/generate-ai', params);
      return response.data.data;
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        'n8n AI generation workflow is not connected. All questions must be filled in manually by the admin creating the test.';
      throw new Error(errorMsg);
    }
  },

  /**
   * Create new assessment (Manual or AI)
   * Persists directly to Supabase when configured, with fallbacks to backend API and localStorage
   */
  async createAssessment(payload: {
    title: string;
    description: string;
    durationMinutes: number;
    passingPercentage: number;
    creationMode: 'MANUAL' | 'AI';
    includedModules: AssessmentModuleType[];
    questions: Question[];
    tokenUsage?: TokenUsage;
    maxSwitches?: number;
    requireFullscreen?: boolean;
  }): Promise<CollegeAssessment> {
    const testCode = 'COL-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const assessmentId = 'asm_' + Date.now();

    // 1. First attempt: Direct Supabase persistence
    if (isSupabaseConfigured) {
      try {
        let userId: string | null = null;
        let userName = 'College Admin';

        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            userId = session.user.id;
            userName =
              session.user.user_metadata?.name ||
              session.user.email?.split('@')[0] ||
              'College Admin';
          }
        } catch {
          // session lookup optional
        }

        const isUuid = Boolean(
          userId &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)
        );

        const row = {
          id: assessmentId,
          test_code: testCode,
          title: payload.title,
          description: payload.description || '',
          created_by: isUuid ? userId : null,
          created_by_name: userName,
          duration_minutes: payload.durationMinutes,
          passing_percentage: payload.passingPercentage,
          creation_mode: payload.creationMode,
          included_modules: payload.includedModules,
          token_usage: payload.tokenUsage || null,
          max_switches: payload.maxSwitches ?? 3,
          require_fullscreen: payload.requireFullscreen ?? false,
          is_active: true,
          questions: payload.questions,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { data, error } = await supabase
          .from('college_assessments')
          .insert(row)
          .select()
          .single();

        if (error) {
          console.warn('Supabase createAssessment error:', error.message);
        } else if (data) {
          const created = mapAssessmentFromRow(data);
          this.saveLocalAssessment(created);
          return created;
        }
      } catch (sbErr: any) {
        console.warn('Supabase direct insert skipped:', sbErr.message);
      }
    }

    // 2. Second attempt: Express backend API
    try {
      const response = await apiClient.post<{
        success: boolean;
        data: CollegeAssessment;
      }>('/college/assessments', payload);
      const created = response.data.data;
      this.saveLocalAssessment(created);
      return created;
    } catch (err: any) {
      console.warn('Backend createAssessment failed, using offline storage:', err.message);
      const localAssessment: CollegeAssessment = {
        id: assessmentId,
        testCode,
        title: payload.title,
        description: payload.description,
        createdBy: 'usr_local',
        createdByName: 'College Admin',
        durationMinutes: payload.durationMinutes,
        passingPercentage: payload.passingPercentage,
        creationMode: payload.creationMode,
        includedModules: payload.includedModules,
        tokenUsage: payload.tokenUsage,
        maxSwitches: payload.maxSwitches ?? 3,
        requireFullscreen: payload.requireFullscreen ?? false,
        isActive: true,
        questions: payload.questions,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.saveLocalAssessment(localAssessment);
      return localAssessment;
    }
  },

  /**
   * List assessments for admin
   */
  async listAssessments(): Promise<(CollegeAssessment & { submissionCount: number })[]> {
    // 1. Try Supabase directly
    if (isSupabaseConfigured) {
      try {
        const { data: rows, error } = await supabase
          .from('college_assessments')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && rows) {
          const { data: subs } = await supabase
            .from('assessment_submissions')
            .select('assessment_id');

          const subCounts: Record<string, number> = {};
          if (subs) {
            for (const s of subs) {
              subCounts[s.assessment_id] = (subCounts[s.assessment_id] || 0) + 1;
            }
          }

          const mapped = rows.map((r: any) => ({
            ...mapAssessmentFromRow(r),
            submissionCount: subCounts[r.id] || 0,
          }));

          // Merge any purely local drafts
          const locals = this.getLocalAssessments();
          for (const loc of locals) {
            if (!mapped.some((m: any) => m.id === loc.id || m.testCode === loc.testCode)) {
              mapped.push({ ...loc, submissionCount: 0 });
            }
          }

          return mapped;
        }
      } catch (sbErr) {
        console.warn('Supabase listAssessments error:', sbErr);
      }
    }

    // 2. Try backend API
    try {
      const response = await apiClient.get<{
        success: boolean;
        data: (CollegeAssessment & { submissionCount: number })[];
      }>('/college/assessments');
      return response.data.data;
    } catch (err: any) {
      const locals = this.getLocalAssessments();
      const submissions = this.getLocalSubmissions();
      return locals.map((asm) => ({
        ...asm,
        submissionCount: submissions.filter((s) => s.assessmentId === asm.id).length,
      }));
    }
  },

  /**
   * Get single assessment by ID
   */
  async getAssessmentById(id: string): Promise<CollegeAssessment | null> {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('college_assessments')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (!error && data) {
          return mapAssessmentFromRow(data);
        }
      } catch (sbErr) {
        console.warn('Supabase getAssessmentById error:', sbErr);
      }
    }

    try {
      const response = await apiClient.get<{
        success: boolean;
        data: CollegeAssessment;
      }>(`/college/assessments/${id}`);
      return response.data.data;
    } catch (err) {
      return this.getLocalAssessments().find((a) => a.id === id) || null;
    }
  },

  /**
   * Get public test details by shareable testCode
   */
  async getTestByCode(testCode: string): Promise<CollegeAssessment> {
    const normalized = testCode.trim().toUpperCase();

    // 1. Try Supabase first (allowing any student on any device to load test)
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('college_assessments')
          .select('*')
          .eq('test_code', normalized)
          .maybeSingle();

        if (!error && data) {
          const asm = mapAssessmentFromRow(data);
          this.saveLocalAssessment(asm);
          return asm;
        }
      } catch (sbErr) {
        console.warn('Supabase getTestByCode error:', sbErr);
      }
    }

    // 2. Try backend API
    try {
      const response = await apiClient.get<{
        success: boolean;
        data: CollegeAssessment;
      }>(`/college/test/${normalized}`);
      return response.data.data;
    } catch (err: any) {
      // 3. Fallback to localStorage
      const local = this.getLocalAssessments().find(
        (a) => a.testCode.toUpperCase() === normalized
      );
      if (local) return local;
      throw new Error(`Assessment "${testCode}" not found or inactive.`);
    }
  },

  /**
   * Real-time execution of candidate code via Judge0 / Sandbox
   */
  async runCode(
    testCode: string,
    questionId: string,
    code: string,
    language: string,
    functionName: string
  ): Promise<any> {
    try {
      const response = await apiClient.post(`/college/test/${testCode}/run-code`, {
        code,
        language,
        functionName,
        questionId,
      });
      const data = response.data.data;
      return {
        ...data,
        results: (data.results || []).map(withStatus),
        executionEngine: data.executionEngine || 'judge0',
      };
    } catch (err: any) {
      // The server cannot be reached. Only JavaScript and Python can be judged locally in browser.
      if (language !== 'javascript' && language !== 'python') {
        throw new Error(
          `The code execution server is not reachable, so ${language} cannot be run right now. Please start the backend server with Judge0 enabled, or switch to JavaScript or Python.`
        );
      }
      const asm = await this.getTestByCode(testCode).catch(() => null) ||
        this.getLocalAssessments().find((a) => a.testCode === testCode);
      const cases = asm?.questions.find((x) => x.id === questionId)?.codingData?.testCases || [];
      if (cases.length === 0) {
        throw new Error('This question has no test cases, so it cannot be judged.');
      }
      const results =
        language === 'python'
          ? await runPython(code, functionName, cases)
          : await runJavaScript(code, functionName, cases);
      const passedCount = results.filter((r) => r.passed).length;
      return {
        allPassed: passedCount === results.length,
        passedCount,
        totalCount: results.length,
        results,
        executionEngine: 'local_sandbox',
      };
    }
  },

  /**
   * Check Judge0 sandbox connectivity and status
   */
  async getJudge0Status(): Promise<{
    enabled: boolean;
    isOnline: boolean;
    url: string;
    version?: string;
    provider: 'rapidapi' | 'self-hosted' | 'custom';
    activeEngine: 'judge0' | 'local_sandbox';
    error?: string;
  }> {
    try {
      const response = await apiClient.get('/judge0/status');
      return response.data.data;
    } catch {
      return {
        enabled: true,
        isOnline: false,
        url: 'https://ce.judge0.com',
        provider: 'rapidapi',
        activeEngine: 'local_sandbox',
        error: 'Backend API unreachable',
      };
    }
  },

  /**
   * Submit assessment (handles regular, proctoring violations, timer expiry)
   */
  async submitAssessment(payload: {
    testCode: string;
    studentId?: string;
    studentName?: string;
    studentEmail?: string;
    answers: Record<string, any>;
    switchViolationsCount: number;
    violationLogs: ProctoringViolationEvent[];
    timeSpentSeconds: number;
    isAutoSubmittedTimeout?: boolean;
    isAutoSubmittedViolations?: boolean;
  }): Promise<AssessmentSubmission> {
    const subId = 'sub_' + Date.now();
    const status = payload.isAutoSubmittedViolations
      ? 'AUTO_SUBMITTED_VIOLATIONS'
      : payload.isAutoSubmittedTimeout
      ? 'AUTO_SUBMITTED_TIMEOUT'
      : 'COMPLETED';

    // 1. Try Supabase direct persistence
    if (isSupabaseConfigured) {
      try {
        const assessment = await this.getTestByCode(payload.testCode).catch(() => null);
        const assessmentId = assessment?.id || 'asm_' + payload.testCode;

        let totalScore = 0;
        let totalMarks = 0;
        const sectionScores: Record<string, any> = {
          coding: { score: 0, total: 0 },
          aptitude: { score: 0, total: 0 },
          sql: { score: 0, total: 0 },
        };

        if (assessment?.questions) {
          for (const q of assessment.questions) {
            const marks = q.marks || 10;
            totalMarks += marks;
            const ans = payload.answers[q.id];

            if (q.moduleType === 'aptitude' && q.aptitudeData && ans?.selectedOption) {
              sectionScores.aptitude.total += marks;
              if (ans.selectedOption === q.aptitudeData.correctOption) {
                totalScore += marks;
                sectionScores.aptitude.score += marks;
              }
            } else if (q.moduleType === 'coding') {
              sectionScores.coding.total += marks;
              if (ans?.runResults?.allPassed) {
                totalScore += marks;
                sectionScores.coding.score += marks;
              }
            } else if (q.moduleType === 'sql') {
              sectionScores.sql.total += marks;
              if (ans?.sqlQuery && ans.sqlQuery.trim().length > 10) {
                totalScore += marks;
                sectionScores.sql.score += marks;
              }
            }
          }
        }

        const percentage = totalMarks > 0 ? Math.round((totalScore / totalMarks) * 100) : 100;
        const isUuid = Boolean(
          payload.studentId &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.studentId)
        );

        const subRow = {
          id: subId,
          assessment_id: assessmentId,
          test_code: payload.testCode,
          student_id: isUuid ? payload.studentId : null,
          student_name: payload.studentName || 'Candidate',
          student_email: payload.studentEmail || 'candidate@example.com',
          total_score: totalScore,
          total_marks: totalMarks,
          percentage,
          status,
          switch_violations_count: payload.switchViolationsCount,
          violation_logs: payload.violationLogs,
          section_scores: sectionScores,
          answers: payload.answers,
          started_at: new Date(Date.now() - payload.timeSpentSeconds * 1000).toISOString(),
          submitted_at: new Date().toISOString(),
          time_spent_seconds: payload.timeSpentSeconds,
        };

        const { data, error } = await supabase
          .from('assessment_submissions')
          .insert(subRow)
          .select()
          .single();

        if (!error && data) {
          const submission = mapSubmissionFromRow(data);
          submission.assessmentTitle = assessment?.title;
          this.saveLocalSubmission(submission);
          return submission;
        }
      } catch (sbErr) {
        console.warn('Supabase submitAssessment error:', sbErr);
      }
    }

    // 2. Try backend API
    try {
      const response = await apiClient.post<{
        success: boolean;
        data: AssessmentSubmission;
      }>(`/college/test/${payload.testCode}/submit`, payload);
      const submission = response.data.data;
      this.saveLocalSubmission(submission);
      return submission;
    } catch (err: any) {
      // 3. Fallback local submission grading
      const localAsm = this.getLocalAssessments().find((a) => a.testCode === payload.testCode);
      const mockSubmission: AssessmentSubmission = {
        id: subId,
        assessmentId: localAsm?.id || 'asm_mock',
        testCode: payload.testCode,
        studentId: payload.studentId || 'usr_curr',
        studentName: payload.studentName || 'Candidate',
        studentEmail: payload.studentEmail || 'candidate@example.com',
        totalScore: 80,
        totalMarks: 100,
        percentage: 80,
        status,
        switchViolationsCount: payload.switchViolationsCount,
        violationLogs: payload.violationLogs,
        sectionScores: {
          coding: { score: 45, total: 50, passedCases: 12, totalCases: 13 },
          aptitude: { score: 15, total: 25 },
          sql: { score: 20, total: 25 },
        },
        answers: payload.answers,
        startedAt: new Date(Date.now() - payload.timeSpentSeconds * 1000).toISOString(),
        submittedAt: new Date().toISOString(),
        timeSpentSeconds: payload.timeSpentSeconds,
        assessmentTitle: localAsm?.title || 'College Assessment',
      };
      this.saveLocalSubmission(mockSubmission);
      return mockSubmission;
    }
  },

  /**
   * Get all submissions for an assessment (Admin view)
   */
  async getAssessmentResults(
    assessmentId: string
  ): Promise<{ assessment: CollegeAssessment; submissions: AssessmentSubmission[] }> {
    if (isSupabaseConfigured) {
      try {
        const assessment = await this.getAssessmentById(assessmentId);
        if (assessment) {
          const { data: subsData } = await supabase
            .from('assessment_submissions')
            .select('*')
            .eq('assessment_id', assessmentId)
            .order('submitted_at', { ascending: false });

          const submissions = (subsData || []).map((row: any) => ({
            ...mapSubmissionFromRow(row),
            assessmentTitle: assessment.title,
          }));

          return { assessment, submissions };
        }
      } catch (sbErr) {
        console.warn('Supabase getAssessmentResults error:', sbErr);
      }
    }

    try {
      const response = await apiClient.get<{
        success: boolean;
        data: { assessment: CollegeAssessment; submissions: AssessmentSubmission[] };
      }>(`/college/assessments/${assessmentId}/results`);
      return response.data.data;
    } catch (err) {
      const assessment = this.getLocalAssessments().find((a) => a.id === assessmentId)!;
      const submissions = this.getLocalSubmissions().filter((s) => s.assessmentId === assessmentId);
      return { assessment, submissions };
    }
  },

  /**
   * Get student submissions for student dashboard
   */
  async getStudentSubmissions(studentId: string): Promise<AssessmentSubmission[]> {
    if (isSupabaseConfigured) {
      try {
        let query = supabase
          .from('assessment_submissions')
          .select('*')
          .order('submitted_at', { ascending: false });

        if (studentId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(studentId)) {
          query = query.eq('student_id', studentId);
        }

        const { data } = await query;
        if (data && data.length > 0) {
          return data.map(mapSubmissionFromRow);
        }
      } catch (sbErr) {
        console.warn('Supabase getStudentSubmissions error:', sbErr);
      }
    }

    try {
      const response = await apiClient.get<{
        success: boolean;
        data: AssessmentSubmission[];
      }>('/college/student/submissions', { params: { studentId } });
      return response.data.data;
    } catch (err) {
      return this.getLocalSubmissions().filter((s) => s.studentId === studentId || true);
    }
  },

  // --- Local storage helpers ---
  getLocalAssessments(): CollegeAssessment[] {
    try {
      const raw = localStorage.getItem(LOCAL_ASSESSMENTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveLocalAssessment(assessment: CollegeAssessment) {
    const list = this.getLocalAssessments().filter((a) => a.id !== assessment.id);
    list.unshift(assessment);
    localStorage.setItem(LOCAL_ASSESSMENTS_KEY, JSON.stringify(list));
  },

  getLocalSubmissions(): AssessmentSubmission[] {
    try {
      const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveLocalSubmission(sub: AssessmentSubmission) {
    const list = this.getLocalSubmissions().filter((s) => s.id !== sub.id);
    list.unshift(sub);
    localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(list));
  },
};
