-- ==============================================================================
-- AssistU: Database Schema for DSA Prompting Round
-- ==============================================================================

-- 1. Create DSA Problems Table
CREATE TABLE IF NOT EXISTS public.dsa_problems (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  topic TEXT NOT NULL,
  subtopic TEXT DEFAULT '',
  constraints TEXT[] NOT NULL DEFAULT '{}',
  input_format TEXT DEFAULT '',
  output_format TEXT DEFAULT '',
  examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  starter_code JSONB NOT NULL DEFAULT '{}'::jsonb,
  supported_languages JSONB NOT NULL DEFAULT '["cpp", "java", "python", "javascript"]'::jsonb,
  reference_solution JSONB, -- PROTECTED: Never exposed to client before solution unlock
  evaluation_rubric JSONB,  -- PROTECTED: Rubric criteria and expected reasoning points
  estimated_time_minutes INT NOT NULL DEFAULT 45,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Create DSA Sessions Table
CREATE TABLE IF NOT EXISTS public.dsa_sessions (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL REFERENCES public.dsa_problems(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'reasoning_locked' CHECK (status IN ('reasoning_locked', 'coding_unlocked', 'solution_unlocked', 'completed', 'abandoned')),
  reasoning_score INT DEFAULT NULL,
  reasoning_passed BOOLEAN NOT NULL DEFAULT false,
  coding_status TEXT NOT NULL DEFAULT 'not_started' CHECK (coding_status IN ('not_started', 'in_progress', 'submitted', 'passed', 'failed')),
  solution_unlocked BOOLEAN NOT NULL DEFAULT false,
  current_code TEXT DEFAULT '',
  current_language TEXT NOT NULL DEFAULT 'cpp',
  evaluation_state JSONB DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  completed_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Create DSA Messages Table
CREATE TABLE IF NOT EXISTS public.dsa_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES public.dsa_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Create DSA Reasoning Evaluations Table
CREATE TABLE IF NOT EXISTS public.dsa_evaluations (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES public.dsa_sessions(id) ON DELETE CASCADE,
  criterion_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_score INT NOT NULL DEFAULT 0,
  strengths TEXT[] DEFAULT '{}',
  weaknesses TEXT[] DEFAULT '{}',
  unresolved_gaps TEXT[] DEFAULT '{}',
  follow_up_question TEXT DEFAULT NULL,
  passed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Create DSA Code Submissions Table
CREATE TABLE IF NOT EXISTS public.dsa_submissions (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES public.dsa_sessions(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  source_code TEXT NOT NULL,
  execution_status TEXT NOT NULL DEFAULT 'PENDING',
  test_results JSONB DEFAULT '[]'::jsonb,
  passed_test_count INT NOT NULL DEFAULT 0,
  total_test_count INT NOT NULL DEFAULT 0,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_dsa_problems_topic ON public.dsa_problems(topic);
CREATE INDEX IF NOT EXISTS idx_dsa_problems_difficulty ON public.dsa_problems(difficulty);
CREATE INDEX IF NOT EXISTS idx_dsa_problems_is_active ON public.dsa_problems(is_active);
CREATE INDEX IF NOT EXISTS idx_dsa_sessions_user_id ON public.dsa_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_dsa_sessions_problem_id ON public.dsa_sessions(problem_id);
CREATE INDEX IF NOT EXISTS idx_dsa_messages_session_id ON public.dsa_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_dsa_evaluations_session_id ON public.dsa_evaluations(session_id);
CREATE INDEX IF NOT EXISTS idx_dsa_submissions_session_id ON public.dsa_submissions(session_id);

-- 7. Row Level Security (RLS)
ALTER TABLE public.dsa_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dsa_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dsa_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dsa_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dsa_submissions ENABLE ROW LEVEL SECURITY;

-- Problems Policies (anyone authenticated/anon can view active problem public fields)
CREATE POLICY "Anyone can view active problems"
  ON public.dsa_problems
  FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

-- Sessions Policies (candidates only access their own sessions)
CREATE POLICY "Users can manage own dsa sessions"
  ON public.dsa_sessions
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Messages Policies
CREATE POLICY "Users can access messages for own sessions"
  ON public.dsa_messages
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.dsa_sessions s
    WHERE s.id = session_id AND s.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.dsa_sessions s
    WHERE s.id = session_id AND s.user_id = auth.uid()
  ));

-- Evaluations Policies
CREATE POLICY "Users can view evaluations for own sessions"
  ON public.dsa_evaluations
  FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.dsa_sessions s
    WHERE s.id = session_id AND s.user_id = auth.uid()
  ));

-- Submissions Policies
CREATE POLICY "Users can manage submissions for own sessions"
  ON public.dsa_submissions
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.dsa_sessions s
    WHERE s.id = session_id AND s.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.dsa_sessions s
    WHERE s.id = session_id AND s.user_id = auth.uid()
  ));

