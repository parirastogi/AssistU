export type JobRole =
  | 'SDE'
  | 'Java Developer'
  | 'Python Developer'
  | 'Full Stack Developer'
  | 'AI/ML Engineer';

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type InterviewDifficulty = 'Easy' | 'Medium' | 'Hard';
export type InterviewType = 'Technical' | 'HR' | 'Mixed';
export type InterviewMode = 'Text' | 'Voice';
export type SessionStatus = 'configured' | 'in_progress' | 'completed' | 'abandoned';
export type QuestionType = 'Technical' | 'HR' | 'Follow-up' | 'Resume-Deep-Dive';

export interface ResumeProject {
  name: string;
  description: string;
  technologies: string[];
}

export interface ResumeExperience {
  role: string;
  organization: string;
  duration: string;
  highlights: string[];
}

export interface ResumeProfile {
  fileName: string;
  pageCount: number;
  skills: string[];
  technologies: string[];
  projects: ResumeProject[];
  experience: ResumeExperience[];
  education: string[];
  summary: string;
  parsedAt: string;
  retentionPolicy: string;
}

export interface CriterionScores {
  technicalCorrectness: number;
  relevance: number;
  conceptualUnderstanding: number;
  problemSolvingAbility: number;
  communicationClarity: number;
}

export interface AdaptiveContext {
  difficultyHistory: Array<{
    turnNumber: number;
    difficulty: InterviewDifficulty;
    reason: string;
  }>;
  weakAreasIdentified: string[];
  coveredTopics: string[];
  consecutiveFollowUps: number;
}

export interface MockInterviewSession {
  id: string;
  userId: string;
  jobRole: JobRole;
  experienceLevel: ExperienceLevel;
  initialDifficulty: InterviewDifficulty;
  currentDifficulty: InterviewDifficulty;
  interviewType: InterviewType;
  interviewMode: InterviewMode;
  status: SessionStatus;
  totalPlannedQuestions: number;
  currentTurnNumber: number;
  resumeUsed: boolean;
  resumeProfile: ResumeProfile | null;
  adaptiveContext: AdaptiveContext;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MockInterviewTurn {
  id: string;
  sessionId: string;
  turnNumber: number;
  questionType: QuestionType;
  difficulty: InterviewDifficulty;
  questionText: string;
  topic: string;
  contextRationale: string;
  expectedConcepts: string[];
  isFollowUp: boolean;
  parentTurnId: string | null;
  createdAt: string;
}

export interface MockInterviewAnswer {
  id: string;
  sessionId: string;
  turnId: string;
  userId: string;
  answerText: string;
  inputMode: InterviewMode;
  transcriptEdited: boolean;
  wordCount: number;
  responseDurationSeconds: number | null;
  submittedAt: string;
}

export interface MockInterviewEvaluation {
  id: string;
  sessionId: string;
  turnId: string;
  answerId: string;
  criterionScores: CriterionScores;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  missingConcepts: string[];
  evidenceQuotes: string[];
  improvementSuggestions: string[];
  followUpQuestion: string | null;
  shouldProbeDeeply: boolean;
  nextRecommendedDifficulty: InterviewDifficulty;
  evaluatorSummary: string;
  aiModel: string;
  createdAt: string;
}

export interface QuestionFeedbackItem {
  turnNumber: number;
  questionType: QuestionType;
  difficulty: InterviewDifficulty;
  topic: string;
  questionText: string;
  answerText: string;
  overallScore: number;
  criterionScores: CriterionScores;
  strengths: string[];
  weaknesses: string[];
  missingConcepts: string[];
  improvementSuggestions: string[];
  evaluatorSummary: string;
}

export interface MockInterviewResult {
  id: string;
  sessionId: string;
  userId: string;
  overallScore: number;
  technicalScore: number;
  communicationScore: number;
  problemSolvingScore: number;
  relevanceScore: number;
  conceptualScore: number;
  readinessLevel: string;
  executiveSummary: string;
  strengths: string[];
  weaknesses: string[];
  areasForImprovement: string[];
  learningSuggestions: string[];
  questionBreakdown: QuestionFeedbackItem[];
  completedAt: string;
  createdAt: string;
}

export interface MockInterviewTurnBundle {
  turn: MockInterviewTurn;
  answer: MockInterviewAnswer | null;
  evaluation: MockInterviewEvaluation | null;
}

export interface MockInterviewSessionDetail {
  session: MockInterviewSession;
  turns: MockInterviewTurnBundle[];
  result: MockInterviewResult | null;
}

export interface MockInterviewHistoryItem {
  id: string;
  jobRole: JobRole;
  experienceLevel: ExperienceLevel;
  initialDifficulty: InterviewDifficulty;
  currentDifficulty: InterviewDifficulty;
  interviewType: InterviewType;
  interviewMode: InterviewMode;
  status: SessionStatus;
  totalPlannedQuestions: number;
  answeredCount: number;
  resumeUsed: boolean;
  overallScore: number | null;
  technicalScore: number | null;
  communicationScore: number | null;
  readinessLevel: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface CreateMockInterviewPayload {
  jobRole: JobRole;
  experienceLevel: ExperienceLevel;
  difficulty: InterviewDifficulty;
  interviewType: InterviewType;
  interviewMode: InterviewMode;
  totalPlannedQuestions?: number;
  resumeId?: string;
  resumeProfile?: ResumeProfile;
}

export interface SubmitAnswerPayload {
  turnId?: string;
  answerText: string;
  inputMode?: InterviewMode;
  transcriptEdited?: boolean;
  responseDurationSeconds?: number | null;
}

export interface SubmitAnswerResponse {
  answer: MockInterviewAnswer;
  evaluation: MockInterviewEvaluation;
  nextTurn: MockInterviewTurn | null;
  isInterviewReadyToComplete: boolean;
  session: MockInterviewSession;
}
