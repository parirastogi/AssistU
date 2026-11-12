import { DsaProblemPublic } from '../types/dsa';

export const CLIENT_FALLBACK_PROBLEMS: DsaProblemPublic[] = [
  {
    id: 'be691103-3fa1-45f7-a671-771e6ccb3186',
    title: 'Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    topic: 'Arrays',
    subtopic: 'Hash Map',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to \`target\`*.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

Can you communicate an algorithm that solves this in **O(n)** time and **O(n)** extra space using a hash table?`,
    inputFormat: 'An array of integers `nums` and an integer `target`.',
    outputFormat: 'Return two indices `[i, j]` such that `nums[i] + nums[j] == target`.',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists'
    ],
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
        explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].'
      },
      {
        input: 'nums = [3,3], target = 6',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 6, we return [0, 1].'
      }
    ],
    starterCode: {
      cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Implement one-pass hash map
        
    }
};`,
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Implement one-pass hash map
        return new int[]{};
    }
}`,
      python: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # Implement one-pass hash map
        pass`,
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
    // Implement one-pass hash map
};`
    },
    supportedLanguages: ['cpp', 'java', 'python', 'javascript'],
    estimatedTimeMinutes: 30,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '8c8178ec-a19f-46f0-b876-4ab3de8ae734',
    title: 'Majority Element',
    slug: 'majority-element',
    difficulty: 'Easy',
    topic: 'Arrays',
    subtopic: 'Boyer-Moore Voting',
    description: `Given an array \`nums\` of size \`n\`, return *the majority element*.

The majority element is the element that appears more than \`⌊n / 2⌋\` times. You may assume that the majority element always exists in the array.

Follow-up: Could you solve the problem in linear time and in \`O(1)\` space?`,
    inputFormat: 'An array of integers `nums`.',
    outputFormat: 'Return the majority integer value.',
    constraints: [
      'n == nums.length',
      '1 <= n <= 5 * 10^4',
      '-10^9 <= nums[i] <= 10^9'
    ],
    examples: [
      {
        input: 'nums = [3,2,3]',
        output: '3',
        explanation: '3 appears 2 times, which is > 3/2.'
      },
      {
        input: 'nums = [2,2,1,1,1,2,2]',
        output: '2',
        explanation: '2 appears 4 times, which is > 7/2.'
      }
    ],
    starterCode: {
      cpp: `class Solution {
public:
    int majorityElement(vector<int>& nums) {
        // Boyer-Moore Voting Algorithm
        
    }
};`,
      java: `class Solution {
    public int majorityElement(int[] nums) {
        return 0;
    }
}`,
      python: `class Solution:
    def majorityElement(self, nums: List[int]) -> int:
        pass`,
      javascript: `var majorityElement = function(nums) {
    
};`
    },
    supportedLanguages: ['cpp', 'java', 'python', 'javascript'],
    estimatedTimeMinutes: 25,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'dsa_kadane_max_subarray',
    title: "Kadane's Algorithm (Maximum Subarray)",
    slug: 'maximum-subarray',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    subtopic: "Kadane's Algorithm",
    description: `Given an integer array \`nums\`, find the subarray with the largest sum, and return *its sum*.`,
    inputFormat: 'An array of integers `nums`.',
    outputFormat: 'Return the maximum contiguous subarray sum.',
    constraints: [
      '1 <= nums.length <= 10^5',
      '-10^4 <= nums[i] <= 10^4'
    ],
    examples: [
      {
        input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]',
        output: '6',
        explanation: 'The subarray [4,-1,2,1] has the largest sum 6.'
      },
      {
        input: 'nums = [1]',
        output: '1',
        explanation: 'The subarray [1] has the largest sum 1.'
      }
    ],
    starterCode: {
      cpp: `class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        // Kadane's Algorithm
        
    }
};`,
      java: `class Solution {
    public int maxSubArray(int[] nums) {
        return 0;
    }
}`,
      python: `class Solution:
    def maxSubArray(self, nums: List[int]) -> int:
        pass`,
      javascript: `var maxSubArray = function(nums) {
    
};`
    },
    supportedLanguages: ['cpp', 'java', 'python', 'javascript'],
    estimatedTimeMinutes: 30,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'dsa_valid_parentheses',
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    difficulty: 'Easy',
    topic: 'Stack',
    subtopic: 'Bracket Matching',
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.`,
    inputFormat: 'A string `s` consisting of parentheses only.',
    outputFormat: 'Return `true` if string is valid, `false` otherwise.',
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only "()[]{}"'
    ],
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' }
    ],
    starterCode: {
      cpp: `class Solution {
public:
    bool isValid(string s) {
        // Stack matching
        
    }
};`,
      java: `class Solution {
    public boolean isValid(String s) {
        return false;
    }
}`,
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        pass`,
      javascript: `var isValid = function(s) {
    
};`
    },
    supportedLanguages: ['cpp', 'java', 'python', 'javascript'],
    estimatedTimeMinutes: 20,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];
