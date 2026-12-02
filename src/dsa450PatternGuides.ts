export type Dsa450PatternGuide = { signal: string; firstMove: string };

// Original CodexSheet study notes. These teach recognition and a first move;
// they do not reproduce another creator's lesson or worksheet copy.
export const dsa450PatternGuides: Record<string, Dsa450PatternGuide> = {
  "Arrays & Hashing": { signal: "You need fast membership, frequency counts, or a lookup by value.", firstMove: "Choose a set or map, then state what each key represents before scanning." },
  "Two Pointers": { signal: "A sorted sequence, pair/triplet search, or an in-place partition is involved.", firstMove: "Place pointers where their movement rules are clear; move one only when its condition is proven." },
  "Sliding Window": { signal: "The answer is a contiguous range, often with a size or constraint to maintain.", firstMove: "Track the window state as you expand right; shrink left while the constraint is broken." },
  "Prefix Sum": { signal: "You need repeated range sums or counts of subarrays with a target total.", firstMove: "Store cumulative totals; compare the current prefix with the earlier prefix you need." },
  Intervals: { signal: "Ranges overlap, touch, or compete for time or resources.", firstMove: "Sort by start or end, then merge or select using one consistent boundary rule." },
  "Binary Search": { signal: "The data is ordered, or a yes/no feasibility check changes monotonically.", firstMove: "Define the search bounds and invariant; for answer-space search, write the feasibility check first." },
  Sorting: { signal: "Ordering the values can turn a difficult comparison into a simple scan.", firstMove: "Sort by the field that exposes the needed relationship, then scan once." },
  "Matrix Traversal": { signal: "The input is a grid and the answer depends on row, column, or neighbor movement.", firstMove: "Choose a traversal order and mark visited cells when they enter the work queue or stack." },
  "String Matching": { signal: "A substring or pattern must be found repeatedly or efficiently in text.", firstMove: "Look for reusable prefix/suffix information instead of restarting comparisons at every position." },
  "String Processing": { signal: "The challenge is parsing, transforming, or validating characters and tokens.", firstMove: "Define the input grammar or character rules, then process each character with explicit state." },
  "Linked List Pointers": { signal: "Nodes must be rewired, compared, or traversed without random access.", firstMove: "Draw next pointers before changing them; use a dummy node when head updates are awkward." },
  "Stack & Queue": { signal: "You need last-in-first-out history, first-in-first-out exploration, or a nearest greater/smaller value.", firstMove: "Use a queue for level order, a stack for deferred work, and a monotonic stack for nearest boundaries." },
  "Tree DFS": { signal: "A tree answer depends on each node's descendants or a root-to-leaf path.", firstMove: "Write what the recursive call returns and combine child results at the parent." },
  "Tree BFS": { signal: "The problem asks for levels, nearest depth, or breadth-wise tree order.", firstMove: "Process the queue one level at a time and record each level's size before expanding it." },
  "BST Operations": { signal: "A binary search tree's ordering can narrow a search or validate a range.", firstMove: "Carry valid lower and upper bounds; use inorder order when sorted values are useful." },
  "Heap / Priority Queue": { signal: "You repeatedly need the smallest/largest item or a running top K.", firstMove: "Keep only the candidates needed in a heap sized to the result you must preserve." },
  "Graph Traversal": { signal: "Items form a network and you need reachability, components, or a path.", firstMove: "Build adjacency lists, mark visited on discovery, and choose BFS for fewest edges or DFS for exploration." },
  "Shortest Path": { signal: "A route with minimum total cost or number of steps is required.", firstMove: "Check edge weights: use BFS for equal weights, Dijkstra for nonnegative weights, and relax edges when needed." },
  "Topological Sort": { signal: "Tasks have prerequisites, dependencies, or a directed ordering constraint.", firstMove: "Count indegrees and remove ready nodes; if some nodes remain, a cycle blocks the ordering." },
  Backtracking: { signal: "You must enumerate valid combinations, arrangements, or paths under constraints.", firstMove: "Choose, recurse, and undo; prune a branch as soon as it cannot lead to a valid answer." },
  Greedy: { signal: "A locally best choice may safely build an optimal result, often after sorting.", firstMove: "State why the choice is safe (exchange argument or invariant) before committing to it." },
  "Dynamic Programming": { signal: "Subproblems repeat, and the answer can be built from smaller states.", firstMove: "Define the state and recurrence first; then choose memoization or a bottom-up order." },
  Trie: { signal: "Many words share prefixes, or prefix search must be fast.", firstMove: "Represent each character edge explicitly and mark terminal nodes for complete words." },
  "Bit Manipulation": { signal: "Values encode flags, parity, subsets, or compact binary states.", firstMove: "Write the bit operation in binary and test sign, width, and zero edge cases." },
  "Math & Number Theory": { signal: "The constraints suggest a mathematical invariant, divisor property, or modular result.", firstMove: "Reduce the problem to a number property, then account for overflow and boundary values." },
  "Disjoint Set Union": { signal: "You need to join groups or repeatedly ask whether two items are connected.", firstMove: "Use path compression and union by size/rank; compare roots to test connectivity." },
  "Segment Tree": { signal: "Point updates and range queries must both be fast over an array.", firstMove: "Choose the aggregate operation, build the tree, then implement range query and update consistently." },
};
