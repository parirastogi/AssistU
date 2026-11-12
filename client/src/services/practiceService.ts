import { apiClient } from './api';

export type ProblemDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface ExampleTestCase {
  input: string;
  output: string;
  explanation?: string;
}

export interface StarterCodeTemplates {
  javascript: string;
  typescript: string;
  python: string;
  java: string;
  cpp: string;
}

export interface PracticeProblem {
  id: string;
  leetcodeId: number;
  title: string;
  slug: string;
  difficulty: ProblemDifficulty;
  category: string;
  companies: string[];
  description: string;
  exampleTestCases: ExampleTestCase[];
  specialTestCases: string[];
  constraints: string[];
  hints: string[];
  starterTemplates: StarterCodeTemplates;
  status?: 'UNSOLVED' | 'ATTEMPTED' | 'SOLVED';
}

export interface UserProblemProgress {
  userId: string;
  problemId: string;
  status: 'UNSOLVED' | 'ATTEMPTED' | 'SOLVED';
  lastCode?: string;
  lastLanguage?: string;
  solvedAt?: string;
}

export interface TestCaseExecutionResult {
  testCaseId: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  isHidden: boolean;
  executionTimeMs: number;
  error?: string;
  explanation?: string;
}

export interface CodeRunSummary {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  results: TestCaseExecutionResult[];
  logs?: string[];
}

export interface PracticeSubmission {
  id: string;
  userId: string;
  problemId: string;
  language: string;
  code: string;
  status: 'PASSED' | 'WRONG_ANSWER' | 'TIME_LIMIT_EXCEEDED' | 'RUNTIME_ERROR' | 'COMPILATION_ERROR';
  runtimeMs: number;
  memoryKb: number;
  testCasesPassed: number;
  totalTestCases: number;
  createdAt: string;
}

export interface PracticeStats {
  total: number;
  solved: number;
  attempted: number;
  unsolved: number;
}

export interface UserStatsResponse {
  totalProblems: number;
  totalSolved: number;
  percentage: number;
  difficulty: {
    easy: { solved: number; total: number };
    medium: { solved: number; total: number };
    hard: { solved: number; total: number };
  };
  companies: Record<string, { solved: number; total: number }>;
}

export const practiceService = {
  async getProblems(params?: {
    category?: string;
    difficulty?: string;
    company?: string;
    search?: string;
    status?: string;
  }): Promise<{ problems: PracticeProblem[]; stats: PracticeStats }> {
    const res = await apiClient.get('/practice/problems', { params });
    return {
      problems: res.data.data,
      stats: res.data.stats,
    };
  },

  async getProblem(slug: string): Promise<{ problem: PracticeProblem; userProgress: UserProblemProgress | null }> {
    const res = await apiClient.get(`/practice/problems/${slug}`);
    return {
      problem: res.data.data,
      userProgress: res.data.userProgress,
    };
  },

  async runTests(slug: string, language: string, code: string): Promise<CodeRunSummary> {
    const res = await apiClient.post(`/practice/problems/${slug}/run`, { language, code });
    return res.data.data;
  },

  async submitSolution(
    slug: string,
    language: string,
    code: string
  ): Promise<{ submission: PracticeSubmission; runResult: CodeRunSummary; isPassed: boolean }> {
    const res = await apiClient.post(`/practice/problems/${slug}/submit`, { language, code });
    return res.data.data;
  },

  async getUserStats(): Promise<UserStatsResponse> {
    const res = await apiClient.get('/practice/stats');
    return res.data.data;
  },
};
