import { apiClient } from './api';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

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
    try {
      const res = await apiClient.get('/practice/problems', { params });
      if (res.data?.data) {
        return {
          problems: res.data.data,
          stats: res.data.stats,
        };
      }
    } catch {
      // Backend unreachable — fallback to direct Supabase query
    }

    if (isSupabaseConfigured) {
      try {
        let query = supabase.from('practice_problems').select('*').eq('is_active', true);
        if (params?.difficulty) query = query.eq('difficulty', params.difficulty);
        if (params?.category) query = query.eq('category', params.category);

        const { data } = await query;
        if (data && data.length > 0) {
          const problems: PracticeProblem[] = data.map((p) => ({
            id: p.id,
            leetcodeId: p.leetcode_id || 1,
            title: p.title,
            slug: p.slug,
            difficulty: p.difficulty,
            category: p.category,
            companies: p.companies || [],
            description: p.description,
            exampleTestCases: p.example_test_cases || [],
            specialTestCases: p.special_test_cases || [],
            constraints: p.constraints || [],
            hints: p.hints || [],
            starterTemplates: p.starter_templates || {
              javascript: '',
              typescript: '',
              python: '',
              java: '',
              cpp: '',
            },
            status: 'UNSOLVED',
          }));

          return {
            problems,
            stats: {
              total: problems.length,
              solved: 0,
              attempted: 0,
              unsolved: problems.length,
            },
          };
        }
      } catch {
        // fallback
      }
    }

    return {
      problems: [],
      stats: { total: 0, solved: 0, attempted: 0, unsolved: 0 },
    };
  },

  async getProblem(slug: string): Promise<{ problem: PracticeProblem; userProgress: UserProblemProgress | null }> {
    try {
      const res = await apiClient.get(`/practice/problems/${slug}`);
      if (res.data?.data) {
        return {
          problem: res.data.data,
          userProgress: res.data.userProgress,
        };
      }
    } catch {
      // Backend unreachable — fallback to Supabase query
    }

    if (isSupabaseConfigured) {
      try {
        const { data } = await supabase
          .from('practice_problems')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();

        if (data) {
          const problem: PracticeProblem = {
            id: data.id,
            leetcodeId: data.leetcode_id || 1,
            title: data.title,
            slug: data.slug,
            difficulty: data.difficulty,
            category: data.category,
            companies: data.companies || [],
            description: data.description,
            exampleTestCases: data.example_test_cases || [],
            specialTestCases: data.special_test_cases || [],
            constraints: data.constraints || [],
            hints: data.hints || [],
            starterTemplates: data.starter_templates || {
              javascript: '',
              typescript: '',
              python: '',
              java: '',
              cpp: '',
            },
            status: 'UNSOLVED',
          };
          return { problem, userProgress: null };
        }
      } catch {
        // fallback
      }
    }

    throw new Error(`Problem '${slug}' not found or unreachable`);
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
