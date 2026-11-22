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
-- ==============================================================================
-- AssistU: Seed 42 FAANG DSA Questions for Coding Practice
-- ==============================================================================

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'two-sum',
  1,
  'Two Sum',
  'two-sum',
  'Easy',
  'Arrays & Hashing',
  ARRAY['Google', 'Amazon', 'Meta', 'Apple']::TEXT[],
  'Given an integer array nums and an integer target, return the indices of two distinct elements whose values add up to target. Exactly one valid answer exists, and the same element cannot be used twice.',
  '[{"input":"nums = [2,7,11,15], target = 9","output":"[0,1]","explanation":"nums[0] + nums[1] = 9."},{"input":"nums = [3,2,4], target = 6","output":"[1,2]","explanation":"The values 2 and 4 form the required pair."}]'::jsonb,
  '["nums = [3,3], target = 6 -> [0,1]. Equal values at different indices are allowed."]'::jsonb,
  ARRAY['2 <= nums.length <= 10^4', '-10^9 <= nums[i], target <= 10^9', 'Exactly one valid answer exists.']::TEXT[],
  ARRAY['What information about previously visited values could be useful?', 'Can the needed partner be found without scanning the remaining array each time?']::TEXT[],
  '{"javascript":"function twoSum(nums, target) {\n  // Write your solution here\n}","typescript":"function twoSum(nums: number[], target: number): number[] {\n  // Write your solution here\n  return [];\n}","python":"def twoSum(nums: list[int], target: int) -> list[int]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}","cpp":"class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"nums":[2,7,11,15],"target":9},"expected":[0,1]},{"input":{"nums":[3,2,4],"target":6},"expected":[1,2]},{"input":{"nums":[3,3],"target":6},"expected":[0,1]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'longest-substring-without-repeating-characters',
  3,
  'Longest Substring Without Repeating Characters',
  'longest-substring-without-repeating-characters',
  'Medium',
  'Sliding Window',
  ARRAY['Google', 'Amazon']::TEXT[],
  'Given a string s, return the length of its longest contiguous substring containing no repeated characters.',
  '[{"input":"s = \"abcabcbb\"","output":"3","explanation":"\"abc\" is a longest valid substring."},{"input":"s = \"pwwkew\"","output":"3","explanation":"One longest valid substring is \"wke\"."}]'::jsonb,
  '["s = \"\" -> 0. An empty string contains no non-repeating substring."]'::jsonb,
  ARRAY['0 <= s.length <= 5 * 10^4', 's may contain letters, digits, symbols and spaces.']::TEXT[],
  ARRAY['A substring must be contiguous.', 'Consider how to keep track of a range while its validity changes.']::TEXT[],
  '{"javascript":"function lengthOfLongestSubstring(s) {\n  // Write your solution here\n}","typescript":"function lengthOfLongestSubstring(s: string): number {\n  // Write your solution here\n  return 0;\n}","python":"def lengthOfLongestSubstring(s: str) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"s":"abcabcbb"},"expected":3},{"input":{"s":"bbbbb"},"expected":1},{"input":{"s":"pwwkew"},"expected":3},{"input":{"s":""},"expected":0}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'median-of-two-sorted-arrays',
  4,
  'Median of Two Sorted Arrays',
  'median-of-two-sorted-arrays',
  'Hard',
  'Binary Search',
  ARRAY['Google']::TEXT[],
  'Given two sorted arrays nums1 and nums2, return the median of the combined sorted array. The required time complexity is O(log(m+n)).',
  '[{"input":"nums1 = [1,3], nums2 = [2]","output":"2.0","explanation":"The combined sorted sequence is [1,2,3]."},{"input":"nums1 = [1,2], nums2 = [3,4]","output":"2.5","explanation":"The two middle values are 2 and 3."}]'::jsonb,
  '["nums1 = [], nums2 = [1] -> 1.0. One input array may be empty."]'::jsonb,
  ARRAY['0 <= m, n <= 1000', '1 <= m+n <= 2000', '-10^6 <= nums1[i], nums2[i] <= 10^6', 'Both arrays are sorted in non-decreasing order.']::TEXT[],
  ARRAY['The required logarithmic complexity is an important clue.', 'Think about how a valid division of the combined sorted data would look.']::TEXT[],
  '{"javascript":"function findMedianSortedArrays(nums1, nums2) {\n  // Write your solution here\n}","typescript":"function findMedianSortedArrays(nums1: number[], nums2: number[]): number {\n  // Write your solution here\n  return 0;\n}","python":"def findMedianSortedArrays(nums1: list[int], nums2: list[int]) -> float:\n    # Write your solution here\n    pass","java":"class Solution {\n    public double findMedianSortedArrays(int[] nums1, int[] nums2) {\n        // Write your solution here\n        return 0.0;\n    }\n}","cpp":"class Solution {\npublic:\n    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"nums1":[1,3],"nums2":[2]},"expected":2},{"input":{"nums1":[1,2],"nums2":[3,4]},"expected":2.5}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  '3sum',
  15,
  '3Sum',
  '3sum',
  'Medium',
  'Two Pointers',
  ARRAY['Apple']::TEXT[],
  'Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] such that the three values sum to zero. The same index cannot be used more than once in a triplet, and duplicate triplets must not appear.',
  '[{"input":"nums = [-1,0,1,2,-1,-4]","output":"[[-1,-1,2],[-1,0,1]]","explanation":"These are the unique triplets whose sum is zero."},{"input":"nums = [0,1,1]","output":"[]","explanation":"No three values sum to zero."}]'::jsonb,
  '["nums = [0,0,0,0] -> [[0,0,0]]. Repeated values must not create duplicate triplets."]'::jsonb,
  ARRAY['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5']::TEXT[],
  ARRAY['How could sorting help organise the search for a matching pair?', 'Pay attention to duplicate values at different positions.']::TEXT[],
  '{"javascript":"function threeSum(nums) {\n  // Write your solution here\n}","typescript":"function threeSum(nums: number[]): number[][] {\n  // Write your solution here\n  return [];\n}","python":"def threeSum(nums: list[int]) -> list[list[int]]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        // Write your solution here\n        return new ArrayList<>();\n    }\n}","cpp":"class Solution {\npublic:\n    vector<vector<int>> threeSum(vector<int>& nums) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"nums":[-1,0,1,2,-1,-4]},"expected":[[-1,-1,2],[-1,0,1]]},{"input":{"nums":[0,1,1]},"expected":[]},{"input":{"nums":[0,0,0]},"expected":[[0,0,0]]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'valid-parentheses',
  20,
  'Valid Parentheses',
  'valid-parentheses',
  'Easy',
  'Stack',
  ARRAY['Apple']::TEXT[],
  'Given a string s containing only ''('', '')'', ''{'', ''}'', ''['' and '']'', determine whether the brackets are valid. Every opening bracket must be closed by the same type, in the correct order.',
  '[{"input":"s = \"()\"","output":"true","explanation":"The opening bracket is correctly closed."},{"input":"s = \"([)]\"","output":"false","explanation":"The bracket types close in the wrong order."}]'::jsonb,
  '["s = \"\" -> true. An empty sequence has no unmatched brackets."]'::jsonb,
  ARRAY['1 <= s.length <= 10^4', 's contains only bracket characters.']::TEXT[],
  ARRAY['The most recently opened bracket is especially important when a closing bracket appears.', 'Consider what information must be remembered about unmatched openings.']::TEXT[],
  '{"javascript":"function isValid(s) {\n  // Write your solution here\n}","typescript":"function isValid(s: string): boolean {\n  // Write your solution here\n  return true;\n}","python":"def isValid(s: str) -> bool:\n    # Write your solution here\n    pass","java":"class Solution {\n    public boolean isValid(String s) {\n        // Write your solution here\n        return true;\n    }\n}","cpp":"class Solution {\npublic:\n    bool isValid(string s) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"s":"()"},"expected":true},{"input":{"s":"()[]{}"},"expected":true},{"input":{"s":"(]"},"expected":false},{"input":{"s":"([)]"},"expected":false}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'merge-k-sorted-lists',
  23,
  'Merge k Sorted Lists',
  'merge-k-sorted-lists',
  'Hard',
  'Linked List',
  ARRAY['Google', 'Amazon']::TEXT[],
  'You are given an array of k linked lists, each sorted in ascending order. Merge all lists into one sorted linked list and return its head.',
  '[{"input":"lists = [[1,4,5],[1,3,4],[2,6]]","output":"[1,1,2,3,4,4,5,6]","explanation":"All nodes are combined in ascending order."},{"input":"lists = []","output":"[]","explanation":"There are no lists to merge."}]'::jsonb,
  '["lists = [[]] -> []. The input may contain an empty list."]'::jsonb,
  ARRAY['k == lists.length', '0 <= k <= 10^4', '0 <= total number of nodes <= 10^4', '-10^4 <= Node.val <= 10^4']::TEXT[],
  ARRAY['At each stage, the smallest available list head is relevant.', 'Consider how to avoid repeatedly scanning every list.']::TEXT[],
  '{"javascript":"function mergeKLists(lists) {\n  // Write your solution here\n}","typescript":"function mergeKLists(lists: Array<ListNode | null>): ListNode | null {\n  // Write your solution here\n  return null;\n}","python":"def mergeKLists(lists: list[Optional[ListNode]]) -> Optional[ListNode]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public ListNode mergeKLists(ListNode[] lists) {\n        // Write your solution here\n        return null;\n    }\n}","cpp":"class Solution {\npublic:\n    ListNode* mergeKLists(vector<ListNode*>& lists) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"lists":[[1,4,5],[1,3,4],[2,6]]},"expected":[1,1,2,3,4,4,5,6]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'trapping-rain-water',
  42,
  'Trapping Rain Water',
  'trapping-rain-water',
  'Hard',
  'Two Pointers',
  ARRAY['Google', 'Amazon', 'Apple', 'Netflix']::TEXT[],
  'Given n non-negative bar heights representing an elevation map, calculate how much rainwater can be trapped after raining.',
  '[{"input":"height = [0,1,0,2,1,0,1,3,2,1,2,1]","output":"6","explanation":"The elevation map can hold 6 units of water."},{"input":"height = [4,2,0,3,2,5]","output":"9","explanation":"The spaces between the taller bars hold 9 units."}]'::jsonb,
  '["height = [3,3,3] -> 0. A flat elevation map traps no water."]'::jsonb,
  ARRAY['1 <= height.length <= 2 * 10^4', '0 <= height[i] <= 10^5']::TEXT[],
  ARRAY['Water above a position depends on boundaries on both sides.', 'Think about what information can be maintained while moving across the map.']::TEXT[],
  '{"javascript":"function trap(height) {\n  // Write your solution here\n}","typescript":"function trap(height: number[]): number {\n  // Write your solution here\n  return 0;\n}","python":"def trap(height: list[int]) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int trap(int[] height) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int trap(vector<int>& height) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"height":[0,1,0,2,1,0,1,3,2,1,2,1]},"expected":6},{"input":{"height":[4,2,0,3,2,5]},"expected":9}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'group-anagrams',
  49,
  'Group Anagrams',
  'group-anagrams',
  'Medium',
  'Arrays & Hashing',
  ARRAY['Google', 'Amazon', 'Apple']::TEXT[],
  'Given an array of strings strs, group the anagrams together. The answer may be returned in any order.',
  '[{"input":"strs = [\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"]","output":"[[\"bat\"],[\"nat\",\"tan\"],[\"ate\",\"eat\",\"tea\"]]","explanation":"Words with the same character composition belong together."},{"input":"strs = [\"\"]","output":"[[\"\"]]","explanation":"The empty string forms a group of its own."}]'::jsonb,
  '["strs = [\"a\"] -> [[\"a\"]]. A single word forms one group."]'::jsonb,
  ARRAY['1 <= strs.length <= 10^4', '0 <= strs[i].length <= 100', 'strs[i] contains lowercase English letters.']::TEXT[],
  ARRAY['Anagrams share a property independent of character order.', 'Look for a compact representation that is identical for anagram pairs.']::TEXT[],
  '{"javascript":"function groupAnagrams(strs) {\n  // Write your solution here\n}","typescript":"function groupAnagrams(strs: string[]): string[][] {\n  // Write your solution here\n  return [];\n}","python":"def groupAnagrams(strs: list[str]) -> list[list[str]]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        // Write your solution here\n        return new ArrayList<>();\n    }\n}","cpp":"class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"strs":["eat","tea","tan","ate","nat","bat"]},"expected":[["bat"],["nat","tan"],["ate","eat","tea"]]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'merge-intervals',
  56,
  'Merge Intervals',
  'merge-intervals',
  'Medium',
  'Intervals',
  ARRAY['Google', 'Amazon', 'Meta', 'Apple', 'Netflix']::TEXT[],
  'Given an array of intervals [start,end], merge all intervals that overlap and return the resulting set of non-overlapping intervals.',
  '[{"input":"intervals = [[1,3],[2,6],[8,10],[15,18]]","output":"[[1,6],[8,10],[15,18]]","explanation":"The first two intervals overlap and merge."},{"input":"intervals = [[1,4],[4,5]]","output":"[[1,5]]","explanation":"Intervals sharing an endpoint are considered overlapping."}]'::jsonb,
  '["intervals = [[1,4]] -> [[1,4]]. A single interval remains unchanged."]'::jsonb,
  ARRAY['1 <= intervals.length <= 10^4', 'intervals[i].length == 2', '0 <= start_i <= end_i <= 10^4']::TEXT[],
  ARRAY['What ordering would make it easiest to compare neighbouring intervals?', 'When two intervals overlap, which endpoints define their combined range?']::TEXT[],
  '{"javascript":"function merge(intervals) {\n  // Write your solution here\n}","typescript":"function merge(intervals: number[][]): number[][] {\n  // Write your solution here\n  return [];\n}","python":"def merge(intervals: list[list[int]]) -> list[list[int]]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int[][] merge(int[][] intervals) {\n        // Write your solution here\n        return new int[][]{};\n    }\n}","cpp":"class Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"intervals":[[1,3],[2,6],[8,10],[15,18]]},"expected":[[1,6],[8,10],[15,18]]},{"input":{"intervals":[[1,4],[4,5]]},"expected":[[1,5]]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'edit-distance',
  72,
  'Edit Distance',
  'edit-distance',
  'Hard',
  'Dynamic Programming',
  ARRAY['Netflix']::TEXT[],
  'Given two strings word1 and word2, return the minimum number of operations required to convert word1 into word2. Allowed operations are insert a character, delete a character, or replace a character.',
  '[{"input":"word1 = \"horse\", word2 = \"ros\"","output":"3","explanation":"One optimal sequence uses three edits."},{"input":"word1 = \"intention\", word2 = \"execution\"","output":"5","explanation":"Five operations are sufficient and necessary."}]'::jsonb,
  '["word1 = \"\", word2 = \"abc\" -> 3. Each target character must be inserted."]'::jsonb,
  ARRAY['0 <= word1.length, word2.length <= 500', 'Strings contain lowercase English letters.']::TEXT[],
  ARRAY['Consider how the answer for prefixes relates to answers for shorter prefixes.', 'When the current characters match, compare that situation with when they differ.']::TEXT[],
  '{"javascript":"function minDistance(word1, word2) {\n  // Write your solution here\n}","typescript":"function minDistance(word1: string, word2: string): number {\n  // Write your solution here\n  return 0;\n}","python":"def minDistance(word1: str, word2: str) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int minDistance(String word1, String word2) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int minDistance(string word1, string word2) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"word1":"horse","word2":"ros"},"expected":3},{"input":{"word1":"intention","word2":"execution"},"expected":5}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'minimum-window-substring',
  76,
  'Minimum Window Substring',
  'minimum-window-substring',
  'Hard',
  'Sliding Window',
  ARRAY['Amazon', 'Netflix']::TEXT[],
  'Given strings s and t, return the minimum-length substring of s that contains every character of t, including multiplicities. If no such window exists, return an empty string.',
  '[{"input":"s = \"ADOBECODEBANC\", t = \"ABC\"","output":"\"BANC\"","explanation":"This is the shortest substring containing A, B and C."},{"input":"s = \"a\", t = \"a\"","output":"\"a\"","explanation":"The entire source string is the required window."}]'::jsonb,
  '["s = \"a\", t = \"aa\" -> \"\". The source does not contain enough copies."]'::jsonb,
  ARRAY['m == s.length; n == t.length', '1 <= m,n <= 10^5', 's and t consist of English letters.']::TEXT[],
  ARRAY['A valid window must satisfy character frequencies, not just character presence.', 'Think about what makes a current window valid and when it can be shortened.']::TEXT[],
  '{"javascript":"function minWindow(s, t) {\n  // Write your solution here\n}","typescript":"function minWindow(s: string, t: string): string {\n  // Write your solution here\n  return '''';\n}","python":"def minWindow(s: str, t: str) -> str:\n    # Write your solution here\n    pass","java":"class Solution {\n    public String minWindow(String s, String t) {\n        // Write your solution here\n        return \"\";\n    }\n}","cpp":"class Solution {\npublic:\n    string minWindow(string s, string t) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"s":"ADOBECODEBANC","t":"ABC"},"expected":"BANC"},{"input":{"s":"a","t":"a"},"expected":"a"},{"input":{"s":"a","t":"aa"},"expected":""}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'validate-binary-search-tree',
  98,
  'Validate Binary Search Tree',
  'validate-binary-search-tree',
  'Medium',
  'Trees',
  ARRAY['Google']::TEXT[],
  'Given the root of a binary tree, determine whether it is a valid binary search tree. For every node, all values in its left subtree must be smaller and all values in its right subtree must be larger.',
  '[{"input":"root = [2,1,3]","output":"true","explanation":"The left value is smaller and the right value is larger."},{"input":"root = [5,1,4,null,null,3,6]","output":"false","explanation":"The value 3 violates the ordering required by an ancestor."}]'::jsonb,
  '["root = [5,4,6,null,null,3,7] -> false. A node can violate an ancestor''s range even if it fits its parent."]'::jsonb,
  ARRAY['The number of nodes is in [1,10^4].', '-2^31 <= Node.val <= 2^31 - 1', 'Node values are unique.']::TEXT[],
  ARRAY['Checking only each node against its immediate children may be insufficient.', 'Consider what value range is valid at every depth.']::TEXT[],
  '{"javascript":"function isValidBST(root) {\n  // Write your solution here\n}","typescript":"function isValidBST(root: TreeNode | null): boolean {\n  // Write your solution here\n  return true;\n}","python":"def isValidBST(root: Optional[TreeNode]) -> bool:\n    # Write your solution here\n    pass","java":"class Solution {\n    public boolean isValidBST(TreeNode root) {\n        // Write your solution here\n        return true;\n    }\n}","cpp":"class Solution {\npublic:\n    bool isValidBST(TreeNode* root) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"root":[2,1,3]},"expected":true},{"input":{"root":[5,1,4,null,null,3,6]},"expected":false}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'best-time-to-buy-and-sell-stock',
  121,
  'Best Time to Buy and Sell Stock',
  'best-time-to-buy-and-sell-stock',
  'Easy',
  'Arrays & Hashing',
  ARRAY['Apple']::TEXT[],
  'Given an array prices where prices[i] is the price of a stock on day i, choose one day to buy and a later day to sell. Return the maximum profit; if no positive profit is possible, return 0.',
  '[{"input":"prices = [7,1,5,3,6,4]","output":"5","explanation":"Buy at 1 and sell later at 6."},{"input":"prices = [7,6,4,3,1]","output":"0","explanation":"No profitable transaction is possible."}]'::jsonb,
  '["prices = [2,4] -> 2. The only profitable choice is buying on the first day."]'::jsonb,
  ARRAY['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4']::TEXT[],
  ARRAY['The buy day must come before the sell day.', 'What single piece of past information would help assess today''s selling opportunity?']::TEXT[],
  '{"javascript":"function maxProfit(prices) {\n  // Write your solution here\n}","typescript":"function maxProfit(prices: number[]): number {\n  // Write your solution here\n  return 0;\n}","python":"def maxProfit(prices: list[int]) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int maxProfit(int[] prices) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int maxProfit(vector<int>& prices) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"prices":[7,1,5,3,6,4]},"expected":5},{"input":{"prices":[7,6,4,3,1]},"expected":0}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'valid-palindrome',
  125,
  'Valid Palindrome',
  'valid-palindrome',
  'Easy',
  'Two Pointers',
  ARRAY['Meta']::TEXT[],
  'Given a string s, determine whether it is a palindrome after converting uppercase letters to lowercase and removing all non-alphanumeric characters.',
  '[{"input":"s = \"A man, a plan, a canal: Panama\"","output":"true","explanation":"After filtering and normalising, the text reads the same forward and backward."},{"input":"s = \"race a car\"","output":"false","explanation":"The normalised string is not a palindrome."}]'::jsonb,
  '["s = \" \" -> true. After removing non-alphanumeric characters, the string is empty."]'::jsonb,
  ARRAY['1 <= s.length <= 2 * 10^5', 's consists of printable ASCII characters.']::TEXT[],
  ARRAY['The comparison does not need to consider punctuation or letter case.', 'Think about which positions can be compared directly from opposite ends.']::TEXT[],
  '{"javascript":"function isPalindrome(s) {\n  // Write your solution here\n}","typescript":"function isPalindrome(s: string): boolean {\n  // Write your solution here\n  return true;\n}","python":"def isPalindrome(s: str) -> bool:\n    # Write your solution here\n    pass","java":"class Solution {\n    public boolean isPalindrome(String s) {\n        // Write your solution here\n        return true;\n    }\n}","cpp":"class Solution {\npublic:\n    bool isPalindrome(string s) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"s":"A man, a plan, a canal: Panama"},"expected":true},{"input":{"s":"race a car"},"expected":false},{"input":{"s":" "},"expected":true}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'word-ladder',
  127,
  'Word Ladder',
  'word-ladder',
  'Hard',
  'Graphs',
  ARRAY['Google']::TEXT[],
  'Given beginWord, endWord and a word list, find the length of the shortest transformation sequence from beginWord to endWord. Each step changes exactly one letter, and every intermediate word must be in the word list. Return 0 if no sequence exists.',
  '[{"input":"beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\",\"dot\",\"dog\",\"lot\",\"log\",\"cog\"]","output":"5","explanation":"One shortest sequence is hit -> hot -> dot -> dog -> cog."},{"input":"beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\",\"dot\",\"dog\",\"lot\",\"log\"]","output":"0","explanation":"The target word is absent from the list."}]'::jsonb,
  '["beginWord = \"same\", endWord = \"same\" -> 1. The sequence already starts at its target."]'::jsonb,
  ARRAY['1 <= beginWord.length <= 10', 'endWord.length == beginWord.length', '1 <= wordList.length <= 5000', 'All words have the same length and use lowercase English letters.']::TEXT[],
  ARRAY['The problem asks for the shortest number of transformations.', 'Think about how words can be treated as neighbouring states.']::TEXT[],
  '{"javascript":"function ladderLength(beginWord, endWord, wordList) {\n  // Write your solution here\n}","typescript":"function ladderLength(beginWord: string, endWord: string, wordList: string[]): number {\n  // Write your solution here\n  return 0;\n}","python":"def ladderLength(beginWord: str, endWord: str, wordList: list[str]) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int ladderLength(String beginWord, String endWord, List<String> wordList) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"beginWord":"hit","endWord":"cog","wordList":["hot","dot","dog","lot","log","cog"]},"expected":5},{"input":{"beginWord":"hit","endWord":"cog","wordList":["hot","dot","dog","lot","log"]},"expected":0}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'clone-graph',
  133,
  'Clone Graph',
  'clone-graph',
  'Medium',
  'Graphs',
  ARRAY['Meta']::TEXT[],
  'Given a reference to a node in a connected undirected graph, return a deep copy of the graph. Each node has a value and a list of its neighbours.',
  '[{"input":"adjList = [[2,4],[1,3],[2,4],[1,3]]","output":"[[2,4],[1,3],[2,4],[1,3]]","explanation":"The clone has the same connectivity as the original graph."},{"input":"adjList = [[]]","output":"[[]]","explanation":"A single node with no neighbours is copied."}]'::jsonb,
  '["node = null -> null. A null input has no graph to clone."]'::jsonb,
  ARRAY['The number of nodes is in [0,100].', '1 <= Node.val <= 100', 'Each node value is unique.']::TEXT[],
  ARRAY['The copied graph must not reuse original nodes.', 'Cycles mean a node may be encountered more than once.']::TEXT[],
  '{"javascript":"function cloneGraph(node) {\n  // Write your solution here\n}","typescript":"function cloneGraph(node: Node | null): Node | null {\n  // Write your solution here\n  return null;\n}","python":"def cloneGraph(node: Optional[''Node'']) -> Optional[''Node'']:\n    # Write your solution here\n    pass","java":"class Solution {\n    public Node cloneGraph(Node node) {\n        // Write your solution here\n        return null;\n    }\n}","cpp":"class Solution {\npublic:\n    Node* cloneGraph(Node* node) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"adjList":[[2,4],[1,3],[2,4],[1,3]]},"expected":[[2,4],[1,3],[2,4],[1,3]]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'word-break',
  139,
  'Word Break',
  'word-break',
  'Medium',
  'Dynamic Programming',
  ARRAY['Apple']::TEXT[],
  'Given a string s and a dictionary of words wordDict, determine whether s can be segmented into a space-separated sequence of one or more dictionary words. Dictionary words may be reused.',
  '[{"input":"s = \"leetcode\", wordDict = [\"leet\",\"code\"]","output":"true","explanation":"The string can be split into \"leet\" + \"code\"."},{"input":"s = \"applepenapple\", wordDict = [\"apple\",\"pen\"]","output":"true","explanation":"The word \"apple\" can be reused."}]'::jsonb,
  '["s = \"catsandog\", wordDict = [\"cats\",\"dog\",\"sand\",\"and\",\"cat\"] -> false. No complete segmentation exists."]'::jsonb,
  ARRAY['1 <= s.length <= 300', '1 <= wordDict.length <= 1000', 'Dictionary words contain lowercase English letters.']::TEXT[],
  ARRAY['A prefix being segmentable may help determine whether a longer prefix is segmentable.', 'Consider the effect of trying dictionary words at different positions.']::TEXT[],
  '{"javascript":"function wordBreak(s, wordDict) {\n  // Write your solution here\n}","typescript":"function wordBreak(s: string, wordDict: string[]): boolean {\n  // Write your solution here\n  return false;\n}","python":"def wordBreak(s: str, wordDict: list[str]) -> bool:\n    # Write your solution here\n    pass","java":"class Solution {\n    public boolean wordBreak(String s, List<String> wordDict) {\n        // Write your solution here\n        return false;\n    }\n}","cpp":"class Solution {\npublic:\n    bool wordBreak(string s, vector<string>& wordDict) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"s":"leetcode","wordDict":["leet","code"]},"expected":true},{"input":{"s":"applepenapple","wordDict":["apple","pen"]},"expected":true},{"input":{"s":"catsandog","wordDict":["cats","dog","sand","and","cat"]},"expected":false}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'lru-cache',
  146,
  'LRU Cache',
  'lru-cache',
  'Medium',
  'Linked List',
  ARRAY['Google', 'Amazon', 'Meta', 'Apple', 'Netflix']::TEXT[],
  'Design a Least Recently Used (LRU) cache supporting get(key) and put(key,value). A get returns the value or -1 if absent. When capacity is exceeded, evict the least recently used entry. Both operations must run in average O(1) time.',
  '[{"input":"capacity=2; put(1,1); put(2,2); get(1); put(3,3); get(2)","output":"get(1)=1; get(2)=-1","explanation":"Accessing key 1 makes key 2 the least recently used; inserting 3 evicts 2."},{"input":"capacity=2; put(1,1); put(2,2); put(1,10); get(1)","output":"10","explanation":"Putting an existing key updates its value."}]'::jsonb,
  '["capacity=1; put(5,50); put(6,60); get(5)=-1; get(6)=60. Only one entry can remain."]'::jsonb,
  ARRAY['1 <= capacity <= 3000', '0 <= key <= 10^4', '0 <= value <= 10^5', 'At most 2 * 10^5 get/put calls.']::TEXT[],
  ARRAY['The design must track fast lookup and recency order.', 'Consider which operations must be efficient during access, update and eviction.']::TEXT[],
  '{"javascript":"class LRUCache {\n  constructor(capacity) {}\n  get(key) {}\n  put(key, value) {}\n}","typescript":"class LRUCache {\n  constructor(capacity: number) {}\n  get(key: number): number { return -1; }\n  put(key: number, value: number): void {}\n}","python":"class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n    def get(self, key: int) -> int:\n        pass\n    def put(self, key: int, value: int) -> None:\n        pass","java":"class LRUCache {\n    public LRUCache(int capacity) {}\n    public int get(int key) { return -1; }\n    public void put(int key, int value) {}\n}","cpp":"class LRUCache {\npublic:\n    LRUCache(int capacity) {}\n    int get(int key) {}\n    void put(int key, int value) {}\n};"}'::jsonb,
  '[{"input":{"ops":["LRUCache","put","put","get","put","get","put","get","get","get"],"args":[[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]},"expected":[null,null,null,1,null,-1,null,-1,3,4]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'binary-tree-right-side-view',
  199,
  'Binary Tree Right Side View',
  'binary-tree-right-side-view',
  'Medium',
  'Trees',
  ARRAY['Meta']::TEXT[],
  'Given the root of a binary tree, imagine viewing it from the right side. Return the values of the nodes visible from top to bottom.',
  '[{"input":"root = [1,2,3,null,5,null,4]","output":"[1,3,4]","explanation":"The rightmost visible node at each depth is reported."},{"input":"root = [1,null,3]","output":"[1,3]","explanation":"Only the root and its right child are visible."}]'::jsonb,
  '["root = [] -> []. An empty tree has no visible nodes."]'::jsonb,
  ARRAY['The number of nodes is in [0,100].', '-100 <= Node.val <= 100']::TEXT[],
  ARRAY['Think level by level rather than treating the tree as a flat sequence.', 'At each depth, which node would be visible from the chosen side?']::TEXT[],
  '{"javascript":"function rightSideView(root) {\n  // Write your solution here\n}","typescript":"function rightSideView(root: TreeNode | null): number[] {\n  // Write your solution here\n  return [];\n}","python":"def rightSideView(root: Optional[TreeNode]) -> list[int]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public List<Integer> rightSideView(TreeNode root) {\n        // Write your solution here\n        return new ArrayList<>();\n    }\n}","cpp":"class Solution {\npublic:\n    vector<int> rightSideView(TreeNode* root) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"root":[1,2,3,null,5,null,4]},"expected":[1,3,4]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'number-of-islands',
  200,
  'Number of Islands',
  'number-of-islands',
  'Medium',
  'Graphs',
  ARRAY['Google', 'Amazon', 'Meta', 'Apple', 'Netflix']::TEXT[],
  'Given an m * n grid of ''1'' (land) and ''0'' (water), count islands. Land is connected horizontally or vertically; diagonal contact does not connect cells.',
  '[{"input":"grid = [[\"1\",\"1\",\"1\",\"1\",\"0\"],[\"1\",\"1\",\"0\",\"1\",\"0\"],[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"0\",\"0\",\"0\",\"0\",\"0\"]]","output":"1","explanation":"All land belongs to one connected region."},{"input":"grid = [[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"0\",\"0\",\"1\",\"0\",\"0\"],[\"0\",\"0\",\"0\",\"1\",\"1\"]]","output":"3","explanation":"There are three separate connected land regions."}]'::jsonb,
  '["grid = [[\"0\",\"0\"],[\"0\",\"0\"]] -> 0. There is no land."]'::jsonb,
  ARRAY['1 <= m,n <= 300', 'grid[i][j] is ''0'' or ''1''.']::TEXT[],
  ARRAY['Think of land cells as a connectivity structure.', 'How can a region already counted be recognised later?']::TEXT[],
  '{"javascript":"function numIslands(grid) {\n  // Write your solution here\n}","typescript":"function numIslands(grid: string[][]): number {\n  // Write your solution here\n  return 0;\n}","python":"def numIslands(grid: list[list[str]]) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int numIslands(char[][] grid) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int numIslands(vector<vector<char>>& grid) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"grid":[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]},"expected":1},{"input":{"grid":[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]},"expected":3}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'reverse-linked-list',
  206,
  'Reverse Linked List',
  'reverse-linked-list',
  'Easy',
  'Linked List',
  ARRAY['Apple']::TEXT[],
  'Given the head of a singly linked list, reverse the list and return the new head.',
  '[{"input":"head = [1,2,3,4,5]","output":"[5,4,3,2,1]","explanation":"The links are reversed."},{"input":"head = [1,2]","output":"[2,1]","explanation":"The two nodes exchange order."}]'::jsonb,
  '["head = [] -> []. An empty list remains empty."]'::jsonb,
  ARRAY['The number of nodes is in [0,5000].', '-5000 <= Node.val <= 5000']::TEXT[],
  ARRAY['A node''s original next reference matters before changing its link.', 'Consider how the head changes after reversal.']::TEXT[],
  '{"javascript":"function reverseList(head) {\n  // Write your solution here\n}","typescript":"function reverseList(head: ListNode | null): ListNode | null {\n  // Write your solution here\n  return null;\n}","python":"def reverseList(head: Optional[ListNode]) -> Optional[ListNode]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public ListNode reverseList(ListNode head) {\n        // Write your solution here\n        return null;\n    }\n}","cpp":"class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"head":[1,2,3,4,5]},"expected":[5,4,3,2,1]},{"input":{"head":[1,2]},"expected":[2,1]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'course-schedule',
  207,
  'Course Schedule',
  'course-schedule',
  'Medium',
  'Graphs',
  ARRAY['Amazon', 'Apple']::TEXT[],
  'There are numCourses courses labelled from 0 to numCourses-1 and prerequisite pairs [a,b], meaning course b must be taken before course a. Return true if all courses can be completed.',
  '[{"input":"numCourses=2, prerequisites=[[1,0]]","output":"true","explanation":"Course 0 can be completed before course 1."},{"input":"numCourses=2, prerequisites=[[1,0],[0,1]]","output":"false","explanation":"The prerequisites form a cycle."}]'::jsonb,
  '["numCourses=1, prerequisites=[] -> true. A course with no prerequisites can be completed."]'::jsonb,
  ARRAY['1 <= numCourses <= 2000', '0 <= prerequisites.length <= 5000', 'Each pair contains two valid course labels.']::TEXT[],
  ARRAY['A dependency cycle prevents progress.', 'Think about how to identify whether a directed dependency structure contains a cycle.']::TEXT[],
  '{"javascript":"function canFinish(numCourses, prerequisites) {\n  // Write your solution here\n}","typescript":"function canFinish(numCourses: number, prerequisites: number[][]): boolean {\n  // Write your solution here\n  return true;\n}","python":"def canFinish(numCourses: int, prerequisites: list[list[int]]) -> bool:\n    # Write your solution here\n    pass","java":"class Solution {\n    public boolean canFinish(int numCourses, int[][] prerequisites) {\n        // Write your solution here\n        return true;\n    }\n}","cpp":"class Solution {\npublic:\n    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"numCourses":2,"prerequisites":[[1,0]]},"expected":true},{"input":{"numCourses":2,"prerequisites":[[1,0],[0,1]]},"expected":false}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'implement-trie-prefix-tree',
  208,
  'Implement Trie (Prefix Tree)',
  'implement-trie-prefix-tree',
  'Medium',
  'Tries',
  ARRAY['Netflix']::TEXT[],
  'Implement a trie supporting insert(word), search(word), and startsWith(prefix). Search checks for a complete stored word; startsWith checks whether any stored word begins with the given prefix.',
  '[{"input":"insert(\"apple\"); search(\"apple\")","output":"true","explanation":"The complete word has been inserted."},{"input":"insert(\"apple\"); startsWith(\"app\")","output":"true","explanation":"The inserted word begins with the prefix."}]'::jsonb,
  '["insert(\"apple\"); search(\"app\") -> false unless \"app\" was separately inserted. A stored prefix is not automatically a stored word."]'::jsonb,
  ARRAY['1 <= word.length, prefix.length <= 2000', 'Words contain lowercase English letters.', 'At most 3 * 10^4 operations.']::TEXT[],
  ARRAY['A shared prefix should be represented only once in the structure.', 'The end of a path and the existence of a path answer different queries.']::TEXT[],
  '{"javascript":"class Trie {\n  constructor() {}\n  insert(word) {}\n  search(word) {}\n  startsWith(prefix) {}\n}","typescript":"class Trie {\n  constructor() {}\n  insert(word: string): void {}\n  search(word: string): boolean { return false; }\n  startsWith(prefix: string): boolean { return false; }\n}","python":"class Trie:\n    def __init__(self):\n        pass\n    def insert(self, word: str) -> None:\n        pass\n    def search(self, word: str) -> bool:\n        pass\n    def startsWith(self, prefix: str) -> bool:\n        pass","java":"class Trie {\n    public Trie() {}\n    public void insert(String word) {}\n    public boolean search(String word) { return false; }\n    public boolean startsWith(String prefix) { return false; }\n}","cpp":"class Trie {\npublic:\n    Trie() {}\n    void insert(string word) {}\n    bool search(string word) {}\n    bool startsWith(string prefix) {}\n};"}'::jsonb,
  '[{"input":{"ops":["Trie","insert","search","search","startsWith","insert","search"],"args":[[],["apple"],["apple"],["app"],["app"],["app"],["app"]]},"expected":[null,null,true,false,true,null,true]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'course-schedule-ii',
  210,
  'Course Schedule II',
  'course-schedule-ii',
  'Medium',
  'Graphs',
  ARRAY['Google', 'Netflix']::TEXT[],
  'Given numCourses and prerequisite pairs [a,b], return an ordering of courses that allows all courses to be completed. If multiple valid orders exist, return any. If completion is impossible, return an empty array.',
  '[{"input":"numCourses=2, prerequisites=[[1,0]]","output":"[0,1]","explanation":"Course 0 must appear before course 1."},{"input":"numCourses=4, prerequisites=[[1,0],[2,0],[3,1],[3,2]]","output":"[0,1,2,3]","explanation":"This is one valid ordering."}]'::jsonb,
  '["numCourses=1, prerequisites=[] -> [0]. A single course can be scheduled."]'::jsonb,
  ARRAY['1 <= numCourses <= 2000', '0 <= prerequisites.length <= numCourses * (numCourses - 1)', 'Prerequisite pairs contain valid course labels.']::TEXT[],
  ARRAY['The answer must respect every directed dependency.', 'If no valid ordering exists, what structural property would cause that?']::TEXT[],
  '{"javascript":"function findOrder(numCourses, prerequisites) {\n  // Write your solution here\n}","typescript":"function findOrder(numCourses: number, prerequisites: number[][]): number[] {\n  // Write your solution here\n  return [];\n}","python":"def findOrder(numCourses: int, prerequisites: list[list[int]]) -> list[int]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int[] findOrder(int numCourses, int[][] prerequisites) {\n        // Write your solution here\n        return new int[]{};\n    }\n}","cpp":"class Solution {\npublic:\n    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"numCourses":2,"prerequisites":[[1,0]]},"expected":[0,1]},{"input":{"numCourses":4,"prerequisites":[[1,0],[2,0],[3,1],[3,2]]},"expected":[0,1,2,3]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'kth-largest-element-in-an-array',
  215,
  'Kth Largest Element in an Array',
  'kth-largest-element-in-an-array',
  'Medium',
  'Heap / Priority Queue',
  ARRAY['Google', 'Amazon', 'Meta']::TEXT[],
  'Given an integer array nums and an integer k, return the kth largest element in the sorted order. Duplicates count as separate positions.',
  '[{"input":"nums=[3,2,1,5,6,4], k=2","output":"5","explanation":"The second largest value is 5."},{"input":"nums=[3,2,3,1,2,4,5,5,6], k=4","output":"4","explanation":"The fourth largest position in descending order contains 4."}]'::jsonb,
  '["nums=[2,1], k=2 -> 1. The smallest value is the second largest."]'::jsonb,
  ARRAY['1 <= k <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4']::TEXT[],
  ARRAY['You do not necessarily need the entire array in sorted order.', 'Consider maintaining only the information needed for the requested rank.']::TEXT[],
  '{"javascript":"function findKthLargest(nums, k) {\n  // Write your solution here\n}","typescript":"function findKthLargest(nums: number[], k: number): number {\n  // Write your solution here\n  return 0;\n}","python":"def findKthLargest(nums: list[int], k: int) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int findKthLargest(int[] nums, int k) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int findKthLargest(vector<int>& nums, int k) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"nums":[3,2,1,5,6,4],"k":2},"expected":5},{"input":{"nums":[3,2,3,1,2,4,5,5,6],"k":4},"expected":4}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'basic-calculator-ii',
  227,
  'Basic Calculator II',
  'basic-calculator-ii',
  'Medium',
  'Stack',
  ARRAY['Meta']::TEXT[],
  'Given a string s representing a valid arithmetic expression containing non-negative integers and operators +, -, *, and /, evaluate it. Integer division truncates toward zero.',
  '[{"input":"s = \"3+2*2\"","output":"7","explanation":"Multiplication is evaluated before addition."},{"input":"s = \" 3/2 \"","output":"1","explanation":"Division truncates the fractional part."}]'::jsonb,
  '["s = \"14-3/2\" -> 13. The division result is truncated before subtraction."]'::jsonb,
  ARRAY['1 <= s.length <= 3 * 10^5', 's contains non-negative integers, spaces and + - * / operators.', 'The expression is valid.']::TEXT[],
  ARRAY['Operator precedence matters even though the expression is given as a string.', 'Think about what should happen to a term when the next operator is encountered.']::TEXT[],
  '{"javascript":"function calculate(s) {\n  // Write your solution here\n}","typescript":"function calculate(s: string): number {\n  // Write your solution here\n  return 0;\n}","python":"def calculate(s: str) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int calculate(String s) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int calculate(string s) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"s":"3+2*2"},"expected":7},{"input":{"s":" 3/2 "},"expected":1},{"input":{"s":" 3+5 / 2 "},"expected":5}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'lowest-common-ancestor-of-a-binary-tree',
  236,
  'Lowest Common Ancestor of a Binary Tree',
  'lowest-common-ancestor-of-a-binary-tree',
  'Medium',
  'Trees',
  ARRAY['Meta', 'Apple']::TEXT[],
  'Given a binary tree and two distinct nodes p and q that exist in the tree, return their lowest common ancestor: the deepest node that has both p and q as descendants, with a node allowed to be a descendant of itself.',
  '[{"input":"root=[3,5,1,6,2,0,8,null,null,7,4], p=5, q=1","output":"3","explanation":"Node 3 is the first shared ancestor."},{"input":"root=[3,5,1,6,2,0,8,null,null,7,4], p=5, q=4","output":"5","explanation":"A node can be an ancestor of itself."}]'::jsonb,
  '["root=[1,2], p=1, q=2 -> 1. One target is the ancestor of the other."]'::jsonb,
  ARRAY['The number of nodes is in [2,10^5].', 'All node values are unique.', 'p and q exist in the tree.']::TEXT[],
  ARRAY['The answer is about the deepest shared ancestry, not simply the root.', 'Consider what information a subtree can report about the two target nodes.']::TEXT[],
  '{"javascript":"function lowestCommonAncestor(root, p, q) {\n  // Write your solution here\n}","typescript":"function lowestCommonAncestor(root: TreeNode | null, p: TreeNode | null, q: TreeNode | null): TreeNode | null {\n  // Write your solution here\n  return null;\n}","python":"def lowestCommonAncestor(root: ''TreeNode'', p: ''TreeNode'', q: ''TreeNode'') -> ''TreeNode'':\n    # Write your solution here\n    pass","java":"class Solution {\n    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n        // Write your solution here\n        return null;\n    }\n}","cpp":"class Solution {\npublic:\n    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"root":[3,5,1,6,2,0,8,null,null,7,4],"p":5,"q":1},"expected":3}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'product-of-array-except-self',
  238,
  'Product of Array Except Self',
  'product-of-array-except-self',
  'Medium',
  'Arrays & Hashing',
  ARRAY['Amazon', 'Apple']::TEXT[],
  'Given an integer array nums, return an array answer where answer[i] is the product of every element of nums except nums[i]. Do not use division, and aim for O(n) time.',
  '[{"input":"nums=[1,2,3,4]","output":"[24,12,8,6]","explanation":"Each output position contains the product of all other values."},{"input":"nums=[-1,1,0,-3,3]","output":"[0,0,9,0,0]","explanation":"The zero affects all positions except its own."}]'::jsonb,
  '["nums=[0,0] -> [0,0]. Multiple zeros make every excluded-product result zero."]'::jsonb,
  ARRAY['2 <= nums.length <= 10^5', '-30 <= nums[i] <= 30', 'The product of any prefix or suffix fits in a 32-bit integer.']::TEXT[],
  ARRAY['A result position can be viewed as combining information from its left and right.', 'The problem explicitly rules out division.']::TEXT[],
  '{"javascript":"function productExceptSelf(nums) {\n  // Write your solution here\n}","typescript":"function productExceptSelf(nums: number[]): number[] {\n  // Write your solution here\n  return [];\n}","python":"def productExceptSelf(nums: list[int]) -> list[int]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int[] productExceptSelf(int[] nums) {\n        // Write your solution here\n        return new int[]{};\n    }\n}","cpp":"class Solution {\npublic:\n    vector<int> productExceptSelf(vector<int>& nums) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"nums":[1,2,3,4]},"expected":[24,12,8,6]},{"input":{"nums":[-1,1,0,-3,3]},"expected":[0,0,9,0,0]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'meeting-rooms-ii',
  253,
  'Meeting Rooms II',
  'meeting-rooms-ii',
  'Medium',
  'Intervals',
  ARRAY['Netflix']::TEXT[],
  'Given an array of meeting time intervals [start,end], return the minimum number of conference rooms required so that all meetings can take place.',
  '[{"input":"intervals=[[0,30],[5,10],[15,20]]","output":"2","explanation":"The first meeting overlaps separately with the other two."},{"input":"intervals=[[7,10],[2,4]]","output":"1","explanation":"The meetings do not overlap."}]'::jsonb,
  '["intervals=[] -> 0. No meetings require no rooms."]'::jsonb,
  ARRAY['1 <= intervals.length <= 10^4', '0 <= start < end <= 10^6']::TEXT[],
  ARRAY['The number of simultaneous meetings determines room demand.', 'Consider what happens when a meeting ends at the same time another begins.']::TEXT[],
  '{"javascript":"function minMeetingRooms(intervals) {\n  // Write your solution here\n}","typescript":"function minMeetingRooms(intervals: number[][]): number {\n  // Write your solution here\n  return 0;\n}","python":"def minMeetingRooms(intervals: list[list[int]]) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int minMeetingRooms(int[][] intervals) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int minMeetingRooms(vector<vector<int>>& intervals) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"intervals":[[0,30],[5,10],[15,20]]},"expected":2},{"input":{"intervals":[[7,10],[2,4]]},"expected":1}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'find-median-from-data-stream',
  295,
  'Find Median from Data Stream',
  'find-median-from-data-stream',
  'Hard',
  'Heap / Priority Queue',
  ARRAY['Netflix']::TEXT[],
  'Design a data structure that supports adding integers from a data stream and returning the median of all values seen so far. If the count is even, the median is the average of the two middle values.',
  '[{"input":"addNum(1), addNum(2), findMedian()","output":"1.5","explanation":"The middle values are 1 and 2."},{"input":"addNum(3), findMedian()","output":"2.0","explanation":"The sorted values are [1,2,3]."}]'::jsonb,
  '["addNum(5), findMedian() -> 5.0. With one value, that value is the median."]'::jsonb,
  ARRAY['-10^5 <= num <= 10^5', 'There will be at least one element before findMedian is called.', 'At most 5 * 10^4 calls.']::TEXT[],
  ARRAY['The data arrives incrementally; repeatedly sorting everything may be wasteful.', 'Think about maintaining the lower and upper portions of the values.']::TEXT[],
  '{"javascript":"class MedianFinder {\n  constructor() {}\n  addNum(num) {}\n  findMedian() {}\n}","typescript":"class MedianFinder {\n  constructor() {}\n  addNum(num: number): void {}\n  findMedian(): number { return 0; }\n}","python":"class MedianFinder:\n    def __init__(self):\n        pass\n    def addNum(self, num: int) -> None:\n        pass\n    def findMedian(self) -> float:\n        pass","java":"class MedianFinder {\n    public MedianFinder() {}\n    public void addNum(int num) {}\n    public double findMedian() { return 0.0; }\n}","cpp":"class MedianFinder {\npublic:\n    MedianFinder() {}\n    void addNum(int num) {}\n    double findMedian() {}\n};"}'::jsonb,
  '[{"input":{"ops":["MedianFinder","addNum","addNum","findMedian","addNum","findMedian"],"args":[[],[1],[2],[],[3],[]]},"expected":[null,null,null,1.5,null,2]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'serialize-and-deserialize-binary-tree',
  297,
  'Serialize and Deserialize Binary Tree',
  'serialize-and-deserialize-binary-tree',
  'Hard',
  'Trees',
  ARRAY['Google', 'Netflix']::TEXT[],
  'Design algorithms to convert a binary tree into a string and reconstruct the original tree from that string. The reconstructed tree must preserve the original structure and values.',
  '[{"input":"root=[1,2,3,null,null,4,5]","output":"Serialized and reconstructed restores [1,2,3,null,null,4,5]","explanation":"The encoding must preserve missing-child positions."},{"input":"root=[]","output":"[]","explanation":"An empty tree must also be supported."}]'::jsonb,
  '["A tree containing only one node must round-trip to the same one-node tree."]'::jsonb,
  ARRAY['The number of nodes is in [0,10^4].', '-1000 <= Node.val <= 1000']::TEXT[],
  ARRAY['The encoding needs enough information to distinguish absent children.', 'Test whether serializing and then deserializing preserves the exact structure.']::TEXT[],
  '{"javascript":"function serialize(root) {}\nfunction deserialize(data) {}","typescript":"function serialize(root: TreeNode | null): string { return ''''; }\nfunction deserialize(data: string): TreeNode | null { return null; }","python":"class Codec:\n    def serialize(self, root: ''TreeNode'') -> str:\n        pass\n    def deserialize(self, data: str) -> ''TreeNode'':\n        pass","java":"public class Codec {\n    public String serialize(TreeNode root) { return \"\"; }\n    public TreeNode deserialize(String data) { return null; }\n}","cpp":"class Codec {\npublic:\n    string serialize(TreeNode* root) {}\n    TreeNode* deserialize(string data) {}\n};"}'::jsonb,
  '[{"input":{"root":[1,2,3,null,null,4,5]},"expected":[1,2,3,null,null,4,5]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'binary-tree-vertical-order-traversal',
  314,
  'Binary Tree Vertical Order Traversal',
  'binary-tree-vertical-order-traversal',
  'Medium',
  'Trees',
  ARRAY['Meta']::TEXT[],
  'Given the root of a binary tree, return its vertical order traversal. Nodes in the same column are listed from top to bottom; if multiple nodes share the same row and column, preserve left-to-right order.',
  '[{"input":"root=[3,9,20,null,null,15,7]","output":"[[9],[3,15],[20],[7]]","explanation":"Nodes are grouped by their horizontal column."},{"input":"root=[3,9,8,4,0,1,7]","output":"[[4],[9],[3,0,1],[8],[7]]","explanation":"Nodes are grouped by column and ordered top-to-bottom."}]'::jsonb,
  '["root=[1] -> [[1]]. A single node occupies one column."]'::jsonb,
  ARRAY['The number of nodes is in [0,100].', '-100 <= Node.val <= 100']::TEXT[],
  ARRAY['Each node can be associated with a horizontal coordinate.', 'The ordering rule matters when multiple nodes share a column.']::TEXT[],
  '{"javascript":"function verticalOrder(root) {\n  // Write your solution here\n}","typescript":"function verticalOrder(root: TreeNode | null): number[][] {\n  // Write your solution here\n  return [];\n}","python":"def verticalOrder(root: Optional[TreeNode]) -> list[list[int]]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public List<List<Integer>> verticalOrder(TreeNode root) {\n        // Write your solution here\n        return new ArrayList<>();\n    }\n}","cpp":"class Solution {\npublic:\n    vector<vector<int>> verticalOrder(TreeNode* root) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"root":[3,9,20,null,null,15,7]},"expected":[[9],[3,15],[20],[7]]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'top-k-frequent-elements',
  347,
  'Top K Frequent Elements',
  'top-k-frequent-elements',
  'Medium',
  'Heap / Priority Queue',
  ARRAY['Google', 'Amazon', 'Meta', 'Apple', 'Netflix']::TEXT[],
  'Given an integer array nums and an integer k, return the k elements that occur most frequently. The answer may be returned in any order.',
  '[{"input":"nums=[1,1,1,2,2,3], k=2","output":"[1,2]","explanation":"1 and 2 have the two highest frequencies."},{"input":"nums=[1], k=1","output":"[1]","explanation":"The only distinct value is selected."}]'::jsonb,
  '["nums=[4,4,4,2,2,1], k=1 -> [4]. Only the most frequent value is needed."]'::jsonb,
  ARRAY['1 <= nums.length <= 10^5', 'k is between 1 and the number of distinct elements.', '-10^4 <= nums[i] <= 10^4']::TEXT[],
  ARRAY['Frequency and numeric value are different properties.', 'Consider how to select only the highest-frequency k values.']::TEXT[],
  '{"javascript":"function topKFrequent(nums, k) {\n  // Write your solution here\n}","typescript":"function topKFrequent(nums: number[], k: number): number[] {\n  // Write your solution here\n  return [];\n}","python":"def topKFrequent(nums: list[int], k: int) -> list[int]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int[] topKFrequent(int[] nums, int k) {\n        // Write your solution here\n        return new int[]{};\n    }\n}","cpp":"class Solution {\npublic:\n    vector<int> topKFrequent(vector<int>& nums, int k) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"nums":[1,1,1,2,2,3],"k":2},"expected":[1,2]},{"input":{"nums":[1],"k":1},"expected":[1]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'random-pick-with-weight',
  528,
  'Random Pick with Weight',
  'random-pick-with-weight',
  'Medium',
  'Binary Search',
  ARRAY['Meta']::TEXT[],
  'You are given a positive integer array w where w[i] is the weight of index i. Implement pickIndex so that index i is returned with probability w[i] divided by the sum of all weights.',
  '[{"input":"w=[1]","output":"0","explanation":"The only index must always be returned."},{"input":"w=[1,3]","output":"Index 0 with probability 1/4; index 1 with probability 3/4.","explanation":"The second index has three times the weight of the first."}]'::jsonb,
  '["w=[5,1,1] -> index 0 should be selected with probability 5/7."]'::jsonb,
  ARRAY['1 <= w.length <= 10^4', '1 <= w[i] <= 10^5', 'At most 10^4 calls to pickIndex.']::TEXT[],
  ARRAY['Think of the weights as adjacent ranges on a number line.', 'A random value can identify which weighted range was selected.']::TEXT[],
  '{"javascript":"class Solution {\n  constructor(w) {}\n  pickIndex() {}\n}","typescript":"class Solution {\n  constructor(w: number[]) {}\n  pickIndex(): number { return 0; }\n}","python":"class Solution:\n    def __init__(self, w: list[int]):\n        pass\n    def pickIndex(self) -> int:\n        pass","java":"class Solution {\n    public Solution(int[] w) {}\n    public int pickIndex() { return 0; }\n}","cpp":"class Solution {\npublic:\n    Solution(vector<int>& w) {}\n    int pickIndex() {}\n};"}'::jsonb,
  '[{"input":{"w":[1]},"expected":0}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'subarray-sum-equals-k',
  560,
  'Subarray Sum Equals K',
  'subarray-sum-equals-k',
  'Medium',
  'Arrays & Hashing',
  ARRAY['Meta']::TEXT[],
  'Given an integer array nums and an integer k, return the total number of continuous subarrays whose elements sum to k.',
  '[{"input":"nums=[1,1,1], k=2","output":"2","explanation":"The subarrays at positions [0,1] and [1,2] sum to 2."},{"input":"nums=[1,2,3], k=3","output":"2","explanation":"The subarrays [1,2] and [3] both qualify."}]'::jsonb,
  '["nums=[0,0,0], k=0 -> 6. Every non-empty contiguous range has sum zero."]'::jsonb,
  ARRAY['1 <= nums.length <= 2 * 10^4', '-1000 <= nums[i] <= 1000', '-10^7 <= k <= 10^7']::TEXT[],
  ARRAY['A running cumulative total can describe a prefix of the array.', 'A previous prefix may help determine the sum of a later range.']::TEXT[],
  '{"javascript":"function subarraySum(nums, k) {\n  // Write your solution here\n}","typescript":"function subarraySum(nums: number[], k: number): number {\n  // Write your solution here\n  return 0;\n}","python":"def subarraySum(nums: list[int], k: int) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int subarraySum(int[] nums, int k) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int subarraySum(vector<int>& nums, int k) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"nums":[1,1,1],"k":2},"expected":2},{"input":{"nums":[1,2,3],"k":3},"expected":2}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'task-scheduler',
  621,
  'Task Scheduler',
  'task-scheduler',
  'Medium',
  'Heap / Priority Queue',
  ARRAY['Amazon']::TEXT[],
  'Given a list of tasks represented by capital letters and a non-negative cooldown n, find the minimum number of time units needed to execute all tasks. Identical tasks must have at least n intervals between executions; idle intervals are allowed.',
  '[{"input":"tasks=[\"A\",\"A\",\"A\",\"B\",\"B\",\"B\"], n=2","output":"8","explanation":"One valid schedule is A,B,idle,A,B,idle,A,B."},{"input":"tasks=[\"A\",\"A\",\"A\",\"B\",\"B\",\"B\"], n=0","output":"6","explanation":"With no cooldown, all tasks can run consecutively."}]'::jsonb,
  '["tasks=[\"A\",\"A\",\"A\"], n=3 -> 7. The repeated task executions require cooldown gaps."]'::jsonb,
  ARRAY['1 <= tasks.length <= 10^4', 'tasks[i] is an uppercase English letter.', '0 <= n <= 100']::TEXT[],
  ARRAY['The most frequent task can strongly influence the schedule length.', 'Idle time may be unavoidable even when all task types are considered.']::TEXT[],
  '{"javascript":"function leastInterval(tasks, n) {\n  // Write your solution here\n}","typescript":"function leastInterval(tasks: string[], n: number): number {\n  // Write your solution here\n  return 0;\n}","python":"def leastInterval(tasks: list[str], n: int) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int leastInterval(char[] tasks, int n) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int leastInterval(vector<char>& tasks, int n) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"tasks":["A","A","A","B","B","B"],"n":2},"expected":8},{"input":{"tasks":["A","A","A","B","B","B"],"n":0},"expected":6}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'valid-palindrome-ii',
  680,
  'Valid Palindrome II',
  'valid-palindrome-ii',
  'Easy',
  'Two Pointers',
  ARRAY['Meta']::TEXT[],
  'Given a string s, determine whether it can become a palindrome after deleting at most one character.',
  '[{"input":"s = \"aba\"","output":"true","explanation":"It is already a palindrome."},{"input":"s = \"abca\"","output":"true","explanation":"Deleting either ''b'' or ''c'' makes it a palindrome."}]'::jsonb,
  '["s = \"abc\" -> false. One deletion cannot make the remaining string a palindrome."]'::jsonb,
  ARRAY['1 <= s.length <= 10^5', 's consists of lowercase English letters.']::TEXT[],
  ARRAY['Compare characters from the two ends until a mismatch appears.', 'At that point, consider the limited number of deletions allowed.']::TEXT[],
  '{"javascript":"function validPalindrome(s) {\n  // Write your solution here\n}","typescript":"function validPalindrome(s: string): boolean {\n  // Write your solution here\n  return false;\n}","python":"def validPalindrome(s: str) -> bool:\n    # Write your solution here\n    pass","java":"class Solution {\n    public boolean validPalindrome(String s) {\n        // Write your solution here\n        return false;\n    }\n}","cpp":"class Solution {\npublic:\n    bool validPalindrome(string s) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"s":"aba"},"expected":true},{"input":{"s":"abca"},"expected":true},{"input":{"s":"abc"},"expected":false}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'daily-temperatures',
  739,
  'Daily Temperatures',
  'daily-temperatures',
  'Medium',
  'Stack',
  ARRAY['Netflix']::TEXT[],
  'Given an array temperatures, return an array answer where answer[i] is the number of days until a warmer temperature. If no future day is warmer, answer[i] is 0.',
  '[{"input":"temperatures=[73,74,75,71,69,72,76,73]","output":"[1,1,4,2,1,1,0,0]","explanation":"Each position records the wait for the next warmer day."},{"input":"temperatures=[30,40,50,60]","output":"[1,1,1,0]","explanation":"Each day except the last is followed immediately by a warmer day."}]'::jsonb,
  '["temperatures=[60,60,60] -> [0,0,0]. Equal temperatures are not warmer."]'::jsonb,
  ARRAY['1 <= temperatures.length <= 10^5', '30 <= temperatures[i] <= 100']::TEXT[],
  ARRAY['A future warmer day resolves earlier unresolved days.', 'Consider whether unresolved indices can be kept in an order that helps.']::TEXT[],
  '{"javascript":"function dailyTemperatures(temperatures) {\n  // Write your solution here\n}","typescript":"function dailyTemperatures(temperatures: number[]): number[] {\n  // Write your solution here\n  return [];\n}","python":"def dailyTemperatures(temperatures: list[int]) -> list[int]:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int[] dailyTemperatures(int[] temperatures) {\n        // Write your solution here\n        return new int[]{};\n    }\n}","cpp":"class Solution {\npublic:\n    vector<int> dailyTemperatures(vector<int>& temperatures) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"temperatures":[73,74,75,71,69,72,76,73]},"expected":[1,1,4,2,1,1,0,0]},{"input":{"temperatures":[30,40,50,60]},"expected":[1,1,1,0]}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'network-delay-time',
  743,
  'Network Delay Time',
  'network-delay-time',
  'Medium',
  'Graphs',
  ARRAY['Netflix']::TEXT[],
  'You are given directed weighted edges times[i]=[u,v,w], a number of nodes n and a starting node k. Return the time for a signal to reach all nodes, or -1 if some node is unreachable.',
  '[{"input":"times=[[2,1,1],[2,3,1],[3,4,1]], n=4, k=2","output":"2","explanation":"The farthest node receives the signal after 2 time units."},{"input":"times=[[1,2,1]], n=2, k=1","output":"1","explanation":"The only other node is reached after 1 unit."}]'::jsonb,
  '["times=[], n=2, k=1 -> -1. The second node cannot be reached."]'::jsonb,
  ARRAY['1 <= k <= n <= 100', '1 <= times.length <= 6000', '1 <= u,v <= n; u != v; 1 <= w <= 100']::TEXT[],
  ARRAY['The signal follows directed edges and accumulates travel time.', 'The answer depends on the slowest among the shortest arrival times.']::TEXT[],
  '{"javascript":"function networkDelayTime(times, n, k) {\n  // Write your solution here\n}","typescript":"function networkDelayTime(times: number[][], n: number, k: number): number {\n  // Write your solution here\n  return -1;\n}","python":"def networkDelayTime(times: list[list[int]], n: int, k: int) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int networkDelayTime(int[][] times, int n, int k) {\n        // Write your solution here\n        return -1;\n    }\n}","cpp":"class Solution {\npublic:\n    int networkDelayTime(vector<vector<int>>& times, int n, int k) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"times":[[2,1,1],[2,3,1],[3,4,1]],"n":4,"k":2},"expected":2},{"input":{"times":[[1,2,1]],"n":2,"k":1},"expected":1},{"input":{"times":[[1,2,1]],"n":2,"k":2},"expected":-1}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'koko-eating-bananas',
  875,
  'Koko Eating Bananas',
  'koko-eating-bananas',
  'Medium',
  'Binary Search',
  ARRAY['Netflix']::TEXT[],
  'Koko has piles of bananas and h hours to eat them. Each hour she chooses one pile and eats k bananas from it, or the remaining bananas if fewer than k remain. Return the minimum integer eating speed k that lets her finish within h hours.',
  '[{"input":"piles=[3,6,7,11], h=8","output":"4","explanation":"At speed 4, the total required time is 8 hours."},{"input":"piles=[30,11,23,4,20], h=5","output":"30","explanation":"She must finish one pile per hour at this deadline."}]'::jsonb,
  '["piles=[312884470], h=312884469 -> 2. A large pile can require a speed above 1."]'::jsonb,
  ARRAY['1 <= piles.length <= 10^4', 'piles.length <= h <= 10^9', '1 <= piles[i] <= 10^9']::TEXT[],
  ARRAY['If a speed works, any faster speed also works.', 'The answer lies within a bounded range of possible speeds.']::TEXT[],
  '{"javascript":"function minEatingSpeed(piles, h) {\n  // Write your solution here\n}","typescript":"function minEatingSpeed(piles: number[], h: number): number {\n  // Write your solution here\n  return 0;\n}","python":"def minEatingSpeed(piles: list[int], h: int) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int minEatingSpeed(int[] piles, int h) {\n        // Write your solution here\n        return 0;\n    }\n}","cpp":"class Solution {\npublic:\n    int minEatingSpeed(vector<int>& piles, int h) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"piles":[3,6,7,11],"h":8},"expected":4},{"input":{"piles":[30,11,23,4,20],"h":5},"expected":30}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'rotting-oranges',
  994,
  'Rotting Oranges',
  'rotting-oranges',
  'Medium',
  'Graphs',
  ARRAY['Amazon']::TEXT[],
  'Given a grid where 0 is empty, 1 is a fresh orange and 2 is a rotten orange, return the minimum minutes until no fresh orange remains. Each minute, rotten oranges infect adjacent fresh oranges horizontally or vertically. Return -1 if some fresh orange can never rot.',
  '[{"input":"grid=[[2,1,1],[1,1,0],[0,1,1]]","output":"4","explanation":"Rotting spreads outward one layer per minute."},{"input":"grid=[[2,1,1],[0,1,1],[1,0,1]]","output":"-1","explanation":"At least one fresh orange is isolated from all rotten oranges."}]'::jsonb,
  '["grid=[[0,2]] -> 0. There are no fresh oranges to wait for."]'::jsonb,
  ARRAY['1 <= rows, cols <= 10', 'grid[i][j] is 0, 1 or 2.']::TEXT[],
  ARRAY['Several initially rotten cells can spread at the same time.', 'The number of minutes is tied to the farthest infection wave.']::TEXT[],
  '{"javascript":"function orangesRotting(grid) {\n  // Write your solution here\n}","typescript":"function orangesRotting(grid: number[][]): number {\n  // Write your solution here\n  return -1;\n}","python":"def orangesRotting(grid: list[list[int]]) -> int:\n    # Write your solution here\n    pass","java":"class Solution {\n    public int orangesRotting(int[][] grid) {\n        // Write your solution here\n        return -1;\n    }\n}","cpp":"class Solution {\npublic:\n    int orangesRotting(vector<vector<int>>& grid) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"grid":[[2,1,1],[1,1,0],[0,1,1]]},"expected":4},{"input":{"grid":[[2,1,1],[0,1,1],[1,0,1]]},"expected":-1},{"input":{"grid":[[0,2]]},"expected":0}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

INSERT INTO public.practice_problems (
  id, leetcode_id, title, slug, difficulty, category, companies, description,
  example_test_cases, special_test_cases, constraints, hints, starter_templates, test_cases
) VALUES (
  'minimum-remove-to-make-valid-parentheses',
  1249,
  'Minimum Remove to Make Valid Parentheses',
  'minimum-remove-to-make-valid-parentheses',
  'Medium',
  'Stack',
  ARRAY['Meta']::TEXT[],
  'Given a string s containing lowercase letters and parentheses, remove the minimum number of parentheses so that the resulting string is valid. Return any valid result.',
  '[{"input":"s = \"lee(t(c)o)de)\"","output":"\"lee(t(c)o)de\"","explanation":"One unmatched closing parenthesis is removed."},{"input":"s = \"a)b(c)d\"","output":"\"ab(c)d\"","explanation":"The extra closing parenthesis is removed."}]'::jsonb,
  '["s = \"))((\" -> \"\". All parentheses must be removed to obtain a valid string."]'::jsonb,
  ARRAY['1 <= s.length <= 10^5', 's[i] is a lowercase English letter or ''('' or '')''.']::TEXT[],
  ARRAY['A closing bracket cannot be matched with an opening bracket that appears later.', 'The goal is minimum removal, not minimum rearrangement.']::TEXT[],
  '{"javascript":"function minRemoveToMakeValid(s) {\n  // Write your solution here\n}","typescript":"function minRemoveToMakeValid(s: string): string {\n  // Write your solution here\n  return '''';\n}","python":"def minRemoveToMakeValid(s: str) -> str:\n    # Write your solution here\n    pass","java":"class Solution {\n    public String minRemoveToMakeValid(String s) {\n        // Write your solution here\n        return \"\";\n    }\n}","cpp":"class Solution {\npublic:\n    string minRemoveToMakeValid(string s) {\n        // Write your solution here\n    }\n};"}'::jsonb,
  '[{"input":{"s":"lee(t(c)o)de)"},"expected":"lee(t(c)o)de"},{"input":{"s":"a)b(c)d"},"expected":"ab(c)d"},{"input":{"s":"))(("},"expected":""}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  difficulty = EXCLUDED.difficulty,
  category = EXCLUDED.category,
  companies = EXCLUDED.companies,
  description = EXCLUDED.description,
  example_test_cases = EXCLUDED.example_test_cases,
  special_test_cases = EXCLUDED.special_test_cases,
  constraints = EXCLUDED.constraints,
  hints = EXCLUDED.hints,
  starter_templates = EXCLUDED.starter_templates,
  test_cases = EXCLUDED.test_cases,
  updated_at = timezone('utc'::text, now());

