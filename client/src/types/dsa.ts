export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type SupportedLanguage = 'cpp' | 'java' | 'python' | 'javascript';

export type SessionStatus = 'reasoning_locked' | 'coding_unlocked' | 'solution_unlocked' | 'completed' | 'abandoned';

export type CodingStatus = 'not_started' | 'in_progress' | 'submitted' | 'passed' | 'failed';

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface StarterCodeMap {
  cpp: string;
  java: string;
  python: string;
  javascript: string;
}

export interface ReferenceSolution {
  title: string;
  approach: string;
  walkthrough: string[];
  pseudocode: string;
  code: Record<SupportedLanguage, string>;
  timeComplexity: string;
  spaceComplexity: string;
  edgeCases: string[];
}

export interface DsaProblemPublic {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: Difficulty;
  topic: string;
  subtopic: string;
  constraints: string[];
  inputFormat: string;
  outputFormat: string;
  examples: ProblemExample[];
  starterCode: StarterCodeMap;
  supportedLanguages: SupportedLanguage[];
  estimatedTimeMinutes: number;
  isActive: boolean;
  referenceSolution?: ReferenceSolution;
  evaluationRubric?: any;
  createdAt: string;
  updatedAt: string;
  // User-specific session state if candidate has attempted it
  userSession?: {
    sessionId: string;
    status: SessionStatus;
    reasoningPassed: boolean;
    reasoningScore: number | null;
    codingStatus: CodingStatus;
    updatedAt: string;
  };
}

export interface CriterionScores {
  problemUnderstanding: number; // Max 15
  algorithmSelection: number;    // Max 20
  stepByStepApproach: number;    // Max 20
  algorithmCorrectness: number;  // Max 15
  baseAndEdgeCases: number;      // Max 10
  timeComplexity: number;        // Max 10
  spaceComplexity: number;       // Max 10
}

export type InterviewPhase = 'reasoning' | 'pseudocode' | 'coding';

export interface DsaSession {
  id: string;
  userId: string;
  problemId: string;
  status: SessionStatus;
  currentPhase: InterviewPhase;
  reasoningScore: number | null;
  reasoningPassed: boolean;
  pseudocodePassed: boolean;
  pseudocodeContent?: string | null;
  codingStatus: CodingStatus;
  solutionUnlocked: boolean;
  currentCode: string;
  currentLanguage: SupportedLanguage;
  evaluationState: Record<string, any>;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  problem?: DsaProblemPublic;
}

export interface DsaMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: {
    criteriaFeedback?: Partial<CriterionScores>;
    evaluationTriggered?: boolean;
    reasoningScore?: number;
    reasoningPassed?: boolean;
    followUpQuestion?: string | null;
    isGreeting?: boolean;
    isSystemNote?: boolean;
    [key: string]: any;
  };
  createdAt: string;
}

export interface DsaEvaluation {
  id: string;
  sessionId: string;
  criterionScores: CriterionScores;
  totalScore: number;
  strengths: string[];
  weaknesses: string[];
  unresolvedGaps: string[];
  followUpQuestion: string | null;
  passed: boolean;
  createdAt: string;
}

export interface DsaSubmission {
  id: string;
  sessionId: string;
  language: SupportedLanguage;
  sourceCode: string;
  executionStatus: 'PENDING' | 'ACCEPTED' | 'WRONG_ANSWER' | 'TIME_LIMIT_EXCEEDED' | 'RUNTIME_ERROR';
  testResults: {
    testCaseId: string;
    passed: boolean;
    input: string;
    actualOutput: string;
    expectedOutput: string;
    executionTimeMs: number;
    error?: string;
  }[];
  passedTestCount: number;
  totalTestCount: number;
  submittedAt: string;
}

export interface DsaAssistantRequest {
  sessionId: string;
  problemId: string;
  message: string;
  language: SupportedLanguage;
  code?: string | null;
  pseudocode?: string;
  action?: string;
  currentPhase?: InterviewPhase;
}

export interface DsaAssistantResponse {
  success: boolean;
  sessionId: string;
  currentPhase: InterviewPhase;
  response: string;
  followUpQuestion?: string;
  reasoningScore?: number | null;
  reasoningPassed?: boolean;
  pseudocodePassed?: boolean;
  criterionScores?: CriterionScores;
  strengths?: string[];
  weaknesses?: string[];
  unresolvedGaps?: string[];
  code?: string;
  language?: string;
  guardrailBlocked?: boolean;
  evaluationStatus?: 'not_connected' | 'pending' | 'completed';
  editorUnlocked?: boolean;
  solutionUnlocked?: boolean;
}

