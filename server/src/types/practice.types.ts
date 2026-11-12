export type ProblemDifficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemCategory =
  | 'Arrays & Hashing'
  | 'Two Pointers'
  | 'Sliding Window'
  | 'Stack'
  | 'Binary Search'
  | 'Linked List'
  | 'Trees'
  | 'Tries'
  | 'Heap / Priority Queue'
  | 'Backtracking'
  | 'Graphs'
  | 'Dynamic Programming'
  | 'Intervals';

export type CompanyTag = 'Google' | 'Amazon' | 'Meta' | 'Apple' | 'Netflix';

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
  id: string; // slug, e.g. 'two-sum'
  leetcodeId: number;
  title: string;
  slug: string;
  difficulty: ProblemDifficulty;
  category: ProblemCategory;
  companies: CompanyTag[];
  description: string;
  exampleTestCases: ExampleTestCase[];
  specialTestCases: string[];
  constraints: string[];
  hints: string[];
  starterTemplates: StarterCodeTemplates;
  testCases?: Array<{ input: any; expected: any }>;
  createdAt?: string;
  updatedAt?: string;
}

export type SubmissionStatus =
  | 'PASSED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'RUNTIME_ERROR'
  | 'COMPILATION_ERROR';

export interface PracticeSubmission {
  id: string;
  userId: string;
  problemId: string;
  language: string;
  code: string;
  status: SubmissionStatus;
  runtimeMs: number;
  memoryKb: number;
  testCasesPassed: number;
  totalTestCases: number;
  createdAt: string;
}

export interface UserProblemProgress {
  userId: string;
  problemId: string;
  status: 'UNSOLVED' | 'ATTEMPTED' | 'SOLVED';
  lastCode?: string;
  lastLanguage?: string;
  solvedAt?: string;
}
