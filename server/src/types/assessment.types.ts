export type AssessmentModuleType = 'coding' | 'aptitude' | 'sql';

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  explanation?: string;
  timeLimitMs?: number;
}

export interface CodingQuestionData {
  functionName: string;
  starterCode: {
    javascript: string;
    python: string;
    cpp?: string;
    java?: string;
  };
  testCases: TestCase[];
  solutionCode?: string;
  constraints?: string[];
  examples?: Array<{ input: string; output: string; explanation?: string }>;
}

export interface AptitudeOption {
  id: string; // 'A' | 'B' | 'C' | 'D'
  text: string;
}

export interface AptitudeQuestionData {
  options: AptitudeOption[];
  correctOption: string;
  explanation: string;
  category?: string;
}

export interface SqlQuestionData {
  schemaSql: string;
  initialQuery: string;
  expectedQuery: string;
  sampleTables?: Array<{ tableName: string; columns: string[]; rows: any[][] }>;
  expectedResultJson?: string;
}

export interface Question {
  id: string;
  assessmentId: string;
  moduleType: AssessmentModuleType;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
  orderIndex: number;
  codingData?: CodingQuestionData;
  aptitudeData?: AptitudeQuestionData;
  sqlData?: SqlQuestionData;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  model: string;
  promptPreview?: string;
  estimatedCostUsd?: number;
}

export interface CollegeAssessment {
  id: string;
  testCode: string; // e.g. COL-8F72K9
  title: string;
  description: string;
  createdBy: string;
  createdByName: string;
  durationMinutes: number;
  passingPercentage: number;
  creationMode: 'MANUAL' | 'AI';
  includedModules: AssessmentModuleType[];
  tokenUsage?: TokenUsage;
  maxSwitches: number; // default: 3
  requireFullscreen: boolean; // default: true
  isActive: boolean;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
}

export interface ProctoringViolationEvent {
  timestamp: string;
  eventType: 'TAB_SWITCH' | 'WINDOW_BLUR' | 'FULLSCREEN_EXIT' | 'DEVTOOLS_OPEN';
  message: string;
  violationNumber: number;
}

export interface SubmissionSectionScore {
  score: number;
  total: number;
  passedCases?: number;
  totalCases?: number;
}

export interface AssessmentSubmission {
  id: string;
  assessmentId: string;
  testCode: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  totalScore: number;
  totalMarks: number;
  percentage: number;
  status: 'COMPLETED' | 'AUTO_SUBMITTED_VIOLATIONS' | 'AUTO_SUBMITTED_TIMEOUT';
  switchViolationsCount: number;
  violationLogs: ProctoringViolationEvent[];
  sectionScores: Record<string, SubmissionSectionScore>;
  answers: Record<
    string,
    {
      moduleType: AssessmentModuleType;
      selectedOption?: string; // aptitude
      code?: string; // coding
      language?: string;
      testResults?: Array<{
        testCaseId: string;
        passed: boolean;
        actualOutput: string;
        expectedOutput: string;
        isHidden: boolean;
        executionTimeMs?: number;
        error?: string;
      }>;
      sqlQuery?: string; // sql
      passed?: boolean;
      scoreAwarded?: number;
    }
  >;
  startedAt: string;
  submittedAt: string;
  timeSpentSeconds: number;
}
