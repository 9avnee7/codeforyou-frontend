export const LOCAL_QUIZ = [
  {
    question: "What is the average lookup time for a key in a hash map?",
    correct: "O(1)",
    choices: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
  },
  {
    question: "Binary search requires the input to be what?",
    correct: "Sorted",
    choices: ["Sorted", "Hashed", "Linked", "Random"],
  },
  {
    question: "Which HTTP method is defined as idempotent and safe?",
    correct: "GET",
    choices: ["GET", "POST", "PATCH", "CONNECT"],
  },
  {
    question: "In JavaScript, what does a closure capture?",
    correct: "Variables from its outer scope",
    choices: ["Variables from its outer scope", "Only global variables", "The call stack only", "The event loop queue"],
  },
  {
    question: "What does a SQL INNER JOIN return?",
    correct: "Rows that match in both tables",
    choices: ["Rows that match in both tables", "All rows from the left table", "All rows from both tables", "Only unmatched rows"],
  },
  {
    question: "Which structure processes items first-in, first-out?",
    correct: "Queue",
    choices: ["Queue", "Stack", "Heap", "Trie"],
  },
  {
    question: "What is the time complexity of binary search on a sorted array?",
    correct: "O(log n)",
    choices: ["O(log n)", "O(n)", "O(1)", "O(n²)"],
  },
  {
    question: "In Git, which command records a snapshot of staged changes?",
    correct: "commit",
    choices: ["commit", "clone", "fetch", "status"],
  },
  {
    question: "What does CAP theorem say a distributed store cannot fully guarantee at once?",
    correct: "Consistency, availability, and partition tolerance",
    choices: [
      "Consistency, availability, and partition tolerance",
      "Caching, auth, and pagination",
      "CPU, RAM, and disk",
      "Create, update, and delete",
    ],
  },
  {
    question: "Which isolation level prevents dirty reads but still allows non-repeatable reads?",
    correct: "Read committed",
    choices: ["Read committed", "Read uncommitted", "Serializable", "Snapshot only"],
  },
  {
    question: "What is a race condition?",
    correct: "Outcome depends on timing of concurrent operations",
    choices: [
      "Outcome depends on timing of concurrent operations",
      "A function that always returns early",
      "A sorted array that is searched twice",
      "A CSS animation that loops",
    ],
  },
  {
    question: "Which traversal visits a binary tree level by level?",
    correct: "Breadth-first search",
    choices: ["Breadth-first search", "In-order DFS", "Post-order DFS", "Pre-order DFS"],
  },
];

export const BATTLE_BANK = [
  {
    prompt: "What does this print?",
    code: "console.log(typeof null);",
    correct: '"object"',
    choices: ['"object"', '"null"', '"undefined"', '"boolean"'],
  },
  {
    prompt: "What is the result?",
    code: 'console.log("5" + 1);',
    correct: '"51"',
    choices: ['"51"', "6", "NaN", '"6"'],
  },
  {
    prompt: "What is the result?",
    code: 'console.log("5" - 1);',
    correct: "4",
    choices: ["4", '"4"', '"51"', "NaN"],
  },
  {
    prompt: "What does this print?",
    code: "console.log([1, 2, 3].map((n) => n * 2)[1]);",
    correct: "4",
    choices: ["4", "2", "6", "[2, 4, 6]"],
  },
  {
    prompt: "What does this print?",
    code: 'console.log(Boolean("false"));',
    correct: "true",
    choices: ["true", "false", "undefined", "Error"],
  },
  {
    prompt: "What is the output?",
    code: "console.log([...'hi'].join('-'));",
    correct: '"h-i"',
    choices: ['"h-i"', '"hi"', '["h","i"]', "Error"],
  },
  {
    prompt: "What does this print?",
    code: "console.log(0.1 + 0.2 === 0.3);",
    correct: "false",
    choices: ["false", "true", "undefined", "NaN"],
  },
  {
    prompt: "What is returned?",
    code: "console.log(Math.max());",
    correct: "-Infinity",
    choices: ["-Infinity", "0", "Infinity", "undefined"],
  },
  {
    prompt: "What does this print?",
    code: "const a = [1, 2];\nconst b = a;\nb.push(3);\nconsole.log(a.length);",
    correct: "3",
    choices: ["3", "2", "1", "Error"],
  },
  {
    prompt: "What is the value of x?",
    code: "let x = 1;\n{\n  let x = 2;\n}\nconsole.log(x);",
    correct: "1",
    choices: ["1", "2", "undefined", "Error"],
  },
  {
    prompt: "What does this print?",
    code: "console.log([1, 2, 3].filter(Boolean).length);",
    correct: "3",
    choices: ["3", "0", "2", "undefined"],
  },
  {
    prompt: "What does this print?",
    code: "console.log(!![]);",
    correct: "true",
    choices: ["true", "false", "[]", "undefined"],
  },
];

export const PREDICT_BANK = [
  ...BATTLE_BANK,
  {
    prompt: "What does this print?",
    code: "console.log([1, 2, 3].reduce((sum, n) => sum + n, 0));",
    correct: "6",
    choices: ["6", "5", "123", "[1, 2, 3]"],
  },
  {
    prompt: "What is the output?",
    code: 'console.log("abc".slice(1));',
    correct: '"bc"',
    choices: ['"bc"', '"ab"', '"abc"', '"a"'],
  },
  {
    prompt: "What does this print?",
    code: "const nums = [3, 1, 2];\nnums.sort();\nconsole.log(nums[0]);",
    correct: "1",
    choices: ["1", "3", "2", "undefined"],
  },
  {
    prompt: "What does this print?",
    code: "console.log(Number.isNaN(NaN));",
    correct: "true",
    choices: ["true", "false", "NaN", "Error"],
  },
];

export const BUG_BANK = [
  {
    prompt: "This should return the last item. Which line is the bug?",
    lines: [
      "function last(items) {",
      "  return items[items.length];",
      "}",
    ],
    bug: 1,
    explain: "The last index is items.length - 1.",
  },
  {
    prompt: "This should sum an array. Which line is the bug?",
    lines: [
      "function sum(nums) {",
      "  let total = 0;",
      "  for (let i = 0; i <= nums.length; i += 1) {",
      "    total += nums[i];",
      "  }",
      "  return total;",
      "}",
    ],
    bug: 2,
    explain: "The loop should stop before i === nums.length.",
  },
  {
    prompt: "This should copy an array before sorting. Which line is the bug?",
    lines: [
      "function ranked(scores) {",
      "  return scores.sort((a, b) => b - a);",
      "}",
    ],
    bug: 1,
    explain: "sort mutates the original array. Copy it first.",
  },
  {
    prompt: "This should wait for the fetch. Which line is the bug?",
    lines: [
      "async function load() {",
      "  const res = fetch('/api/user');",
      "  return res.json();",
      "}",
    ],
    bug: 1,
    explain: "fetch returns a promise. Await it before calling json().",
  },
  {
    prompt: "This should count even numbers. Which line is the bug?",
    lines: [
      "function evens(nums) {",
      "  return nums.filter((n) => n % 2 === 1).length;",
      "}",
    ],
    bug: 1,
    explain: "Even numbers have remainder 0, not 1.",
  },
  {
    prompt: "This should default a missing name. Which line is the bug?",
    lines: [
      "function label(user) {",
      "  return user.name || 'Guest';",
      "  user.name = 'Guest';",
      "}",
    ],
    bug: 2,
    explain: "The assignment is unreachable after return.",
  },
  {
    prompt: "This should compare object identity. Which line is the bug?",
    lines: [
      "function same(a, b) {",
      "  return a == b;",
      "}",
    ],
    bug: 1,
    explain: "== coerces values. Use === for a strict check.",
  },
  {
    prompt: "This should stop after the first match. Which line is the bug?",
    lines: [
      "function firstEven(nums) {",
      "  nums.forEach((n) => {",
      "    if (n % 2 === 0) return n;",
      "  });",
      "}",
    ],
    bug: 2,
    explain: "return inside forEach does not return from firstEven.",
  },
];

export const SPEED_LINES = [
  "const total = nums.reduce((sum, n) => sum + n, 0);",
  "if (!user) return res.status(401).json({ error: 'auth' });",
  "const unique = [...new Set(items)];",
  "await Promise.all(tasks.map((task) => task()));",
  "export default function rank(a, b) { return b - a; }",
  "for (const [key, value] of Object.entries(map)) {",
  "queue.push(node.left); queue.push(node.right);",
  "return left <= right ? mid : -1;",
];

export const DAILY_OUTPUT = PREDICT_BANK;
export const DAILY_BUGS = BUG_BANK;
