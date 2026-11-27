-- ==============================================================================
-- AssistU: Additive Database Schema for AI Mock Interview Module
-- File: supabase/mock_interview_schema.sql
--
-- Instructions:
--   1. Ensure supabase/schema.sql has already been executed.
--   2. Open your Supabase Project Dashboard -> SQL Editor.
--   3. Paste and run this entire script. It is additive and idempotent and does
--      NOT modify or replace any existing AssistU tables.
-- ==============================================================================

-- 1. Mock Interview Sessions
CREATE TABLE IF NOT EXISTS public.mock_interview_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  job_role TEXT NOT NULL CHECK (
    job_role IN (
      'SDE',
      'Java Developer',
      'Python Developer',
      'Full Stack Developer',
      'AI/ML Engineer'
    )
  ),
  experience_level TEXT NOT NULL CHECK (
    experience_level IN ('Beginner', 'Intermediate', 'Advanced')
  ),
  initial_difficulty TEXT NOT NULL CHECK (
    initial_difficulty IN ('Easy', 'Medium', 'Hard')
  ),
  current_difficulty TEXT NOT NULL CHECK (
    current_difficulty IN ('Easy', 'Medium', 'Hard')
  ),
  interview_type TEXT NOT NULL CHECK (
    interview_type IN ('Technical', 'HR', 'Mixed')
  ),
  interview_mode TEXT NOT NULL CHECK (
    interview_mode IN ('Text', 'Voice')
  ),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (
    status IN ('configured', 'in_progress', 'completed', 'abandoned')
  ),
  total_planned_questions INT NOT NULL DEFAULT 6 CHECK (
    total_planned_questions BETWEEN 3 AND 12
  ),
  current_turn_number INT NOT NULL DEFAULT 1,
  resume_used BOOLEAN NOT NULL DEFAULT false,
  -- Retention Policy: Original PDF binary and raw extracted text are NEVER stored.
  -- Only structured non-binary resume metadata (skills, technologies, projects, experience summary)
  -- is persisted for session personalization and deleted on session cascade deletion.
  resume_profile JSONB DEFAULT NULL,
  adaptive_context JSONB NOT NULL DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  completed_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Interview Turns / Questions
CREATE TABLE IF NOT EXISTS public.mock_interview_turns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.mock_interview_sessions(id) ON DELETE CASCADE,
  turn_number INT NOT NULL CHECK (turn_number >= 1),
  question_type TEXT NOT NULL CHECK (
    question_type IN ('Technical', 'HR', 'Follow-up', 'Resume-Deep-Dive')
  ),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  question_text TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT '',
  context_rationale TEXT NOT NULL DEFAULT '',
  expected_concepts JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_follow_up BOOLEAN NOT NULL DEFAULT false,
  parent_turn_id UUID REFERENCES public.mock_interview_turns(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_mock_interview_turn_number UNIQUE (session_id, turn_number)
);

-- 3. Candidate Answers
CREATE TABLE IF NOT EXISTS public.mock_interview_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.mock_interview_sessions(id) ON DELETE CASCADE,
  turn_id UUID NOT NULL UNIQUE REFERENCES public.mock_interview_turns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  answer_text TEXT NOT NULL,
  input_mode TEXT NOT NULL DEFAULT 'Text' CHECK (input_mode IN ('Text', 'Voice')),
  transcript_edited BOOLEAN NOT NULL DEFAULT false,
  word_count INT NOT NULL DEFAULT 0,
  response_duration_seconds INT DEFAULT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Per-Turn AI/ML Evaluations
CREATE TABLE IF NOT EXISTS public.mock_interview_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.mock_interview_sessions(id) ON DELETE CASCADE,
  turn_id UUID NOT NULL UNIQUE REFERENCES public.mock_interview_turns(id) ON DELETE CASCADE,
  answer_id UUID NOT NULL UNIQUE REFERENCES public.mock_interview_answers(id) ON DELETE CASCADE,
  technical_correctness INT NOT NULL CHECK (technical_correctness BETWEEN 0 AND 100),
  relevance INT NOT NULL CHECK (relevance BETWEEN 0 AND 100),
  conceptual_understanding INT NOT NULL CHECK (conceptual_understanding BETWEEN 0 AND 100),
  problem_solving_ability INT NOT NULL CHECK (problem_solving_ability BETWEEN 0 AND 100),
  communication_clarity INT NOT NULL CHECK (communication_clarity BETWEEN 0 AND 100),
  overall_score INT NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
  criterion_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  weaknesses JSONB NOT NULL DEFAULT '[]'::jsonb,
  missing_concepts JSONB NOT NULL DEFAULT '[]'::jsonb,
  evidence_quotes JSONB NOT NULL DEFAULT '[]'::jsonb,
  improvement_suggestions JSONB NOT NULL DEFAULT '[]'::jsonb,
  follow_up_question TEXT DEFAULT NULL,
  should_probe_deeper BOOLEAN NOT NULL DEFAULT false,
  next_recommended_difficulty TEXT NOT NULL CHECK (
    next_recommended_difficulty IN ('Easy', 'Medium', 'Hard')
  ),
  evaluator_summary TEXT NOT NULL DEFAULT '',
  ai_model TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Final Interview Results
CREATE TABLE IF NOT EXISTS public.mock_interview_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL UNIQUE REFERENCES public.mock_interview_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  overall_score INT NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
  technical_score INT NOT NULL CHECK (technical_score BETWEEN 0 AND 100),
  communication_score INT NOT NULL CHECK (communication_score BETWEEN 0 AND 100),
  problem_solving_score INT NOT NULL CHECK (problem_solving_score BETWEEN 0 AND 100),
  relevance_score INT NOT NULL CHECK (relevance_score BETWEEN 0 AND 100),
  conceptual_score INT NOT NULL CHECK (conceptual_score BETWEEN 0 AND 100),
  readiness_level TEXT NOT NULL DEFAULT 'Developing',
  executive_summary TEXT NOT NULL,
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  weaknesses JSONB NOT NULL DEFAULT '[]'::jsonb,
  areas_for_improvement JSONB NOT NULL DEFAULT '[]'::jsonb,
  learning_suggestions JSONB NOT NULL DEFAULT '[]'::jsonb,
  question_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_mi_sessions_user_created
  ON public.mock_interview_sessions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mi_sessions_status
  ON public.mock_interview_sessions(status);
CREATE INDEX IF NOT EXISTS idx_mi_turns_session_turn
  ON public.mock_interview_turns(session_id, turn_number);
CREATE INDEX IF NOT EXISTS idx_mi_answers_session_id
  ON public.mock_interview_answers(session_id);
CREATE INDEX IF NOT EXISTS idx_mi_answers_user_id
  ON public.mock_interview_answers(user_id);
CREATE INDEX IF NOT EXISTS idx_mi_evaluations_session_id
  ON public.mock_interview_evaluations(session_id);
CREATE INDEX IF NOT EXISTS idx_mi_results_user_completed
  ON public.mock_interview_results(user_id, completed_at DESC);

-- 7. Automatic updated_at Trigger
CREATE OR REPLACE FUNCTION public.touch_mock_interview_session_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_mock_interview_sessions_updated_at ON public.mock_interview_sessions;
CREATE TRIGGER trg_mock_interview_sessions_updated_at
  BEFORE UPDATE ON public.mock_interview_sessions
  FOR EACH ROW EXECUTE FUNCTION public.touch_mock_interview_session_updated_at();

-- 8. Row Level Security (RLS) - Strict Ownership Enforcement
ALTER TABLE public.mock_interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_interview_turns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_interview_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_interview_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_interview_results ENABLE ROW LEVEL SECURITY;

-- Sessions: candidate can only access their own sessions
DROP POLICY IF EXISTS "Users manage own mock interview sessions" ON public.mock_interview_sessions;
CREATE POLICY "Users manage own mock interview sessions"
  ON public.mock_interview_sessions
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Turns: candidate can only view turns belonging to their own sessions
DROP POLICY IF EXISTS "Users view turns of own mock interview sessions" ON public.mock_interview_turns;
CREATE POLICY "Users view turns of own mock interview sessions"
  ON public.mock_interview_turns
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.mock_interview_sessions s
      WHERE s.id = session_id AND s.user_id = auth.uid()
    )
  );

-- Answers: candidate can view/insert answers only for their own sessions
DROP POLICY IF EXISTS "Users manage answers of own mock interview sessions" ON public.mock_interview_answers;
CREATE POLICY "Users manage answers of own mock interview sessions"
  ON public.mock_interview_answers
  FOR ALL
  TO authenticated
  USING (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.mock_interview_sessions s
      WHERE s.id = session_id AND s.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.mock_interview_sessions s
      WHERE s.id = session_id AND s.user_id = auth.uid()
    )
  );

-- Evaluations: candidate can only read evaluations for their own sessions
DROP POLICY IF EXISTS "Users view evaluations of own mock interview sessions" ON public.mock_interview_evaluations;
CREATE POLICY "Users view evaluations of own mock interview sessions"
  ON public.mock_interview_evaluations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.mock_interview_sessions s
      WHERE s.id = session_id AND s.user_id = auth.uid()
    )
  );

-- Results: candidate can only view results for their own sessions
DROP POLICY IF EXISTS "Users view own mock interview results" ON public.mock_interview_results;
CREATE POLICY "Users view own mock interview results"
  ON public.mock_interview_results
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Service role full access for Express backend
DROP POLICY IF EXISTS "Service role full access on mock_interview_sessions" ON public.mock_interview_sessions;
CREATE POLICY "Service role full access on mock_interview_sessions"
  ON public.mock_interview_sessions FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on mock_interview_turns" ON public.mock_interview_turns;
CREATE POLICY "Service role full access on mock_interview_turns"
  ON public.mock_interview_turns FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on mock_interview_answers" ON public.mock_interview_answers;
CREATE POLICY "Service role full access on mock_interview_answers"
  ON public.mock_interview_answers FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on mock_interview_evaluations" ON public.mock_interview_evaluations;
CREATE POLICY "Service role full access on mock_interview_evaluations"
  ON public.mock_interview_evaluations FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on mock_interview_results" ON public.mock_interview_results;
CREATE POLICY "Service role full access on mock_interview_results"
  ON public.mock_interview_results FOR ALL TO service_role USING (true) WITH CHECK (true);
