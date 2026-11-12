import { DsaProblemPublic } from '../types/dsa';

export const CLIENT_FALLBACK_PROBLEMS: DsaProblemPublic[] = [
  {
    "id": "be691103-3fa1-45f7-a671-771e6ccb3186",
    "title": "Two Sum",
    "slug": "two-sum",
    "difficulty": "Easy",
    "topic": "Arrays",
    "subtopic": "Hash Map",
    "description": "Given an array of integers `nums` and an integer `target`, return *indices of the two numbers such that they add up to `target`*.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.\n\nCan you communicate an algorithm that solves this in **O(n)** time and **O(n)** extra space using a hash table?",
    "inputFormat": "An array of integers `nums` and an integer `target`.",
    "outputFormat": "Return two indices `[i, j]` such that `nums[i] + nums[j] == target`.",
    "constraints": [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Only one valid answer exists"
    ],
    "examples": [
      {
        "input": "nums = [2,7,11,15], target = 9",
        "output": "[0,1]",
        "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."
      },
      {
        "input": "nums = [3,2,4], target = 6",
        "output": "[1,2]",
        "explanation": "Because nums[1] + nums[2] == 6, we return [1, 2]."
      },
      {
        "input": "nums = [3,3], target = 6",
        "output": "[0,1]",
        "explanation": "Because nums[0] + nums[1] == 6, we return [0, 1]."
      }
    ],
    "starterCode": {
      "cpp": "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Implement one-pass hash map\n        \n    }\n};",
      "java": "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Implement one-pass hash map\n        return new int[]{};\n    }\n}",
      "python": "class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        # Implement one-pass hash map\n        pass",
      "javascript": "/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nvar twoSum = function(nums, target) {\n    // Implement one-pass hash map\n};"
    },
    "supportedLanguages": [
      "cpp",
      "java",
      "python",
      "javascript"
    ],
    "referenceSolution": {
      "title": "One-Pass Hash Table",
      "approach": "While traversing the array, for each element we calculate its complement (target - nums[i]). If the complement already exists in our hash table, we immediately return both indices. Otherwise, we store the current element and its index in the hash table.",
      "walkthrough": [
        "Initialize an empty hash table mapping value to its index.",
        "Iterate through the array from index 0 to n-1.",
        "For each element nums[i], calculate complement = target - nums[i].",
        "Check if complement is already present in the hash table.",
        "If found, return [map[complement], i].",
        "If not found, insert nums[i] with index i into the hash table.",
        "Because exactly one solution is guaranteed, the loop will always return a valid pair."
      ],
      "pseudocode": "map = empty hash table\nfor i from 0 to length(nums) - 1:\n    complement = target - nums[i]\n    if complement in map:\n        return [map[complement], i]\n    map[nums[i]] = i\nreturn []",
      "code": {
        "cpp": "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        unordered_map<int, int> seen;\n        for (int i = 0; i < nums.size(); i++) {\n            int complement = target - nums[i];\n            if (seen.count(complement)) {\n                return {seen[complement], i};\n            }\n            seen[nums[i]] = i;\n        }\n        return {};\n    }\n};",
        "java": "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int complement = target - nums[i];\n            if (seen.containsKey(complement)) {\n                return new int[]{seen.get(complement), i};\n            }\n            seen.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}",
        "python": "class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        seen = {}\n        for i, num in enumerate(nums):\n            complement = target - num\n            if complement in seen:\n                return [seen[complement], i]\n            seen[num] = i\n        return []",
        "javascript": "var twoSum = function(nums, target) {\n    const seen = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (seen.has(complement)) {\n            return [seen.get(complement), i];\n        }\n        seen.set(nums[i], i);\n    }\n    return [];\n};"
      },
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)",
      "edgeCases": [
        "Negative numbers in array",
        "Duplicate values that add up to target",
        "Zero values"
      ]
    },
    "evaluationRubric": {
      "recommendedApproach": "One-pass hash map with O(1) complement lookup.",
      "keyConcepts": [
        "Hash Map lookup",
        "Complement calculation (target - nums[i])",
        "One-pass traversal"
      ],
      "targetTimeComplexity": "O(n)",
      "targetSpaceComplexity": "O(n)",
      "criticalEdgeCases": [
        "Duplicates summing to target",
        "Negative numbers",
        "Zero elements"
      ],
      "commonMisconceptions": [
        "Nested loop O(n^2) brute force is suboptimal.",
        "Using the same element twice when nums[i] * 2 == target."
      ]
    },
    "estimatedTimeMinutes": 30,
    "isActive": true,
    "createdAt": "2026-11-12T18:25:17.788Z",
    "updatedAt": "2026-11-12T18:25:17.789Z"
  },
  {
    "id": "8c8178ec-a19f-46f0-b876-4ab3de8ae734",
    "title": "Majority Element",
    "slug": "majority-element",
    "difficulty": "Easy",
    "topic": "Arrays",
    "subtopic": "Moore Voting Algorithm",
    "description": "Given an array `nums` of size `n`, return the majority element.\n\nThe majority element is the element that appears more than `⌊n / 2⌋` times. You may assume that the majority element always exists in the array.\n\nCan you communicate an algorithm that solves this in **O(n)** time and **O(1)** extra space?",
    "inputFormat": "A list of integers `nums` of size n.",
    "outputFormat": "Return a single integer representing the majority element.",
    "constraints": [
      "n == nums.length",
      "1 <= n <= 5 * 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "A majority element always exists in the given array"
    ],
    "examples": [
      {
        "input": "nums = [3,2,3]",
        "output": "3",
        "explanation": "The number 3 appears 2 times out of 3 elements, which is strictly > ⌊3 / 2⌋ = 1."
      },
      {
        "input": "nums = [2,2,1,1,1,2,2]",
        "output": "2",
        "explanation": "The number 2 appears 4 times out of 7 elements, which is strictly > ⌊7 / 2⌋ = 3."
      }
    ],
    "starterCode": {
      "cpp": "class Solution {\npublic:\n    int majorityElement(vector<int>& nums) {\n        // Demonstrate Moore's Voting Algorithm\n        \n    }\n};",
      "java": "class Solution {\n    public int majorityElement(int[] nums) {\n        // Demonstrate Moore's Voting Algorithm\n        return 0;\n    }\n}",
      "python": "class Solution:\n    def majorityElement(self, nums: List[int]) -> int:\n        # Demonstrate Moore's Voting Algorithm\n        pass",
      "javascript": "/**\n * @param {number[]} nums\n * @return {number}\n */\nvar majorityElement = function(nums) {\n    // Demonstrate Moore's Voting Algorithm\n};"
    },
    "supportedLanguages": [
      "cpp",
      "java",
      "python",
      "javascript"
    ],
    "referenceSolution": {
      "title": "Boyer-Moore Voting Algorithm",
      "approach": "Maintain a candidate element and a count. When count is 0, pick current element as candidate. Increment count when seeing the candidate, decrement when seeing a different element.",
      "walkthrough": [
        "Initialize candidate = 0, count = 0.",
        "Iterate through each number in nums.",
        "If count == 0, assign candidate = current number.",
        "If current number == candidate, increment count by 1.",
        "Else, decrement count by 1.",
        "Because the majority element occurs > n/2 times, its count will strictly dominate all other elements combined."
      ],
      "pseudocode": "candidate = nums[0]\ncount = 0\nfor num in nums:\n    if count == 0:\n        candidate = num\n    if num == candidate:\n        count += 1\n    else:\n        count -= 1\nreturn candidate",
      "code": {
        "cpp": "class Solution {\npublic:\n    int majorityElement(vector<int>& nums) {\n        int candidate = 0, count = 0;\n        for (int num : nums) {\n            if (count == 0) candidate = num;\n            count += (num == candidate) ? 1 : -1;\n        }\n        return candidate;\n    }\n};",
        "java": "class Solution {\n    public int majorityElement(int[] nums) {\n        int candidate = 0, count = 0;\n        for (int num : nums) {\n            if (count == 0) candidate = num;\n            count += (num == candidate) ? 1 : -1;\n        }\n        return candidate;\n    }\n}",
        "python": "class Solution:\n    def majorityElement(self, nums: List[int]) -> int:\n        candidate = 0\n        count = 0\n        for num in nums:\n            if count == 0:\n                candidate = num\n            count += 1 if num == candidate else -1\n        return candidate",
        "javascript": "var majorityElement = function(nums) {\n    let candidate = 0;\n    let count = 0;\n    for (const num of nums) {\n        if (count === 0) candidate = num;\n        count += (num === candidate) ? 1 : -1;\n    }\n    return candidate;\n};"
      },
      "timeComplexity": "O(n) - Single linear scan through nums array.",
      "spaceComplexity": "O(1) - Only two integer tracking variables used.",
      "edgeCases": [
        "Array of size 1 returns that single element immediately.",
        "Array where all elements are identical.",
        "Alternating elements ending with the majority element."
      ]
    },
    "evaluationRubric": {
      "recommendedApproach": "Boyer-Moore Voting Algorithm achieving O(n) time and O(1) space.",
      "keyConcepts": [
        "Boyer-Moore Voting",
        "Candidate cancellation",
        "Frequency threshold > n/2"
      ],
      "targetTimeComplexity": "O(n)",
      "targetSpaceComplexity": "O(1)",
      "criticalEdgeCases": [
        "Array of length 1",
        "Negative numbers in array",
        "Even vs odd length arrays"
      ],
      "commonMisconceptions": [
        "Believing hash map O(n) space is the most optimal solution possible.",
        "Attempting sorting O(n log n) when O(n) is requested.",
        "Confusing majority element (> n/2) with mode (most frequent)."
      ]
    },
    "estimatedTimeMinutes": 30,
    "isActive": true,
    "createdAt": "2026-11-12T18:25:17.789Z",
    "updatedAt": "2026-11-12T18:25:17.789Z"
  },
  {
    "id": "dsa_kadane_max_subarray",
    "title": "Kadane's Algorithm (Maximum Subarray)",
    "slug": "maximum-subarray",
    "difficulty": "Medium",
    "topic": "Arrays",
    "subtopic": "Dynamic Programming",
    "description": "Given an integer array `nums`, find the subarray with the largest sum, and return its sum.\n\nA **subarray** is a contiguous non-empty sequence of elements within an array.",
    "inputFormat": "An integer array `nums` of length n.",
    "outputFormat": "Return an integer representing the maximum contiguous subarray sum.",
    "constraints": [
      "1 <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4"
    ],
    "examples": [
      {
        "input": "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        "output": "6",
        "explanation": "The subarray [4,-1,2,1] has the largest sum 6."
      },
      {
        "input": "nums = [1]",
        "output": "1",
        "explanation": "Subarray [1] has the largest sum 1."
      },
      {
        "input": "nums = [5,4,-1,7,8]",
        "output": "23",
        "explanation": "The subarray [5,4,-1,7,8] has the largest sum 23."
      }
    ],
    "starterCode": {
      "cpp": "class Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        // Implement Kadane's Algorithm\n        \n    }\n};",
      "java": "class Solution {\n    public int maxSubArray(int[] nums) {\n        // Implement Kadane's Algorithm\n        return 0;\n    }\n}",
      "python": "class Solution:\n    def maxSubArray(self, nums: List[int]) -> int:\n        # Implement Kadane's Algorithm\n        pass",
      "javascript": "/**\n * @param {number[]} nums\n * @return {number}\n */\nvar maxSubArray = function(nums) {\n    // Implement Kadane's Algorithm\n};"
    },
    "supportedLanguages": [
      "cpp",
      "java",
      "python",
      "javascript"
    ],
    "referenceSolution": {
      "title": "Kadane's Dynamic Programming Algorithm",
      "approach": "Iterate through the array while maintaining the running sum of the current subarray. If the running sum becomes negative, reset it to 0 (or start fresh from the current number). Keep track of the maximum sum observed.",
      "walkthrough": [
        "Initialize maxSum = nums[0] and currentSum = 0.",
        "For each num in nums: currentSum += num.",
        "maxSum = max(maxSum, currentSum).",
        "If currentSum < 0, reset currentSum = 0 (discarding negative prefix).",
        "Return maxSum."
      ],
      "pseudocode": "max_so_far = nums[0]\ncurr_max = 0\nfor x in nums:\n    curr_max += x\n    if curr_max > max_so_far:\n        max_so_far = curr_max\n    if curr_max < 0:\n        curr_max = 0\nreturn max_so_far",
      "code": {
        "cpp": "class Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        int max_so_far = nums[0];\n        int curr_max = 0;\n        for (int x : nums) {\n            curr_max += x;\n            max_so_far = max(max_so_far, curr_max);\n            if (curr_max < 0) curr_max = 0;\n        }\n        return max_so_far;\n    }\n};",
        "java": "class Solution {\n    public int maxSubArray(int[] nums) {\n        int maxSoFar = nums[0];\n        int currMax = 0;\n        for (int x : nums) {\n            currMax += x;\n            maxSoFar = Math.max(maxSoFar, currMax);\n            if (currMax < 0) currMax = 0;\n        }\n        return maxSoFar;\n    }\n}",
        "python": "class Solution:\n    def maxSubArray(self, nums: List[int]) -> int:\n        max_so_far = nums[0]\n        curr_max = 0\n        for x in nums:\n            curr_max += x\n            if curr_max > max_so_far:\n                max_so_far = curr_max\n            if curr_max < 0:\n                curr_max = 0\n        return max_so_far",
        "javascript": "var maxSubArray = function(nums) {\n    let maxSoFar = nums[0];\n    let currMax = 0;\n    for (const x of nums) {\n        currMax += x;\n        if (currMax > maxSoFar) maxSoFar = currMax;\n        if (currMax < 0) currMax = 0;\n    }\n    return maxSoFar;\n};"
      },
      "timeComplexity": "O(n) - Single pass over input array.",
      "spaceComplexity": "O(1) - Constant auxiliary state variables.",
      "edgeCases": [
        "All negative numbers: must return the largest single negative element (not 0).",
        "Single element array.",
        "Array with alternating large positives and small negatives."
      ]
    },
    "evaluationRubric": {
      "recommendedApproach": "Kadane's Algorithm running in O(n) time and O(1) space.",
      "keyConcepts": [
        "Subarray contiguous property",
        "Local vs global optimum",
        "Negative prefix discarding"
      ],
      "targetTimeComplexity": "O(n)",
      "targetSpaceComplexity": "O(1)",
      "criticalEdgeCases": [
        "All negative elements",
        "Single-element array",
        "Alternating signs"
      ],
      "commonMisconceptions": [
        "Initializing maxSum to 0 instead of nums[0], which fails when all numbers are negative.",
        "Confusing contiguous subarray with subsequence."
      ]
    },
    "estimatedTimeMinutes": 35,
    "isActive": true,
    "createdAt": "2026-11-12T18:25:17.789Z",
    "updatedAt": "2026-11-12T18:25:17.789Z"
  },
  {
    "id": "dsa_search_rotated_sorted",
    "title": "Search in Rotated Sorted Array",
    "slug": "search-in-rotated-sorted-array",
    "difficulty": "Medium",
    "topic": "Binary Search",
    "subtopic": "Modified Binary Search",
    "description": "There is an integer array `nums` sorted in ascending order (with **distinct** values).\n\nPrior to being passed to your function, `nums` is possibly rotated at an unknown pivot index `k` (`1 <= k < nums.length`) such that the resulting array is `[nums[k], nums[k+1], ..., nums[n-1], nums[0], nums[1], ..., nums[k-1]]`.\n\nGiven the array `nums` after the possible rotation and an integer `target`, return the index of `target` if it is in `nums`, or `-1` if it is not in `nums`.\n\nYou must write an algorithm with **O(log n)** runtime complexity.",
    "inputFormat": "An integer array `nums` and an integer `target`.",
    "outputFormat": "Return the 0-based integer index of target, or -1 if not found.",
    "constraints": [
      "1 <= nums.length <= 5000",
      "-10^4 <= nums[i] <= 10^4",
      "All values of nums are unique",
      "nums is guaranteed to be rotated at some pivot",
      "-10^4 <= target <= 10^4"
    ],
    "examples": [
      {
        "input": "nums = [4,5,6,7,0,1,2], target = 0",
        "output": "4",
        "explanation": "0 is located at index 4 in the rotated array."
      },
      {
        "input": "nums = [4,5,6,7,0,1,2], target = 3",
        "output": "-1",
        "explanation": "3 does not exist in nums."
      },
      {
        "input": "nums = [1], target = 0",
        "output": "-1",
        "explanation": "Single element does not match target."
      }
    ],
    "starterCode": {
      "cpp": "class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        // Implement O(log n) modified binary search\n        \n    }\n};",
      "java": "class Solution {\n    public int search(int[] nums, int target) {\n        // Implement O(log n) modified binary search\n        return -1;\n    }\n}",
      "python": "class Solution:\n    def search(self, nums: List[int], target: int) -> int:\n        # Implement O(log n) modified binary search\n        pass",
      "javascript": "/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number}\n */\nvar search = function(nums, target) {\n    // Implement O(log n) modified binary search\n};"
    },
    "supportedLanguages": [
      "cpp",
      "java",
      "python",
      "javascript"
    ],
    "referenceSolution": {
      "title": "Modified Binary Search with Sorted Half Detection",
      "approach": "In any rotated sorted array, dividing the array in half at mid guarantees that at least one half is strictly sorted. Check if target lies within the sorted half; if so, search there, otherwise search the opposing half.",
      "walkthrough": [
        "Set left = 0, right = nums.length - 1.",
        "While left <= right: calculate mid = left + (right - left) / 2.",
        "If nums[mid] == target, return mid.",
        "Determine which half is sorted: if nums[left] <= nums[mid], the left half is sorted.",
        "If left half is sorted and nums[left] <= target < nums[mid], search left (right = mid - 1); else search right (left = mid + 1).",
        "Otherwise the right half is sorted: if nums[mid] < target <= nums[right], search right (left = mid + 1); else search left (right = mid - 1).",
        "If loop terminates without returning, return -1."
      ],
      "pseudocode": "left = 0, right = n - 1\nwhile left <= right:\n    mid = (left + right) // 2\n    if nums[mid] == target: return mid\n    if nums[left] <= nums[mid]:\n        if nums[left] <= target < nums[mid]: right = mid - 1\n        else: left = mid + 1\n    else:\n        if nums[mid] < target <= nums[right]: left = mid + 1\n        else: right = mid - 1\nreturn -1",
      "code": {
        "cpp": "class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        int left = 0, right = nums.size() - 1;\n        while (left <= right) {\n            int mid = left + (right - left) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[left] <= nums[mid]) {\n                if (nums[left] <= target && target < nums[mid]) right = mid - 1;\n                else left = mid + 1;\n            } else {\n                if (nums[mid] < target && target <= nums[right]) left = mid + 1;\n                else right = mid - 1;\n            }\n        }\n        return -1;\n    }\n};",
        "java": "class Solution {\n    public int search(int[] nums, int target) {\n        int left = 0, right = nums.length - 1;\n        while (left <= right) {\n            int mid = left + (right - left) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[left] <= nums[mid]) {\n                if (nums[left] <= target && target < nums[mid]) right = mid - 1;\n                else left = mid + 1;\n            } else {\n                if (nums[mid] < target && target <= nums[right]) left = mid + 1;\n                else right = mid - 1;\n            }\n        }\n        return -1;\n    }\n}",
        "python": "class Solution:\n    def search(self, nums: List[int], target: int) -> int:\n        left, right = 0, len(nums) - 1\n        while left <= right:\n            mid = (left + right) // 2\n            if nums[mid] == target:\n                return mid\n            if nums[left] <= nums[mid]:\n                if nums[left] <= target < nums[mid]:\n                    right = mid - 1\n                else:\n                    left = mid + 1\n            else:\n                if nums[mid] < target <= nums[right]:\n                    left = mid + 1\n                else:\n                    right = mid - 1\n        return -1",
        "javascript": "var search = function(nums, target) {\n    let left = 0, right = nums.length - 1;\n    while (left <= right) {\n        const mid = Math.floor((left + right) / 2);\n        if (nums[mid] === target) return mid;\n        if (nums[left] <= nums[mid]) {\n            if (nums[left] <= target && target < nums[mid]) right = mid - 1;\n            else left = mid + 1;\n        } else {\n            if (nums[mid] < target && target <= nums[right]) left = mid + 1;\n            else right = mid - 1;\n        }\n    }\n    return -1;\n};"
      },
      "timeComplexity": "O(log n) - Search space halved in each iteration.",
      "spaceComplexity": "O(1) - Constant auxiliary space.",
      "edgeCases": [
        "Array not rotated (standard binary search boundary).",
        "Array of length 1 or 2.",
        "Target is at the rotation pivot or boundaries."
      ]
    },
    "evaluationRubric": {
      "recommendedApproach": "Modified binary search with sorted half inspection.",
      "keyConcepts": [
        "Sorted half property",
        "Boundary condition checks",
        "Logarithmic search"
      ],
      "targetTimeComplexity": "O(log n)",
      "targetSpaceComplexity": "O(1)",
      "criticalEdgeCases": [
        "Pivot at end/start",
        "Target at left/right index",
        "Single element"
      ],
      "commonMisconceptions": [
        "Attempting linear search O(n) which violates runtime constraint.",
        "Incorrectly checking strict inequality (< vs <=) causing infinite loops."
      ]
    },
    "estimatedTimeMinutes": 40,
    "isActive": true,
    "createdAt": "2026-11-12T18:25:17.789Z",
    "updatedAt": "2026-11-12T18:25:17.789Z"
  },
  {
    "id": "dsa_longest_substring_without_repeating",
    "title": "Longest Substring Without Repeating Characters",
    "slug": "longest-substring-without-repeating-characters",
    "difficulty": "Medium",
    "topic": "Strings",
    "subtopic": "Sliding Window",
    "description": "Given a string `s`, find the length of the **longest substring** without repeating characters.\n\nA **substring** is a contiguous non-empty sequence of characters within a string.",
    "inputFormat": "A string `s` consisting of English letters, digits, symbols and spaces.",
    "outputFormat": "Return an integer representing the maximum length of unique substring.",
    "constraints": [
      "0 <= s.length <= 5 * 10^4",
      "s consists of English letters, digits, symbols and spaces"
    ],
    "examples": [
      {
        "input": "s = \"abcabcbb\"",
        "output": "3",
        "explanation": "The answer is \"abc\", with the length of 3."
      },
      {
        "input": "s = \"bbbbb\"",
        "output": "1",
        "explanation": "The answer is \"b\", with the length of 1."
      },
      {
        "input": "s = \"pwwkew\"",
        "output": "3",
        "explanation": "The answer is \"wke\", with length 3 (note \"pwke\" is a subsequence, not a substring)."
      }
    ],
    "starterCode": {
      "cpp": "class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Implement Sliding Window with Hash Map / Index lookup\n        \n    }\n};",
      "java": "class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Implement Sliding Window with Hash Map / Index lookup\n        return 0;\n    }\n}",
      "python": "class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        # Implement Sliding Window with Hash Map / Index lookup\n        pass",
      "javascript": "/**\n * @param {string} s\n * @return {number}\n */\nvar lengthOfLongestSubstring = function(s) {\n    // Implement Sliding Window with Hash Map / Index lookup\n};"
    },
    "supportedLanguages": [
      "cpp",
      "java",
      "python",
      "javascript"
    ],
    "referenceSolution": {
      "title": "Optimized Sliding Window with Last Seen Character Map",
      "approach": "Expand a window with a right pointer while storing the last seen index of each character. When a duplicate character is encountered, jump the left pointer to max(left, lastSeen[char] + 1).",
      "walkthrough": [
        "Initialize left = 0, maxLength = 0, and a hash map for character positions.",
        "Iterate right pointer from 0 to s.length - 1.",
        "If s[right] is already in map and its index >= left, update left = map[s[right]] + 1.",
        "Store current character index: map[s[right]] = right.",
        "Update maxLength = max(maxLength, right - left + 1).",
        "Return maxLength."
      ],
      "pseudocode": "charMap = {}\nleft = 0, maxLen = 0\nfor right in range(len(s)):\n    if s[right] in charMap and charMap[s[right]] >= left:\n        left = charMap[s[right]] + 1\n    charMap[s[right]] = right\n    maxLen = max(maxLen, right - left + 1)\nreturn maxLen",
      "code": {
        "cpp": "class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        unordered_map<char, int> charMap;\n        int left = 0, maxLen = 0;\n        for (int right = 0; right < s.length(); right++) {\n            if (charMap.count(s[right]) && charMap[s[right]] >= left) {\n                left = charMap[s[right]] + 1;\n            }\n            charMap[s[right]] = right;\n            maxLen = max(maxLen, right - left + 1);\n        }\n        return maxLen;\n    }\n};",
        "java": "class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        Map<Character, Integer> charMap = new HashMap<>();\n        int left = 0, maxLen = 0;\n        for (int right = 0; right < s.length(); right++) {\n            char c = s.charAt(right);\n            if (charMap.containsKey(c) && charMap.get(c) >= left) {\n                left = charMap.get(c) + 1;\n            }\n            charMap.put(c, right);\n            maxLen = Math.max(maxLen, right - left + 1);\n        }\n        return maxLen;\n    }\n}",
        "python": "class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        char_map = {}\n        left = 0\n        max_len = 0\n        for right, char in enumerate(s):\n            if char in char_map and char_map[char] >= left:\n                left = char_map[char] + 1\n            char_map[char] = right\n            max_len = max(max_len, right - left + 1)\n        return max_len",
        "javascript": "var lengthOfLongestSubstring = function(s) {\n    const charMap = new Map();\n    let left = 0, maxLen = 0;\n    for (let right = 0; right < s.length; right++) {\n        const c = s[right];\n        if (charMap.has(c) && charMap.get(c) >= left) {\n            left = charMap.get(c) + 1;\n        }\n        charMap.set(c, right);\n        maxLen = Math.max(maxLen, right - left + 1);\n    }\n    return maxLen;\n};"
      },
      "timeComplexity": "O(n) - Single pass where right moves from 0 to n-1.",
      "spaceComplexity": "O(min(m, n)) - Where m is character set size (e.g. 128 ASCII / 26 alphabet).",
      "edgeCases": [
        "Empty string returns 0.",
        "String with all unique characters.",
        "String with spaces, special symbols, and numbers."
      ]
    },
    "evaluationRubric": {
      "recommendedApproach": "Sliding window with hash map storing last seen character index.",
      "keyConcepts": [
        "Sliding Window dynamic window size",
        "Direct pointer jumping",
        "Hash Map character mapping"
      ],
      "targetTimeComplexity": "O(n)",
      "targetSpaceComplexity": "O(min(m, n))",
      "criticalEdgeCases": [
        "Empty string",
        "Single character string",
        "Repeated characters far outside current window"
      ],
      "commonMisconceptions": [
        "Failing to check if duplicate index is >= left, leading to left moving backwards.",
        "Brute force O(n^3) substring checking."
      ]
    },
    "estimatedTimeMinutes": 35,
    "isActive": true,
    "createdAt": "2026-11-12T18:25:17.789Z",
    "updatedAt": "2026-11-12T18:25:17.789Z"
  },
  {
    "id": "dsa_reverse_linked_list",
    "title": "Reverse a Linked List",
    "slug": "reverse-linked-list",
    "difficulty": "Easy",
    "topic": "Linked Lists",
    "subtopic": "Pointer Manipulation",
    "description": "Given the `head` of a singly linked list, reverse the list, and return the reversed list.\n\nCan you explain both the iterative three-pointer approach and the recursive approach?",
    "inputFormat": "The head node of a singly-linked list.",
    "outputFormat": "Return the head node of the reversed linked list.",
    "constraints": [
      "The number of nodes in the list is the range [0, 5000]",
      "-5000 <= Node.val <= 5000"
    ],
    "examples": [
      {
        "input": "head = [1,2,3,4,5]",
        "output": "[5,4,3,2,1]",
        "explanation": "Each node next pointer is reversed to point to predecessor."
      },
      {
        "input": "head = [1,2]",
        "output": "[2,1]",
        "explanation": "2 -> 1 -> null"
      },
      {
        "input": "head = []",
        "output": "[]",
        "explanation": "Empty list reversed remains empty."
      }
    ],
    "starterCode": {
      "cpp": "/**\n * Definition for singly-linked list.\n * struct ListNode {\n *     int val;\n *     ListNode *next;\n *     ListNode() : val(0), next(nullptr) {}\n *     ListNode(int x) : val(x), next(nullptr) {}\n *     ListNode(int x, ListNode *next) : val(x), next(next) {}\n * };\n */\nclass Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        // Implement in-place linked list reversal\n        \n    }\n};",
      "java": "/**\n * Definition for singly-linked list.\n * public class ListNode {\n *     int val;\n *     ListNode next;\n *     ListNode() {}\n *     ListNode(int val) { this.val = val; }\n *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n * }\n */\nclass Solution {\n    public ListNode reverseList(ListNode head) {\n        // Implement in-place linked list reversal\n        return null;\n    }\n}",
      "python": "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        # Implement in-place linked list reversal\n        pass",
      "javascript": "/**\n * Definition for singly-linked list.\n * function ListNode(val, next) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.next = (next===undefined ? null : next)\n * }\n */\n/**\n * @param {ListNode} head\n * @return {ListNode}\n */\nvar reverseList = function(head) {\n    // Implement in-place linked list reversal\n};"
    },
    "supportedLanguages": [
      "cpp",
      "java",
      "python",
      "javascript"
    ],
    "referenceSolution": {
      "title": "Iterative Three-Pointer Reversal",
      "approach": "Maintain prev, curr, and nextNode pointers. In each iteration, save curr.next into nextNode, reverse curr.next to point to prev, then advance prev = curr and curr = nextNode.",
      "walkthrough": [
        "Initialize prev = null, curr = head.",
        "While curr != null:",
        "  Store nextNode = curr.next.",
        "  Reverse pointer: curr.next = prev.",
        "  Advance prev = curr.",
        "  Advance curr = nextNode.",
        "Return prev (new head)."
      ],
      "pseudocode": "prev = null\ncurr = head\nwhile curr is not null:\n    next_node = curr.next\n    curr.next = prev\n    prev = curr\n    curr = next_node\nreturn prev",
      "code": {
        "cpp": "class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        ListNode* prev = nullptr;\n        ListNode* curr = head;\n        while (curr != nullptr) {\n            ListNode* nextNode = curr->next;\n            curr->next = prev;\n            prev = curr;\n            curr = nextNode;\n        }\n        return prev;\n    }\n};",
        "java": "class Solution {\n    public ListNode reverseList(ListNode head) {\n        ListNode prev = null;\n        ListNode curr = head;\n        while (curr != null) {\n            ListNode nextNode = curr.next;\n            curr.next = prev;\n            prev = curr;\n            curr = nextNode;\n        }\n        return prev;\n    }\n}",
        "python": "class Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        prev = None\n        curr = head\n        while curr:\n            next_node = curr.next\n            curr.next = prev\n            prev = curr\n            curr = next_node\n        return prev",
        "javascript": "var reverseList = function(head) {\n    let prev = null;\n    let curr = head;\n    while (curr !== null) {\n        const nextNode = curr.next;\n        curr.next = prev;\n        prev = curr;\n        curr = nextNode;\n    }\n    return prev;\n};"
      },
      "timeComplexity": "O(n) - Single traversal of the linked list.",
      "spaceComplexity": "O(1) - Iterative in-place pointer manipulation.",
      "edgeCases": [
        "Empty list (head == null) returns null.",
        "Single-node list returns that node unchanged.",
        "Two-node list reversing properly."
      ]
    },
    "evaluationRubric": {
      "recommendedApproach": "Iterative three-pointer in-place reversal in O(n) time and O(1) space.",
      "keyConcepts": [
        "Three-pointer technique",
        "Pointer safety (saving nextNode)",
        "In-place reversal"
      ],
      "targetTimeComplexity": "O(n)",
      "targetSpaceComplexity": "O(1)",
      "criticalEdgeCases": [
        "null head",
        "Single-node list",
        "Preserving termination at null"
      ],
      "commonMisconceptions": [
        "Losing reference to remainder of list by overwriting curr.next before saving it.",
        "Using recursive approach without stating call stack memory O(n)."
      ]
    },
    "estimatedTimeMinutes": 25,
    "isActive": true,
    "createdAt": "2026-11-12T18:25:17.789Z",
    "updatedAt": "2026-11-12T18:25:17.789Z"
  },
  {
    "id": "dsa_valid_parentheses",
    "title": "Valid Parentheses",
    "slug": "valid-parentheses",
    "difficulty": "Easy",
    "topic": "Stacks and Queues",
    "subtopic": "Stack LIFO Matching",
    "description": "Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.",
    "inputFormat": "A string `s` consisting of parentheses characters.",
    "outputFormat": "Return a boolean `true` if string is valid, `false` otherwise.",
    "constraints": [
      "1 <= s.length <= 10^4",
      "s consists of parentheses only: ()[]{}"
    ],
    "examples": [
      {
        "input": "s = \"()\"",
        "output": "true",
        "explanation": "Single matching pair."
      },
      {
        "input": "s = \"()[]{}\"",
        "output": "true",
        "explanation": "Consecutive matching pairs."
      },
      {
        "input": "s = \"(]\"",
        "output": "false",
        "explanation": "Mismatched closing bracket."
      },
      {
        "input": "s = \"([])\"",
        "output": "true",
        "explanation": "Properly nested brackets."
      }
    ],
    "starterCode": {
      "cpp": "class Solution {\npublic:\n    bool isValid(string s) {\n        // Implement stack-based bracket verification\n        \n    }\n};",
      "java": "class Solution {\n    public boolean isValid(String s) {\n        // Implement stack-based bracket verification\n        return false;\n    }\n}",
      "python": "class Solution:\n    def isValid(self, s: str) -> bool:\n        # Implement stack-based bracket verification\n        pass",
      "javascript": "/**\n * @param {string} s\n * @return {boolean}\n */\nvar isValid = function(s) {\n    // Implement stack-based bracket verification\n};"
    },
    "supportedLanguages": [
      "cpp",
      "java",
      "python",
      "javascript"
    ],
    "referenceSolution": {
      "title": "LIFO Stack Matching",
      "approach": "Use a stack to keep track of expected closing brackets. When encountering an opening bracket, push its expected closing bracket. When encountering a closing bracket, verify that stack is not empty and pop matches current bracket.",
      "walkthrough": [
        "If string length is odd, return false immediately.",
        "Initialize an empty stack.",
        "Iterate through characters of s:",
        "If c == '(', push ')'. If c == '{', push '}'. If c == '[', push ']'.",
        "Else (c is closing), if stack is empty or stack.pop() != c, return false.",
        "After loop, return true if stack is empty, else false."
      ],
      "pseudocode": "if len(s) % 2 != 0: return False\nstack = []\nfor c in s:\n    if c == '(': stack.append(')')\n    elif c == '{': stack.append('}')\n    elif c == '[': stack.append(']')\n    elif not stack or stack.pop() != c: return False\nreturn len(stack) == 0",
      "code": {
        "cpp": "class Solution {\npublic:\n    bool isValid(string s) {\n        if (s.length() % 2 != 0) return false;\n        stack<char> st;\n        for (char c : s) {\n            if (c == '(') st.push(')');\n            else if (c == '{') st.push('}');\n            else if (c == '[') st.push(']');\n            else {\n                if (st.empty() || st.top() != c) return false;\n                st.pop();\n            }\n        }\n        return st.empty();\n    }\n};",
        "java": "class Solution {\n    public boolean isValid(String s) {\n        if (s.length() % 2 != 0) return false;\n        Stack<Character> stack = new Stack<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(') stack.push(')');\n            else if (c == '{') stack.push('}');\n            else if (c == '[') stack.push(']');\n            else {\n                if (stack.isEmpty() || stack.pop() != c) return false;\n            }\n        }\n        return stack.isEmpty();\n    }\n}",
        "python": "class Solution:\n    def isValid(self, s: str) -> bool:\n        if len(s) % 2 != 0:\n            return False\n        stack = []\n        mapping = {')': '(', '}': '{', ']': '['}\n        for char in s:\n            if char in mapping:\n                top = stack.pop() if stack else '#'\n                if mapping[char] != top:\n                    return False\n            else:\n                stack.append(char)\n        return not stack",
        "javascript": "var isValid = function(s) {\n    if (s.length % 2 !== 0) return false;\n    const stack = [];\n    for (const c of s) {\n        if (c === '(') stack.push(')');\n        else if (c === '{') stack.push('}');\n        else if (c === '[') stack.push(']');\n        else {\n            if (stack.length === 0 || stack.pop() !== c) return false;\n        }\n    }\n    return stack.length === 0;\n};"
      },
      "timeComplexity": "O(n) - Single traversal through string.",
      "spaceComplexity": "O(n) - Auxiliary stack in worst case.",
      "edgeCases": [
        "Odd length strings (immediately false).",
        "Closing bracket at the start of string (e.g. \"]\").",
        "Only opening brackets (e.g. \"(((\")."
      ]
    },
    "evaluationRubric": {
      "recommendedApproach": "Stack-based LIFO matching with immediate parity and empty checks.",
      "keyConcepts": [
        "Stack LIFO behavior",
        "Bracket mapping",
        "Empty stack boundary conditions"
      ],
      "targetTimeComplexity": "O(n)",
      "targetSpaceComplexity": "O(n)",
      "criticalEdgeCases": [
        "Odd string length",
        "Starting with closing bracket",
        "Unclosed opening brackets at end"
      ],
      "commonMisconceptions": [
        "Using simple counters instead of a stack, which fails on nested ordering like '([)]'.",
        "Forgetting to verify stack is empty after the loop."
      ]
    },
    "estimatedTimeMinutes": 25,
    "isActive": true,
    "createdAt": "2026-11-12T18:25:17.789Z",
    "updatedAt": "2026-11-12T18:25:17.789Z"
  },
  {
    "id": "dsa_number_of_islands",
    "title": "Number of Islands",
    "slug": "number-of-islands",
    "difficulty": "Medium",
    "topic": "Graphs",
    "subtopic": "BFS / DFS Flood Fill",
    "description": "Given an `m x n` 2D binary grid `grid` which represents a map of `'1'`s (land) and `'0'`s (water), return the number of islands.\n\nAn **island** is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are all surrounded by water.",
    "inputFormat": "A 2D vector of characters grid of size m x n.",
    "outputFormat": "Return an integer representing the count of distinct islands.",
    "constraints": [
      "m == grid.length",
      "n == grid[i].length",
      "1 <= m, n <= 300",
      "grid[i][j] is \"0\" or \"1\""
    ],
    "examples": [
      {
        "input": "grid = [\n  [\"1\",\"1\",\"1\",\"1\",\"0\"],\n  [\"1\",\"1\",\"0\",\"1\",\"0\"],\n  [\"1\",\"1\",\"0\",\"0\",\"0\"],\n  [\"0\",\"0\",\"0\",\"0\",\"0\"]\n]",
        "output": "1",
        "explanation": "All adjacent land cells connect into a single island."
      },
      {
        "input": "grid = [\n  [\"1\",\"1\",\"0\",\"0\",\"0\"],\n  [\"1\",\"1\",\"0\",\"0\",\"0\"],\n  [\"0\",\"0\",\"1\",\"0\",\"0\"],\n  [\"0\",\"0\",\"0\",\"1\",\"1\"]\n]",
        "output": "3",
        "explanation": "Three separate islands separated by water."
      }
    ],
    "starterCode": {
      "cpp": "class Solution {\npublic:\n    int numIslands(vector<vector<char>>& grid) {\n        // Implement DFS / BFS Grid Flood Fill\n        \n    }\n};",
      "java": "class Solution {\n    public int numIslands(char[][] grid) {\n        // Implement DFS / BFS Grid Flood Fill\n        return 0;\n    }\n}",
      "python": "class Solution:\n    def numIslands(self, grid: List[List[str]]) -> int:\n        # Implement DFS / BFS Grid Flood Fill\n        pass",
      "javascript": "/**\n * @param {character[][]} grid\n * @return {number}\n */\nvar numIslands = function(grid) {\n    // Implement DFS / BFS Grid Flood Fill\n};"
    },
    "supportedLanguages": [
      "cpp",
      "java",
      "python",
      "javascript"
    ],
    "referenceSolution": {
      "title": "Connected Components via DFS / BFS Flood Fill",
      "approach": "Iterate over every cell. When encountering an unvisited '1', increment island count and trigger a flood fill (DFS or BFS) in all 4 cardinal directions, sinking visited land cells by flipping them to '0' (or using a visited set).",
      "walkthrough": [
        "If grid is empty, return 0.",
        "Initialize islandCount = 0.",
        "Loop r from 0 to m-1 and c from 0 to n-1:",
        "If grid[r][c] == '1':",
        "  islandCount++",
        "  Call dfs(r, c) which marks grid[r][c] = '0' and recursively checks (r+1,c), (r-1,c), (r,c+1), (r,c-1).",
        "Return islandCount."
      ],
      "pseudocode": "def dfs(r, c):\n    if r < 0 or r >= m or c < 0 or c >= n or grid[r][c] != '1':\n        return\n    grid[r][c] = '0'\n    dfs(r+1, c); dfs(r-1, c); dfs(r, c+1); dfs(r, c-1)\n\ncount = 0\nfor r in range(m):\n    for c in range(n):\n        if grid[r][c] == '1':\n            count += 1\n            dfs(r, c)\nreturn count",
      "code": {
        "cpp": "class Solution {\npublic:\n    void dfs(vector<vector<char>>& grid, int r, int c) {\n        int m = grid.size(), n = grid[0].size();\n        if (r < 0 || r >= m || c < 0 || c >= n || grid[r][c] != '1') return;\n        grid[r][c] = '0';\n        dfs(grid, r + 1, c);\n        dfs(grid, r - 1, c);\n        dfs(grid, r, c + 1);\n        dfs(grid, r, c - 1);\n    }\n    int numIslands(vector<vector<char>>& grid) {\n        if (grid.empty()) return 0;\n        int count = 0;\n        for (int r = 0; r < grid.size(); r++) {\n            for (int c = 0; c < grid[0].size(); c++) {\n                if (grid[r][c] == '1') {\n                    count++;\n                    dfs(grid, r, c);\n                }\n            }\n        }\n        return count;\n    }\n};",
        "java": "class Solution {\n    private void dfs(char[][] grid, int r, int c) {\n        if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] != '1') return;\n        grid[r][c] = '0';\n        dfs(grid, r + 1, c);\n        dfs(grid, r - 1, c);\n        dfs(grid, r, c + 1);\n        dfs(grid, r, c - 1);\n    }\n    public int numIslands(char[][] grid) {\n        if (grid == null || grid.length == 0) return 0;\n        int count = 0;\n        for (int r = 0; r < grid.length; r++) {\n            for (int c = 0; c < grid[0].length; c++) {\n                if (grid[r][c] == '1') {\n                    count++;\n                    dfs(grid, r, c);\n                }\n            }\n        }\n        return count;\n    }\n}",
        "python": "class Solution:\n    def numIslands(self, grid: List[List[str]]) -> int:\n        if not grid: return 0\n        m, n = len(grid), len(grid[0])\n        count = 0\n        def dfs(r, c):\n            if r < 0 or r >= m or c < 0 or c >= n or grid[r][c] != '1':\n                return\n            grid[r][c] = '0'\n            dfs(r + 1, c)\n            dfs(r - 1, c)\n            dfs(r, c + 1)\n            dfs(r, c - 1)\n\n        for r in range(m):\n            for c in range(n):\n                if grid[r][c] == '1':\n                    count += 1\n                    dfs(r, c)\n        return count",
        "javascript": "var numIslands = function(grid) {\n    if (!grid || grid.length === 0) return 0;\n    const m = grid.length, n = grid[0].length;\n    let count = 0;\n    function dfs(r, c) {\n        if (r < 0 || r >= m || c < 0 || c >= n || grid[r][c] !== '1') return;\n        grid[r][c] = '0';\n        dfs(r + 1, c);\n        dfs(r - 1, c);\n        dfs(r, c + 1);\n        dfs(r, c - 1);\n    }\n    for (let r = 0; r < m; r++) {\n        for (let c = 0; c < n; c++) {\n            if (grid[r][c] === '1') {\n                count++;\n                dfs(r, c);\n            }\n        }\n    }\n    return count;\n};"
      },
      "timeComplexity": "O(m * n) - Each cell is visited at most a constant number of times.",
      "spaceComplexity": "O(m * n) - Worst-case recursion stack when grid is entirely land.",
      "edgeCases": [
        "Grid with all water ('0') returns 0.",
        "Grid with all land ('1') returns 1.",
        "1x1 grid."
      ]
    },
    "evaluationRubric": {
      "recommendedApproach": "DFS or BFS graph traversal to find connected components.",
      "keyConcepts": [
        "Connected components",
        "Grid traversal boundaries",
        "Visited tracking / in-place mutation"
      ],
      "targetTimeComplexity": "O(m * n)",
      "targetSpaceComplexity": "O(m * n)",
      "criticalEdgeCases": [
        "Grid with no land",
        "Grid with no water",
        "Boundary edge checks (r, c >= 0 and < limit)"
      ],
      "commonMisconceptions": [
        "Checking diagonal adjacencies when only horizontal and vertical connections are specified.",
        "Stack overflow by not marking cell visited before exploring neighbors."
      ]
    },
    "estimatedTimeMinutes": 45,
    "isActive": true,
    "createdAt": "2026-11-12T18:25:17.789Z",
    "updatedAt": "2026-11-12T18:25:17.789Z"
  },
  {
    "id": "dsa_coin_change",
    "title": "Coin Change",
    "slug": "coin-change",
    "difficulty": "Medium",
    "topic": "Dynamic Programming",
    "subtopic": "Bottom-Up Tabulation",
    "description": "You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return `-1`.\n\nYou may assume that you have an infinite number of each kind of coin.",
    "inputFormat": "An integer array `coins` and an integer `amount`.",
    "outputFormat": "Return the minimum number of coins, or -1 if impossible.",
    "constraints": [
      "1 <= coins.length <= 12",
      "1 <= coins[i] <= 2^31 - 1",
      "0 <= amount <= 10^4"
    ],
    "examples": [
      {
        "input": "coins = [1,2,5], amount = 11",
        "output": "3",
        "explanation": "11 = 5 + 5 + 1 (3 coins total)."
      },
      {
        "input": "coins = [2], amount = 3",
        "output": "-1",
        "explanation": "3 cannot be formed using only coins of denomination 2."
      },
      {
        "input": "coins = [1], amount = 0",
        "output": "0",
        "explanation": "0 amount requires 0 coins."
      }
    ],
    "starterCode": {
      "cpp": "class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        // Implement Dynamic Programming Tabulation\n        \n    }\n};",
      "java": "class Solution {\n    public int coinChange(int[] coins, int amount) {\n        // Implement Dynamic Programming Tabulation\n        return -1;\n    }\n}",
      "python": "class Solution:\n    def coinChange(self, coins: List[int], amount: int) -> int:\n        # Implement Dynamic Programming Tabulation\n        pass",
      "javascript": "/**\n * @param {number[]} coins\n * @param {number} amount\n * @return {number}\n */\nvar coinChange = function(coins, amount) {\n    // Implement Dynamic Programming Tabulation\n};"
    },
    "supportedLanguages": [
      "cpp",
      "java",
      "python",
      "javascript"
    ],
    "referenceSolution": {
      "title": "Bottom-Up Dynamic Programming Tabulation",
      "approach": "Define dp[i] as the minimum coins needed to make amount i. Base case: dp[0] = 0, and all other dp[i] = infinity. Transition: for each coin, if i - coin >= 0, dp[i] = min(dp[i], dp[i - coin] + 1).",
      "walkthrough": [
        "Initialize dp array of size (amount + 1) filled with (amount + 1) representing infinity.",
        "Set dp[0] = 0.",
        "Loop i from 1 to amount:",
        "  For each coin in coins:",
        "    If i - coin >= 0: dp[i] = min(dp[i], dp[i - coin] + 1).",
        "If dp[amount] > amount, return -1, otherwise return dp[amount]."
      ],
      "pseudocode": "dp = [amount + 1] * (amount + 1)\ndp[0] = 0\nfor i in range(1, amount + 1):\n    for c in coins:\n        if i - c >= 0:\n            dp[i] = min(dp[i], dp[i - c] + 1)\nreturn dp[amount] if dp[amount] <= amount else -1",
      "code": {
        "cpp": "class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        vector<int> dp(amount + 1, amount + 1);\n        dp[0] = 0;\n        for (int i = 1; i <= amount; i++) {\n            for (int c : coins) {\n                if (i - c >= 0) {\n                    dp[i] = min(dp[i], dp[i - c] + 1);\n                }\n            }\n        }\n        return dp[amount] > amount ? -1 : dp[amount];\n    }\n};",
        "java": "class Solution {\n    public int coinChange(int[] coins, int amount) {\n        int[] dp = new int[amount + 1];\n        Arrays.fill(dp, amount + 1);\n        dp[0] = 0;\n        for (int i = 1; i <= amount; i++) {\n            for (int c : coins) {\n                if (i - c >= 0) {\n                    dp[i] = Math.min(dp[i], dp[i - c] + 1);\n                }\n            }\n        }\n        return dp[amount] > amount ? -1 : dp[amount];\n    }\n}",
        "python": "class Solution:\n    def coinChange(self, coins: List[int], amount: int) -> int:\n        dp = [amount + 1] * (amount + 1)\n        dp[0] = 0\n        for i in range(1, amount + 1):\n            for c in coins:\n                if i - c >= 0:\n                    dp[i] = min(dp[i], dp[i - c] + 1)\n        return dp[amount] if dp[amount] <= amount else -1",
        "javascript": "var coinChange = function(coins, amount) {\n    const dp = new Array(amount + 1).fill(amount + 1);\n    dp[0] = 0;\n    for (let i = 1; i <= amount; i++) {\n        for (const c of coins) {\n            if (i - c >= 0) {\n                dp[i] = Math.min(dp[i], dp[i - c] + 1);\n            }\n        }\n    }\n    return dp[amount] > amount ? -1 : dp[amount];\n};"
      },
      "timeComplexity": "O(amount * len(coins)) - Nested loop over amount and coins.",
      "spaceComplexity": "O(amount) - 1D array of size amount + 1.",
      "edgeCases": [
        "amount == 0 returns 0 immediately.",
        "Impossible amounts (no combination matches) returns -1.",
        "Large coin denominations greater than target amount."
      ]
    },
    "evaluationRubric": {
      "recommendedApproach": "Bottom-up 1D DP tabulation using optimal substructure.",
      "keyConcepts": [
        "Optimal substructure",
        "Unbounded knapsack variation",
        "Sentinel infinity initialization"
      ],
      "targetTimeComplexity": "O(amount * coins.length)",
      "targetSpaceComplexity": "O(amount)",
      "criticalEdgeCases": [
        "amount = 0",
        "coin > amount",
        "Impossible amount combinations"
      ],
      "commonMisconceptions": [
        "Greedy approach (always picking largest coin) fails on counterexamples like coins=[1,3,4] with amount=6.",
        "Integer overflow when using INT_MAX instead of amount + 1."
      ]
    },
    "estimatedTimeMinutes": 45,
    "isActive": true,
    "createdAt": "2026-11-12T18:25:17.789Z",
    "updatedAt": "2026-11-12T18:25:17.789Z"
  }
];
