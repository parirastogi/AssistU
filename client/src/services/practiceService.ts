import { apiClient } from './api';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { CLIENT_FALLBACK_PRACTICE_PROBLEMS } from '../data/practiceSeed';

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
  testCases?: any[];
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
        if (params?.difficulty && params.difficulty !== 'All') query = query.eq('difficulty', params.difficulty);
        if (params?.category && params.category !== 'All') query = query.eq('category', params.category);

        const { data } = await query;
        const problems: PracticeProblem[] = (data || []).map((p) => ({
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

        // Merge with client fallback seed so all 42 problems are always available
        const existingKeys = new Set(problems.map((p) => (p.slug || p.title || p.id).toLowerCase()));
        for (const fb of CLIENT_FALLBACK_PRACTICE_PROBLEMS) {
          const key = (fb.slug || fb.title || fb.id).toLowerCase();
          if (!existingKeys.has(key)) {
            if (params?.difficulty && params.difficulty !== 'All' && fb.difficulty.toLowerCase() !== params.difficulty.toLowerCase()) {
              continue;
            }
            if (params?.category && params.category !== 'All' && fb.category.toLowerCase() !== params.category.toLowerCase()) {
              continue;
            }
            problems.push(fb);
            existingKeys.add(key);
          }
        }

        let filtered = problems;
        if (params?.company && params.company !== 'All') {
          filtered = filtered.filter((p) => p.companies.some((c) => c.toLowerCase() === params.company?.toLowerCase()));
        }
        if (params?.search) {
          const s = params.search.toLowerCase();
          filtered = filtered.filter((p) => p.title.toLowerCase().includes(s) || p.category.toLowerCase().includes(s));
        }

        if (filtered.length > 0) {
          return {
            problems: filtered,
            stats: {
              total: filtered.length,
              solved: 0,
              attempted: 0,
              unsolved: filtered.length,
            },
          };
        }
      } catch {
        // fallback
      }
    }

    // Fallback to local 42 FAANG Curated problems if API & Supabase are unreachable
    let problems = [...CLIENT_FALLBACK_PRACTICE_PROBLEMS];
    if (params?.difficulty && params.difficulty !== 'All') {
      problems = problems.filter((p) => p.difficulty.toLowerCase() === params.difficulty?.toLowerCase());
    }
    if (params?.category && params.category !== 'All') {
      problems = problems.filter((p) => p.category.toLowerCase() === params.category?.toLowerCase());
    }
    if (params?.company && params.company !== 'All') {
      problems = problems.filter((p) => p.companies.some((c) => c.toLowerCase() === params.company?.toLowerCase()));
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      problems = problems.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return {
      problems,
      stats: {
        total: CLIENT_FALLBACK_PRACTICE_PROBLEMS.length,
        solved: 0,
        attempted: 0,
        unsolved: CLIENT_FALLBACK_PRACTICE_PROBLEMS.length,
      },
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

    const fallback = CLIENT_FALLBACK_PRACTICE_PROBLEMS.find((p) => p.slug === slug || p.id === slug);
    if (fallback) {
      return { problem: fallback, userProgress: null };
    }
    return { problem: CLIENT_FALLBACK_PRACTICE_PROBLEMS[0], userProgress: null };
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
