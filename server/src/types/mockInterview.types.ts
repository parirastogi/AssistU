import { z } from 'zod';

export const JOB_ROLES = [
  'SDE',
  'Java Developer',
  'Python Developer',
  'Full Stack Developer',
  'AI/ML Engineer',
] as const;

export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;
export const INTERVIEW_TYPES = ['Technical', 'HR', 'Mixed'] as const;
export const INTERVIEW_MODES = ['Text', 'Voice'] as const;
export const SESSION_STATUSES = ['configured', 'in_progress', 'completed', 'abandoned'] as const;
export const QUESTION_TYPES = ['Technical', 'HR', 'Follow-up', 'Resume-Deep-Dive'] as const;

export type JobRole = (typeof JOB_ROLES)[number];
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];
export type InterviewDifficulty = (typeof DIFFICULTIES)[number];
export type InterviewType = (typeof INTERVIEW_TYPES)[number];
export type InterviewMode = (typeof INTERVIEW_MODES)[number];
export type SessionStatus = (typeof SESSION_STATUSES)[number];
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const ResumeProjectSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(600),
  technologies: z.array(z.string().max(80)).default([]),
});

export const ResumeExperienceSchema = z.object({
  role: z.string().min(1).max(150),
  organization: z.string().max(150).default(''),
  duration: z.string().max(100).default(''),
  highlights: z.array(z.string().max(400)).default([]),
});

export const ResumeProfileSchema = z.object({
  fileName: z.string().min(1).max(255),
  pageCount: z.number().int().min(1).max(50),
  skills: z.array(z.string().max(80)).default([]),
  technologies: z.array(z.string().max(80)).default([]),
  projects: z.array(ResumeProjectSchema).default([]),
  experience: z.array(ResumeExperienceSchema).default([]),
  education: z.array(z.string().max(250)).default([]),
  summary: z.string().max(1000).default(''),
  parsedAt: z.string(),
  retentionPolicy: z.string(),
});

export type ResumeProfile = z.infer<typeof ResumeProfileSchema>;

export const CreateSessionRequestSchema = z.object({
  jobRole: z.enum(JOB_ROLES),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  difficulty: z.enum(DIFFICULTIES),
  interviewType: z.enum(INTERVIEW_TYPES),
  interviewMode: z.enum(INTERVIEW_MODES),
  totalPlannedQuestions: z.number().int().min(3).max(12).optional().default(6),
  resumeId: z.string().uuid().optional(),
  resumeProfile: ResumeProfileSchema.optional(),
});

export type CreateSessionInput = z.infer<typeof CreateSessionRequestSchema>;

export const SubmitAnswerRequestSchema = z.object({
  turnId: z.string().uuid().optional(),
  answerText: z
    .string()
    .trim()
    .min(5, 'Please provide a more complete answer (at least 5 characters).')
    .max(10000, 'Answer exceeds maximum allowed length of 10,000 characters.'),
  inputMode: z.enum(INTERVIEW_MODES).optional(),
  transcriptEdited: z.boolean().optional().default(false),
  responseDurationSeconds: z.number().int().min(0).max(3600).nullable().optional().default(null),
});

export type SubmitAnswerInput = z.infer<typeof SubmitAnswerRequestSchema>;

export const EvaluateAnswerRequestSchema = z.object({
  turnId: z.string().uuid(),
});

export const GenerateFollowUpRequestSchema = z.object({
  turnId: z.string().uuid().optional(),
});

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

export interface MockInterviewSessionDetail {
  session: MockInterviewSession;
  turns: Array<{
    turn: MockInterviewTurn;
    answer: MockInterviewAnswer | null;
    evaluation: MockInterviewEvaluation | null;
  }>;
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
