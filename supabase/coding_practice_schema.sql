-- ==============================================================================
-- AssistU: Coding Practice Schema (Phase 2 Feature)
-- ==============================================================================

-- 1. Create Difficulty & Progress Enums if not exist
DO $$ BEGIN
  CREATE TYPE public.problem_difficulty AS ENUM ('Easy', 'Medium', 'Hard');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.progress_status AS ENUM ('UNSOLVED', 'ATTEMPTED', 'SOLVED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. Practice Problems Table
CREATE TABLE IF NOT EXISTS public.practice_problems (
  id TEXT PRIMARY KEY, -- e.g. 'two-sum'
  leetcode_id INT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  difficulty public.problem_difficulty NOT NULL DEFAULT 'Easy',
  category TEXT NOT NULL,
  companies TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL,
  example_test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  special_test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  constraints TEXT[] NOT NULL DEFAULT '{}',
  hints TEXT[] NOT NULL DEFAULT '{}',
  starter_templates JSONB NOT NULL DEFAULT '{}'::jsonb,
  test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Practice Submissions Table
CREATE TABLE IF NOT EXISTS public.practice_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL REFERENCES public.practice_problems(id) ON DELETE CASCADE,
  language TEXT NOT NULL DEFAULT 'javascript',
  code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PASSED', -- 'PASSED', 'WRONG_ANSWER', 'TIME_LIMIT_EXCEEDED', 'RUNTIME_ERROR', 'COMPILATION_ERROR'
  runtime_ms INT NOT NULL DEFAULT 0,
  memory_kb INT NOT NULL DEFAULT 0,
  test_cases_passed INT NOT NULL DEFAULT 0,
  total_test_cases INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. User Problem Progress (Solved/Attempted Status + Last Code)
CREATE TABLE IF NOT EXISTS public.user_problem_progress (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL REFERENCES public.practice_problems(id) ON DELETE CASCADE,
  status public.progress_status NOT NULL DEFAULT 'UNSOLVED',
  last_code TEXT,
  last_language TEXT DEFAULT 'javascript',
  solved_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (user_id, problem_id)
);

-- 5. Indexes for fast filtering & search
CREATE INDEX IF NOT EXISTS idx_practice_problems_leetcode ON public.practice_problems(leetcode_id);
CREATE INDEX IF NOT EXISTS idx_practice_problems_difficulty ON public.practice_problems(difficulty);
CREATE INDEX IF NOT EXISTS idx_practice_problems_category ON public.practice_problems(category);
CREATE INDEX IF NOT EXISTS idx_practice_problems_companies ON public.practice_problems USING GIN (companies);

CREATE INDEX IF NOT EXISTS idx_submissions_user_problem ON public.practice_submissions(user_id, problem_id);
CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON public.practice_submissions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_progress_status ON public.user_problem_progress(user_id, status);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.practice_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_problem_progress ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies

-- Practice Problems: Publicly readable by all authenticated & anonymous users
DROP POLICY IF EXISTS "Anyone can view practice problems" ON public.practice_problems;
CREATE POLICY "Anyone can view practice problems"
  ON public.practice_problems
  FOR SELECT
  TO public
  USING (true);

-- Practice Problems: Only service_role can modify
DROP POLICY IF EXISTS "Service role manages practice problems" ON public.practice_problems;
CREATE POLICY "Service role manages practice problems"
  ON public.practice_problems
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Practice Submissions: Users can view their own submissions
DROP POLICY IF EXISTS "Users can view own submissions" ON public.practice_submissions;
CREATE POLICY "Users can view own submissions"
  ON public.practice_submissions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Practice Submissions: Users can insert their own submissions
DROP POLICY IF EXISTS "Users can create own submissions" ON public.practice_submissions;
CREATE POLICY "Users can create own submissions"
  ON public.practice_submissions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Practice Submissions: Service role full access
DROP POLICY IF EXISTS "Service role full access on submissions" ON public.practice_submissions;
CREATE POLICY "Service role full access on submissions"
  ON public.practice_submissions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- User Problem Progress: Users can view their own progress
DROP POLICY IF EXISTS "Users view own progress" ON public.user_problem_progress;
CREATE POLICY "Users view own progress"
  ON public.user_problem_progress
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- User Problem Progress: Users can insert or update own progress
DROP POLICY IF EXISTS "Users manage own progress" ON public.user_problem_progress;
CREATE POLICY "Users manage own progress"
  ON public.user_problem_progress
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- User Problem Progress: Service role full access
DROP POLICY IF EXISTS "Service role full access on progress" ON public.user_problem_progress;
CREATE POLICY "Service role full access on progress"
  ON public.user_problem_progress
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
