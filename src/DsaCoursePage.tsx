import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check, Search, CirclePlay, Code2, Database, Eye, Maximize2, Minimize2, Pause, Play, RotateCcw, Sparkles, Terminal, Timer } from "lucide-react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, keymap, WidgetType } from "@codemirror/view";
import { courseLessons, lessonDemoStdin, starterFor, type CourseLesson } from "./deva-course-lessons";
import DsaRoadmapCompare from "./DsaRoadmapCompare";
import DsaHindiLessonPanel from "./DsaHindiLessonPanel";
import "./dsa-course-page.css";

const practiceTheme = EditorView.theme({
  "&": { backgroundColor: "#0c1424", color: "#e2e9f7", fontSize: "16px", height: "100%" },
  ".cm-content": { caretColor: "#80e7d9", fontFamily: "'DM Mono', Consolas, monospace", lineHeight: "1.9", padding: "20px 0" },
  ".cm-cursor": { borderLeftColor: "#80e7d9" },
  ".cm-gutters": { backgroundColor: "#0c1424", color: "#64738f", border: "none" },
  ".cm-activeLine": { backgroundColor: "#18243a" },
  ".cm-activeLineGutter": { backgroundColor: "#18243a", color: "#b4b1ff" },
  ".cm-selectionBackground, ::selection": { backgroundColor: "#6967d755" },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 9px 0 4px" },
}, { dark: true });
type InlineWalkthrough = { line: number; sourceLine: string; visible: boolean; values: number[]; markers: string[][]; title: string; step: number; total: number; droppedLines: Array<{ line: number; text: string }> };
const setInlineWalkthrough = StateEffect.define<InlineWalkthrough>();
class InlineWalkthroughWidget extends WidgetType {
  constructor(readonly data: InlineWalkthrough) { super(); }
  eq(other: InlineWalkthroughWidget) { return JSON.stringify(this.data) === JSON.stringify(other.data); }
  toDOM() {
    const root = document.createElement("div");
    root.className = "cm-live-walkthrough-inline";
    const step = document.createElement("span");
    step.className = "cm-live-visual-step";
    step.textContent = `${String(this.data.step).padStart(2, "0")} · ${this.data.title}`;
    const codeLine = document.createElement("div");
    codeLine.className = "cm-live-code-line";
    codeLine.title = "Click to edit this highlighted line";
    const number = document.createElement("small");
    number.textContent = `L${this.data.line}`;
    const source = document.createElement("code");
    source.textContent = this.data.sourceLine || "// empty line";
    codeLine.append(number, source);
    codeLine.addEventListener("click", () => window.dispatchEvent(new CustomEvent("codexsheet-focus-code-line", { detail: this.data.line })));
    const cells = document.createElement("div");
    cells.className = "cm-live-visual-cells";
    this.data.values.forEach((value, index) => {
      const cell = document.createElement("div");
      cell.className = `cm-live-visual-cell${this.data.markers[index]?.length ? " active" : ""}`;
      const indexLabel = document.createElement("small");
      indexLabel.textContent = `i:${index}`;
      const cellValue = document.createElement("strong");
      cellValue.textContent = String(value);
      cell.append(indexLabel, cellValue);
      for (const marker of this.data.markers[index] ?? []) {
        const pointer = document.createElement("span");
        pointer.textContent = marker;
        cell.append(pointer);
      }
      cells.append(cell);
    });
    const dropped = document.createElement("div");
    dropped.className = "cm-live-dropped-code";
    if (this.data.droppedLines.length) {
      const label = document.createElement("small");
      label.textContent = "ADDED TO WALKTHROUGH";
      dropped.append(label);
    }
    for (const item of this.data.droppedLines) {
      const row = document.createElement("div");
      const lineNumber = document.createElement("small");
      lineNumber.textContent = `L${item.line}`;
      const source = document.createElement("code");
      source.textContent = item.text || "(blank line)";
      row.append(lineNumber, source);
      dropped.append(row);
    }
    root.addEventListener("dragover", (event) => {
      if (!event.dataTransfer?.types.includes("application/x-codexsheet-code-line")) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
      root.classList.add("is-drop-target");
    });
    root.addEventListener("dragleave", (event) => {
      if (!root.contains(event.relatedTarget as Node | null)) root.classList.remove("is-drop-target");
    });
    root.addEventListener("drop", (event) => {
      const payload = event.dataTransfer?.getData("application/x-codexsheet-code-line");
      if (!payload) return;
      event.preventDefault();
      root.classList.remove("is-drop-target");
      try { window.dispatchEvent(new CustomEvent("codexsheet-code-drop", { detail: JSON.parse(payload) })); } catch { /* ignore an invalid drag payload */ }
    });
    root.setAttribute("aria-label", "Live walkthrough. Drop code lines here.");
    root.append(step, codeLine, cells, dropped);
    return root;
  }
}
const walkthroughLineField = StateField.define<InlineWalkthrough>({
  create: () => ({ line: 1, sourceLine: "", visible: false, values: [], markers: [], title: "", step: 1, total: 1, droppedLines: [] }),
  update: (value, transaction) => {
    for (const effect of transaction.effects) if (effect.is(setInlineWalkthrough)) value = effect.value;
    return value;
  },
  provide: (field) => EditorView.decorations.compute([field], (state) => {
    const data = state.field(field);
    const safeLine = Math.max(1, Math.min(state.doc.lines, data.line));
    const line = state.doc.line(safeLine);
    const decorations = [Decoration.line({ class: "cm-walkthrough-line" }).range(line.from)];
    if (data.visible) decorations.push(Decoration.widget({ widget: new InlineWalkthroughWidget(data), side: 1, block: true }).range(line.to));
    return Decoration.set(decorations);
  }),
});
const makeCodeLinesDraggable = EditorView.updateListener.of(({ view }) => {
  view.contentDOM.querySelectorAll<HTMLElement>(".cm-line").forEach((line) => { line.draggable = true; });
});
const dragCodeLine = EditorView.domEventHandlers({
  dragstart: (event, view) => {
    const position = view.posAtCoords({ x: event.clientX, y: event.clientY });
    if (position === null || !event.dataTransfer) return false;
    const current = view.state.doc.lineAt(position);
    const payload = JSON.stringify({ line: current.number, text: current.text });
    event.dataTransfer.setData("application/x-codexsheet-code-line", payload);
    event.dataTransfer.setData("text/plain", current.text);
    event.dataTransfer.effectAllowed = "copy";
    return true;
  },
});

type Topic = { id: string; unit: string; title: string; pattern: string; lesson?: string; summary: string; practice: string; complexity: string; values: number[]; steps: string[]; code?: string; traceLines?: number[]; traceMemory?: string[][] };
type WalkthroughStep = { title: string; text: string; line: number; memory: string[] };

const topics: Topic[] = [
  { id: "complexity", unit: "Foundations", title: "How to analyze an algorithm", pattern: "Time & space complexity", summary: "Learn to estimate how work and memory grow as the input gets larger. Compare approaches before you code.", practice: "Count the operations in a nested loop, then rewrite it to use a map.", complexity: "O(n²) → O(n)", values: [1,2,3,4,5], steps: ["One pass reads each value once.", "A nested pass repeats that work for every value.", "Identify whether the loops depend on n or shrink the input."], traceLines: [3, 4, 6], traceMemory: [["count = 0", "i = first value"], ["count increases once per item", "total iterations = n"], ["n = 5 → count = 5", "extra state = one counter" ]], code: "// Count the values in one pass\nfunction countValues(values) {\n  let count = 0;\n  for (const value of values) {\n    count++; // constant work per item\n  }\n  return count;\n}\n\nconsole.log(countValues([1, 2, 3, 4, 5]));" },
  { id: "arrays", unit: "Arrays & strings", title: "Arrays and array traversal", pattern: "Indexing & scanning", summary: "Read and update indexed data efficiently. Start with a clear invariant about what each index represents.", practice: "Find the largest value in one pass, then return its index.", complexity: "O(n) time", values: [4, 1, 7, 3, 9], steps: ["Start at the first index.", "Compare each value with the current best.", "Keep the best value and its position."], traceLines: [3, 5, 6], traceMemory: [["best index = 0", "best value = 4"], ["value 7 > best 4", "best index becomes 2"], ["value 9 is largest", "return index 4" ]], code: "function maxIndex(values) {\n  if (values.length === 0) return -1;\n  let best = 0;\n  for (let i = 1; i < values.length; i++) {\n    if (values[i] > values[best]) best = i;\n  }\n  return best;\n}\nconsole.log(maxIndex([4, 1, 7, 3, 9]));" },
  { id: "strings", unit: "Arrays & strings", title: "Strings and frequency counts", pattern: "Character maps", summary: "Treat strings as sequences. Frequency maps help with anagrams, duplicates, and character windows.", practice: "Check whether two words are anagrams using a frequency map.", complexity: "O(n) time · O(k) space", values: [97, 98, 97, 99, 98], steps: ["Read one character at a time.", "Add one to its frequency.", "Compare frequency maps to answer the question."], traceLines: [2, 3, 4], traceMemory: [["counts = {}", "next character = b"], ["read a → increment counts[a]", "repeated letters increase the same key"], ["banana → {b:1, a:3, n:2}", "compare counts for both strings" ]], code: "function frequencies(text) {\n  const counts = new Map();\n  for (const char of text) counts.set(char, (counts.get(char) ?? 0) + 1);\n  return Object.fromEntries(counts);\n}\nconsole.log(frequencies('banana'));" },
  { id: "hashing", unit: "Arrays & strings", title: "Hash maps and sets", pattern: "Fast lookup", lesson: "two-sum", summary: "Trade extra memory for fast membership checks, counts, or relationships between items.", practice: "Solve Two Sum, then adapt it to return every unique pair.", complexity: "O(n) average time", values: [2, 7, 11, 15], steps: ["Check the complement in the map.", "If absent, store the current value.", "A later value can now find its partner." ] },
  { id: "two-pointers", unit: "Array patterns", title: "Two pointers", pattern: "Converging / same-direction", lesson: "two-pointers", summary: "Move two indices with a rule that proves which part of the search space can be discarded.", practice: "Find all unique pairs that sum to a target in a sorted array.", complexity: "O(n) time · O(1) space", values: [1,2,4,6,8], steps: ["Place one pointer at each end.", "The sum is too small, so move the left pointer.", "A sum that is too large moves the right pointer." ] },
  { id: "sliding-window", unit: "Array patterns", title: "Sliding window", pattern: "Contiguous ranges", lesson: "sliding-window", summary: "Maintain information about a contiguous range while its left and right edges move.", practice: "Find the longest substring with no repeated characters.", complexity: "O(n) time", values: [2,1,5,1,3,2], steps: ["Expand the right edge to include a value.", "Update the window state.", "Move the left edge while the window breaks its rule." ] },
  { id: "prefix-sums", unit: "Array patterns", title: "Prefix sums and differences", pattern: "Cumulative state", summary: "Precompute cumulative values to answer range questions quickly and recognize subarray sums.", practice: "Answer several range-sum queries in constant time each.", complexity: "O(n + q) time", values: [3,1,4,2,5], steps: ["Seed prefix[0] with zero, the sum of no values.", "Add each value to the running total and store the next prefix.", "A range sum is the right prefix minus the prefix before its left edge."], traceLines: [2, 4, 6], traceMemory: [["prefix = [0]", "empty prefix sum = 0"], ["after 3, 1, 4: prefix = [0, 3, 4, 8]", "prefix[i+1] = prefix[i] + value"], ["sum from index 1 to 3 = prefix[4] - prefix[1] = 7", "one subtraction per range query" ]], code: "function prefixSums(values) {\n  const prefix = new Array(values.length + 1).fill(0);\n  for (let i = 0; i < values.length; i++) {\n    prefix[i + 1] = prefix[i] + values[i];\n  }\n  return prefix;\n}\nconsole.log(prefixSums([3, 1, 4, 2, 5]));" },
  { id: "sorting", unit: "Array patterns", title: "Sorting and merge sort", pattern: "Divide and conquer", summary: "Sorting creates order that unlocks binary search, two pointers, and interval scans.", practice: "Implement merge sort and explain why its merge step is linear.", complexity: "O(n log n) time", values: [8,3,6,1,7,2], steps: ["Split the array into smaller halves.", "Sort each half recursively.", "Merge the two sorted halves in order."], traceLines: [3, 4, 8], traceMemory: [["[8,3,6,1,7,2] → [8,3,6] + [1,7,2]", "split until each part has one value"], ["left = [3,6,8]", "right = [1,2,7]"], ["compare front values and append the smaller", "merged = [1,2,3,6,7,8]" ]], code: "function mergeSort(values) {\n  if (values.length < 2) return values;\n  const mid = Math.floor(values.length / 2);\n  const left = mergeSort(values.slice(0, mid));\n  const right = mergeSort(values.slice(mid));\n  const result = [];\n  let i = 0, j = 0;\n  while (i < left.length && j < right.length) result.push(left[i] <= right[j] ? left[i++] : right[j++]);\n  return [...result, ...left.slice(i), ...right.slice(j)];\n}\nconsole.log(mergeSort([8, 3, 6, 1, 7, 2]));" },
  { id: "binary-search", unit: "Search & ordering", title: "Binary search", pattern: "Monotonic search", lesson: "binary-search", summary: "Repeatedly halve a sorted or monotonic candidate space while maintaining a correct boundary invariant.", practice: "Find the first index whose value is at least a target.", complexity: "O(log n) time", values: [1,3,5,7,9,11,13], steps: ["Inspect the middle candidate.", "Discard the half that cannot contain the answer.", "Repeat until the boundary is the first valid answer." ] },
  { id: "linked-lists", unit: "Linear structures", title: "Linked lists", pattern: "Pointer rewiring", summary: "Reason about node references, save the next pointer, and change links without losing the remainder of the list.", practice: "Reverse a singly linked list iteratively and recursively.", complexity: "O(n) time · O(1) iterative space", values: [1,2,3,4,5], steps: ["Save the next node before changing a link.", "Point the current node back to the previous node.", "Advance both pointers until the list is reversed."], traceLines: [4, 6, 8], traceMemory: [["previous = null · current = 1", "next = 2"], ["1.next = null", "previous = 1 · current = 2"], ["repeat until current = null", "new head = 5" ]], code: "function reverseList(head) {\n  let previous = null;\n  let current = head;\n  while (current) {\n    const next = current.next;\n    current.next = previous;\n    previous = current;\n    current = next;\n  }\n  return previous;\n}\nconsole.log('Reverse each next link in the list.');" },
  { id: "stacks", unit: "Linear structures", title: "Stacks and monotonic stacks", pattern: "Last in, first out", lesson: "stack", summary: "Use a stack for nested structure, undo, and recent unresolved elements. Monotonic stacks make next-greater scans linear.", practice: "Solve Daily Temperatures with a decreasing stack of indices.", complexity: "O(n) time", values: [40,30,20,10], steps: ["Push the current unresolved item.", "A new value resolves smaller items on top.", "Each index is pushed and popped once." ] },
  { id: "queues", unit: "Linear structures", title: "Queues and dequeues", pattern: "First in, first out", lesson: "queue", summary: "A queue processes items in arrival order. A deque supports efficient operations at both ends.", practice: "Use a deque to compute the maximum of every sliding window.", complexity: "O(n) time", values: [4,2,7,1,5], steps: ["Enqueue work at the back.", "Process the oldest item at the front.", "For BFS, mark nodes visited when enqueueing." ] },
  { id: "recursion", unit: "Recursion & backtracking", title: "Recursion and call stacks", pattern: "Base case + smaller problem", lesson: "climbing", summary: "Define the answer for one smaller input, set a base case, and combine returned results.", practice: "Trace recursive calls and convert the recurrence to iteration.", complexity: "Depends on recurrence", values: [5,4,3,2,1], steps: ["A call reaches a smaller input.", "The base case stops further calls.", "Return values unwind through the call stack." ] },
  { id: "backtracking", unit: "Recursion & backtracking", title: "Backtracking", pattern: "Choose, explore, undo", summary: "Build candidates one choice at a time. Undo each choice before exploring its sibling branch.", practice: "Generate all subsets, then add pruning for combinations that exceed a target.", complexity: "Often exponential", values: [1,2,3], steps: ["Choose whether to include the next value.", "Explore the resulting partial solution.", "Undo the choice and explore the other branch."], traceLines: [8, 10, 11], traceMemory: [["path = []", "first branch excludes 1"], ["path = [1, 2]", "record only when every choice is decided"], ["pop 2 → path = [1]", "restore state before exploring sibling" ]], code: "function subsets(values) {\n  const result = [];\n  function visit(index, path) {\n    if (index === values.length) { result.push([...path]); return; }\n    visit(index + 1, path);\n    path.push(values[index]);\n    visit(index + 1, path);\n    path.pop();\n  }\n  visit(0, []);\n  return result;\n}\nconsole.log(subsets([1, 2, 3]));" },
  { id: "trees", unit: "Trees & heaps", title: "Trees and traversals", pattern: "DFS / BFS", lesson: "bst-insert", summary: "Model hierarchical data recursively. Choose preorder, inorder, postorder, or level-order based on when you need each node.", practice: "Compare recursive DFS with iterative BFS on the same tree.", complexity: "O(n) traversal", values: [8,4,12,2,6,10,14], steps: ["Visit a node and choose a traversal order.", "Explore its children.", "Track visited nodes when traversing a graph." ] },
  { id: "bst", unit: "Trees & heaps", title: "Binary search trees", pattern: "Ordered tree", lesson: "bst-insert", summary: "Use the left-smaller, right-larger invariant for search, insertion, and sorted inorder traversal.", practice: "Find the successor of a value and handle an unbalanced tree.", complexity: "O(h) per operation", values: [8,4,12,2,6,10,14], steps: ["Compare the target with the current node.", "Follow the left or right invariant.", "Height h determines the operation cost." ] },
  { id: "heaps", unit: "Trees & heaps", title: "Heaps and priority queues", pattern: "Top K / scheduling", lesson: "top-k", summary: "Keep the most useful candidate at the root. A bounded heap can avoid fully sorting a large input.", practice: "Return the k largest values using a heap of size k.", complexity: "O(n log k)", values: [4,1,9,7,3], steps: ["Compare a candidate with the heap root.", "Keep the best k candidates only.", "Restore the heap after each update." ] },
  { id: "tries", unit: "Trees & heaps", title: "Tries and prefix search", pattern: "Prefix tree", summary: "Store shared word prefixes once to support fast dictionary and autocomplete queries.", practice: "Implement insert, search, and startsWith.", complexity: "O(L) per operation", values: [1,2,3,4], steps: ["Start at the root and read one character.", "Create a child only when the edge is missing.", "Mark the final node so a prefix is not mistaken for a full word."], traceLines: [8, 9, 13], traceMemory: [["word = tree", "node = root"], ["t → r → e → e", "words with shared prefixes reuse the same nodes"], ["terminal = true", "search('tree') = true · search('tre') = false" ]], code: "class TrieNode {\n  constructor() { this.children = new Map(); this.terminal = false; }\n}\nclass Trie {\n  constructor() { this.root = new TrieNode(); }\n  insert(word) {\n    let node = this.root;\n    for (const char of word) {\n      if (!node.children.has(char)) node.children.set(char, new TrieNode());\n      node = node.children.get(char);\n    }\n    node.terminal = true;\n  }\n}\nconst trie = new Trie(); trie.insert('tree'); console.log('prefix tree ready');" },
  { id: "graphs", unit: "Graphs", title: "Graph representation and BFS", pattern: "Breadth-first search", summary: "Represent relationships with adjacency lists. BFS explores unweighted graphs one distance layer at a time.", practice: "Return shortest distances from a source in an unweighted graph.", complexity: "O(V + E)", values: [0,1,2,3,4], steps: ["Put source 0 in the queue at distance zero.", "Process all neighbors of 0 before going deeper.", "First visit sets the shortest unweighted distance."], traceLines: [2, 6, 8], traceMemory: [["queue = [0]", "distance = {0: 0}"], ["visit 1 and 2", "queue = [0,1,2]"], ["visit 3 from 1", "distance[3] = 2" ]], code: "function bfs(graph, start) {\n  const distance = new Map([[start, 0]]);\n  const queue = [start];\n  for (let head = 0; head < queue.length; head++) {\n    const node = queue[head];\n    for (const next of graph.get(node) ?? []) {\n      if (!distance.has(next)) {\n        distance.set(next, distance.get(node) + 1);\n        queue.push(next);\n      }\n    }\n  }\n  return distance;\n}\nconst graph = new Map([[0,[1,2]],[1,[3]],[2,[3]],[3,[]]]);\nconsole.log([...bfs(graph, 0)]);" },
  { id: "dfs", unit: "Graphs", title: "Depth-first search", pattern: "Explore and backtrack", summary: "DFS explores a path deeply before returning. Use it for reachability, components, cycle checks, and tree traversals.", practice: "Count connected components in an adjacency list.", complexity: "O(V + E)", values: [0,1,2,3,4], steps: ["Start at node 0 and mark it visited.", "Follow 0 → 1 → 3 before returning to node 0.", "Backtrack, then visit 2 and 4; never visit a node twice."], traceLines: [7, 9, 10], traceMemory: [["visited = {0}", "order = [0]"], ["stack path = 0 → 1 → 3", "visited prevents cycles"], ["backtrack to 0", "order = [0, 1, 3, 2, 4]"]], code: "function dfs(graph, start) {\n  const visited = new Set();\n  const order = [];\n  function visit(node) {\n    if (visited.has(node)) return;\n    visited.add(node);\n    order.push(node);\n    for (const next of graph.get(node) ?? []) visit(next);\n  }\n  visit(start);\n  return order;\n}\nconst graph = new Map([[0,[1,2]],[1,[3]],[2,[4]],[3,[]],[4,[]]]);\nconsole.log(dfs(graph, 0));" },
  { id: "topological", unit: "Graphs", title: "Topological sorting", pattern: "DAG dependencies", summary: "Order tasks so every prerequisite appears before the task that depends on it.", practice: "Use Kahn’s algorithm and detect whether a cycle prevents a full order.", complexity: "O(V + E)", values: [0,1,2,3], steps: ["Compute indegrees: the number of prerequisites for each node.", "Queue nodes with indegree zero; they are ready first.", "Remove a ready node and lower its neighbors’ indegrees."], traceLines: [2, 7, 10], traceMemory: [["indegree = [0, 1, 1, 2]", "ready = [0]"], ["order = [0]", "ready = [1, 2]"], ["order = [0, 1, 2, 3]", "all nodes processed → no cycle"]], code: "function topologicalOrder(graph) {\n  const indegree = new Map([...graph.keys()].map((node) => [node, 0]));\n  for (const neighbors of graph.values()) for (const next of neighbors) indegree.set(next, indegree.get(next) + 1);\n  const queue = [...indegree].filter(([, degree]) => degree === 0).map(([node]) => node);\n  const order = [];\n  for (let head = 0; head < queue.length; head++) {\n    const node = queue[head]; order.push(node);\n    for (const next of graph.get(node) ?? []) {\n      indegree.set(next, indegree.get(next) - 1);\n      if (indegree.get(next) === 0) queue.push(next);\n    }\n  }\n  return order.length === graph.size ? order : [];\n}\nconst graph = new Map([[0,[1,2]],[1,[3]],[2,[3]],[3,[]]]);\nconsole.log(topologicalOrder(graph));" },
  { id: "union-find", unit: "Graphs", title: "Union-find / disjoint sets", pattern: "Connectivity", summary: "Track connected groups with path compression and union by size.", practice: "Count connected components while processing edges.", complexity: "Nearly O(1) amortized", values: [0,1,2,3,4], steps: ["Start with each node in its own set.", "For an edge, find both set representatives.", "Join different sets; skip edges already inside one set."], traceLines: [2, 4, 7], traceMemory: [["parent = [0, 1, 2, 3, 4]", "components = 5"], ["edge = (0, 1)", "root(0) = 0 · root(1) = 1"], ["parent[1] = 0", "components = 4"]], code: "function countComponents(n, edges) {\n  const parent = Array.from({ length: n }, (_, i) => i);\n  function find(x) {\n    if (parent[x] !== x) parent[x] = find(parent[x]);\n    return parent[x];\n  }\n  let components = n;\n  for (const [a, b] of edges) {\n    const rootA = find(a), rootB = find(b);\n    if (rootA !== rootB) { parent[rootA] = rootB; components--; }\n  }\n  return components;\n}\nconsole.log(countComponents(5, [[0,1],[1,2],[3,4]]));" },
  { id: "shortest-path", unit: "Graphs", title: "Shortest paths", pattern: "Dijkstra / relaxation", summary: "Use BFS for unweighted edges; use Dijkstra with nonnegative weights and a priority queue. This example uses a simple scan to choose the next node.", practice: "Compare BFS and Dijkstra on the same graph with weighted edges.", complexity: "O(V² + E) simple Dijkstra", values: [0,4,2,7,5], steps: ["Set source distance to 0 and all others to infinity.", "Choose the unvisited node with the smallest tentative distance.", "Relax its outgoing edges only when they improve a distance."], traceLines: [2, 5, 9], traceMemory: [["dist = [0, ∞, ∞, ∞]", "source = 0"], ["current = 2", "dist[2] is smallest unvisited"], ["dist[1] = min(∞, 2 + 1) = 3", "record predecessor when recovering a path"]], code: "function dijkstra(graph, start) {\n  const dist = Array(graph.length).fill(Infinity);\n  const used = Array(graph.length).fill(false);\n  dist[start] = 0;\n  for (let count = 0; count < graph.length; count++) {\n    let node = -1;\n    for (let i = 0; i < graph.length; i++) if (!used[i] && (node < 0 || dist[i] < dist[node])) node = i;\n    if (node < 0 || dist[node] === Infinity) break;\n    used[node] = true;\n    for (const [next, weight] of graph[node]) {\n      dist[next] = Math.min(dist[next], dist[node] + weight);\n    }\n  }\n  return dist;\n}\nconsole.log(dijkstra([[[1,4],[2,2]],[[3,5]],[[1,1],[3,7]],[]], 0));" },
  { id: "greedy", unit: "Greedy & intervals", title: "Greedy algorithms", pattern: "Local choice + proof", summary: "A locally best choice is safe only when you can justify it with an invariant or exchange argument.", practice: "Schedule the maximum number of non-overlapping intervals.", complexity: "O(n log n)", values: [1,3,2,5,4], steps: ["Sort intervals by their finish time.", "Choose the first interval, then skip conflicts.", "Taking the earliest finish leaves the most room for later work."], traceLines: [2, 5, 7], traceMemory: [["sorted by end = [[1,3],[2,4],[3,5],[5,7]]"], ["selected = [[1,3]]", "lastEnd = 3"], ["selected = [[1,3],[3,5],[5,7]]", "each choice leaves maximum remaining time"]], code: "function schedule(intervals) {\n  intervals.sort((a, b) => a[1] - b[1]);\n  const selected = [];\n  let lastEnd = -Infinity;\n  for (const [start, end] of intervals) {\n    if (start >= lastEnd) { selected.push([start, end]); lastEnd = end; }\n  }\n  return selected;\n}\nconsole.log(schedule([[1,3],[2,4],[3,5],[5,7]]));" },
  { id: "intervals", unit: "Greedy & intervals", title: "Intervals", pattern: "Sort and merge", summary: "Sorting interval starts makes overlaps adjacent, so one scan can merge or schedule ranges.", practice: "Merge overlapping ranges and explain endpoint equality.", complexity: "O(n log n)", values: [1,3,2,6,8,10], steps: ["Sort ranges by start: [1,3], [2,6], [8,10].", "The first two overlap, so extend the end to 6.", "A gap starts a new merged interval."], traceLines: [2, 5, 6], traceMemory: [["sorted = [[1,3],[2,6],[8,10]]"], ["merged = [[1,6]]", "2 ≤ current end 3 → overlap"], ["8 > current end 6", "result = [[1,6],[8,10]]"]], code: "function mergeIntervals(intervals) {\n  intervals.sort((a, b) => a[0] - b[0]);\n  const merged = [];\n  for (const [start, end] of intervals) {\n    const last = merged[merged.length - 1];\n    if (!last || start > last[1]) merged.push([start, end]);\n    else last[1] = Math.max(last[1], end);\n  }\n  return merged;\n}\nconsole.log(mergeIntervals([[1,3],[2,6],[8,10]]));" },
  { id: "dp", unit: "Dynamic programming", title: "Dynamic programming", pattern: "State + recurrence", lesson: "climbing", summary: "Define a state, derive a recurrence, set base cases, then memoize or tabulate overlapping subproblems.", practice: "Write a recurrence before coding Coin Change or House Robber.", complexity: "States × work per state", values: [1,1,2,3,5,8], steps: ["Name the subproblem represented by each state.", "Build each state from smaller states.", "Choose memoization, tabulation, or rolling memory." ] },
  { id: "bit", unit: "Math & bits", title: "Bit manipulation", pattern: "Binary operations", summary: "Use bit masks for compact state, parity, subsets, and efficient low-level operations.", practice: "Check whether a positive integer is a power of two.", complexity: "O(1) word operations", values: [1,2,4,8,16], steps: ["Reject zero and negative values first.", "A positive power of two has one set bit.", "Subtracting one clears that bit and sets all lower bits."], traceLines: [2, 3, 3], traceMemory: [["n = 16 > 0", "continue to bit check"], ["16 = 10000₂", "one set bit"], ["16 & 15 = 10000₂ & 01111₂ = 0", "therefore true" ]], code: "function isPowerOfTwo(n) {\n  return n > 0 && (n & (n - 1)) === 0;\n}\nconsole.log(isPowerOfTwo(16));" },
  { id: "math", unit: "Math & bits", title: "Math for DSA", pattern: "Number theory", summary: "Use divisibility, greatest common divisors, modular arithmetic, and careful integer bounds in algorithm design.", practice: "Implement Euclid's algorithm and then reduce fractions.", complexity: "O(log min(a, b)) for GCD", values: [48,18,6,0], steps: ["Start with a = 48 and b = 18.", "Replace (a,b) with (b, a mod b).", "Stop when the remainder is zero; the other value is the GCD."], traceLines: [2, 2, 3], traceMemory: [["(a,b) = (48,18)", "48 % 18 = 12"], ["(a,b) = (18,12) → (12,6)", "each remainder is smaller"], ["(a,b) = (6,0)", "gcd = 6" ]], code: "function gcd(a, b) {\n  while (b !== 0) [a, b] = [b, a % b];\n  return Math.abs(a);\n}\nconsole.log(gcd(48, 18));" },
];

const lessonById = new Map(courseLessons.map((lesson) => [lesson.id, lesson]));
const units = [...new Set(topics.map((topic) => topic.unit))];
const savedDone = () => { try { const value: unknown = JSON.parse(localStorage.getItem("codexsheet-js-course:done") ?? "[]"); return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []; } catch { return []; } };

function edgeCaseFor(topic: Topic) {
  if (["binary-search", "search"].includes(topic.id)) return "Try an empty or one-item input, a missing target, and a target at either boundary. Confirm the search range always shrinks.";
  if (topic.unit === "Graphs") return "Try a disconnected graph, a cycle, duplicate edges, and a source with no neighbors. Ensure each node is processed safely.";
  if (["trees", "bst", "tries"].includes(topic.id)) return "Try an empty structure, a single node or word, and an unbalanced shape. Guard every missing child or character edge.";
  if (["intervals", "greedy"].includes(topic.id)) return "Try one interval, identical start or end points, touching endpoints, and already sorted input. Follow the problem's exact overlap rule.";
  if (["dp", "recursion", "backtracking"].includes(topic.id)) return "Try the smallest input, an empty choice set, repeated values, and an unreachable target. Check base cases before recursing or reading a state.";
  if (["stacks", "queues", "linked-lists"].includes(topic.id)) return "Try an empty structure and a single item. Check every pop, dequeue, or pointer update before accessing the next item.";
  if (["math", "bit"].includes(topic.id)) return "Try zero, one, negative values where allowed, and the largest permitted input. Check integer and bitwise operation limits.";
  if (topic.unit === "Arrays & strings") return "Try empty input, one item, repeated values or characters, and negative numbers when allowed. Make sure duplicates are handled as the prompt requires.";
  return "Try empty input, one item, duplicates, and the largest allowed input. These reveal boundary mistakes and hidden complexity costs.";
}

function sampleInputFromCode(source: string): number[] | null {
  const uncommented = source.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  const arrays = /\[\s*(-?\d+(?:\.\d+)?(?:\s*,\s*-?\d+(?:\.\d+)?){1,15})\s*\]/g;
  let match: RegExpExecArray | null;
  let latest: number[] | null = null;
  while ((match = arrays.exec(uncommented)) !== null) latest = match[1]!.split(",").map((value) => Number(value.trim()));
  return latest;
}

function DsaFullCourseCard({
  activeId,
  activeTitle,
  code,
  output,
  busy,
  onSaveCode,
  onRun,
}: {
  activeId: string;
  activeTitle: string;
  code: string;
  output: string;
  busy: boolean;
  onSaveCode: (value: string) => void;
  onRun: () => void;
}) {
  return <section id="course-lesson" className="js-full-course-card" aria-labelledby="js-full-course-title">
    <div className="js-full-course-content">
      <div className="js-full-course-kicker"><span>LESSON 01 · FREE</span><i>10 MIN · HINDI STORY · JAVASCRIPT</i></div>
      <h2 id="js-full-course-title">Three patterns. One smarter way to solve problems.</h2>
      <p>Join Aarav and Bittoo as they learn the DSA practice loop, then use it on three essential patterns: two pointers, sliding windows, and maps. Watch the Hindi story and practice each idea in the JavaScript editor.</p>
      <div className="js-full-course-modules"><span>LESSON 01</span><i>TWO POINTERS</i><i>SLIDING WINDOWS</i><i>MAPS</i><i>JAVASCRIPT PRACTICE</i></div>
      <div className="js-full-course-video"><video controls playsInline preload="metadata" poster="/videos/lesson-01-thumbnail.svg" aria-label="Free 10-minute Hindi JavaScript DSA lesson on two pointers, sliding windows, and maps"><source src="/videos/lesson-01-practice-loop.mp4" type="video/mp4"/>Your browser does not support this video.</video></div>
      <a className="js-full-course-download" href="/videos/lesson-01-practice-loop.mp4" download="Lesson-01-Two-Pointers-Sliding-Windows-Maps.mp4">Download free Lesson 1 <ArrowRight size={14}/></a>
    </div>
    <div className="js-full-course-editor">
      <div className="js-full-course-editor-head"><span><Code2 size={14}/> PRACTICE ALONG</span><small>EDIT AND RUN JAVASCRIPT</small></div>
      <div className="js-full-course-editor-toolbar"><span className="js-full-course-file"><i/><i/><i/><strong>{activeId}.js</strong></span><button type="button" onClick={onRun} disabled={busy}><CirclePlay size={14}/>{busy ? "Running…" : "Run code"}</button></div>
      <CodeMirror value={code} height="285px" extensions={[javascript(), practiceTheme, EditorView.lineWrapping, keymap.of([{ key: "Mod-Enter", run: () => { onRun(); return true; } }])]} basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true, autocompletion: true, bracketMatching: true, closeBrackets: true, tabSize: 2 }} onChange={onSaveCode} aria-label={`${activeTitle} JavaScript course editor`} />
      <div className="js-full-course-output"><span><Terminal size={12}/> OUTPUT</span><pre>{output || "Run your code to see the result."}</pre></div>
      <a className="js-full-course-open-editor" href={`/learn/dsa/editor?topic=${encodeURIComponent(activeId)}`}>Open the full-screen JavaScript editor <ArrowRight size={13}/></a>
    </div>
  </section>;
}

export default function DsaCoursePage({ editorOnly = false }: { editorOnly?: boolean }) {
  const requestedTopic = editorOnly ? new URLSearchParams(window.location.search).get("topic") : null;
  const firstLearningTopic = topics.find((topic) => topic.id === "arrays")?.id ?? topics[0]!.id;
  const [activeId, setActiveId] = useState(() => topics.find((topic) => topic.id === requestedTopic)?.id ?? firstLearningTopic);
  const [done, setDone] = useState<string[]>(savedDone);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [editorExpanded, setEditorExpanded] = useState(false);
  const [showLiveVisual, setShowLiveVisual] = useState(false);
  const [droppedLines, setDroppedLines] = useState<Array<{ line: number; text: string }>>([]);
  const editorView = useRef<EditorView | null>(null);
  const [filter, setFilter] = useState("");
  const active = topics.find((topic) => topic.id === activeId) ?? topics[0]!;
  const sourceLesson: CourseLesson | undefined = active.lesson ? lessonById.get(active.lesson) : undefined;
  const courseCode = active.code ?? (sourceLesson ? starterFor(sourceLesson, "JavaScript") : `// ${active.title}\n// ${active.practice}\nfunction solve(input) {\n  // Start with the simplest correct approach.\n  return input;\n}\n\nconsole.log(solve([${active.values.join(", ")}]));`);
  const walkthrough = useMemo(() => {
    const codeLineCount = Math.max(1, courseCode.split("\n").length);
    const atLine = (line: number) => Math.max(1, Math.min(codeLineCount, line));
    const algorithmSteps: WalkthroughStep[] = sourceLesson
      ? sourceLesson.steps.map((item) => ({ title: item.title, text: item.narration, line: atLine(item.codeLine + (sourceLesson.problemNumber ? 3 : 1)), memory: item.memory }))
      : active.steps.map((text, index) => ({ title: ["Start the scan", "Update the state", "Complete the pass"][index] ?? `Walkthrough ${index + 1}`, text, line: atLine(active.traceLines?.[index] ?? index + 2), memory: active.traceMemory?.[index] ?? [`working state = ${active.pattern}`, text] }));
    return [
      { title: "Understand the problem", text: `Input: [${active.values.join(", ")}]. Goal: ${active.practice} First work out what a correct result would look like for this sample.`, line: atLine(1), memory: [`input = [${active.values.join(", ")}]`, "result = not computed yet"] },
      { title: "Spot the useful clue", text: `${active.summary} Look for this same clue in a new prompt before choosing ${active.pattern.toLowerCase()}.`, line: atLine(2), memory: [`pattern = ${active.pattern}`, "clue = relationship or repeated work in the prompt"] },
      { title: "Set up the state", text: `Decide what each pointer, map, queue, or table entry means. Initialize it so the invariant is true before the first input item is processed.`, line: atLine(3), memory: [`state = initialized for ${active.pattern}`, "processed items = none"] },
      ...algorithmSteps,
      { title: "Prove the invariant", text: `After every update, the state must still represent the processed input correctly. Explain why the next operation preserves this property; that is the core correctness argument for ${active.pattern.toLowerCase()}.`, line: atLine(Math.ceil(codeLineCount * 0.65)), memory: ["processed input = represented by current state", "invariant = true after this update"] },
      { title: "Test an edge case", text: edgeCaseFor(active), line: atLine(Math.ceil(codeLineCount * 0.75)), memory: ["boundary input = checked", "duplicate / missing / empty case = handled"] },
      { title: "Confirm the result", text: `Check that the returned value answers the original goal, including when there is no valid answer. Trace one concrete example from input to output.`, line: atLine(Math.ceil(codeLineCount * 0.85)), memory: ["result = checked against goal", "no-solution case = defined by prompt"] },
      { title: "Explain your approach", text: `Say why ${active.pattern.toLowerCase()} fits this problem. Walk through one example from input to result, then explain what would change for a different input.`, line: atLine(codeLineCount), memory: ["approach = explained in your own words", "result = checked against the goal"] },
      { title: "Transfer the idea", text: `Try the practice challenge in the JavaScript editor. Before coding, name the pattern, state, invariant, and one edge case; then explain why each update is safe.`, line: atLine(codeLineCount), memory: ["pattern = ready to reuse", "next = solve a variation independently"] },
    ];
  }, [active, courseCode, sourceLesson]);
  const visualStep = step % walkthrough.length;
  const currentStep = walkthrough[visualStep]!;
  const traceLine = Math.max(1, Math.min(code.split("\n").length, currentStep.line));
  const actionCount = Math.max(1, walkthrough.length - 7);
  const actionIndex = Math.max(0, Math.min(actionCount - 1, visualStep - 3));
  const actionProgress = actionCount < 2 ? 0 : actionIndex / (actionCount - 1);
  const parsedInput = sampleInputFromCode(code);
  const inputValues = parsedInput && !["graphs", "dfs", "topological", "union-find", "shortest-path", "trees", "bst", "intervals", "greedy"].includes(active.id)
    ? parsedInput
    : active.values;
  const lastIndex = Math.max(0, inputValues.length - 1);
  const activeIndex = Math.round(actionProgress * lastIndex);
  const markersByIndex: Record<number, string[]> = {};
  const addMarker = (index: number, label: string) => { markersByIndex[index] = [...(markersByIndex[index] ?? []), label]; };
  if (active.id === "two-pointers") {
    const left = Math.floor(actionProgress * Math.floor(lastIndex / 2));
    addMarker(left, "left"); addMarker(lastIndex - left, "right");
  } else if (active.id === "binary-search") {
    const left = Math.min(Math.floor(actionProgress * lastIndex / 2), Math.floor(lastIndex / 2));
    const right = lastIndex - left;
    addMarker(left, "left"); addMarker(Math.floor((left + right) / 2), "mid"); addMarker(right, "right");
  } else if (active.id === "sliding-window") {
    const left = Math.min(activeIndex, Math.max(0, lastIndex - 2));
    addMarker(left, "window start"); addMarker(Math.min(lastIndex, left + 2), "window end");
  } else if (["graphs", "dfs", "topological", "union-find", "shortest-path"].includes(active.id)) {
    const traversal = active.id === "dfs" ? [0, 1, 3, 2, 4] : [0, 1, 2, 3, 4];
    addMarker(traversal[activeIndex % traversal.length] ?? 0, "visit");
  } else if (["stacks", "queues"].includes(active.id)) {
    addMarker(active.id === "stacks" ? lastIndex - activeIndex : activeIndex, active.id === "stacks" ? "top" : "front");
  } else {
    addMarker(activeIndex, "current");
  }
  const visualValues = active.id === "sorting" && actionProgress > 0.45
    ? [...inputValues].sort((a, b) => a - b)
    : active.id === "prefix-sums" && actionProgress > 0.25
      ? inputValues.map((_, index) => inputValues.slice(0, index + 1).reduce((sum, value) => sum + value, 0))
      : inputValues;
  useEffect(() => {
    const view = editorView.current;
    if (!view) return;
    const safeLine = Math.max(1, Math.min(view.state.doc.lines, traceLine));
    const data: InlineWalkthrough = {
      line: traceLine,
      sourceLine: code.split("\n")[traceLine - 1] ?? "",
      visible: editorOnly && showLiveVisual,
      values: visualValues,
      markers: visualValues.map((_, index) => markersByIndex[index] ?? []),
      title: currentStep.title,
      step: visualStep + 1,
      total: walkthrough.length,
      droppedLines,
    };
    view.dispatch({ effects: [setInlineWalkthrough.of(data), ...(editorOnly && showLiveVisual ? [EditorView.scrollIntoView(view.state.doc.line(safeLine).from, { y: "center" })] : [])] });
  }, [traceLine, code, editorOnly, showLiveVisual, visualValues, currentStep, visualStep, walkthrough.length, droppedLines]);
  const matching = useMemo(() => topics.filter((topic) => `${topic.title} ${topic.pattern} ${topic.unit}`.toLowerCase().includes(filter.toLowerCase())), [filter]);
  const progress = Math.round(done.length / topics.length * 100);

  useEffect(() => { try { localStorage.setItem("codexsheet-js-course:done", JSON.stringify(done)); } catch { /* progress is optional */ } }, [done]);
  useEffect(() => {
    setStep(0); setPlaying(editorOnly && showLiveVisual); setOutput(""); setDroppedLines([]);
    let saved = "";
    try { saved = localStorage.getItem(`codexsheet-js-course:code:${active.id}`) ?? ""; } catch { /* storage is optional */ }
    setCode(saved || courseCode);
  // Course starter changes when the selected topic changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active.id]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setStep((current) => (current + 1) % walkthrough.length), 1800);
    return () => window.clearInterval(timer);
  }, [playing, walkthrough.length]);
  useEffect(() => {
    const receiveCodeLine = (event: Event) => {
      const detail = (event as CustomEvent<{ line?: unknown; text?: unknown }>).detail;
      if (!detail || typeof detail.line !== "number" || typeof detail.text !== "string") return;
      setDroppedLines((current) => [...current, { line: detail.line as number, text: detail.text as string }].slice(-5));
    };
    const focusCodeLine = (event: Event) => {
      const lineNumber = (event as CustomEvent<number>).detail;
      const view = editorView.current;
      if (!view || typeof lineNumber !== "number") return;
      const line = view.state.doc.line(Math.max(1, Math.min(view.state.doc.lines, lineNumber)));
      view.dispatch({ selection: { anchor: line.from }, effects: EditorView.scrollIntoView(line.from, { y: "center" }) });
      view.focus();
    };
    window.addEventListener("codexsheet-code-drop", receiveCodeLine);
    window.addEventListener("codexsheet-focus-code-line", focusCodeLine);
    return () => {
      window.removeEventListener("codexsheet-code-drop", receiveCodeLine);
      window.removeEventListener("codexsheet-focus-code-line", focusCodeLine);
    };
  }, []);

  async function runCode() {
    setBusy(true); setOutput("");
    const workerSource = `
      self.onmessage = async ({ data }) => {
        const lines = [];
        const show = (value) => {
          if (typeof value === "string") return value;
          try { const result = JSON.stringify(value); return result === undefined ? String(value) : result; }
          catch { return String(value); }
        };
        const write = (...values) => lines.push(values.map(show).join(" "));
        const browserConsole = { log: write, info: write, warn: write, error: write, debug: write, table: write };
        const fakeRequire = (name) => {
          if (name === "fs") return { readFileSync: () => data.stdin ?? "" };
          throw new Error("Browser runner does not provide Node.js module: " + name);
        };
        const browserProcess = { argv: [], env: {}, stdin: {}, stdout: { write: (value) => lines.push(String(value)) } };
        try {
          const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
          await new AsyncFunction("console", "require", "process", data.source)(browserConsole, fakeRequire, browserProcess);
          self.postMessage({ output: lines.join("\\n") || "Program completed with no output." });
        } catch (error) {
          self.postMessage({ output: [...lines, error?.stack || String(error)].join("\\n") });
        }
      };
    `;
    let worker: Worker | undefined;
    let workerUrl: string | undefined;
    let timer: number | undefined;
    let finished = false;
    const finish = (message: string) => {
      if (finished) return;
      finished = true;
      if (timer !== undefined) window.clearTimeout(timer);
      if (workerUrl) URL.revokeObjectURL(workerUrl);
      worker?.terminate();
      setOutput(message);
      setBusy(false);
    };
    try {
      workerUrl = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));
      worker = new Worker(workerUrl);
      timer = window.setTimeout(() => finish("Stopped: code ran for more than 8 seconds."), 8000);
      worker.onmessage = (event: MessageEvent<{ output: string }>) => finish(event.data.output);
      worker.onerror = (event) => finish(`Browser runner error: ${event.message || "Could not start this code."}`);
      worker.postMessage({ source: code, stdin: sourceLesson ? lessonDemoStdin(sourceLesson) : "" });
    } catch (error) {
      finish(`Could not start the browser runner: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  function selectTopic(id: string) {
    setActiveId(id); setFilter("");
    if (editorOnly) {
      const url = new URL(window.location.href);
      url.searchParams.set("topic", id);
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }
  function saveCode(value: string) { setCode(value); try { localStorage.setItem(`codexsheet-js-course:code:${active.id}`, value); } catch { /* local save is optional */ } }
  function completeTopic() { setDone((current) => current.includes(active.id) ? current : [...current, active.id]); }

  return <section className={`js-course${editorOnly ? " is-editor-only" : ""}`} aria-label={editorOnly ? "CodexSheet JavaScript editor" : "JavaScript DSA course"}>
    <header className="js-course-topbar"><a href="/" className="js-course-brand"><span>CS</span><strong>CODEXSHEET <i>LEARN</i></strong></a><div><span><Sparkles size={14}/> DSA LEARNING STUDIO</span><b>{done.length}<i> / {topics.length} lessons complete</i></b></div></header>
    <div className="js-course-progress" role="progressbar" aria-label="Course completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }}/></div>
    <div className="js-course-shell">
      <aside id="course-curriculum" className="js-course-sidebar"><div className="js-course-sidebar-title"><small>COURSE CONTENT</small><strong>Lessons &amp; topics</strong><div className="js-course-search"><Search size={14}/><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Find a lesson…" aria-label="Find a DSA lesson"/></div></div><nav aria-label="Course lessons">{units.map((unit) => { const items = matching.filter((topic) => topic.unit === unit); return items.length ? <section key={unit}><h3>{unit}</h3>{items.map((topic) => <button key={topic.id} type="button" className={active.id === topic.id ? "active" : ""} aria-current={active.id === topic.id ? "page" : undefined} aria-label={`${topic.title}${done.includes(topic.id) ? ", completed" : ""}`} onClick={() => selectTopic(topic.id)}><span>{done.includes(topic.id) ? <Check size={13}/> : ""}</span><strong>{topic.title}</strong></button>)}</section> : null; })}</nav><div className="js-course-sidebar-foot"><span>{progress}% course progress</span><div><i style={{ width: `${progress}%` }}/></div></div></aside>
      <main className="js-course-main">{editorOnly && <div className="js-editor-page-head"><a href="/learn/dsa"><ArrowLeft size={15}/> Back to DSA course</a><div><span>DSA PRACTICE STUDIO · JAVASCRIPT</span><h1>{active.title} <em>practice lab</em></h1><p>Write your solution, run it in the browser, then use the visual walkthrough to understand each step.</p></div><label>LESSON<select value={active.id} onChange={(event) => selectTopic(event.target.value)}>{topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}</select></label></div>}{!editorOnly && <section className="js-course-overview" aria-labelledby="js-course-overview-title"><div className="js-course-overview-copy"><span className="js-course-overview-kicker">CODEXSHEET LEARN <i/> JAVASCRIPT DSA</span><h1 id="js-course-overview-title">Learn DSA by solving one idea at a time.</h1><p>Watch a short Hindi story, follow each concept visually, and practice it in JavaScript. Pick up where you left off or explore the full course path.</p><div className="js-course-overview-actions"><a className="primary" href="#course-lesson"><Play size={15} fill="currentColor"/> Start the lesson</a><a className="secondary" href="#course-curriculum">Explore lessons <ArrowRight size={15}/></a></div><div className="js-course-overview-stats"><span><strong>{topics.length}</strong><small>learning topics</small></span><span><strong>{progress}%</strong><small>course progress</small></span><span><strong>JavaScript</strong><small>practice workspace</small></span></div></div><div className="js-course-overview-art" aria-hidden="true"><div className="js-course-art-orbit orbit-one"/><div className="js-course-art-orbit orbit-two"/><div className="js-course-art-card"><span>YOUR LEARNING LOOP</span><div><i>01</i><strong>Watch</strong><small>Follow the story</small></div><div><i>02</i><strong>Visualize</strong><small>See each step</small></div><div><i>03</i><strong>Practice</strong><small>Try it in code</small></div></div><b className="js-course-art-spark">✳</b></div></section>}<div className="js-course-crumb">LEARN <ArrowRight size={12}/> {active.unit.toUpperCase()}</div><div className="js-course-heading"><div><span>{active.pattern}</span><h1>{active.title}</h1><p>{active.summary}</p></div><div className="js-course-heading-actions"><a href={`/learn/dsa/editor?topic=${encodeURIComponent(active.id)}`}><Code2 size={14}/> Practice this lesson <ArrowRight size={13}/></a><button type="button" className={done.includes(active.id) ? "is-done" : ""} onClick={completeTopic}>{done.includes(active.id) ? <><Check size={15}/> Completed</> : "Mark lesson complete"}</button></div></div>
        {!editorOnly && <DsaFullCourseCard activeId={active.id} activeTitle={active.title} code={code} output={output} busy={busy} onSaveCode={saveCode} onRun={() => void runCode()} />}
        {!editorOnly && <DsaHindiLessonPanel topicId={active.id} topicTitle={active.title} />}
        {!editorOnly && <DsaRoadmapCompare topics={topics} activeTopic={active.id} completedTopics={done} onSelectTopic={selectTopic} />}<div className="js-course-workbench" id="course-workbench"><section className="js-course-visual"><header><div><span className="js-course-live-dot"/> VISUAL WALKTHROUGH</div><div className="js-course-visual-controls"><button type="button" aria-label={playing ? "Pause animation" : "Play animation"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={14}/> : <Play size={14}/>}</button><button type="button" aria-label="Restart animation" onClick={() => { setPlaying(false); setStep(0); }}><RotateCcw size={14}/></button><span><Timer size={13}/> STEP {String(visualStep + 1).padStart(2, "0")} / {String(walkthrough.length).padStart(2, "0")}</span></div></header><div className="js-course-visual-board"><div className="js-course-array-label">{active.id === "prefix-sums" && actionProgress > 0.25 ? "PREFIX TOTALS" : active.unit === "Graphs" ? "GRAPH NODES" : "INPUT STATE"}</div><div className={`js-course-array${active.id === "stacks" ? " stack-view" : ""}`}>{visualValues.map((value, index) => { const markers = markersByIndex[index] ?? []; const isMarked = markers.length > 0; return <div className={`js-course-cell${isMarked ? " focus" : ""}${index < activeIndex ? " passed" : ""}`} key={`${value}-${index}`} style={{ "--cell-delay": `${index * 45}ms` } as CSSProperties}>{markers.map((marker) => <span className="js-course-marker" key={marker}>{marker}</span>)}<small>i:{index}</small><strong>{value}</strong><i/></div>; })}</div><div className="js-course-state-chips" key={`memory-${active.id}-${visualStep}`}><span>STATE CHANGES</span>{currentStep.memory.map((item, index) => <small key={`${index}-${item}`}>{item}</small>)}</div><div className="js-course-step-copy" key={`${active.id}-${visualStep}`}><span>{String(visualStep + 1).padStart(2, "0")}</span><strong>{currentStep.title}</strong><p>{currentStep.text}</p></div></div><footer><button type="button" onClick={() => { setPlaying(false); setStep((current) => (current - 1 + walkthrough.length) % walkthrough.length); }}><ArrowLeft size={14}/> Previous</button><div>{walkthrough.map((_, index) => <button type="button" key={index} aria-label={`Go to step ${index + 1}`} className={visualStep === index ? "on" : ""} onClick={() => { setPlaying(false); setStep(index); }}/>)}</div><button type="button" onClick={() => { setPlaying(false); setStep((current) => (current + 1) % walkthrough.length); }}>Next <ArrowRight size={14}/></button></footer></section>
        <aside className="js-course-concept"><span>LESSON GUIDE</span><h2>{active.pattern}</h2><p>{active.summary}</p><div><small>LEARNING GOAL</small><strong>{currentStep.title}</strong></div><div><small>TRY IT</small><strong>{active.practice}</strong></div></aside></div>
        <section className="js-execution-trace" aria-label="Code and memory walkthrough">
          <header><div><Database size={14}/><span>LINE-BY-LINE EXECUTION</span></div><strong>LINE {String(traceLine).padStart(2, "0")} · STEP {String(visualStep + 1).padStart(2, "0")}</strong></header>
          <div className="js-trace-layout">
            <div className="js-trace-code" aria-label="Current code with active line">
              {code.split("\n").map((line, index) => <div className={`js-trace-line${index + 1 === traceLine ? " active" : ""}`} key={`${active.id}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><code>{line || " "}</code></div>)}
            </div>
            <aside className="js-memory-board"><div className="js-memory-heading"><span><Database size={13}/> MEMORY AFTER THIS STEP</span><small>{currentStep.memory.length} state updates</small></div>{currentStep.memory.map((item, index) => <p key={`${visualStep}-${item}-${index}`}><i>{String(index + 1).padStart(2, "0")}</i><code>{item}</code></p>)}<small className="js-memory-foot">The highlighted code line and memory snapshot follow the walkthrough controls.</small></aside>
          </div>
        </section>
        {editorOnly && <section className="js-practice" aria-label="JavaScript coding workspace"><header><div><span><Code2 size={15}/> YOUR PRACTICE SPACE</span><h2>Build, run, and refine</h2><p>Your starter code is saved in this browser as you edit.</p></div><button type="button" onClick={() => saveCode(courseCode)}><RotateCcw size={14}/> Reset starter</button></header><div className={`js-editor${editorExpanded ? " is-expanded" : ""}`}><div className="js-editor-bar"><span className="js-editor-dots"><i/><i/><i/></span><strong>{active.id}.js</strong><small>JavaScript <i/> Saved on edit</small><button className="js-editor-expand" type="button" onClick={() => setEditorExpanded(!editorExpanded)} aria-label={editorExpanded ? "Exit full-screen editor" : "Expand editor"} title={editorExpanded ? "Exit full screen" : "Expand editor"}>{editorExpanded ? <Minimize2 size={14}/> : <Maximize2 size={14}/>}</button><button className="js-live-toggle" type="button" onClick={() => { const show = !showLiveVisual; setShowLiveVisual(show); setPlaying(show); }} aria-pressed={showLiveVisual} title="Show the walkthrough, then drag code lines into it"><Eye size={14}/>{showLiveVisual ? "Hide walkthrough" : "Show walkthrough"}</button><button className="js-run-button" type="button" disabled={busy} onClick={() => void runCode()}><CirclePlay size={15}/>{busy ? "Running…" : "Run code"}<kbd>Ctrl / ⌘ + Enter</kbd></button></div><CodeMirror value={code} height={editorExpanded ? "min(76vh, 900px)" : "620px"} extensions={[javascript(), practiceTheme, walkthroughLineField, makeCodeLinesDraggable, dragCodeLine, EditorView.lineWrapping, keymap.of([{ key: "Mod-Enter", run: () => { void runCode(); return true; } }])]} basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true, highlightActiveLineGutter: true, autocompletion: true, bracketMatching: true, closeBrackets: true, tabSize: 2 }} onCreateEditor={(view: EditorView) => { editorView.current = view; view.contentDOM.querySelectorAll<HTMLElement>(".cm-line").forEach((line) => { line.draggable = true; }); }} onChange={saveCode} aria-label={`${active.title} JavaScript code editor`} /><div className="js-output" role="status" aria-live="polite"><div><span><Terminal size={13}/> OUTPUT</span><small>{busy ? "RUNNING" : output ? "LATEST RUN" : "READY"}</small></div><pre>{output || "Run your code to see the result here."}</pre></div></div><div className="js-practice-prompt"><Sparkles size={15}/><span><strong>Practice challenge</strong>{active.practice}</span></div></section>}
      </main>
    </div>
  </section>;
}
