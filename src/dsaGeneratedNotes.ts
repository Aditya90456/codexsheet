// dsaGeneratedNotes.ts
// Pre-generated reference notes for each DSA topic.
// Each entry has: concept overview, ASCII diagram, key patterns, complexity table, tips.

export type GeneratedNote = {
  overview: string;
  diagram: string;
  patterns: { name: string; when: string }[];
  complexity: { operation: string; time: string; space: string }[];
  tips: string[];
};

export const generatedNotes: Record<string, GeneratedNote> = {

  "Arrays & Hashing": {
    overview:
      "Arrays store elements in contiguous memory, giving O(1) index access. Hash maps store key→value pairs with O(1) average insert/lookup using a hash function. Together they power almost every interview problem involving counting, grouping, or fast lookups.",
    diagram: `
  INDEX    0    1    2    3    4
  ARRAY  [ 2 ][ 7 ][ 11][ 15][  ]
            ↑              ↑
           target=9: arr[0]+arr[3]=9

  HASH MAP (Two Sum example)
  ┌─────────┬───────┐
  │  value  │ index │
  ├─────────┼───────┤
  │    2    │   0   │
  │    7    │   1   │   ← seen[7]? YES → pair found
  │   11    │   2   │
  └─────────┴───────┘`,
    patterns: [
      { name: "Frequency count", when: "Count occurrences: anagram, top-K, majority element" },
      { name: "Prefix sum", when: "Range sum queries, subarray sum equals K" },
      { name: "Hash set for O(1) lookup", when: "Contains duplicate, longest consecutive sequence" },
      { name: "Two-pass hash map", when: "Two Sum, group anagrams, isomorphic strings" },
    ],
    complexity: [
      { operation: "Array index access", time: "O(1)", space: "—" },
      { operation: "Array search (unsorted)", time: "O(n)", space: "O(1)" },
      { operation: "Hash map insert/lookup", time: "O(1) avg", space: "O(n)" },
      { operation: "Hash map worst case", time: "O(n)", space: "O(n)" },
      { operation: "Prefix sum build", time: "O(n)", space: "O(n)" },
    ],
    tips: [
      "Use a hash map when you need to remember what you've seen.",
      "Prefix sum lets you answer any subarray query in O(1) after O(n) preprocessing.",
      "Sorting first often removes the need for a hash map but costs O(n log n).",
      "Collections.sort vs Arrays.sort: primitives use dual-pivot quicksort, objects use Timsort.",
      "Watch for integer overflow when summing: use long in Java/C++.",
    ],
  },

  "Strings & Two Pointers": {
    overview:
      "Two pointers keep two indices that move toward (or away from) each other. On strings this solves palindrome checks, reversal, and window problems without extra space. Sliding window is a specialised two-pointer where both pointers move right.",
    diagram: `
  PALINDROME CHECK  "r a c e c a r"
   L →             ← R
   L=0 R=6  'r'=='r' ✓
   L=1 R=5  'a'=='a' ✓
   L=2 R=4  'c'=='c' ✓
   L=3 R=3  → L>=R  → IS palindrome

  SLIDING WINDOW  "a b c a b c b b"  k=3
  ┌───┬───┬───┐
  │ a │ b │ c │ → window expands right, shrinks left when constraint breaks
  └───┴───┴───┘
    L           R`,
    patterns: [
      { name: "Opposite ends", when: "Palindrome, reverse, two-sum on sorted array, container with most water" },
      { name: "Fast / slow (same dir)", when: "Remove duplicates in-place, move zeroes" },
      { name: "Sliding window (fixed)", when: "Max sum subarray of size K, average of subarrays" },
      { name: "Sliding window (variable)", when: "Longest substring without repeating chars, min window substring" },
    ],
    complexity: [
      { operation: "Two pointer scan", time: "O(n)", space: "O(1)" },
      { operation: "Sliding window", time: "O(n)", space: "O(k) for window state" },
      { operation: "String reverse", time: "O(n)", space: "O(1) in-place" },
      { operation: "Substring search (naive)", time: "O(n·m)", space: "O(1)" },
      { operation: "KMP / Z-algorithm", time: "O(n+m)", space: "O(m)" },
    ],
    tips: [
      "Draw the pointer positions before coding — most bugs come from off-by-one at the boundary.",
      "Expand right freely; shrink left only when the window breaks the constraint.",
      "Use a char frequency array (size 26) instead of a hash map for lowercase-only strings.",
      "Sliding window + hash map covers most 'longest/shortest substring' problems.",
      "Opposite-end pointers only work on sorted arrays for sum problems.",
    ],
  },

  "Sorting & Searching": {
    overview:
      "Binary search halves the search space each step, giving O(log n) on any monotone condition — not just sorted arrays. The key insight: define a predicate P(x) and find the first x where P(x) becomes true.",
    diagram: `
  BINARY SEARCH on sorted array [1,3,5,7,9,11]
  target = 7
  lo=0  hi=5  mid=2  arr[2]=5  < 7  → lo=3
  lo=3  hi=5  mid=4  arr[4]=9  > 7  → hi=3
  lo=3  hi=3  mid=3  arr[3]=7  = 7  → FOUND ✓

  SEARCH SPACE REDUCTION (find min in rotated array)
  [ 4, 5, 6, 7, 0, 1, 2 ]
                ↑
          rotation point = minimum
  If arr[mid] > arr[hi] → min is to the right
  Else                  → min is to the left (or at mid)`,
    patterns: [
      { name: "Classic binary search", when: "Sorted array, find exact value or insertion point" },
      { name: "Binary search on answer", when: "Min/max problem: 'is K feasible?' predicate" },
      { name: "Rotated array search", when: "Search in rotated sorted array, find minimum" },
      { name: "Merge sort", when: "Count inversions, sort linked list, stable sort needed" },
    ],
    complexity: [
      { operation: "Binary search", time: "O(log n)", space: "O(1)" },
      { operation: "Merge sort", time: "O(n log n)", space: "O(n)" },
      { operation: "Quick sort (avg)", time: "O(n log n)", space: "O(log n)" },
      { operation: "Quick sort (worst)", time: "O(n²)", space: "O(n)" },
      { operation: "Counting / Radix sort", time: "O(n+k)", space: "O(k)" },
    ],
    tips: [
      "Template: lo=0, hi=n-1, while lo<=hi, mid=lo+(hi-lo)/2 — avoids overflow.",
      "'Binary search on answer': if you can check feasibility in O(n), search gives O(n log n) total.",
      "For 'first true' problems use lo<hi and converge to lo; for exact match use lo<=hi.",
      "Quick select (Lomuto/Hoare) finds k-th smallest in O(n) average.",
      "Radix sort beats O(n log n) when keys are bounded integers.",
    ],
  },

  "Stacks & Queues": {
    overview:
      "A stack is LIFO; a queue is FIFO. The monotonic stack keeps elements in a strictly increasing or decreasing order and answers 'next greater/smaller element' queries in O(n) total.",
    diagram: `
  STACK (LIFO)         QUEUE (FIFO)
  push →  [3]          enqueue → [ 1 | 2 | 3 ] → dequeue
          [2]                      front       back
          [1]  ← top

  MONOTONIC STACK  "next greater element"
  arr = [2, 1, 5, 3, 6, 4]
  stack keeps indices of unsatisfied elements (decreasing values)

  i=0  push 2    stack:[2]
  i=1  push 1    stack:[2,1]
  i=2  5>1 pop→ NGE[1]=5; 5>2 pop→ NGE[2]=5; push 5  stack:[5]
  i=3  push 3    stack:[5,3]
  i=4  6>3 pop→ NGE[3]=6; 6>5 pop→ NGE[5]=6; push 6  stack:[6]`,
    patterns: [
      { name: "Valid parentheses", when: "Bracket matching, decode string, evaluate expression" },
      { name: "Monotonic stack (inc)", when: "Next greater element, daily temperatures, largest rectangle" },
      { name: "Monotonic stack (dec)", when: "Next smaller element, trapping rain water" },
      { name: "BFS with queue", when: "Level-order traversal, shortest path in unweighted graph" },
    ],
    complexity: [
      { operation: "Stack push/pop", time: "O(1)", space: "O(n)" },
      { operation: "Queue enqueue/dequeue", time: "O(1)", space: "O(n)" },
      { operation: "Monotonic stack pass", time: "O(n) total", space: "O(n)" },
      { operation: "Min-stack (extra stack)", time: "O(1) all ops", space: "O(n)" },
    ],
    tips: [
      "Monotonic stack processes each element at most twice (push + pop) → O(n).",
      "For 'largest rectangle in histogram' keep an increasing stack of indices.",
      "Min-stack: maintain a parallel stack of minimums seen so far.",
      "BFS always gives shortest path in unweighted graphs — DFS does not.",
      "Use deque for sliding-window maximum (monotonic deque pattern).",
    ],
  },

  "Linked Lists": {
    overview:
      "Linked lists store elements as nodes with a value and a next pointer. No index access, but O(1) insert/delete at a known node. Fast/slow pointers (Floyd's algorithm) detect cycles and find midpoints without extra space.",
    diagram: `
  SINGLY LINKED LIST
  head
   ↓
  [1] → [2] → [3] → [4] → [5] → null

  FAST/SLOW POINTERS (cycle detection)
  slow moves 1 step, fast moves 2 steps
  If they meet → cycle exists

  [1] → [2] → [3] → [4]
                ↑         ↓
               [6] ← [5]

  REVERSAL (in-place)
  prev=null  cur=head
  prev ← [1] → [2] → [3]
  null ← [1] ← [2] ← [3]  (after reversal)`,
    patterns: [
      { name: "Fast/slow pointers", when: "Cycle detection, find middle, palindrome check" },
      { name: "Dummy head node", when: "Remove nth from end, merge lists — avoids edge cases at head" },
      { name: "In-place reversal", when: "Reverse list, reverse k-group, palindrome linked list" },
      { name: "Two-pointer merge", when: "Merge two sorted lists, merge K sorted lists (use heap)" },
    ],
    complexity: [
      { operation: "Access by index", time: "O(n)", space: "O(1)" },
      { operation: "Insert/delete at node", time: "O(1)", space: "O(1)" },
      { operation: "Search", time: "O(n)", space: "O(1)" },
      { operation: "Reverse", time: "O(n)", space: "O(1)" },
      { operation: "Merge K sorted (heap)", time: "O(n log k)", space: "O(k)" },
    ],
    tips: [
      "Always draw the pointer reassignment order — prev, cur, next — before coding reversal.",
      "Dummy head eliminates the special case of modifying the actual head node.",
      "Fast pointer reaches end when slow is at the middle (useful for palindrome).",
      "To find the start of a cycle: after detection move one pointer to head, advance both by 1.",
      "Deep copy with random pointers: use a hash map (node → clone) in one pass.",
    ],
  },

  "Trees & BSTs": {
    overview:
      "Binary trees have at most two children. BSTs maintain left < node < right, giving O(h) operations where h = O(log n) balanced or O(n) skewed. DFS uses the call stack; BFS uses a queue.",
    diagram: `
  BINARY SEARCH TREE
         8
        / \\
       3   10
      / \\    \\
     1   6    14
        / \\   /
       4   7  13

  DFS TRAVERSALS (root=8)
  Pre-order  (NLR): 8 3 1 6 4 7 10 14 13
  In-order   (LNR): 1 3 4 6 7 8 10 13 14  ← sorted for BST!
  Post-order (LRN): 1 4 7 6 3 13 14 10 8

  BFS LEVEL ORDER: [8] [3,10] [1,6,14] [4,7,13]`,
    patterns: [
      { name: "DFS recursive", when: "Height, diameter, path sum, validate BST, LCA" },
      { name: "BFS (queue)", when: "Level order, right side view, zigzag, min depth" },
      { name: "In-order traversal", when: "BST problems: k-th smallest, sorted order, successor" },
      { name: "Divide & conquer", when: "Construct tree from traversals, flatten tree" },
    ],
    complexity: [
      { operation: "BST search/insert/delete", time: "O(h)", space: "O(h) stack" },
      { operation: "Balanced BST (AVL/RB)", time: "O(log n)", space: "O(log n)" },
      { operation: "DFS full traversal", time: "O(n)", space: "O(h)" },
      { operation: "BFS full traversal", time: "O(n)", space: "O(w) max width" },
    ],
    tips: [
      "BST in-order always produces a sorted sequence — use it to validate or extract sorted values.",
      "LCA: if both nodes are in the same subtree, recurse there; otherwise current node is LCA.",
      "Diameter = max(leftHeight + rightHeight) across all nodes — compute in a single DFS.",
      "Iterative DFS uses an explicit stack; useful when recursion depth is a concern.",
      "Serialise a tree with pre-order + a null marker; deserialise with a queue.",
    ],
  },

  "Heaps & Priority Queues": {
    overview:
      "A binary heap is a complete binary tree stored in an array where the parent is always larger (max-heap) or smaller (min-heap) than its children. It gives O(1) peek and O(log n) insert/delete, making it ideal for top-K and stream problems.",
    diagram: `
  MIN-HEAP (array representation)
  Index:  0   1   2   3   4   5
  Value: [1] [3] [2] [6] [5] [4]

        1          ← index 0
       / \\
      3   2        ← index 1, 2
     / \\ /
    6  5 4         ← index 3, 4, 5

  Parent of i  = (i-1) / 2
  Left child   = 2i + 1
  Right child  = 2i + 2

  HEAP OPERATIONS
  insert   → add at end, bubble UP   O(log n)
  poll min → swap root↔last, bubble DOWN  O(log n)`,
    patterns: [
      { name: "Min-heap for top-K largest", when: "Keep heap size K; if new > heap.min, replace min" },
      { name: "Max-heap for top-K smallest", when: "Keep heap size K; if new < heap.max, replace max" },
      { name: "Two heaps", when: "Sliding window median: max-heap for lower half, min-heap for upper" },
      { name: "Heap + hash map", when: "Task scheduler, reorganise string, frequency-based problems" },
    ],
    complexity: [
      { operation: "Insert", time: "O(log n)", space: "—" },
      { operation: "Peek min/max", time: "O(1)", space: "—" },
      { operation: "Poll min/max", time: "O(log n)", space: "—" },
      { operation: "Build heap from array", time: "O(n)", space: "O(1) in-place" },
      { operation: "Heap sort", time: "O(n log n)", space: "O(1)" },
    ],
    tips: [
      "Top-K largest → min-heap of size K (counter-intuitive but correct).",
      "Top-K smallest → max-heap of size K.",
      "Two-heap median: keep sizes equal (or left = right+1); median is left.max or average.",
      "Dijkstra's shortest path uses a min-heap on (distance, node).",
      "In Python use heapq (min-heap); for max-heap negate values.",
    ],
  },

  "Graphs & Topological Sort": {
    overview:
      "Graphs are nodes (vertices) connected by edges. BFS finds shortest paths in unweighted graphs; DFS finds cycles and connectivity. Topological sort orders a DAG so every edge goes from earlier to later.",
    diagram: `
  ADJACENCY LIST
  0 → [1, 2]
  1 → [2, 3]
  2 → [4]
  3 → []
  4 → []

  BFS from 0 (shortest path)
  queue: [0]  visited: {0}
  → dequeue 0, enqueue 1,2    dist[1]=1, dist[2]=1
  → dequeue 1, enqueue 3      dist[3]=2
  → dequeue 2, enqueue 4      dist[4]=2

  TOPOLOGICAL SORT (Kahn's algorithm)
  in-degree: [0,1,2,0,2]  → start with nodes of in-degree 0: [0,3]
  process 0 → reduce neighbours → process in BFS order`,
    patterns: [
      { name: "BFS", when: "Shortest path (unweighted), level-by-level, bipartite check" },
      { name: "DFS", when: "Cycle detection, connected components, path existence" },
      { name: "Union-Find (DSU)", when: "Dynamic connectivity, number of islands, redundant connection" },
      { name: "Topological sort (Kahn / DFS)", when: "Course schedule, alien dictionary, task ordering" },
      { name: "Dijkstra", when: "Shortest path in weighted graph (non-negative weights)" },
    ],
    complexity: [
      { operation: "BFS / DFS", time: "O(V + E)", space: "O(V)" },
      { operation: "Union-Find (path compress)", time: "O(α(n)) per op", space: "O(V)" },
      { operation: "Topological sort", time: "O(V + E)", space: "O(V)" },
      { operation: "Dijkstra (heap)", time: "O((V+E) log V)", space: "O(V)" },
      { operation: "Bellman-Ford", time: "O(V·E)", space: "O(V)" },
    ],
    tips: [
      "Mark nodes visited BEFORE enqueuing in BFS, not after dequeuing — avoids duplicates.",
      "Union-Find with path compression + union by rank is nearly O(1) per operation.",
      "Cycle in directed graph: DFS with three states (unvisited, in-stack, done).",
      "Cycle in undirected: DFS and check if a neighbour is visited but is not the parent.",
      "Topological sort only exists for DAGs (directed acyclic graphs).",
    ],
  },

  "Backtracking": {
    overview:
      "Backtracking is DFS on a decision tree. At each step you make a choice, recurse, then undo the choice (backtrack). Pruning — skipping branches that can't lead to a solution — is what makes it efficient.",
    diagram: `
  SUBSETS of [1,2,3]
  decide at each index: include or skip

                    []
              /           \\
           [1]              []
          /   \\           /   \\
       [1,2]  [1]       [2]   []
       /   \\   |   \\    |  \\   |  \\
   [1,2,3][1,2][1,3][1][2,3][2][3][]

  PERMUTATIONS of [1,2,3]  — swap in-place
  fix index 0: [1,_,_] [2,_,_] [3,_,_]
  fix index 1 for [1,_,_]: [1,2,3] [1,3,2]
  ...total 3! = 6 permutations`,
    patterns: [
      { name: "Subsets / power set", when: "Generate all subsets (include/exclude at each step)" },
      { name: "Permutations", when: "All orderings — swap in-place or use a used[] boolean array" },
      { name: "Combinations", when: "Choose K items from N — advance start index to avoid duplicates" },
      { name: "Constraint pruning", when: "N-Queens, Sudoku solver — prune early if constraint is broken" },
    ],
    complexity: [
      { operation: "Subsets (2^n)", time: "O(n · 2^n)", space: "O(n) stack" },
      { operation: "Permutations (n!)", time: "O(n · n!)", space: "O(n) stack" },
      { operation: "Combinations C(n,k)", time: "O(k · C(n,k))", space: "O(k) stack" },
      { operation: "N-Queens pruning", time: "O(n!)", space: "O(n)" },
    ],
    tips: [
      "Template: choose → recurse → unchoose (undo).",
      "To avoid duplicate subsets from duplicate input: sort first, skip nums[i]==nums[i-1] at same depth.",
      "N-Queens: use three sets (cols, diagonals, anti-diagonals) for O(1) conflict check.",
      "Sudoku: try digits 1–9, prune if row/col/box already has that digit.",
      "Memoisation turns backtracking into DP when subproblems overlap.",
    ],
  },

  "Dynamic Programming": {
    overview:
      "DP solves a problem by breaking it into overlapping subproblems and storing results to avoid recomputation. Every DP has a state definition, a recurrence relation, and a base case.",
    diagram: `
  1-D DP: Climbing Stairs (n=5)
  dp[i] = ways to reach step i
  dp[0]=1  dp[1]=1
  dp[2]=dp[1]+dp[0]=2
  dp[3]=dp[2]+dp[1]=3
  dp[4]=dp[3]+dp[2]=5
  dp[5]=dp[4]+dp[3]=8

  2-D DP: Longest Common Subsequence "ABCDE" vs "ACE"
      ""  A  C  E
  ""   0  0  0  0
  A    0  1  1  1
  B    0  1  1  1
  C    0  1  2  2
  D    0  1  2  2
  E    0  1  2  3  ← LCS = 3`,
    patterns: [
      { name: "Linear DP", when: "House robber, climbing stairs, Fibonacci variants" },
      { name: "Knapsack (0/1)", when: "Subset sum, partition equal subset, target sum" },
      { name: "LCS / edit distance", when: "Longest common subsequence, edit distance, wildcard matching" },
      { name: "Matrix chain / interval DP", when: "Burst balloons, palindrome partition, matrix chain multiply" },
      { name: "State machine DP", when: "Best time to buy stock with cooldown/transaction limit" },
    ],
    complexity: [
      { operation: "1-D DP (n states)", time: "O(n)", space: "O(n) → O(1) with rolling" },
      { operation: "2-D DP (n×m states)", time: "O(n·m)", space: "O(n·m) → O(m) rolling" },
      { operation: "Knapsack", time: "O(n·W)", space: "O(W) 1-D optimised" },
      { operation: "LCS", time: "O(n·m)", space: "O(min(n,m))" },
    ],
    tips: [
      "Define the state clearly before writing the recurrence: dp[i] = 'answer for first i items'.",
      "Draw the DP table for small inputs before generalising.",
      "Space optimise by keeping only the previous row (or two values) when recurrence only looks back one step.",
      "Top-down (memo) is easier to reason about; bottom-up (tabulation) is usually faster in practice.",
      "If the state space is too large, look for greedy — DP may not be the right tool.",
    ],
  },

  "Greedy & Intervals": {
    overview:
      "Greedy algorithms make the locally optimal choice at each step without reconsidering past choices. Interval problems almost always sort by start or end time first, then apply a greedy scan.",
    diagram: `
  INTERVAL SCHEDULING (max non-overlapping intervals)
  Sort by END time:
  [1,3] [2,4] [3,5] [4,6]
     ↑
  Pick [1,3] (earliest end)
  Skip [2,4] (overlaps: start 2 < end 3)
  Pick [3,5] (start 3 >= end 3) ✓
  Skip [4,6] (overlaps: start 4 < end 5)
  Result: 2 intervals

  MERGE INTERVALS
  Sort by start: [1,3][2,6][8,10][15,18]
  curr=[1,3], next=[2,6] → 2≤3 → merge→[1,6]
  curr=[1,6], next=[8,10]→ 8>6 → push [1,6], curr=[8,10]`,
    patterns: [
      { name: "Sort by end time", when: "Max non-overlapping intervals, activity selection" },
      { name: "Sort by start time", when: "Merge intervals, insert interval" },
      { name: "Min-heap for active intervals", when: "Meeting rooms II, minimum platforms" },
      { name: "Greedy on sorted array", when: "Jump game, gas station, candy distribution" },
    ],
    complexity: [
      { operation: "Sort intervals", time: "O(n log n)", space: "O(1)–O(n)" },
      { operation: "Merge intervals (after sort)", time: "O(n)", space: "O(n)" },
      { operation: "Meeting rooms II (heap)", time: "O(n log n)", space: "O(n)" },
      { operation: "Jump game greedy", time: "O(n)", space: "O(1)" },
    ],
    tips: [
      "Always prove greedy correctness with an exchange argument or by contradiction.",
      "Meeting Rooms II trick: sort start and end separately, use two pointers.",
      "Jump Game: track the max reachable index; if i > max reachable, return false.",
      "Gas Station: total gas ≥ total cost → solution exists; start from the first station after a deficit.",
      "Candy: two passes — left-to-right then right-to-left, take max at each position.",
    ],
  },

  "Bit Manipulation": {
    overview:
      "Bit operations work directly on binary representations and run in O(1) for fixed-width integers. They are used for fast flags, XOR-based tricks, and power-of-two checks.",
    diagram: `
  COMMON BIT OPERATIONS
  ┌────────────────────┬──────────────┬─────────────────────┐
  │ Operation          │ Expression   │ Example (a=0b1010)  │
  ├────────────────────┼──────────────┼─────────────────────┤
  │ Check bit i        │ (a>>i) & 1   │ i=1 → 1             │
  │ Set bit i          │ a | (1<<i)   │ i=0 → 0b1011        │
  │ Clear bit i        │ a & ~(1<<i)  │ i=1 → 0b1000        │
  │ Toggle bit i       │ a ^ (1<<i)   │ i=3 → 0b0010        │
  │ Clear lowest set   │ a & (a-1)    │ 0b1010 → 0b1000     │
  │ Isolate lowest set │ a & (-a)     │ 0b1010 → 0b0010     │
  │ Power of two?      │ a&(a-1)==0   │ 8=0b1000 → true     │
  └────────────────────┴──────────────┴─────────────────────┘

  XOR TRICK: a^a=0, a^0=a → find single number in pairs
  [2,3,2,4,3]  XOR all → 2^3^2^4^3 = 4`,
    patterns: [
      { name: "XOR for pairs", when: "Single number, missing number, find the two non-duplicate numbers" },
      { name: "Bit masking", when: "Enumerate subsets with bitmask DP, track visited states" },
      { name: "Count set bits", when: "Hamming weight, Hamming distance, reverse bits" },
      { name: "Power of two check", when: "n & (n-1) == 0 — also used to clear lowest set bit" },
    ],
    complexity: [
      { operation: "Any single bit op", time: "O(1)", space: "O(1)" },
      { operation: "Count set bits (Brian Kernighan)", time: "O(k) k=set bits", space: "O(1)" },
      { operation: "Bitmask DP (n items)", time: "O(2^n · n)", space: "O(2^n)" },
      { operation: "Reverse bits", time: "O(32)", space: "O(1)" },
    ],
    tips: [
      "n & (n-1) clears the lowest set bit — use it in a loop to count set bits.",
      "XOR is its own inverse: use it to swap without a temp variable.",
      "Bitmask DP is feasible up to ~20 items (2^20 ≈ 1M states).",
      "Signed right shift (>>) fills with sign bit in Java/C++ — use unsigned right shift (>>>) in Java for bit problems.",
      "Negative numbers in two's complement: -n = ~n + 1.",
    ],
  },
};
