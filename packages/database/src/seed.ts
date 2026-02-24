import { db, problems } from './index';

const sampleProblems = [
  {
    title: 'Two Sum',
    slug: 'two-sum',
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    difficulty: 'easy' as const,
    tags: ['Array', 'Hash Table'],
    constraints: '2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9\nOnly one valid answer exists.',
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
      },
    ],
    starterCode: {
      javascript: 'function twoSum(nums, target) {\n  // Your code here\n}',
      python: 'def two_sum(nums, target):\n    # Your code here\n    pass',
      java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n    }\n}',
    },
    testCases: [
      { input: '[2,7,11,15], 9', output: '[0,1]' },
      { input: '[3,2,4], 6', output: '[1,2]' },
      { input: '[3,3], 6', output: '[0,1]' },
    ],
    hints: [
      'Try using a hash map to store values you have seen.',
      'For each number, check if target - number exists in the hash map.',
    ],
    acceptanceRate: 49,
  },
  {
    title: 'Reverse Linked List',
    slug: 'reverse-linked-list',
    description: `Given the head of a singly linked list, reverse the list, and return the reversed list.`,
    difficulty: 'easy' as const,
    tags: ['Linked List', 'Recursion'],
    constraints: 'The number of nodes in the list is the range [0, 5000].\n-5000 <= Node.val <= 5000',
    examples: [
      {
        input: 'head = [1,2,3,4,5]',
        output: '[5,4,3,2,1]',
      },
      {
        input: 'head = [1,2]',
        output: '[2,1]',
      },
    ],
    starterCode: {
      javascript: 'function reverseList(head) {\n  // Your code here\n}',
      python: 'def reverse_list(head):\n    # Your code here\n    pass',
      java: 'class Solution {\n    public ListNode reverseList(ListNode head) {\n        // Your code here\n    }\n}',
    },
    testCases: [
      { input: '[1,2,3,4,5]', output: '[5,4,3,2,1]' },
      { input: '[1,2]', output: '[2,1]' },
      { input: '[]', output: '[]' },
    ],
    hints: [
      'You can solve this iteratively or recursively.',
      'Think about what you need to keep track of while reversing.',
    ],
    acceptanceRate: 72,
  },
  {
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: 'easy' as const,
    tags: ['String', 'Stack'],
    constraints: '1 <= s.length <= 10^4\ns consists of parentheses only \'()[]{}\'.',
    examples: [
      {
        input: 's = "()"',
        output: 'true',
      },
      {
        input: 's = "()[]{}"',
        output: 'true',
      },
      {
        input: 's = "(]"',
        output: 'false',
      },
    ],
    starterCode: {
      javascript: 'function isValid(s) {\n  // Your code here\n}',
      python: 'def is_valid(s):\n    # Your code here\n    pass',
      java: 'class Solution {\n    public boolean isValid(String s) {\n        // Your code here\n    }\n}',
    },
    testCases: [
      { input: '"()"', output: 'true' },
      { input: '"()[]{}"', output: 'true' },
      { input: '"(]"', output: 'false' },
    ],
    hints: [
      'Use a stack data structure.',
      'When you encounter an opening bracket, push it to the stack.',
      'When you encounter a closing bracket, check if it matches the top of the stack.',
    ],
    acceptanceRate: 40,
  },
  {
    title: 'Merge Two Sorted Lists',
    slug: 'merge-two-sorted-lists',
    description: `You are given the heads of two sorted linked lists list1 and list2.

Merge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.

Return the head of the merged linked list.`,
    difficulty: 'easy' as const,
    tags: ['Linked List', 'Recursion'],
    constraints: 'The number of nodes in both lists is in the range [0, 50].\n-100 <= Node.val <= 100\nBoth list1 and list2 are sorted in non-decreasing order.',
    examples: [
      {
        input: 'list1 = [1,2,4], list2 = [1,3,4]',
        output: '[1,1,2,3,4,4]',
      },
      {
        input: 'list1 = [], list2 = []',
        output: '[]',
      },
    ],
    starterCode: {
      javascript: 'function mergeTwoLists(list1, list2) {\n  // Your code here\n}',
      python: 'def merge_two_lists(list1, list2):\n    # Your code here\n    pass',
      java: 'class Solution {\n    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {\n        // Your code here\n    }\n}',
    },
    testCases: [
      { input: '[1,2,4], [1,3,4]', output: '[1,1,2,3,4,4]' },
      { input: '[], []', output: '[]' },
      { input: '[], [0]', output: '[0]' },
    ],
    hints: [
      'Create a dummy node to simplify edge cases.',
      'Compare values from both lists and attach the smaller one.',
    ],
    acceptanceRate: 61,
  },
  {
    title: 'Binary Tree Inorder Traversal',
    slug: 'binary-tree-inorder-traversal',
    description: `Given the root of a binary tree, return the inorder traversal of its nodes' values.`,
    difficulty: 'medium' as const,
    tags: ['Tree', 'Depth-First Search', 'Binary Tree'],
    constraints: 'The number of nodes in the tree is in the range [0, 100].\n-100 <= Node.val <= 100',
    examples: [
      {
        input: 'root = [1,null,2,3]',
        output: '[1,3,2]',
      },
      {
        input: 'root = []',
        output: '[]',
      },
    ],
    starterCode: {
      javascript: 'function inorderTraversal(root) {\n  // Your code here\n}',
      python: 'def inorder_traversal(root):\n    # Your code here\n    pass',
      java: 'class Solution {\n    public List<Integer> inorderTraversal(TreeNode root) {\n        // Your code here\n    }\n}',
    },
    testCases: [
      { input: '[1,null,2,3]', output: '[1,3,2]' },
      { input: '[]', output: '[]' },
      { input: '[1]', output: '[1]' },
    ],
    hints: [
      'Can you solve it both recursively and iteratively?',
      'For iterative approach, use a stack.',
    ],
    acceptanceRate: 74,
  },
];

async function seed() {
  console.log('Seeding problems...');
  
  for (const problem of sampleProblems) {
    try {
      await db.insert(problems).values(problem);
      console.log(`✓ Added problem: ${problem.title}`);
    } catch (error: any) {
      console.error(`✗ Failed to add ${problem.title}:`, error.message);
    }
  }
  
  console.log('Seeding complete!');
  process.exit(0);
}

seed();
