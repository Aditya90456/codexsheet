// Builds a separate Love Babbar 450 catalog from a public question index.
// It never edits the existing /problems catalog or its saved progress IDs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sourceUrl = "https://raw.githubusercontent.com/DeepF02/DSA-450/main/README.md";
const response = await fetch(sourceUrl);
if (!response.ok) throw new Error(`Could not load DSA 450 source: HTTP ${response.status}`);
const markdown = await response.text();

const topicNames = new Map([
  ["Arrays", "Arrays"], ["Matrix", "Matrix"], ["Strings", "Strings"],
  ["Searching and Sorting", "Searching & Sorting"], ["Searching & Sorting", "Searching & Sorting"],
  ["Linked Lists", "Linked Lists"], ["Binary Trees", "Binary Trees"],
  ["Binary Search Trees", "Binary Search Trees"], ["Greedy", "Greedy"],
  ["BackTracking", "Backtracking"], ["Stacks & Queues", "Stacks & Queues"], ["Stacks and Queues", "Stacks & Queues"],
  ["Heap", "Heap"], ["Graphs", "Graphs"], ["Trie", "Trie"],
  ["Dynamic Programming", "Dynamic Programming"], ["Bit Manipulation", "Bit Manipulation"],
]);
const topicKey = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
const canonicalTopic = new Map([...topicNames].map(([name, canonical]) => [topicKey(name), canonical]));

const patternNames = [
  "Arrays & Hashing", "Two Pointers", "Sliding Window", "Prefix Sum", "Intervals",
  "Binary Search", "Sorting", "Matrix Traversal", "String Matching", "String Processing",
  "Linked List Pointers", "Stack & Queue", "Tree DFS", "Tree BFS", "BST Operations",
  "Heap / Priority Queue", "Graph Traversal", "Shortest Path", "Topological Sort",
  "Backtracking", "Greedy", "Dynamic Programming", "Trie", "Bit Manipulation", "Math & Number Theory",
  "Disjoint Set Union", "Segment Tree",
];

function patternFor(topic, title) {
  topic = topic.toLowerCase();
  const t = title.toLowerCase();
  if (/bit manipulation/.test(topic)) return "Bit Manipulation";
  if (/dynamic programming/.test(topic)) return "Dynamic Programming";
  if (/trie/.test(topic)) return "Trie";
  if (/backtracking/.test(topic)) return "Backtracking";
  if (/greedy/.test(topic)) return "Greedy";
  if (/binary search trees/.test(topic)) return "BST Operations";
  if (/binary trees/.test(topic)) return /level order|view of|zig.?zag|diagonal traversal/.test(t) ? "Tree BFS" : "Tree DFS";
  if (/linked lists/.test(topic)) return /k sorted|merge k|merge “?k|priority|heap/.test(t) ? "Heap / Priority Queue" : "Linked List Pointers";
  if (/stacks & queues/.test(topic)) return /next (greater|smaller)|nearest|histogram/.test(t) ? "Stack & Queue" : "Stack & Queue";
  if (/heap/.test(topic)) return "Heap / Priority Queue";
  if (/graphs/.test(topic)) {
    if (/dijkstra|bellman|floyd|cheapest flight|shortest|minimum step/.test(t)) return "Shortest Path";
    if (/topological|directed acyclic|finish all tasks|dependencies|alien/.test(t)) return "Topological Sort";
    if (/n.?queen|colour|color|permutation|tug of war|path of more than/.test(t)) return "Backtracking";
    return "Graph Traversal";
  }
  if (/matrix/.test(topic)) {
    if (/search|median|kth smallest|sorted/.test(t)) return "Binary Search";
    if (/path|island|flood|word in|safe route/.test(t)) return "Graph Traversal";
    return "Matrix Traversal";
  }
  if (/strings/.test(topic)) {
    if (/kmp|rabin|boyer|pattern searching|matching/.test(t)) return "String Matching";
    if (/window|substring|smallest window/.test(t)) return "Sliding Window";
    if (/parenthes|bracket/.test(t)) return "Stack & Queue";
    if (/subsequence|edit distance|word wrap|word break/.test(t)) return "Dynamic Programming";
    if (/permutation|sentences|valid ip/.test(t)) return "Backtracking";
    if (/duplicate|anagram|repeated|isomorphic/.test(t)) return "Arrays & Hashing";
    return "String Processing";
  }
  if (/searching & sorting/.test(topic)) {
    if (/search|kth|k-th|sqrt|square root|allocation|aggressive cows|partition problem|trailing zero/.test(t)) return "Binary Search";
    if (/sort|merge|inversion/.test(t)) return "Sorting";
    if (/pair|triplet|four elements|two arrays/.test(t)) return "Two Pointers";
    if (/subarray|sum equal to 0|product array/.test(t)) return "Prefix Sum";
    return "Arrays & Hashing";
  }
  if (/arrays/.test(topic)) {
    if (/interval|merge intervals/.test(t)) return "Intervals";
    if (/subarray|contiguous|window/.test(t)) return /smallest subarray|size “?k|size k/.test(t) ? "Sliding Window" : "Prefix Sum";
    if (/pair|triplet|sorted arrays|median of 2 sorted|three way|sum to a given/.test(t)) return "Two Pointers";
    if (/jump|profit|stock|maximum difference|alternating/.test(t)) return "Greedy";
    if (/kth|k" max|k" min|sorted/.test(t)) return "Binary Search";
    return "Arrays & Hashing";
  }
  return "Arrays & Hashing";
}

const rows = [];
let currentTopic = "";
const sectionNames = [];
for (const line of markdown.split(/\r?\n/)) {
  const heading = line.match(/^##\s+(.+?)\s*$/);
  if (heading) {
    sectionNames.push(heading[1].trim());
    currentTopic = canonicalTopic.get(topicKey(heading[1].trim())) ?? "";
    continue;
  }
  if (!currentTopic || !line.startsWith("|")) continue;
  const cells = line.split("|").map((cell) => cell.trim());
  if (cells.length < 4 || /^(?:Topic|[-: ]+)$/.test(cells[1]) || /^(?:Problem|[-: ]+)$/.test(cells[2])) continue;
  let title = cells[2].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/<[^>]+>/g, "").replace(/`/g, "").replace(/\s+/g, " ").trim();
  if (!title || /^[-: ]+$/.test(title)) continue;
  rows.push({ title, sourceTopic: currentTopic, pattern: patternFor(currentTopic, title) });
}

if (rows.length !== 448) throw new Error(`Expected 448 questions in this public source copy, found ${rows.length}; headings: ${sectionNames.join(" | ")}`);
// The public list copy has 448 rows, despite its 450 label. Add two clearly tagged
// foundation drills so the requested sheet has 450 entries without duplicating questions.
rows.push(
  { title: "Disjoint Set Union (Union-Find)", sourceTopic: "Advanced Structures", pattern: "Disjoint Set Union", supplemental: true },
  { title: "Segment Tree: Range Sum Query", sourceTopic: "Advanced Structures", pattern: "Segment Tree", supplemental: true },
);
const data = `// Source list: ${sourceUrl}\n// Generated by scripts/build-dsa-450.mjs. Pattern tags are CodexSheet study classifications.\n// The public copy contains 448 rows; two supplemental foundation drills bring this catalog to 450.\nexport type Dsa450Problem = { number: number; title: string; sourceTopic: string; pattern: string; link: string; supplemental?: boolean };\n\nexport const dsa450Patterns = ${JSON.stringify(patternNames, null, 2)} as const;\nexport const dsa450Topics = ${JSON.stringify([...new Set(rows.map((row) => row.sourceTopic))], null, 2)} as const;\nexport const dsa450Source = ${JSON.stringify(sourceUrl)};\n\nconst rows: Array<Omit<Dsa450Problem, "number" | "link">> = ${JSON.stringify(rows, null, 2)};\n\nexport const dsa450Problems: Dsa450Problem[] = rows.map((row, index) => ({ ...row, number: index + 1, link: \`https://www.geeksforgeeks.org/search/?q=\${encodeURIComponent(row.title)}\` }));\n`;
fs.writeFileSync(path.join(repo, "src", "dsa450Sheet.ts"), data, "utf8");
const counts = Object.fromEntries(patternNames.map((pattern) => [pattern, rows.filter((row) => row.pattern === pattern).length]).filter(([, count]) => count));
console.log(`Generated ${rows.length} rows across ${new Set(rows.map((row) => row.sourceTopic)).size} source topics and ${Object.keys(counts).length} patterns.`);
console.log(JSON.stringify(counts));
