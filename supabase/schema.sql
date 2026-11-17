-- ==============================================================================
-- AssistU: Complete Database Schema for Phase 1 & College Assessment Hub
-- ==============================================================================

-- 1. Create Role Enum
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('STUDENT', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. Create Profiles Table (references auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role public.user_role NOT NULL DEFAULT 'STUDENT',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Enable Row Level Security (RLS) on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 4. Profiles RLS Policies
DROP POLICY IF EXISTS "Public profiles read" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated, anon
  USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access" ON public.profiles;
CREATE POLICY "Service role full access"
  ON public.profiles
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 5. Trigger Function to automatically populate public.profiles on auth.users signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  default_role public.user_role;
  user_name TEXT;
BEGIN
  user_name := COALESCE(
    NEW.raw_user_meta_data->>'name',
    split_part(NEW.email, '@', 1),
    'User'
  );

  IF (NEW.raw_user_meta_data->>'role') = 'ADMIN' THEN
    default_role := 'ADMIN';
  ELSE
    default_role := 'STUDENT';
  END IF;

  INSERT INTO public.profiles (id, name, email, role, created_at, updated_at)
  VALUES (
    NEW.id,
    user_name,
    COALESCE(NEW.email, ''),
    default_role,
    timezone('utc'::text, now()),
    timezone('utc'::text, now())
  )
  ON CONFLICT (id) DO UPDATE
  SET
    name = EXCLUDED.name,
    role = EXCLUDED.role,
    updated_at = timezone('utc'::text, now());

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill any existing auth.users into public.profiles
INSERT INTO public.profiles (id, name, email, role, created_at, updated_at)
SELECT
  u.id,
  COALESCE(u.raw_user_meta_data->>'name', split_part(u.email, '@', 1), 'User'),
  COALESCE(u.email, ''),
  CASE WHEN (u.raw_user_meta_data->>'role') = 'ADMIN' THEN 'ADMIN'::public.user_role ELSE 'STUDENT'::public.user_role END,
  COALESCE(u.created_at, timezone('utc'::text, now())),
  timezone('utc'::text, now())
FROM auth.users u
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  updated_at = timezone('utc'::text, now());

-- Helper indexes on profiles
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- ==============================================================================
-- 6. College Assessment Feature Schema
-- ==============================================================================

-- Drop foreign key constraint on college_assessments if previously linked strictly to profiles
ALTER TABLE IF EXISTS public.college_assessments
  DROP CONSTRAINT IF EXISTS college_assessments_created_by_fkey;

CREATE TABLE IF NOT EXISTS public.college_assessments (
  id TEXT PRIMARY KEY,
  test_code VARCHAR(16) NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by_name TEXT NOT NULL DEFAULT 'College Admin',
  duration_minutes INT NOT NULL DEFAULT 60,
  passing_percentage INT NOT NULL DEFAULT 60,
  creation_mode TEXT NOT NULL DEFAULT 'MANUAL',
  included_modules TEXT[] NOT NULL DEFAULT ARRAY['coding'],
  token_usage JSONB,
  max_switches INT NOT NULL DEFAULT 3,
  require_fullscreen BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Ensure created_by references auth.users(id) safely
DO $$ BEGIN
  ALTER TABLE public.college_assessments
    ADD CONSTRAINT college_assessments_created_by_fkey
    FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ==============================================================================
-- 7. Assessment Submissions Table
-- ==============================================================================

ALTER TABLE IF EXISTS public.assessment_submissions
  DROP CONSTRAINT IF EXISTS assessment_submissions_student_id_fkey;

CREATE TABLE IF NOT EXISTS public.assessment_submissions (
  id TEXT PRIMARY KEY,
  assessment_id TEXT NOT NULL REFERENCES public.college_assessments(id) ON DELETE CASCADE,
  test_code VARCHAR(16) NOT NULL,
  student_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  total_score INT NOT NULL DEFAULT 0,
  total_marks INT NOT NULL DEFAULT 0,
  percentage INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'COMPLETED', -- 'COMPLETED', 'AUTO_SUBMITTED_VIOLATIONS', 'AUTO_SUBMITTED_TIMEOUT'
  switch_violations_count INT NOT NULL DEFAULT 0,
  violation_logs JSONB DEFAULT '[]'::jsonb,
  section_scores JSONB DEFAULT '{}'::jsonb,
  answers JSONB DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  time_spent_seconds INT NOT NULL DEFAULT 0
);

DO $$ BEGIN
  ALTER TABLE public.assessment_submissions
    ADD CONSTRAINT assessment_submissions_student_id_fkey
    FOREIGN KEY (student_id) REFERENCES auth.users(id) ON DELETE SET NULL;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_assessments_test_code ON public.college_assessments(test_code);
CREATE INDEX IF NOT EXISTS idx_assessments_created_by ON public.college_assessments(created_by);
CREATE INDEX IF NOT EXISTS idx_assessments_created_at ON public.college_assessments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_assessment_id ON public.assessment_submissions(assessment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student_id ON public.assessment_submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at ON public.assessment_submissions(submitted_at DESC);

-- ==============================================================================
-- 8. Row Level Security (RLS) Policies
-- ==============================================================================

ALTER TABLE public.college_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_submissions ENABLE ROW LEVEL SECURITY;

-- 8a. college_assessments policies
DROP POLICY IF EXISTS "Anyone can view active assessments by code" ON public.college_assessments;
DROP POLICY IF EXISTS "Public assessments select" ON public.college_assessments;
CREATE POLICY "Public assessments select"
  ON public.college_assessments
  FOR SELECT
  TO authenticated, anon
  USING (is_active = true OR auth.uid() = created_by OR created_by IS NULL);

DROP POLICY IF EXISTS "Admins can manage own assessments" ON public.college_assessments;
DROP POLICY IF EXISTS "Authenticated users can create assessments" ON public.college_assessments;
DROP POLICY IF EXISTS "Anyone can create assessments" ON public.college_assessments;
CREATE POLICY "Anyone can create assessments"
  ON public.college_assessments
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins and creators can update assessments" ON public.college_assessments;
CREATE POLICY "Admins and creators can update assessments"
  ON public.college_assessments
  FOR UPDATE
  TO authenticated, anon
  USING (auth.uid() = created_by OR created_by IS NULL OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN'))
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins and creators can delete assessments" ON public.college_assessments;
CREATE POLICY "Admins and creators can delete assessments"
  ON public.college_assessments
  FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by OR created_by IS NULL OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN'));

-- 8b. assessment_submissions policies
DROP POLICY IF EXISTS "Anyone can create submissions" ON public.assessment_submissions;
CREATE POLICY "Anyone can create submissions"
  ON public.assessment_submissions
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Students can view own submissions" ON public.assessment_submissions;
DROP POLICY IF EXISTS "Admins can view assessment submissions" ON public.assessment_submissions;
DROP POLICY IF EXISTS "Anyone can view submissions" ON public.assessment_submissions;
CREATE POLICY "Anyone can view submissions"
  ON public.assessment_submissions
  FOR SELECT
  TO authenticated, anon
  USING (true);

DROP POLICY IF EXISTS "Admins and students can update submissions" ON public.assessment_submissions;
CREATE POLICY "Admins and students can update submissions"
  ON public.assessment_submissions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = student_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN'))
  WITH CHECK (true);
