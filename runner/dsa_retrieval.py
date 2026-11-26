"""Small local retrieval corpus for grounding CodexSheet's DSA tutor."""

from __future__ import annotations

import math
import re
from collections import Counter


# Keep passages focused: retrieval works best when each entry covers one idea.
# These are original summaries of standard DSA concepts, not generated answers.
DOCUMENTS = [
    ("Arrays and hash maps", "arrays hashing", "Use a hash map when you need fast membership checks, counts, or a value associated with a key. A single pass is often O(n) time and O(n) extra space. For two-sum, store each seen value and check whether target minus current value has appeared."),
    ("Two pointers", "two pointers sorted arrays strings", "Two pointers track positions that move through a sequence. On sorted arrays, move the left or right pointer according to whether the current sum is too small or too large. This often reduces O(n^2) pair searches to O(n) time and O(1) extra space."),
    ("Sliding window", "sliding window substring subarray", "A sliding window maintains a contiguous range. Expand the right edge to include items; while a constraint is violated, move the left edge and update counts. For many substring or subarray problems this gives O(n) time because each pointer moves forward at most n times."),
    ("Binary search", "binary search sorted monotonic boundary", "Binary search applies to sorted data or any monotonic yes/no condition. Maintain a range that contains the answer, choose a midpoint, and discard the half that cannot contain it. A careful loop invariant and consistent inclusive or half-open bounds prevent off-by-one errors. Time is O(log n)."),
    ("Linked lists", "linked list fast slow pointer cycle", "Linked-list problems often need pointer rewiring rather than indexed access. Save next before changing a link. Fast and slow pointers can detect a cycle or find a midpoint in O(n) time and O(1) extra space."),
    ("Stacks and monotonic stacks", "stack parentheses monotonic next greater", "A stack is useful when the most recent unresolved item should be handled first, such as matching parentheses. A monotonic stack keeps values or indices in increasing or decreasing order to find next-greater or next-smaller elements. Each item is pushed and popped at most once, so the scan is O(n)."),
    ("Queues and BFS", "queue breadth first search shortest path", "Breadth-first search uses a FIFO queue to visit a graph in layers. In an unweighted graph, the first time a node is reached gives its shortest path distance in number of edges. Mark nodes visited when enqueuing to avoid duplicates. Complexity is O(V + E)."),
    ("DFS and graph traversal", "depth first search graph connected components", "Depth-first search explores a node's neighbors before returning. Use it to test reachability, find connected components, or traverse trees. Track visited nodes in graphs with cycles. Adjacency-list traversal takes O(V + E) time; recursion or an explicit stack uses O(V) worst-case space."),
    ("Trees and recursion", "tree recursion preorder inorder postorder", "A recursive tree solution defines what a call returns for one node, handles the empty-tree base case, then combines results from child subtrees. Preorder processes node before children, inorder between children, and postorder after children. A traversal is O(n) time and uses O(h) call stack space for height h."),
    ("Binary search trees", "binary search tree BST inorder", "In a binary search tree, values in the left subtree are smaller and values in the right subtree are larger, subject to the problem's duplicate rule. Inorder traversal visits values in sorted order. Search is O(h), where h is tree height; an unbalanced tree can have h = n."),
    ("Heap and priority queue", "heap priority queue top k", "A binary heap supports reading the minimum or maximum in O(1) and insertion or removal in O(log n). A heap of size k can maintain the k largest items in O(n log k) time and O(k) space. Choose a min-heap or max-heap based on which candidate should be removed."),
    ("Backtracking", "backtracking subsets permutations combinations", "Backtracking builds a partial candidate, explores choices, and undoes each choice before trying the next. Define the decision at each level and the stopping condition. Prune a branch as soon as it cannot lead to a valid answer. The number of candidates can be exponential, so pruning and avoiding duplicate choices matter."),
    ("Dynamic programming", "dynamic programming memoization tabulation", "Dynamic programming fits problems with overlapping subproblems and optimal substructure. Define the state precisely, write the recurrence, identify base cases, then choose memoization or tabulation. Time is usually number of states times work per state; space is the stored states, sometimes reducible when only recent states are needed."),
    ("Greedy algorithms", "greedy intervals scheduling proof", "A greedy algorithm commits to a locally attractive choice. It is correct only when that choice can be justified, often by an exchange argument or an invariant. For interval scheduling, sorting by earliest finishing time allows the largest compatible set; explain why an optimal schedule can be changed to start with that interval."),
    ("Prefix sums", "prefix sum range sum subarray", "A prefix sum stores cumulative totals so a range sum can be computed as prefix[right + 1] minus prefix[left]. Building prefixes is O(n), and each range query is O(1). For subarray-sum counting, pair a running prefix with a frequency map of earlier prefixes."),
    ("Intervals", "interval merge overlap sorting", "For interval merging, sort by start time, then scan left to right. If the next interval starts no later than the current merged end, extend the end; otherwise emit the current interval and start a new one. Sorting dominates at O(n log n), followed by an O(n) scan."),
    ("Tries", "trie prefix tree words autocomplete", "A trie stores strings by shared prefixes. Each edge represents a character and terminal nodes mark complete words. Insert and lookup take O(L) time for word length L, with memory proportional to the stored characters. Tries are useful for prefix queries and word dictionaries."),
    ("Complexity analysis", "time complexity space complexity Big O", "Analyze how work grows with input size n. Consecutive phases add, nested loops multiply, and halving a search range gives logarithmic work. State auxiliary space separately from the input and output when relevant. For recursion, include call-stack depth."),
    ("JavaScript maps and sets", "javascript Map Set object frequency", "JavaScript Map and Set provide average sublinear key lookup and are convenient for frequency counts and membership tests. Map preserves key types; plain object keys are strings or symbols. Use has() to test membership because a stored count of zero is different from a missing key."),
]

TOKEN_RE = re.compile(r"[a-z0-9]+")
STOP_WORDS = {"a", "an", "and", "are", "as", "at", "be", "by", "do", "for", "from", "how", "i", "in", "is", "it", "me", "of", "on", "or", "the", "this", "to", "use", "what", "when", "with", "you", "your"}


def _tokens(text: str) -> list[str]:
    return [token for token in TOKEN_RE.findall(text.lower()) if token not in STOP_WORDS]


def retrieve(query: str, limit: int = 4) -> list[dict[str, str]]:
    """Rank corpus passages using a compact BM25-style lexical score."""
    query_terms = set(_tokens(query))
    if not query_terms:
        return []
    tokenized = [_tokens(" ".join((title, tags, body))) for title, tags, body in DOCUMENTS]
    document_frequency = Counter(term for terms in tokenized for term in set(terms))
    average_length = sum(map(len, tokenized)) / max(len(tokenized), 1)
    scored = []
    for (title, tags, body), terms in zip(DOCUMENTS, tokenized):
        frequencies = Counter(terms)
        length_norm = 1.5 * (1 - 0.75 + 0.75 * len(terms) / max(average_length, 1))
        score = 0.0
        for term in query_terms:
            frequency = frequencies[term]
            if frequency:
                inverse_frequency = math.log(1 + (len(DOCUMENTS) - document_frequency[term] + 0.5) / (document_frequency[term] + 0.5))
                score += inverse_frequency * frequency * 2.5 / (frequency + length_norm)
        if score:
            scored.append((score, title, body))
    scored.sort(key=lambda item: item[0], reverse=True)
    return [{"title": title, "text": body} for _, title, body in scored[:max(0, limit)]]
