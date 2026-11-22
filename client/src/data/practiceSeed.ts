import { PracticeProblem } from '../services/practiceService';

export const CLIENT_FALLBACK_PRACTICE_PROBLEMS: PracticeProblem[] = [
  {
    "id": "two-sum",
    "leetcodeId": 1,
    "title": "Two Sum",
    "slug": "two-sum",
    "difficulty": "Easy",
    "category": "Arrays & Hashing",
    "companies": [
      "Google",
      "Amazon",
      "Meta",
      "Apple"
    ],
    "description": "Given an integer array nums and an integer target, return the indices of two distinct elements whose values add up to target. Exactly one valid answer exists, and the same element cannot be used twice.",
    "exampleTestCases": [
      {
        "input": "nums = [2,7,11,15], target = 9",
        "output": "[0,1]",
        "explanation": "nums[0] + nums[1] = 9."
      },
      {
        "input": "nums = [3,2,4], target = 6",
        "output": "[1,2]",
        "explanation": "The values 2 and 4 form the required pair."
      }
    ],
    "specialTestCases": [
      "nums = [3,3], target = 6 -> [0,1]. Equal values at different indices are allowed."
    ],
    "constraints": [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i], target <= 10^9",
      "Exactly one valid answer exists."
    ],
    "hints": [
      "What information about previously visited values could be useful?",
      "Can the needed partner be found without scanning the remaining array each time?"
    ],
    "starterTemplates": {
      "javascript": "function twoSum(nums, target) {\n  // Write your solution here\n}",
      "typescript": "function twoSum(nums: number[], target: number): number[] {\n  // Write your solution here\n  return [];\n}",
      "python": "def twoSum(nums: list[int], target: int) -> list[int]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "nums": [
            2,
            7,
            11,
            15
          ],
          "target": 9
        },
        "expected": [
          0,
          1
        ]
      },
      {
        "input": {
          "nums": [
            3,
            2,
            4
          ],
          "target": 6
        },
        "expected": [
          1,
          2
        ]
      },
      {
        "input": {
          "nums": [
            3,
            3
          ],
          "target": 6
        },
        "expected": [
          0,
          1
        ]
      }
    ]
  },
  {
    "id": "longest-substring-without-repeating-characters",
    "leetcodeId": 3,
    "title": "Longest Substring Without Repeating Characters",
    "slug": "longest-substring-without-repeating-characters",
    "difficulty": "Medium",
    "category": "Sliding Window",
    "companies": [
      "Google",
      "Amazon"
    ],
    "description": "Given a string s, return the length of its longest contiguous substring containing no repeated characters.",
    "exampleTestCases": [
      {
        "input": "s = \"abcabcbb\"",
        "output": "3",
        "explanation": "\"abc\" is a longest valid substring."
      },
      {
        "input": "s = \"pwwkew\"",
        "output": "3",
        "explanation": "One longest valid substring is \"wke\"."
      }
    ],
    "specialTestCases": [
      "s = \"\" -> 0. An empty string contains no non-repeating substring."
    ],
    "constraints": [
      "0 <= s.length <= 5 * 10^4",
      "s may contain letters, digits, symbols and spaces."
    ],
    "hints": [
      "A substring must be contiguous.",
      "Consider how to keep track of a range while its validity changes."
    ],
    "starterTemplates": {
      "javascript": "function lengthOfLongestSubstring(s) {\n  // Write your solution here\n}",
      "typescript": "function lengthOfLongestSubstring(s: string): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def lengthOfLongestSubstring(s: str) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "s": "abcabcbb"
        },
        "expected": 3
      },
      {
        "input": {
          "s": "bbbbb"
        },
        "expected": 1
      },
      {
        "input": {
          "s": "pwwkew"
        },
        "expected": 3
      },
      {
        "input": {
          "s": ""
        },
        "expected": 0
      }
    ]
  },
  {
    "id": "median-of-two-sorted-arrays",
    "leetcodeId": 4,
    "title": "Median of Two Sorted Arrays",
    "slug": "median-of-two-sorted-arrays",
    "difficulty": "Hard",
    "category": "Binary Search",
    "companies": [
      "Google"
    ],
    "description": "Given two sorted arrays nums1 and nums2, return the median of the combined sorted array. The required time complexity is O(log(m+n)).",
    "exampleTestCases": [
      {
        "input": "nums1 = [1,3], nums2 = [2]",
        "output": "2.0",
        "explanation": "The combined sorted sequence is [1,2,3]."
      },
      {
        "input": "nums1 = [1,2], nums2 = [3,4]",
        "output": "2.5",
        "explanation": "The two middle values are 2 and 3."
      }
    ],
    "specialTestCases": [
      "nums1 = [], nums2 = [1] -> 1.0. One input array may be empty."
    ],
    "constraints": [
      "0 <= m, n <= 1000",
      "1 <= m+n <= 2000",
      "-10^6 <= nums1[i], nums2[i] <= 10^6",
      "Both arrays are sorted in non-decreasing order."
    ],
    "hints": [
      "The required logarithmic complexity is an important clue.",
      "Think about how a valid division of the combined sorted data would look."
    ],
    "starterTemplates": {
      "javascript": "function findMedianSortedArrays(nums1, nums2) {\n  // Write your solution here\n}",
      "typescript": "function findMedianSortedArrays(nums1: number[], nums2: number[]): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def findMedianSortedArrays(nums1: list[int], nums2: list[int]) -> float:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public double findMedianSortedArrays(int[] nums1, int[] nums2) {\n        // Write your solution here\n        return 0.0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "nums1": [
            1,
            3
          ],
          "nums2": [
            2
          ]
        },
        "expected": 2
      },
      {
        "input": {
          "nums1": [
            1,
            2
          ],
          "nums2": [
            3,
            4
          ]
        },
        "expected": 2.5
      }
    ]
  },
  {
    "id": "3sum",
    "leetcodeId": 15,
    "title": "3Sum",
    "slug": "3sum",
    "difficulty": "Medium",
    "category": "Two Pointers",
    "companies": [
      "Apple"
    ],
    "description": "Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] such that the three values sum to zero. The same index cannot be used more than once in a triplet, and duplicate triplets must not appear.",
    "exampleTestCases": [
      {
        "input": "nums = [-1,0,1,2,-1,-4]",
        "output": "[[-1,-1,2],[-1,0,1]]",
        "explanation": "These are the unique triplets whose sum is zero."
      },
      {
        "input": "nums = [0,1,1]",
        "output": "[]",
        "explanation": "No three values sum to zero."
      }
    ],
    "specialTestCases": [
      "nums = [0,0,0,0] -> [[0,0,0]]. Repeated values must not create duplicate triplets."
    ],
    "constraints": [
      "3 <= nums.length <= 3000",
      "-10^5 <= nums[i] <= 10^5"
    ],
    "hints": [
      "How could sorting help organise the search for a matching pair?",
      "Pay attention to duplicate values at different positions."
    ],
    "starterTemplates": {
      "javascript": "function threeSum(nums) {\n  // Write your solution here\n}",
      "typescript": "function threeSum(nums: number[]): number[][] {\n  // Write your solution here\n  return [];\n}",
      "python": "def threeSum(nums: list[int]) -> list[list[int]]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        // Write your solution here\n        return new ArrayList<>();\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<vector<int>> threeSum(vector<int>& nums) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "nums": [
            -1,
            0,
            1,
            2,
            -1,
            -4
          ]
        },
        "expected": [
          [
            -1,
            -1,
            2
          ],
          [
            -1,
            0,
            1
          ]
        ]
      },
      {
        "input": {
          "nums": [
            0,
            1,
            1
          ]
        },
        "expected": []
      },
      {
        "input": {
          "nums": [
            0,
            0,
            0
          ]
        },
        "expected": [
          [
            0,
            0,
            0
          ]
        ]
      }
    ]
  },
  {
    "id": "valid-parentheses",
    "leetcodeId": 20,
    "title": "Valid Parentheses",
    "slug": "valid-parentheses",
    "difficulty": "Easy",
    "category": "Stack",
    "companies": [
      "Apple"
    ],
    "description": "Given a string s containing only '(', ')', '{', '}', '[' and ']', determine whether the brackets are valid. Every opening bracket must be closed by the same type, in the correct order.",
    "exampleTestCases": [
      {
        "input": "s = \"()\"",
        "output": "true",
        "explanation": "The opening bracket is correctly closed."
      },
      {
        "input": "s = \"([)]\"",
        "output": "false",
        "explanation": "The bracket types close in the wrong order."
      }
    ],
    "specialTestCases": [
      "s = \"\" -> true. An empty sequence has no unmatched brackets."
    ],
    "constraints": [
      "1 <= s.length <= 10^4",
      "s contains only bracket characters."
    ],
    "hints": [
      "The most recently opened bracket is especially important when a closing bracket appears.",
      "Consider what information must be remembered about unmatched openings."
    ],
    "starterTemplates": {
      "javascript": "function isValid(s) {\n  // Write your solution here\n}",
      "typescript": "function isValid(s: string): boolean {\n  // Write your solution here\n  return true;\n}",
      "python": "def isValid(s: str) -> bool:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public boolean isValid(String s) {\n        // Write your solution here\n        return true;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    bool isValid(string s) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "s": "()"
        },
        "expected": true
      },
      {
        "input": {
          "s": "()[]{}"
        },
        "expected": true
      },
      {
        "input": {
          "s": "(]"
        },
        "expected": false
      },
      {
        "input": {
          "s": "([)]"
        },
        "expected": false
      }
    ]
  },
  {
    "id": "merge-k-sorted-lists",
    "leetcodeId": 23,
    "title": "Merge k Sorted Lists",
    "slug": "merge-k-sorted-lists",
    "difficulty": "Hard",
    "category": "Linked List",
    "companies": [
      "Google",
      "Amazon"
    ],
    "description": "You are given an array of k linked lists, each sorted in ascending order. Merge all lists into one sorted linked list and return its head.",
    "exampleTestCases": [
      {
        "input": "lists = [[1,4,5],[1,3,4],[2,6]]",
        "output": "[1,1,2,3,4,4,5,6]",
        "explanation": "All nodes are combined in ascending order."
      },
      {
        "input": "lists = []",
        "output": "[]",
        "explanation": "There are no lists to merge."
      }
    ],
    "specialTestCases": [
      "lists = [[]] -> []. The input may contain an empty list."
    ],
    "constraints": [
      "k == lists.length",
      "0 <= k <= 10^4",
      "0 <= total number of nodes <= 10^4",
      "-10^4 <= Node.val <= 10^4"
    ],
    "hints": [
      "At each stage, the smallest available list head is relevant.",
      "Consider how to avoid repeatedly scanning every list."
    ],
    "starterTemplates": {
      "javascript": "function mergeKLists(lists) {\n  // Write your solution here\n}",
      "typescript": "function mergeKLists(lists: Array<ListNode | null>): ListNode | null {\n  // Write your solution here\n  return null;\n}",
      "python": "def mergeKLists(lists: list[Optional[ListNode]]) -> Optional[ListNode]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public ListNode mergeKLists(ListNode[] lists) {\n        // Write your solution here\n        return null;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    ListNode* mergeKLists(vector<ListNode*>& lists) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "lists": [
            [
              1,
              4,
              5
            ],
            [
              1,
              3,
              4
            ],
            [
              2,
              6
            ]
          ]
        },
        "expected": [
          1,
          1,
          2,
          3,
          4,
          4,
          5,
          6
        ]
      }
    ]
  },
  {
    "id": "trapping-rain-water",
    "leetcodeId": 42,
    "title": "Trapping Rain Water",
    "slug": "trapping-rain-water",
    "difficulty": "Hard",
    "category": "Two Pointers",
    "companies": [
      "Google",
      "Amazon",
      "Apple",
      "Netflix"
    ],
    "description": "Given n non-negative bar heights representing an elevation map, calculate how much rainwater can be trapped after raining.",
    "exampleTestCases": [
      {
        "input": "height = [0,1,0,2,1,0,1,3,2,1,2,1]",
        "output": "6",
        "explanation": "The elevation map can hold 6 units of water."
      },
      {
        "input": "height = [4,2,0,3,2,5]",
        "output": "9",
        "explanation": "The spaces between the taller bars hold 9 units."
      }
    ],
    "specialTestCases": [
      "height = [3,3,3] -> 0. A flat elevation map traps no water."
    ],
    "constraints": [
      "1 <= height.length <= 2 * 10^4",
      "0 <= height[i] <= 10^5"
    ],
    "hints": [
      "Water above a position depends on boundaries on both sides.",
      "Think about what information can be maintained while moving across the map."
    ],
    "starterTemplates": {
      "javascript": "function trap(height) {\n  // Write your solution here\n}",
      "typescript": "function trap(height: number[]): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def trap(height: list[int]) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int trap(int[] height) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int trap(vector<int>& height) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "height": [
            0,
            1,
            0,
            2,
            1,
            0,
            1,
            3,
            2,
            1,
            2,
            1
          ]
        },
        "expected": 6
      },
      {
        "input": {
          "height": [
            4,
            2,
            0,
            3,
            2,
            5
          ]
        },
        "expected": 9
      }
    ]
  },
  {
    "id": "group-anagrams",
    "leetcodeId": 49,
    "title": "Group Anagrams",
    "slug": "group-anagrams",
    "difficulty": "Medium",
    "category": "Arrays & Hashing",
    "companies": [
      "Google",
      "Amazon",
      "Apple"
    ],
    "description": "Given an array of strings strs, group the anagrams together. The answer may be returned in any order.",
    "exampleTestCases": [
      {
        "input": "strs = [\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"]",
        "output": "[[\"bat\"],[\"nat\",\"tan\"],[\"ate\",\"eat\",\"tea\"]]",
        "explanation": "Words with the same character composition belong together."
      },
      {
        "input": "strs = [\"\"]",
        "output": "[[\"\"]]",
        "explanation": "The empty string forms a group of its own."
      }
    ],
    "specialTestCases": [
      "strs = [\"a\"] -> [[\"a\"]]. A single word forms one group."
    ],
    "constraints": [
      "1 <= strs.length <= 10^4",
      "0 <= strs[i].length <= 100",
      "strs[i] contains lowercase English letters."
    ],
    "hints": [
      "Anagrams share a property independent of character order.",
      "Look for a compact representation that is identical for anagram pairs."
    ],
    "starterTemplates": {
      "javascript": "function groupAnagrams(strs) {\n  // Write your solution here\n}",
      "typescript": "function groupAnagrams(strs: string[]): string[][] {\n  // Write your solution here\n  return [];\n}",
      "python": "def groupAnagrams(strs: list[str]) -> list[list[str]]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        // Write your solution here\n        return new ArrayList<>();\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "strs": [
            "eat",
            "tea",
            "tan",
            "ate",
            "nat",
            "bat"
          ]
        },
        "expected": [
          [
            "bat"
          ],
          [
            "nat",
            "tan"
          ],
          [
            "ate",
            "eat",
            "tea"
          ]
        ]
      }
    ]
  },
  {
    "id": "merge-intervals",
    "leetcodeId": 56,
    "title": "Merge Intervals",
    "slug": "merge-intervals",
    "difficulty": "Medium",
    "category": "Intervals",
    "companies": [
      "Google",
      "Amazon",
      "Meta",
      "Apple",
      "Netflix"
    ],
    "description": "Given an array of intervals [start,end], merge all intervals that overlap and return the resulting set of non-overlapping intervals.",
    "exampleTestCases": [
      {
        "input": "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        "output": "[[1,6],[8,10],[15,18]]",
        "explanation": "The first two intervals overlap and merge."
      },
      {
        "input": "intervals = [[1,4],[4,5]]",
        "output": "[[1,5]]",
        "explanation": "Intervals sharing an endpoint are considered overlapping."
      }
    ],
    "specialTestCases": [
      "intervals = [[1,4]] -> [[1,4]]. A single interval remains unchanged."
    ],
    "constraints": [
      "1 <= intervals.length <= 10^4",
      "intervals[i].length == 2",
      "0 <= start_i <= end_i <= 10^4"
    ],
    "hints": [
      "What ordering would make it easiest to compare neighbouring intervals?",
      "When two intervals overlap, which endpoints define their combined range?"
    ],
    "starterTemplates": {
      "javascript": "function merge(intervals) {\n  // Write your solution here\n}",
      "typescript": "function merge(intervals: number[][]): number[][] {\n  // Write your solution here\n  return [];\n}",
      "python": "def merge(intervals: list[list[int]]) -> list[list[int]]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int[][] merge(int[][] intervals) {\n        // Write your solution here\n        return new int[][]{};\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "intervals": [
            [
              1,
              3
            ],
            [
              2,
              6
            ],
            [
              8,
              10
            ],
            [
              15,
              18
            ]
          ]
        },
        "expected": [
          [
            1,
            6
          ],
          [
            8,
            10
          ],
          [
            15,
            18
          ]
        ]
      },
      {
        "input": {
          "intervals": [
            [
              1,
              4
            ],
            [
              4,
              5
            ]
          ]
        },
        "expected": [
          [
            1,
            5
          ]
        ]
      }
    ]
  },
  {
    "id": "edit-distance",
    "leetcodeId": 72,
    "title": "Edit Distance",
    "slug": "edit-distance",
    "difficulty": "Hard",
    "category": "Dynamic Programming",
    "companies": [
      "Netflix"
    ],
    "description": "Given two strings word1 and word2, return the minimum number of operations required to convert word1 into word2. Allowed operations are insert a character, delete a character, or replace a character.",
    "exampleTestCases": [
      {
        "input": "word1 = \"horse\", word2 = \"ros\"",
        "output": "3",
        "explanation": "One optimal sequence uses three edits."
      },
      {
        "input": "word1 = \"intention\", word2 = \"execution\"",
        "output": "5",
        "explanation": "Five operations are sufficient and necessary."
      }
    ],
    "specialTestCases": [
      "word1 = \"\", word2 = \"abc\" -> 3. Each target character must be inserted."
    ],
    "constraints": [
      "0 <= word1.length, word2.length <= 500",
      "Strings contain lowercase English letters."
    ],
    "hints": [
      "Consider how the answer for prefixes relates to answers for shorter prefixes.",
      "When the current characters match, compare that situation with when they differ."
    ],
    "starterTemplates": {
      "javascript": "function minDistance(word1, word2) {\n  // Write your solution here\n}",
      "typescript": "function minDistance(word1: string, word2: string): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def minDistance(word1: str, word2: str) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int minDistance(String word1, String word2) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int minDistance(string word1, string word2) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "word1": "horse",
          "word2": "ros"
        },
        "expected": 3
      },
      {
        "input": {
          "word1": "intention",
          "word2": "execution"
        },
        "expected": 5
      }
    ]
  },
  {
    "id": "minimum-window-substring",
    "leetcodeId": 76,
    "title": "Minimum Window Substring",
    "slug": "minimum-window-substring",
    "difficulty": "Hard",
    "category": "Sliding Window",
    "companies": [
      "Amazon",
      "Netflix"
    ],
    "description": "Given strings s and t, return the minimum-length substring of s that contains every character of t, including multiplicities. If no such window exists, return an empty string.",
    "exampleTestCases": [
      {
        "input": "s = \"ADOBECODEBANC\", t = \"ABC\"",
        "output": "\"BANC\"",
        "explanation": "This is the shortest substring containing A, B and C."
      },
      {
        "input": "s = \"a\", t = \"a\"",
        "output": "\"a\"",
        "explanation": "The entire source string is the required window."
      }
    ],
    "specialTestCases": [
      "s = \"a\", t = \"aa\" -> \"\". The source does not contain enough copies."
    ],
    "constraints": [
      "m == s.length; n == t.length",
      "1 <= m,n <= 10^5",
      "s and t consist of English letters."
    ],
    "hints": [
      "A valid window must satisfy character frequencies, not just character presence.",
      "Think about what makes a current window valid and when it can be shortened."
    ],
    "starterTemplates": {
      "javascript": "function minWindow(s, t) {\n  // Write your solution here\n}",
      "typescript": "function minWindow(s: string, t: string): string {\n  // Write your solution here\n  return '';\n}",
      "python": "def minWindow(s: str, t: str) -> str:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public String minWindow(String s, String t) {\n        // Write your solution here\n        return \"\";\n    }\n}",
      "cpp": "class Solution {\npublic:\n    string minWindow(string s, string t) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "s": "ADOBECODEBANC",
          "t": "ABC"
        },
        "expected": "BANC"
      },
      {
        "input": {
          "s": "a",
          "t": "a"
        },
        "expected": "a"
      },
      {
        "input": {
          "s": "a",
          "t": "aa"
        },
        "expected": ""
      }
    ]
  },
  {
    "id": "validate-binary-search-tree",
    "leetcodeId": 98,
    "title": "Validate Binary Search Tree",
    "slug": "validate-binary-search-tree",
    "difficulty": "Medium",
    "category": "Trees",
    "companies": [
      "Google"
    ],
    "description": "Given the root of a binary tree, determine whether it is a valid binary search tree. For every node, all values in its left subtree must be smaller and all values in its right subtree must be larger.",
    "exampleTestCases": [
      {
        "input": "root = [2,1,3]",
        "output": "true",
        "explanation": "The left value is smaller and the right value is larger."
      },
      {
        "input": "root = [5,1,4,null,null,3,6]",
        "output": "false",
        "explanation": "The value 3 violates the ordering required by an ancestor."
      }
    ],
    "specialTestCases": [
      "root = [5,4,6,null,null,3,7] -> false. A node can violate an ancestor's range even if it fits its parent."
    ],
    "constraints": [
      "The number of nodes is in [1,10^4].",
      "-2^31 <= Node.val <= 2^31 - 1",
      "Node values are unique."
    ],
    "hints": [
      "Checking only each node against its immediate children may be insufficient.",
      "Consider what value range is valid at every depth."
    ],
    "starterTemplates": {
      "javascript": "function isValidBST(root) {\n  // Write your solution here\n}",
      "typescript": "function isValidBST(root: TreeNode | null): boolean {\n  // Write your solution here\n  return true;\n}",
      "python": "def isValidBST(root: Optional[TreeNode]) -> bool:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public boolean isValidBST(TreeNode root) {\n        // Write your solution here\n        return true;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    bool isValidBST(TreeNode* root) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "root": [
            2,
            1,
            3
          ]
        },
        "expected": true
      },
      {
        "input": {
          "root": [
            5,
            1,
            4,
            null,
            null,
            3,
            6
          ]
        },
        "expected": false
      }
    ]
  },
  {
    "id": "best-time-to-buy-and-sell-stock",
    "leetcodeId": 121,
    "title": "Best Time to Buy and Sell Stock",
    "slug": "best-time-to-buy-and-sell-stock",
    "difficulty": "Easy",
    "category": "Arrays & Hashing",
    "companies": [
      "Apple"
    ],
    "description": "Given an array prices where prices[i] is the price of a stock on day i, choose one day to buy and a later day to sell. Return the maximum profit; if no positive profit is possible, return 0.",
    "exampleTestCases": [
      {
        "input": "prices = [7,1,5,3,6,4]",
        "output": "5",
        "explanation": "Buy at 1 and sell later at 6."
      },
      {
        "input": "prices = [7,6,4,3,1]",
        "output": "0",
        "explanation": "No profitable transaction is possible."
      }
    ],
    "specialTestCases": [
      "prices = [2,4] -> 2. The only profitable choice is buying on the first day."
    ],
    "constraints": [
      "1 <= prices.length <= 10^5",
      "0 <= prices[i] <= 10^4"
    ],
    "hints": [
      "The buy day must come before the sell day.",
      "What single piece of past information would help assess today's selling opportunity?"
    ],
    "starterTemplates": {
      "javascript": "function maxProfit(prices) {\n  // Write your solution here\n}",
      "typescript": "function maxProfit(prices: number[]): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def maxProfit(prices: list[int]) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int maxProfit(int[] prices) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int maxProfit(vector<int>& prices) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "prices": [
            7,
            1,
            5,
            3,
            6,
            4
          ]
        },
        "expected": 5
      },
      {
        "input": {
          "prices": [
            7,
            6,
            4,
            3,
            1
          ]
        },
        "expected": 0
      }
    ]
  },
  {
    "id": "valid-palindrome",
    "leetcodeId": 125,
    "title": "Valid Palindrome",
    "slug": "valid-palindrome",
    "difficulty": "Easy",
    "category": "Two Pointers",
    "companies": [
      "Meta"
    ],
    "description": "Given a string s, determine whether it is a palindrome after converting uppercase letters to lowercase and removing all non-alphanumeric characters.",
    "exampleTestCases": [
      {
        "input": "s = \"A man, a plan, a canal: Panama\"",
        "output": "true",
        "explanation": "After filtering and normalising, the text reads the same forward and backward."
      },
      {
        "input": "s = \"race a car\"",
        "output": "false",
        "explanation": "The normalised string is not a palindrome."
      }
    ],
    "specialTestCases": [
      "s = \" \" -> true. After removing non-alphanumeric characters, the string is empty."
    ],
    "constraints": [
      "1 <= s.length <= 2 * 10^5",
      "s consists of printable ASCII characters."
    ],
    "hints": [
      "The comparison does not need to consider punctuation or letter case.",
      "Think about which positions can be compared directly from opposite ends."
    ],
    "starterTemplates": {
      "javascript": "function isPalindrome(s) {\n  // Write your solution here\n}",
      "typescript": "function isPalindrome(s: string): boolean {\n  // Write your solution here\n  return true;\n}",
      "python": "def isPalindrome(s: str) -> bool:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public boolean isPalindrome(String s) {\n        // Write your solution here\n        return true;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    bool isPalindrome(string s) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "s": "A man, a plan, a canal: Panama"
        },
        "expected": true
      },
      {
        "input": {
          "s": "race a car"
        },
        "expected": false
      },
      {
        "input": {
          "s": " "
        },
        "expected": true
      }
    ]
  },
  {
    "id": "word-ladder",
    "leetcodeId": 127,
    "title": "Word Ladder",
    "slug": "word-ladder",
    "difficulty": "Hard",
    "category": "Graphs",
    "companies": [
      "Google"
    ],
    "description": "Given beginWord, endWord and a word list, find the length of the shortest transformation sequence from beginWord to endWord. Each step changes exactly one letter, and every intermediate word must be in the word list. Return 0 if no sequence exists.",
    "exampleTestCases": [
      {
        "input": "beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\",\"dot\",\"dog\",\"lot\",\"log\",\"cog\"]",
        "output": "5",
        "explanation": "One shortest sequence is hit -> hot -> dot -> dog -> cog."
      },
      {
        "input": "beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\",\"dot\",\"dog\",\"lot\",\"log\"]",
        "output": "0",
        "explanation": "The target word is absent from the list."
      }
    ],
    "specialTestCases": [
      "beginWord = \"same\", endWord = \"same\" -> 1. The sequence already starts at its target."
    ],
    "constraints": [
      "1 <= beginWord.length <= 10",
      "endWord.length == beginWord.length",
      "1 <= wordList.length <= 5000",
      "All words have the same length and use lowercase English letters."
    ],
    "hints": [
      "The problem asks for the shortest number of transformations.",
      "Think about how words can be treated as neighbouring states."
    ],
    "starterTemplates": {
      "javascript": "function ladderLength(beginWord, endWord, wordList) {\n  // Write your solution here\n}",
      "typescript": "function ladderLength(beginWord: string, endWord: string, wordList: string[]): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def ladderLength(beginWord: str, endWord: str, wordList: list[str]) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int ladderLength(String beginWord, String endWord, List<String> wordList) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "beginWord": "hit",
          "endWord": "cog",
          "wordList": [
            "hot",
            "dot",
            "dog",
            "lot",
            "log",
            "cog"
          ]
        },
        "expected": 5
      },
      {
        "input": {
          "beginWord": "hit",
          "endWord": "cog",
          "wordList": [
            "hot",
            "dot",
            "dog",
            "lot",
            "log"
          ]
        },
        "expected": 0
      }
    ]
  },
  {
    "id": "clone-graph",
    "leetcodeId": 133,
    "title": "Clone Graph",
    "slug": "clone-graph",
    "difficulty": "Medium",
    "category": "Graphs",
    "companies": [
      "Meta"
    ],
    "description": "Given a reference to a node in a connected undirected graph, return a deep copy of the graph. Each node has a value and a list of its neighbours.",
    "exampleTestCases": [
      {
        "input": "adjList = [[2,4],[1,3],[2,4],[1,3]]",
        "output": "[[2,4],[1,3],[2,4],[1,3]]",
        "explanation": "The clone has the same connectivity as the original graph."
      },
      {
        "input": "adjList = [[]]",
        "output": "[[]]",
        "explanation": "A single node with no neighbours is copied."
      }
    ],
    "specialTestCases": [
      "node = null -> null. A null input has no graph to clone."
    ],
    "constraints": [
      "The number of nodes is in [0,100].",
      "1 <= Node.val <= 100",
      "Each node value is unique."
    ],
    "hints": [
      "The copied graph must not reuse original nodes.",
      "Cycles mean a node may be encountered more than once."
    ],
    "starterTemplates": {
      "javascript": "function cloneGraph(node) {\n  // Write your solution here\n}",
      "typescript": "function cloneGraph(node: Node | null): Node | null {\n  // Write your solution here\n  return null;\n}",
      "python": "def cloneGraph(node: Optional['Node']) -> Optional['Node']:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public Node cloneGraph(Node node) {\n        // Write your solution here\n        return null;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    Node* cloneGraph(Node* node) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "adjList": [
            [
              2,
              4
            ],
            [
              1,
              3
            ],
            [
              2,
              4
            ],
            [
              1,
              3
            ]
          ]
        },
        "expected": [
          [
            2,
            4
          ],
          [
            1,
            3
          ],
          [
            2,
            4
          ],
          [
            1,
            3
          ]
        ]
      }
    ]
  },
  {
    "id": "word-break",
    "leetcodeId": 139,
    "title": "Word Break",
    "slug": "word-break",
    "difficulty": "Medium",
    "category": "Dynamic Programming",
    "companies": [
      "Apple"
    ],
    "description": "Given a string s and a dictionary of words wordDict, determine whether s can be segmented into a space-separated sequence of one or more dictionary words. Dictionary words may be reused.",
    "exampleTestCases": [
      {
        "input": "s = \"leetcode\", wordDict = [\"leet\",\"code\"]",
        "output": "true",
        "explanation": "The string can be split into \"leet\" + \"code\"."
      },
      {
        "input": "s = \"applepenapple\", wordDict = [\"apple\",\"pen\"]",
        "output": "true",
        "explanation": "The word \"apple\" can be reused."
      }
    ],
    "specialTestCases": [
      "s = \"catsandog\", wordDict = [\"cats\",\"dog\",\"sand\",\"and\",\"cat\"] -> false. No complete segmentation exists."
    ],
    "constraints": [
      "1 <= s.length <= 300",
      "1 <= wordDict.length <= 1000",
      "Dictionary words contain lowercase English letters."
    ],
    "hints": [
      "A prefix being segmentable may help determine whether a longer prefix is segmentable.",
      "Consider the effect of trying dictionary words at different positions."
    ],
    "starterTemplates": {
      "javascript": "function wordBreak(s, wordDict) {\n  // Write your solution here\n}",
      "typescript": "function wordBreak(s: string, wordDict: string[]): boolean {\n  // Write your solution here\n  return false;\n}",
      "python": "def wordBreak(s: str, wordDict: list[str]) -> bool:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public boolean wordBreak(String s, List<String> wordDict) {\n        // Write your solution here\n        return false;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    bool wordBreak(string s, vector<string>& wordDict) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "s": "leetcode",
          "wordDict": [
            "leet",
            "code"
          ]
        },
        "expected": true
      },
      {
        "input": {
          "s": "applepenapple",
          "wordDict": [
            "apple",
            "pen"
          ]
        },
        "expected": true
      },
      {
        "input": {
          "s": "catsandog",
          "wordDict": [
            "cats",
            "dog",
            "sand",
            "and",
            "cat"
          ]
        },
        "expected": false
      }
    ]
  },
  {
    "id": "lru-cache",
    "leetcodeId": 146,
    "title": "LRU Cache",
    "slug": "lru-cache",
    "difficulty": "Medium",
    "category": "Linked List",
    "companies": [
      "Google",
      "Amazon",
      "Meta",
      "Apple",
      "Netflix"
    ],
    "description": "Design a Least Recently Used (LRU) cache supporting get(key) and put(key,value). A get returns the value or -1 if absent. When capacity is exceeded, evict the least recently used entry. Both operations must run in average O(1) time.",
    "exampleTestCases": [
      {
        "input": "capacity=2; put(1,1); put(2,2); get(1); put(3,3); get(2)",
        "output": "get(1)=1; get(2)=-1",
        "explanation": "Accessing key 1 makes key 2 the least recently used; inserting 3 evicts 2."
      },
      {
        "input": "capacity=2; put(1,1); put(2,2); put(1,10); get(1)",
        "output": "10",
        "explanation": "Putting an existing key updates its value."
      }
    ],
    "specialTestCases": [
      "capacity=1; put(5,50); put(6,60); get(5)=-1; get(6)=60. Only one entry can remain."
    ],
    "constraints": [
      "1 <= capacity <= 3000",
      "0 <= key <= 10^4",
      "0 <= value <= 10^5",
      "At most 2 * 10^5 get/put calls."
    ],
    "hints": [
      "The design must track fast lookup and recency order.",
      "Consider which operations must be efficient during access, update and eviction."
    ],
    "starterTemplates": {
      "javascript": "class LRUCache {\n  constructor(capacity) {}\n  get(key) {}\n  put(key, value) {}\n}",
      "typescript": "class LRUCache {\n  constructor(capacity: number) {}\n  get(key: number): number { return -1; }\n  put(key: number, value: number): void {}\n}",
      "python": "class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n    def get(self, key: int) -> int:\n        pass\n    def put(self, key: int, value: int) -> None:\n        pass",
      "java": "class LRUCache {\n    public LRUCache(int capacity) {}\n    public int get(int key) { return -1; }\n    public void put(int key, int value) {}\n}",
      "cpp": "class LRUCache {\npublic:\n    LRUCache(int capacity) {}\n    int get(int key) {}\n    void put(int key, int value) {}\n};"
    },
    "testCases": [
      {
        "input": {
          "ops": [
            "LRUCache",
            "put",
            "put",
            "get",
            "put",
            "get",
            "put",
            "get",
            "get",
            "get"
          ],
          "args": [
            [
              2
            ],
            [
              1,
              1
            ],
            [
              2,
              2
            ],
            [
              1
            ],
            [
              3,
              3
            ],
            [
              2
            ],
            [
              4,
              4
            ],
            [
              1
            ],
            [
              3
            ],
            [
              4
            ]
          ]
        },
        "expected": [
          null,
          null,
          null,
          1,
          null,
          -1,
          null,
          -1,
          3,
          4
        ]
      }
    ]
  },
  {
    "id": "binary-tree-right-side-view",
    "leetcodeId": 199,
    "title": "Binary Tree Right Side View",
    "slug": "binary-tree-right-side-view",
    "difficulty": "Medium",
    "category": "Trees",
    "companies": [
      "Meta"
    ],
    "description": "Given the root of a binary tree, imagine viewing it from the right side. Return the values of the nodes visible from top to bottom.",
    "exampleTestCases": [
      {
        "input": "root = [1,2,3,null,5,null,4]",
        "output": "[1,3,4]",
        "explanation": "The rightmost visible node at each depth is reported."
      },
      {
        "input": "root = [1,null,3]",
        "output": "[1,3]",
        "explanation": "Only the root and its right child are visible."
      }
    ],
    "specialTestCases": [
      "root = [] -> []. An empty tree has no visible nodes."
    ],
    "constraints": [
      "The number of nodes is in [0,100].",
      "-100 <= Node.val <= 100"
    ],
    "hints": [
      "Think level by level rather than treating the tree as a flat sequence.",
      "At each depth, which node would be visible from the chosen side?"
    ],
    "starterTemplates": {
      "javascript": "function rightSideView(root) {\n  // Write your solution here\n}",
      "typescript": "function rightSideView(root: TreeNode | null): number[] {\n  // Write your solution here\n  return [];\n}",
      "python": "def rightSideView(root: Optional[TreeNode]) -> list[int]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public List<Integer> rightSideView(TreeNode root) {\n        // Write your solution here\n        return new ArrayList<>();\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<int> rightSideView(TreeNode* root) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "root": [
            1,
            2,
            3,
            null,
            5,
            null,
            4
          ]
        },
        "expected": [
          1,
          3,
          4
        ]
      }
    ]
  },
  {
    "id": "number-of-islands",
    "leetcodeId": 200,
    "title": "Number of Islands",
    "slug": "number-of-islands",
    "difficulty": "Medium",
    "category": "Graphs",
    "companies": [
      "Google",
      "Amazon",
      "Meta",
      "Apple",
      "Netflix"
    ],
    "description": "Given an m * n grid of '1' (land) and '0' (water), count islands. Land is connected horizontally or vertically; diagonal contact does not connect cells.",
    "exampleTestCases": [
      {
        "input": "grid = [[\"1\",\"1\",\"1\",\"1\",\"0\"],[\"1\",\"1\",\"0\",\"1\",\"0\"],[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"0\",\"0\",\"0\",\"0\",\"0\"]]",
        "output": "1",
        "explanation": "All land belongs to one connected region."
      },
      {
        "input": "grid = [[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"0\",\"0\",\"1\",\"0\",\"0\"],[\"0\",\"0\",\"0\",\"1\",\"1\"]]",
        "output": "3",
        "explanation": "There are three separate connected land regions."
      }
    ],
    "specialTestCases": [
      "grid = [[\"0\",\"0\"],[\"0\",\"0\"]] -> 0. There is no land."
    ],
    "constraints": [
      "1 <= m,n <= 300",
      "grid[i][j] is '0' or '1'."
    ],
    "hints": [
      "Think of land cells as a connectivity structure.",
      "How can a region already counted be recognised later?"
    ],
    "starterTemplates": {
      "javascript": "function numIslands(grid) {\n  // Write your solution here\n}",
      "typescript": "function numIslands(grid: string[][]): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def numIslands(grid: list[list[str]]) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int numIslands(char[][] grid) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int numIslands(vector<vector<char>>& grid) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "grid": [
            [
              "1",
              "1",
              "1",
              "1",
              "0"
            ],
            [
              "1",
              "1",
              "0",
              "1",
              "0"
            ],
            [
              "1",
              "1",
              "0",
              "0",
              "0"
            ],
            [
              "0",
              "0",
              "0",
              "0",
              "0"
            ]
          ]
        },
        "expected": 1
      },
      {
        "input": {
          "grid": [
            [
              "1",
              "1",
              "0",
              "0",
              "0"
            ],
            [
              "1",
              "1",
              "0",
              "0",
              "0"
            ],
            [
              "0",
              "0",
              "1",
              "0",
              "0"
            ],
            [
              "0",
              "0",
              "0",
              "1",
              "1"
            ]
          ]
        },
        "expected": 3
      }
    ]
  },
  {
    "id": "reverse-linked-list",
    "leetcodeId": 206,
    "title": "Reverse Linked List",
    "slug": "reverse-linked-list",
    "difficulty": "Easy",
    "category": "Linked List",
    "companies": [
      "Apple"
    ],
    "description": "Given the head of a singly linked list, reverse the list and return the new head.",
    "exampleTestCases": [
      {
        "input": "head = [1,2,3,4,5]",
        "output": "[5,4,3,2,1]",
        "explanation": "The links are reversed."
      },
      {
        "input": "head = [1,2]",
        "output": "[2,1]",
        "explanation": "The two nodes exchange order."
      }
    ],
    "specialTestCases": [
      "head = [] -> []. An empty list remains empty."
    ],
    "constraints": [
      "The number of nodes is in [0,5000].",
      "-5000 <= Node.val <= 5000"
    ],
    "hints": [
      "A node's original next reference matters before changing its link.",
      "Consider how the head changes after reversal."
    ],
    "starterTemplates": {
      "javascript": "function reverseList(head) {\n  // Write your solution here\n}",
      "typescript": "function reverseList(head: ListNode | null): ListNode | null {\n  // Write your solution here\n  return null;\n}",
      "python": "def reverseList(head: Optional[ListNode]) -> Optional[ListNode]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public ListNode reverseList(ListNode head) {\n        // Write your solution here\n        return null;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "head": [
            1,
            2,
            3,
            4,
            5
          ]
        },
        "expected": [
          5,
          4,
          3,
          2,
          1
        ]
      },
      {
        "input": {
          "head": [
            1,
            2
          ]
        },
        "expected": [
          2,
          1
        ]
      }
    ]
  },
  {
    "id": "course-schedule",
    "leetcodeId": 207,
    "title": "Course Schedule",
    "slug": "course-schedule",
    "difficulty": "Medium",
    "category": "Graphs",
    "companies": [
      "Amazon",
      "Apple"
    ],
    "description": "There are numCourses courses labelled from 0 to numCourses-1 and prerequisite pairs [a,b], meaning course b must be taken before course a. Return true if all courses can be completed.",
    "exampleTestCases": [
      {
        "input": "numCourses=2, prerequisites=[[1,0]]",
        "output": "true",
        "explanation": "Course 0 can be completed before course 1."
      },
      {
        "input": "numCourses=2, prerequisites=[[1,0],[0,1]]",
        "output": "false",
        "explanation": "The prerequisites form a cycle."
      }
    ],
    "specialTestCases": [
      "numCourses=1, prerequisites=[] -> true. A course with no prerequisites can be completed."
    ],
    "constraints": [
      "1 <= numCourses <= 2000",
      "0 <= prerequisites.length <= 5000",
      "Each pair contains two valid course labels."
    ],
    "hints": [
      "A dependency cycle prevents progress.",
      "Think about how to identify whether a directed dependency structure contains a cycle."
    ],
    "starterTemplates": {
      "javascript": "function canFinish(numCourses, prerequisites) {\n  // Write your solution here\n}",
      "typescript": "function canFinish(numCourses: number, prerequisites: number[][]): boolean {\n  // Write your solution here\n  return true;\n}",
      "python": "def canFinish(numCourses: int, prerequisites: list[list[int]]) -> bool:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public boolean canFinish(int numCourses, int[][] prerequisites) {\n        // Write your solution here\n        return true;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "numCourses": 2,
          "prerequisites": [
            [
              1,
              0
            ]
          ]
        },
        "expected": true
      },
      {
        "input": {
          "numCourses": 2,
          "prerequisites": [
            [
              1,
              0
            ],
            [
              0,
              1
            ]
          ]
        },
        "expected": false
      }
    ]
  },
  {
    "id": "implement-trie-prefix-tree",
    "leetcodeId": 208,
    "title": "Implement Trie (Prefix Tree)",
    "slug": "implement-trie-prefix-tree",
    "difficulty": "Medium",
    "category": "Tries",
    "companies": [
      "Netflix"
    ],
    "description": "Implement a trie supporting insert(word), search(word), and startsWith(prefix). Search checks for a complete stored word; startsWith checks whether any stored word begins with the given prefix.",
    "exampleTestCases": [
      {
        "input": "insert(\"apple\"); search(\"apple\")",
        "output": "true",
        "explanation": "The complete word has been inserted."
      },
      {
        "input": "insert(\"apple\"); startsWith(\"app\")",
        "output": "true",
        "explanation": "The inserted word begins with the prefix."
      }
    ],
    "specialTestCases": [
      "insert(\"apple\"); search(\"app\") -> false unless \"app\" was separately inserted. A stored prefix is not automatically a stored word."
    ],
    "constraints": [
      "1 <= word.length, prefix.length <= 2000",
      "Words contain lowercase English letters.",
      "At most 3 * 10^4 operations."
    ],
    "hints": [
      "A shared prefix should be represented only once in the structure.",
      "The end of a path and the existence of a path answer different queries."
    ],
    "starterTemplates": {
      "javascript": "class Trie {\n  constructor() {}\n  insert(word) {}\n  search(word) {}\n  startsWith(prefix) {}\n}",
      "typescript": "class Trie {\n  constructor() {}\n  insert(word: string): void {}\n  search(word: string): boolean { return false; }\n  startsWith(prefix: string): boolean { return false; }\n}",
      "python": "class Trie:\n    def __init__(self):\n        pass\n    def insert(self, word: str) -> None:\n        pass\n    def search(self, word: str) -> bool:\n        pass\n    def startsWith(self, prefix: str) -> bool:\n        pass",
      "java": "class Trie {\n    public Trie() {}\n    public void insert(String word) {}\n    public boolean search(String word) { return false; }\n    public boolean startsWith(String prefix) { return false; }\n}",
      "cpp": "class Trie {\npublic:\n    Trie() {}\n    void insert(string word) {}\n    bool search(string word) {}\n    bool startsWith(string prefix) {}\n};"
    },
    "testCases": [
      {
        "input": {
          "ops": [
            "Trie",
            "insert",
            "search",
            "search",
            "startsWith",
            "insert",
            "search"
          ],
          "args": [
            [],
            [
              "apple"
            ],
            [
              "apple"
            ],
            [
              "app"
            ],
            [
              "app"
            ],
            [
              "app"
            ],
            [
              "app"
            ]
          ]
        },
        "expected": [
          null,
          null,
          true,
          false,
          true,
          null,
          true
        ]
      }
    ]
  },
  {
    "id": "course-schedule-ii",
    "leetcodeId": 210,
    "title": "Course Schedule II",
    "slug": "course-schedule-ii",
    "difficulty": "Medium",
    "category": "Graphs",
    "companies": [
      "Google",
      "Netflix"
    ],
    "description": "Given numCourses and prerequisite pairs [a,b], return an ordering of courses that allows all courses to be completed. If multiple valid orders exist, return any. If completion is impossible, return an empty array.",
    "exampleTestCases": [
      {
        "input": "numCourses=2, prerequisites=[[1,0]]",
        "output": "[0,1]",
        "explanation": "Course 0 must appear before course 1."
      },
      {
        "input": "numCourses=4, prerequisites=[[1,0],[2,0],[3,1],[3,2]]",
        "output": "[0,1,2,3]",
        "explanation": "This is one valid ordering."
      }
    ],
    "specialTestCases": [
      "numCourses=1, prerequisites=[] -> [0]. A single course can be scheduled."
    ],
    "constraints": [
      "1 <= numCourses <= 2000",
      "0 <= prerequisites.length <= numCourses * (numCourses - 1)",
      "Prerequisite pairs contain valid course labels."
    ],
    "hints": [
      "The answer must respect every directed dependency.",
      "If no valid ordering exists, what structural property would cause that?"
    ],
    "starterTemplates": {
      "javascript": "function findOrder(numCourses, prerequisites) {\n  // Write your solution here\n}",
      "typescript": "function findOrder(numCourses: number, prerequisites: number[][]): number[] {\n  // Write your solution here\n  return [];\n}",
      "python": "def findOrder(numCourses: int, prerequisites: list[list[int]]) -> list[int]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int[] findOrder(int numCourses, int[][] prerequisites) {\n        // Write your solution here\n        return new int[]{};\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "numCourses": 2,
          "prerequisites": [
            [
              1,
              0
            ]
          ]
        },
        "expected": [
          0,
          1
        ]
      },
      {
        "input": {
          "numCourses": 4,
          "prerequisites": [
            [
              1,
              0
            ],
            [
              2,
              0
            ],
            [
              3,
              1
            ],
            [
              3,
              2
            ]
          ]
        },
        "expected": [
          0,
          1,
          2,
          3
        ]
      }
    ]
  },
  {
    "id": "kth-largest-element-in-an-array",
    "leetcodeId": 215,
    "title": "Kth Largest Element in an Array",
    "slug": "kth-largest-element-in-an-array",
    "difficulty": "Medium",
    "category": "Heap / Priority Queue",
    "companies": [
      "Google",
      "Amazon",
      "Meta"
    ],
    "description": "Given an integer array nums and an integer k, return the kth largest element in the sorted order. Duplicates count as separate positions.",
    "exampleTestCases": [
      {
        "input": "nums=[3,2,1,5,6,4], k=2",
        "output": "5",
        "explanation": "The second largest value is 5."
      },
      {
        "input": "nums=[3,2,3,1,2,4,5,5,6], k=4",
        "output": "4",
        "explanation": "The fourth largest position in descending order contains 4."
      }
    ],
    "specialTestCases": [
      "nums=[2,1], k=2 -> 1. The smallest value is the second largest."
    ],
    "constraints": [
      "1 <= k <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4"
    ],
    "hints": [
      "You do not necessarily need the entire array in sorted order.",
      "Consider maintaining only the information needed for the requested rank."
    ],
    "starterTemplates": {
      "javascript": "function findKthLargest(nums, k) {\n  // Write your solution here\n}",
      "typescript": "function findKthLargest(nums: number[], k: number): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def findKthLargest(nums: list[int], k: int) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int findKthLargest(int[] nums, int k) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int findKthLargest(vector<int>& nums, int k) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "nums": [
            3,
            2,
            1,
            5,
            6,
            4
          ],
          "k": 2
        },
        "expected": 5
      },
      {
        "input": {
          "nums": [
            3,
            2,
            3,
            1,
            2,
            4,
            5,
            5,
            6
          ],
          "k": 4
        },
        "expected": 4
      }
    ]
  },
  {
    "id": "basic-calculator-ii",
    "leetcodeId": 227,
    "title": "Basic Calculator II",
    "slug": "basic-calculator-ii",
    "difficulty": "Medium",
    "category": "Stack",
    "companies": [
      "Meta"
    ],
    "description": "Given a string s representing a valid arithmetic expression containing non-negative integers and operators +, -, *, and /, evaluate it. Integer division truncates toward zero.",
    "exampleTestCases": [
      {
        "input": "s = \"3+2*2\"",
        "output": "7",
        "explanation": "Multiplication is evaluated before addition."
      },
      {
        "input": "s = \" 3/2 \"",
        "output": "1",
        "explanation": "Division truncates the fractional part."
      }
    ],
    "specialTestCases": [
      "s = \"14-3/2\" -> 13. The division result is truncated before subtraction."
    ],
    "constraints": [
      "1 <= s.length <= 3 * 10^5",
      "s contains non-negative integers, spaces and + - * / operators.",
      "The expression is valid."
    ],
    "hints": [
      "Operator precedence matters even though the expression is given as a string.",
      "Think about what should happen to a term when the next operator is encountered."
    ],
    "starterTemplates": {
      "javascript": "function calculate(s) {\n  // Write your solution here\n}",
      "typescript": "function calculate(s: string): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def calculate(s: str) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int calculate(String s) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int calculate(string s) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "s": "3+2*2"
        },
        "expected": 7
      },
      {
        "input": {
          "s": " 3/2 "
        },
        "expected": 1
      },
      {
        "input": {
          "s": " 3+5 / 2 "
        },
        "expected": 5
      }
    ]
  },
  {
    "id": "lowest-common-ancestor-of-a-binary-tree",
    "leetcodeId": 236,
    "title": "Lowest Common Ancestor of a Binary Tree",
    "slug": "lowest-common-ancestor-of-a-binary-tree",
    "difficulty": "Medium",
    "category": "Trees",
    "companies": [
      "Meta",
      "Apple"
    ],
    "description": "Given a binary tree and two distinct nodes p and q that exist in the tree, return their lowest common ancestor: the deepest node that has both p and q as descendants, with a node allowed to be a descendant of itself.",
    "exampleTestCases": [
      {
        "input": "root=[3,5,1,6,2,0,8,null,null,7,4], p=5, q=1",
        "output": "3",
        "explanation": "Node 3 is the first shared ancestor."
      },
      {
        "input": "root=[3,5,1,6,2,0,8,null,null,7,4], p=5, q=4",
        "output": "5",
        "explanation": "A node can be an ancestor of itself."
      }
    ],
    "specialTestCases": [
      "root=[1,2], p=1, q=2 -> 1. One target is the ancestor of the other."
    ],
    "constraints": [
      "The number of nodes is in [2,10^5].",
      "All node values are unique.",
      "p and q exist in the tree."
    ],
    "hints": [
      "The answer is about the deepest shared ancestry, not simply the root.",
      "Consider what information a subtree can report about the two target nodes."
    ],
    "starterTemplates": {
      "javascript": "function lowestCommonAncestor(root, p, q) {\n  // Write your solution here\n}",
      "typescript": "function lowestCommonAncestor(root: TreeNode | null, p: TreeNode | null, q: TreeNode | null): TreeNode | null {\n  // Write your solution here\n  return null;\n}",
      "python": "def lowestCommonAncestor(root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n        // Write your solution here\n        return null;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "root": [
            3,
            5,
            1,
            6,
            2,
            0,
            8,
            null,
            null,
            7,
            4
          ],
          "p": 5,
          "q": 1
        },
        "expected": 3
      }
    ]
  },
  {
    "id": "product-of-array-except-self",
    "leetcodeId": 238,
    "title": "Product of Array Except Self",
    "slug": "product-of-array-except-self",
    "difficulty": "Medium",
    "category": "Arrays & Hashing",
    "companies": [
      "Amazon",
      "Apple"
    ],
    "description": "Given an integer array nums, return an array answer where answer[i] is the product of every element of nums except nums[i]. Do not use division, and aim for O(n) time.",
    "exampleTestCases": [
      {
        "input": "nums=[1,2,3,4]",
        "output": "[24,12,8,6]",
        "explanation": "Each output position contains the product of all other values."
      },
      {
        "input": "nums=[-1,1,0,-3,3]",
        "output": "[0,0,9,0,0]",
        "explanation": "The zero affects all positions except its own."
      }
    ],
    "specialTestCases": [
      "nums=[0,0] -> [0,0]. Multiple zeros make every excluded-product result zero."
    ],
    "constraints": [
      "2 <= nums.length <= 10^5",
      "-30 <= nums[i] <= 30",
      "The product of any prefix or suffix fits in a 32-bit integer."
    ],
    "hints": [
      "A result position can be viewed as combining information from its left and right.",
      "The problem explicitly rules out division."
    ],
    "starterTemplates": {
      "javascript": "function productExceptSelf(nums) {\n  // Write your solution here\n}",
      "typescript": "function productExceptSelf(nums: number[]): number[] {\n  // Write your solution here\n  return [];\n}",
      "python": "def productExceptSelf(nums: list[int]) -> list[int]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int[] productExceptSelf(int[] nums) {\n        // Write your solution here\n        return new int[]{};\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<int> productExceptSelf(vector<int>& nums) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "nums": [
            1,
            2,
            3,
            4
          ]
        },
        "expected": [
          24,
          12,
          8,
          6
        ]
      },
      {
        "input": {
          "nums": [
            -1,
            1,
            0,
            -3,
            3
          ]
        },
        "expected": [
          0,
          0,
          9,
          0,
          0
        ]
      }
    ]
  },
  {
    "id": "meeting-rooms-ii",
    "leetcodeId": 253,
    "title": "Meeting Rooms II",
    "slug": "meeting-rooms-ii",
    "difficulty": "Medium",
    "category": "Intervals",
    "companies": [
      "Netflix"
    ],
    "description": "Given an array of meeting time intervals [start,end], return the minimum number of conference rooms required so that all meetings can take place.",
    "exampleTestCases": [
      {
        "input": "intervals=[[0,30],[5,10],[15,20]]",
        "output": "2",
        "explanation": "The first meeting overlaps separately with the other two."
      },
      {
        "input": "intervals=[[7,10],[2,4]]",
        "output": "1",
        "explanation": "The meetings do not overlap."
      }
    ],
    "specialTestCases": [
      "intervals=[] -> 0. No meetings require no rooms."
    ],
    "constraints": [
      "1 <= intervals.length <= 10^4",
      "0 <= start < end <= 10^6"
    ],
    "hints": [
      "The number of simultaneous meetings determines room demand.",
      "Consider what happens when a meeting ends at the same time another begins."
    ],
    "starterTemplates": {
      "javascript": "function minMeetingRooms(intervals) {\n  // Write your solution here\n}",
      "typescript": "function minMeetingRooms(intervals: number[][]): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def minMeetingRooms(intervals: list[list[int]]) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int minMeetingRooms(int[][] intervals) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int minMeetingRooms(vector<vector<int>>& intervals) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "intervals": [
            [
              0,
              30
            ],
            [
              5,
              10
            ],
            [
              15,
              20
            ]
          ]
        },
        "expected": 2
      },
      {
        "input": {
          "intervals": [
            [
              7,
              10
            ],
            [
              2,
              4
            ]
          ]
        },
        "expected": 1
      }
    ]
  },
  {
    "id": "find-median-from-data-stream",
    "leetcodeId": 295,
    "title": "Find Median from Data Stream",
    "slug": "find-median-from-data-stream",
    "difficulty": "Hard",
    "category": "Heap / Priority Queue",
    "companies": [
      "Netflix"
    ],
    "description": "Design a data structure that supports adding integers from a data stream and returning the median of all values seen so far. If the count is even, the median is the average of the two middle values.",
    "exampleTestCases": [
      {
        "input": "addNum(1), addNum(2), findMedian()",
        "output": "1.5",
        "explanation": "The middle values are 1 and 2."
      },
      {
        "input": "addNum(3), findMedian()",
        "output": "2.0",
        "explanation": "The sorted values are [1,2,3]."
      }
    ],
    "specialTestCases": [
      "addNum(5), findMedian() -> 5.0. With one value, that value is the median."
    ],
    "constraints": [
      "-10^5 <= num <= 10^5",
      "There will be at least one element before findMedian is called.",
      "At most 5 * 10^4 calls."
    ],
    "hints": [
      "The data arrives incrementally; repeatedly sorting everything may be wasteful.",
      "Think about maintaining the lower and upper portions of the values."
    ],
    "starterTemplates": {
      "javascript": "class MedianFinder {\n  constructor() {}\n  addNum(num) {}\n  findMedian() {}\n}",
      "typescript": "class MedianFinder {\n  constructor() {}\n  addNum(num: number): void {}\n  findMedian(): number { return 0; }\n}",
      "python": "class MedianFinder:\n    def __init__(self):\n        pass\n    def addNum(self, num: int) -> None:\n        pass\n    def findMedian(self) -> float:\n        pass",
      "java": "class MedianFinder {\n    public MedianFinder() {}\n    public void addNum(int num) {}\n    public double findMedian() { return 0.0; }\n}",
      "cpp": "class MedianFinder {\npublic:\n    MedianFinder() {}\n    void addNum(int num) {}\n    double findMedian() {}\n};"
    },
    "testCases": [
      {
        "input": {
          "ops": [
            "MedianFinder",
            "addNum",
            "addNum",
            "findMedian",
            "addNum",
            "findMedian"
          ],
          "args": [
            [],
            [
              1
            ],
            [
              2
            ],
            [],
            [
              3
            ],
            []
          ]
        },
        "expected": [
          null,
          null,
          null,
          1.5,
          null,
          2
        ]
      }
    ]
  },
  {
    "id": "serialize-and-deserialize-binary-tree",
    "leetcodeId": 297,
    "title": "Serialize and Deserialize Binary Tree",
    "slug": "serialize-and-deserialize-binary-tree",
    "difficulty": "Hard",
    "category": "Trees",
    "companies": [
      "Google",
      "Netflix"
    ],
    "description": "Design algorithms to convert a binary tree into a string and reconstruct the original tree from that string. The reconstructed tree must preserve the original structure and values.",
    "exampleTestCases": [
      {
        "input": "root=[1,2,3,null,null,4,5]",
        "output": "Serialized and reconstructed restores [1,2,3,null,null,4,5]",
        "explanation": "The encoding must preserve missing-child positions."
      },
      {
        "input": "root=[]",
        "output": "[]",
        "explanation": "An empty tree must also be supported."
      }
    ],
    "specialTestCases": [
      "A tree containing only one node must round-trip to the same one-node tree."
    ],
    "constraints": [
      "The number of nodes is in [0,10^4].",
      "-1000 <= Node.val <= 1000"
    ],
    "hints": [
      "The encoding needs enough information to distinguish absent children.",
      "Test whether serializing and then deserializing preserves the exact structure."
    ],
    "starterTemplates": {
      "javascript": "function serialize(root) {}\nfunction deserialize(data) {}",
      "typescript": "function serialize(root: TreeNode | null): string { return ''; }\nfunction deserialize(data: string): TreeNode | null { return null; }",
      "python": "class Codec:\n    def serialize(self, root: 'TreeNode') -> str:\n        pass\n    def deserialize(self, data: str) -> 'TreeNode':\n        pass",
      "java": "public class Codec {\n    public String serialize(TreeNode root) { return \"\"; }\n    public TreeNode deserialize(String data) { return null; }\n}",
      "cpp": "class Codec {\npublic:\n    string serialize(TreeNode* root) {}\n    TreeNode* deserialize(string data) {}\n};"
    },
    "testCases": [
      {
        "input": {
          "root": [
            1,
            2,
            3,
            null,
            null,
            4,
            5
          ]
        },
        "expected": [
          1,
          2,
          3,
          null,
          null,
          4,
          5
        ]
      }
    ]
  },
  {
    "id": "binary-tree-vertical-order-traversal",
    "leetcodeId": 314,
    "title": "Binary Tree Vertical Order Traversal",
    "slug": "binary-tree-vertical-order-traversal",
    "difficulty": "Medium",
    "category": "Trees",
    "companies": [
      "Meta"
    ],
    "description": "Given the root of a binary tree, return its vertical order traversal. Nodes in the same column are listed from top to bottom; if multiple nodes share the same row and column, preserve left-to-right order.",
    "exampleTestCases": [
      {
        "input": "root=[3,9,20,null,null,15,7]",
        "output": "[[9],[3,15],[20],[7]]",
        "explanation": "Nodes are grouped by their horizontal column."
      },
      {
        "input": "root=[3,9,8,4,0,1,7]",
        "output": "[[4],[9],[3,0,1],[8],[7]]",
        "explanation": "Nodes are grouped by column and ordered top-to-bottom."
      }
    ],
    "specialTestCases": [
      "root=[1] -> [[1]]. A single node occupies one column."
    ],
    "constraints": [
      "The number of nodes is in [0,100].",
      "-100 <= Node.val <= 100"
    ],
    "hints": [
      "Each node can be associated with a horizontal coordinate.",
      "The ordering rule matters when multiple nodes share a column."
    ],
    "starterTemplates": {
      "javascript": "function verticalOrder(root) {\n  // Write your solution here\n}",
      "typescript": "function verticalOrder(root: TreeNode | null): number[][] {\n  // Write your solution here\n  return [];\n}",
      "python": "def verticalOrder(root: Optional[TreeNode]) -> list[list[int]]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public List<List<Integer>> verticalOrder(TreeNode root) {\n        // Write your solution here\n        return new ArrayList<>();\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<vector<int>> verticalOrder(TreeNode* root) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "root": [
            3,
            9,
            20,
            null,
            null,
            15,
            7
          ]
        },
        "expected": [
          [
            9
          ],
          [
            3,
            15
          ],
          [
            20
          ],
          [
            7
          ]
        ]
      }
    ]
  },
  {
    "id": "top-k-frequent-elements",
    "leetcodeId": 347,
    "title": "Top K Frequent Elements",
    "slug": "top-k-frequent-elements",
    "difficulty": "Medium",
    "category": "Heap / Priority Queue",
    "companies": [
      "Google",
      "Amazon",
      "Meta",
      "Apple",
      "Netflix"
    ],
    "description": "Given an integer array nums and an integer k, return the k elements that occur most frequently. The answer may be returned in any order.",
    "exampleTestCases": [
      {
        "input": "nums=[1,1,1,2,2,3], k=2",
        "output": "[1,2]",
        "explanation": "1 and 2 have the two highest frequencies."
      },
      {
        "input": "nums=[1], k=1",
        "output": "[1]",
        "explanation": "The only distinct value is selected."
      }
    ],
    "specialTestCases": [
      "nums=[4,4,4,2,2,1], k=1 -> [4]. Only the most frequent value is needed."
    ],
    "constraints": [
      "1 <= nums.length <= 10^5",
      "k is between 1 and the number of distinct elements.",
      "-10^4 <= nums[i] <= 10^4"
    ],
    "hints": [
      "Frequency and numeric value are different properties.",
      "Consider how to select only the highest-frequency k values."
    ],
    "starterTemplates": {
      "javascript": "function topKFrequent(nums, k) {\n  // Write your solution here\n}",
      "typescript": "function topKFrequent(nums: number[], k: number): number[] {\n  // Write your solution here\n  return [];\n}",
      "python": "def topKFrequent(nums: list[int], k: int) -> list[int]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int[] topKFrequent(int[] nums, int k) {\n        // Write your solution here\n        return new int[]{};\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<int> topKFrequent(vector<int>& nums, int k) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "nums": [
            1,
            1,
            1,
            2,
            2,
            3
          ],
          "k": 2
        },
        "expected": [
          1,
          2
        ]
      },
      {
        "input": {
          "nums": [
            1
          ],
          "k": 1
        },
        "expected": [
          1
        ]
      }
    ]
  },
  {
    "id": "random-pick-with-weight",
    "leetcodeId": 528,
    "title": "Random Pick with Weight",
    "slug": "random-pick-with-weight",
    "difficulty": "Medium",
    "category": "Binary Search",
    "companies": [
      "Meta"
    ],
    "description": "You are given a positive integer array w where w[i] is the weight of index i. Implement pickIndex so that index i is returned with probability w[i] divided by the sum of all weights.",
    "exampleTestCases": [
      {
        "input": "w=[1]",
        "output": "0",
        "explanation": "The only index must always be returned."
      },
      {
        "input": "w=[1,3]",
        "output": "Index 0 with probability 1/4; index 1 with probability 3/4.",
        "explanation": "The second index has three times the weight of the first."
      }
    ],
    "specialTestCases": [
      "w=[5,1,1] -> index 0 should be selected with probability 5/7."
    ],
    "constraints": [
      "1 <= w.length <= 10^4",
      "1 <= w[i] <= 10^5",
      "At most 10^4 calls to pickIndex."
    ],
    "hints": [
      "Think of the weights as adjacent ranges on a number line.",
      "A random value can identify which weighted range was selected."
    ],
    "starterTemplates": {
      "javascript": "class Solution {\n  constructor(w) {}\n  pickIndex() {}\n}",
      "typescript": "class Solution {\n  constructor(w: number[]) {}\n  pickIndex(): number { return 0; }\n}",
      "python": "class Solution:\n    def __init__(self, w: list[int]):\n        pass\n    def pickIndex(self) -> int:\n        pass",
      "java": "class Solution {\n    public Solution(int[] w) {}\n    public int pickIndex() { return 0; }\n}",
      "cpp": "class Solution {\npublic:\n    Solution(vector<int>& w) {}\n    int pickIndex() {}\n};"
    },
    "testCases": [
      {
        "input": {
          "w": [
            1
          ]
        },
        "expected": 0
      }
    ]
  },
  {
    "id": "subarray-sum-equals-k",
    "leetcodeId": 560,
    "title": "Subarray Sum Equals K",
    "slug": "subarray-sum-equals-k",
    "difficulty": "Medium",
    "category": "Arrays & Hashing",
    "companies": [
      "Meta"
    ],
    "description": "Given an integer array nums and an integer k, return the total number of continuous subarrays whose elements sum to k.",
    "exampleTestCases": [
      {
        "input": "nums=[1,1,1], k=2",
        "output": "2",
        "explanation": "The subarrays at positions [0,1] and [1,2] sum to 2."
      },
      {
        "input": "nums=[1,2,3], k=3",
        "output": "2",
        "explanation": "The subarrays [1,2] and [3] both qualify."
      }
    ],
    "specialTestCases": [
      "nums=[0,0,0], k=0 -> 6. Every non-empty contiguous range has sum zero."
    ],
    "constraints": [
      "1 <= nums.length <= 2 * 10^4",
      "-1000 <= nums[i] <= 1000",
      "-10^7 <= k <= 10^7"
    ],
    "hints": [
      "A running cumulative total can describe a prefix of the array.",
      "A previous prefix may help determine the sum of a later range."
    ],
    "starterTemplates": {
      "javascript": "function subarraySum(nums, k) {\n  // Write your solution here\n}",
      "typescript": "function subarraySum(nums: number[], k: number): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def subarraySum(nums: list[int], k: int) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int subarraySum(int[] nums, int k) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int subarraySum(vector<int>& nums, int k) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "nums": [
            1,
            1,
            1
          ],
          "k": 2
        },
        "expected": 2
      },
      {
        "input": {
          "nums": [
            1,
            2,
            3
          ],
          "k": 3
        },
        "expected": 2
      }
    ]
  },
  {
    "id": "task-scheduler",
    "leetcodeId": 621,
    "title": "Task Scheduler",
    "slug": "task-scheduler",
    "difficulty": "Medium",
    "category": "Heap / Priority Queue",
    "companies": [
      "Amazon"
    ],
    "description": "Given a list of tasks represented by capital letters and a non-negative cooldown n, find the minimum number of time units needed to execute all tasks. Identical tasks must have at least n intervals between executions; idle intervals are allowed.",
    "exampleTestCases": [
      {
        "input": "tasks=[\"A\",\"A\",\"A\",\"B\",\"B\",\"B\"], n=2",
        "output": "8",
        "explanation": "One valid schedule is A,B,idle,A,B,idle,A,B."
      },
      {
        "input": "tasks=[\"A\",\"A\",\"A\",\"B\",\"B\",\"B\"], n=0",
        "output": "6",
        "explanation": "With no cooldown, all tasks can run consecutively."
      }
    ],
    "specialTestCases": [
      "tasks=[\"A\",\"A\",\"A\"], n=3 -> 7. The repeated task executions require cooldown gaps."
    ],
    "constraints": [
      "1 <= tasks.length <= 10^4",
      "tasks[i] is an uppercase English letter.",
      "0 <= n <= 100"
    ],
    "hints": [
      "The most frequent task can strongly influence the schedule length.",
      "Idle time may be unavoidable even when all task types are considered."
    ],
    "starterTemplates": {
      "javascript": "function leastInterval(tasks, n) {\n  // Write your solution here\n}",
      "typescript": "function leastInterval(tasks: string[], n: number): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def leastInterval(tasks: list[str], n: int) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int leastInterval(char[] tasks, int n) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int leastInterval(vector<char>& tasks, int n) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "tasks": [
            "A",
            "A",
            "A",
            "B",
            "B",
            "B"
          ],
          "n": 2
        },
        "expected": 8
      },
      {
        "input": {
          "tasks": [
            "A",
            "A",
            "A",
            "B",
            "B",
            "B"
          ],
          "n": 0
        },
        "expected": 6
      }
    ]
  },
  {
    "id": "valid-palindrome-ii",
    "leetcodeId": 680,
    "title": "Valid Palindrome II",
    "slug": "valid-palindrome-ii",
    "difficulty": "Easy",
    "category": "Two Pointers",
    "companies": [
      "Meta"
    ],
    "description": "Given a string s, determine whether it can become a palindrome after deleting at most one character.",
    "exampleTestCases": [
      {
        "input": "s = \"aba\"",
        "output": "true",
        "explanation": "It is already a palindrome."
      },
      {
        "input": "s = \"abca\"",
        "output": "true",
        "explanation": "Deleting either 'b' or 'c' makes it a palindrome."
      }
    ],
    "specialTestCases": [
      "s = \"abc\" -> false. One deletion cannot make the remaining string a palindrome."
    ],
    "constraints": [
      "1 <= s.length <= 10^5",
      "s consists of lowercase English letters."
    ],
    "hints": [
      "Compare characters from the two ends until a mismatch appears.",
      "At that point, consider the limited number of deletions allowed."
    ],
    "starterTemplates": {
      "javascript": "function validPalindrome(s) {\n  // Write your solution here\n}",
      "typescript": "function validPalindrome(s: string): boolean {\n  // Write your solution here\n  return false;\n}",
      "python": "def validPalindrome(s: str) -> bool:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public boolean validPalindrome(String s) {\n        // Write your solution here\n        return false;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    bool validPalindrome(string s) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "s": "aba"
        },
        "expected": true
      },
      {
        "input": {
          "s": "abca"
        },
        "expected": true
      },
      {
        "input": {
          "s": "abc"
        },
        "expected": false
      }
    ]
  },
  {
    "id": "daily-temperatures",
    "leetcodeId": 739,
    "title": "Daily Temperatures",
    "slug": "daily-temperatures",
    "difficulty": "Medium",
    "category": "Stack",
    "companies": [
      "Netflix"
    ],
    "description": "Given an array temperatures, return an array answer where answer[i] is the number of days until a warmer temperature. If no future day is warmer, answer[i] is 0.",
    "exampleTestCases": [
      {
        "input": "temperatures=[73,74,75,71,69,72,76,73]",
        "output": "[1,1,4,2,1,1,0,0]",
        "explanation": "Each position records the wait for the next warmer day."
      },
      {
        "input": "temperatures=[30,40,50,60]",
        "output": "[1,1,1,0]",
        "explanation": "Each day except the last is followed immediately by a warmer day."
      }
    ],
    "specialTestCases": [
      "temperatures=[60,60,60] -> [0,0,0]. Equal temperatures are not warmer."
    ],
    "constraints": [
      "1 <= temperatures.length <= 10^5",
      "30 <= temperatures[i] <= 100"
    ],
    "hints": [
      "A future warmer day resolves earlier unresolved days.",
      "Consider whether unresolved indices can be kept in an order that helps."
    ],
    "starterTemplates": {
      "javascript": "function dailyTemperatures(temperatures) {\n  // Write your solution here\n}",
      "typescript": "function dailyTemperatures(temperatures: number[]): number[] {\n  // Write your solution here\n  return [];\n}",
      "python": "def dailyTemperatures(temperatures: list[int]) -> list[int]:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int[] dailyTemperatures(int[] temperatures) {\n        // Write your solution here\n        return new int[]{};\n    }\n}",
      "cpp": "class Solution {\npublic:\n    vector<int> dailyTemperatures(vector<int>& temperatures) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "temperatures": [
            73,
            74,
            75,
            71,
            69,
            72,
            76,
            73
          ]
        },
        "expected": [
          1,
          1,
          4,
          2,
          1,
          1,
          0,
          0
        ]
      },
      {
        "input": {
          "temperatures": [
            30,
            40,
            50,
            60
          ]
        },
        "expected": [
          1,
          1,
          1,
          0
        ]
      }
    ]
  },
  {
    "id": "network-delay-time",
    "leetcodeId": 743,
    "title": "Network Delay Time",
    "slug": "network-delay-time",
    "difficulty": "Medium",
    "category": "Graphs",
    "companies": [
      "Netflix"
    ],
    "description": "You are given directed weighted edges times[i]=[u,v,w], a number of nodes n and a starting node k. Return the time for a signal to reach all nodes, or -1 if some node is unreachable.",
    "exampleTestCases": [
      {
        "input": "times=[[2,1,1],[2,3,1],[3,4,1]], n=4, k=2",
        "output": "2",
        "explanation": "The farthest node receives the signal after 2 time units."
      },
      {
        "input": "times=[[1,2,1]], n=2, k=1",
        "output": "1",
        "explanation": "The only other node is reached after 1 unit."
      }
    ],
    "specialTestCases": [
      "times=[], n=2, k=1 -> -1. The second node cannot be reached."
    ],
    "constraints": [
      "1 <= k <= n <= 100",
      "1 <= times.length <= 6000",
      "1 <= u,v <= n; u != v; 1 <= w <= 100"
    ],
    "hints": [
      "The signal follows directed edges and accumulates travel time.",
      "The answer depends on the slowest among the shortest arrival times."
    ],
    "starterTemplates": {
      "javascript": "function networkDelayTime(times, n, k) {\n  // Write your solution here\n}",
      "typescript": "function networkDelayTime(times: number[][], n: number, k: number): number {\n  // Write your solution here\n  return -1;\n}",
      "python": "def networkDelayTime(times: list[list[int]], n: int, k: int) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int networkDelayTime(int[][] times, int n, int k) {\n        // Write your solution here\n        return -1;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int networkDelayTime(vector<vector<int>>& times, int n, int k) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "times": [
            [
              2,
              1,
              1
            ],
            [
              2,
              3,
              1
            ],
            [
              3,
              4,
              1
            ]
          ],
          "n": 4,
          "k": 2
        },
        "expected": 2
      },
      {
        "input": {
          "times": [
            [
              1,
              2,
              1
            ]
          ],
          "n": 2,
          "k": 1
        },
        "expected": 1
      },
      {
        "input": {
          "times": [
            [
              1,
              2,
              1
            ]
          ],
          "n": 2,
          "k": 2
        },
        "expected": -1
      }
    ]
  },
  {
    "id": "koko-eating-bananas",
    "leetcodeId": 875,
    "title": "Koko Eating Bananas",
    "slug": "koko-eating-bananas",
    "difficulty": "Medium",
    "category": "Binary Search",
    "companies": [
      "Netflix"
    ],
    "description": "Koko has piles of bananas and h hours to eat them. Each hour she chooses one pile and eats k bananas from it, or the remaining bananas if fewer than k remain. Return the minimum integer eating speed k that lets her finish within h hours.",
    "exampleTestCases": [
      {
        "input": "piles=[3,6,7,11], h=8",
        "output": "4",
        "explanation": "At speed 4, the total required time is 8 hours."
      },
      {
        "input": "piles=[30,11,23,4,20], h=5",
        "output": "30",
        "explanation": "She must finish one pile per hour at this deadline."
      }
    ],
    "specialTestCases": [
      "piles=[312884470], h=312884469 -> 2. A large pile can require a speed above 1."
    ],
    "constraints": [
      "1 <= piles.length <= 10^4",
      "piles.length <= h <= 10^9",
      "1 <= piles[i] <= 10^9"
    ],
    "hints": [
      "If a speed works, any faster speed also works.",
      "The answer lies within a bounded range of possible speeds."
    ],
    "starterTemplates": {
      "javascript": "function minEatingSpeed(piles, h) {\n  // Write your solution here\n}",
      "typescript": "function minEatingSpeed(piles: number[], h: number): number {\n  // Write your solution here\n  return 0;\n}",
      "python": "def minEatingSpeed(piles: list[int], h: int) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int minEatingSpeed(int[] piles, int h) {\n        // Write your solution here\n        return 0;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int minEatingSpeed(vector<int>& piles, int h) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "piles": [
            3,
            6,
            7,
            11
          ],
          "h": 8
        },
        "expected": 4
      },
      {
        "input": {
          "piles": [
            30,
            11,
            23,
            4,
            20
          ],
          "h": 5
        },
        "expected": 30
      }
    ]
  },
  {
    "id": "rotting-oranges",
    "leetcodeId": 994,
    "title": "Rotting Oranges",
    "slug": "rotting-oranges",
    "difficulty": "Medium",
    "category": "Graphs",
    "companies": [
      "Amazon"
    ],
    "description": "Given a grid where 0 is empty, 1 is a fresh orange and 2 is a rotten orange, return the minimum minutes until no fresh orange remains. Each minute, rotten oranges infect adjacent fresh oranges horizontally or vertically. Return -1 if some fresh orange can never rot.",
    "exampleTestCases": [
      {
        "input": "grid=[[2,1,1],[1,1,0],[0,1,1]]",
        "output": "4",
        "explanation": "Rotting spreads outward one layer per minute."
      },
      {
        "input": "grid=[[2,1,1],[0,1,1],[1,0,1]]",
        "output": "-1",
        "explanation": "At least one fresh orange is isolated from all rotten oranges."
      }
    ],
    "specialTestCases": [
      "grid=[[0,2]] -> 0. There are no fresh oranges to wait for."
    ],
    "constraints": [
      "1 <= rows, cols <= 10",
      "grid[i][j] is 0, 1 or 2."
    ],
    "hints": [
      "Several initially rotten cells can spread at the same time.",
      "The number of minutes is tied to the farthest infection wave."
    ],
    "starterTemplates": {
      "javascript": "function orangesRotting(grid) {\n  // Write your solution here\n}",
      "typescript": "function orangesRotting(grid: number[][]): number {\n  // Write your solution here\n  return -1;\n}",
      "python": "def orangesRotting(grid: list[list[int]]) -> int:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public int orangesRotting(int[][] grid) {\n        // Write your solution here\n        return -1;\n    }\n}",
      "cpp": "class Solution {\npublic:\n    int orangesRotting(vector<vector<int>>& grid) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "grid": [
            [
              2,
              1,
              1
            ],
            [
              1,
              1,
              0
            ],
            [
              0,
              1,
              1
            ]
          ]
        },
        "expected": 4
      },
      {
        "input": {
          "grid": [
            [
              2,
              1,
              1
            ],
            [
              0,
              1,
              1
            ],
            [
              1,
              0,
              1
            ]
          ]
        },
        "expected": -1
      },
      {
        "input": {
          "grid": [
            [
              0,
              2
            ]
          ]
        },
        "expected": 0
      }
    ]
  },
  {
    "id": "minimum-remove-to-make-valid-parentheses",
    "leetcodeId": 1249,
    "title": "Minimum Remove to Make Valid Parentheses",
    "slug": "minimum-remove-to-make-valid-parentheses",
    "difficulty": "Medium",
    "category": "Stack",
    "companies": [
      "Meta"
    ],
    "description": "Given a string s containing lowercase letters and parentheses, remove the minimum number of parentheses so that the resulting string is valid. Return any valid result.",
    "exampleTestCases": [
      {
        "input": "s = \"lee(t(c)o)de)\"",
        "output": "\"lee(t(c)o)de\"",
        "explanation": "One unmatched closing parenthesis is removed."
      },
      {
        "input": "s = \"a)b(c)d\"",
        "output": "\"ab(c)d\"",
        "explanation": "The extra closing parenthesis is removed."
      }
    ],
    "specialTestCases": [
      "s = \"))((\" -> \"\". All parentheses must be removed to obtain a valid string."
    ],
    "constraints": [
      "1 <= s.length <= 10^5",
      "s[i] is a lowercase English letter or '(' or ')'."
    ],
    "hints": [
      "A closing bracket cannot be matched with an opening bracket that appears later.",
      "The goal is minimum removal, not minimum rearrangement."
    ],
    "starterTemplates": {
      "javascript": "function minRemoveToMakeValid(s) {\n  // Write your solution here\n}",
      "typescript": "function minRemoveToMakeValid(s: string): string {\n  // Write your solution here\n  return '';\n}",
      "python": "def minRemoveToMakeValid(s: str) -> str:\n    # Write your solution here\n    pass",
      "java": "class Solution {\n    public String minRemoveToMakeValid(String s) {\n        // Write your solution here\n        return \"\";\n    }\n}",
      "cpp": "class Solution {\npublic:\n    string minRemoveToMakeValid(string s) {\n        // Write your solution here\n    }\n};"
    },
    "testCases": [
      {
        "input": {
          "s": "lee(t(c)o)de)"
        },
        "expected": "lee(t(c)o)de"
      },
      {
        "input": {
          "s": "a)b(c)d"
        },
        "expected": "ab(c)d"
      },
      {
        "input": {
          "s": "))(("
        },
        "expected": ""
      }
    ]
  }
];
