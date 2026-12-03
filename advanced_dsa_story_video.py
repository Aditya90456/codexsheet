"""Create a one-hour, story-led Advanced DSA slide video.

Usage:
    python -m pip install -r video-requirements.txt
    python advanced_dsa_story_video.py

Requires Pillow and an FFmpeg build with H.264 (libx264) support on PATH.
Produces advanced_dsa_story.mp4, 60 slide PNGs, and a slide/narration outline.
Each slide is held for 60 seconds (60 minutes total). The narration prompts are
provided as presenter notes; the MP4 is intentionally a visual lesson without
generated voice audio.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


W, H = 1280, 720
OUT = Path(__file__).resolve().parent
FRAMES = OUT / "advanced_dsa_frames"
BG = (9, 17, 31)
PANEL = (18, 31, 51)
WHITE = (235, 243, 255)
MUTED = (157, 177, 204)
CYAN = (49, 211, 218)
GOLD = (255, 191, 89)
GREEN = (122, 224, 167)
FONT_PATHS = [
    "C:/Windows/Fonts/aptos.ttf",
    "C:/Windows/Fonts/segoeui.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]


# Every beat has a learner-facing idea plus a spoken story cue for the teacher.
# Twelve chapters × five beats × one minute = exactly sixty minutes.
CHAPTERS = [
    ("01 · The midnight outage", "Incident framing", [
        ("The city goes dark", "Aarav and Bittu are on call when the night-route service starts timing out. Their mission: restore safe routes before sunrise.", "Three requests fail at once: shortest route, live traffic update, and a blocked bridge. Which shared model could explain all three?"),
        ("Translate the story", "Represent intersections as vertices, roads as edges, and travel costs as weights. A bridge closure changes the graph itself.", "Aarav writes down the input, output, constraints, and whether weights can be negative before choosing an algorithm."),
        ("The complexity budget", "At 200,000 intersections, an O(V²) scan is not a fallback. Sparse graphs call for adjacency lists and heap-based processing.", "Bittu estimates V, E, memory, and update frequency. They set a latency budget before touching code."),
        ("State the invariant", "For every algorithm, name what is already known and why it stays correct after one step.", "They agree to defend each optimization with an invariant and a counterexample search."),
        ("The investigation map", "Tonight’s toolkit: shortest paths, SCCs, trees, flows, DP, range queries, strings, and amortized analysis.", "Aarav assigns Bittu the data pipeline while he traces a failing route. They will compare proofs, not just runtimes."),
    ]),
    ("02 · Routes through live traffic", "Shortest paths", [
        ("Nonnegative roads", "Dijkstra settles the unsettled vertex with minimum tentative distance; nonnegative edges make settlement final.", "Bittu spots that every travel time is nonnegative, so Dijkstra fits this snapshot."),
        ("Heap implementation", "Use adjacency lists and a min-heap. Push improved labels; skip stale heap entries when popped.", "Aarav explains why decrease-key is optional: duplicate entries are safe with a stale-distance check."),
        ("Complexity and limits", "Binary heap: O((V+E) log V) time and O(V+E) space. Dense graphs may favor a different representation.", "They compare the bound against the service’s sparse road network and memory budget."),
        ("A negative toll appears", "Dijkstra is invalid with negative edges. Bellman–Ford handles them in O(VE) and detects reachable negative cycles.", "Aarav rejects the tempting patch of keeping Dijkstra; Bittu finds a promotional rebate edge below zero."),
        ("Choose by workload", "Use BFS for unit weights, 0–1 BFS for weights in {0,1}, Dijkstra for nonnegative weights, Bellman–Ford for negatives.", "They make the edge-weight domain an explicit contract in the route API."),
    ]),
    ("03 · A shortcut for every pair", "Floyd–Warshall and Johnson", [
        ("All destinations matter", "Floyd–Warshall updates dist[i][j] through each intermediate k: O(V³) time, O(V²) space.", "The control room needs every district-to-district cost for a small hub graph."),
        ("Loop order is the proof", "For each k, dist[i][j] may improve through k. Keep k outermost to preserve the recurrence’s meaning.", "Bittu swaps the loops experimentally, then asks Aarav to explain which invariant the change breaks."),
        ("Sparse, many-source graph", "Johnson reweights with Bellman–Ford potentials, then runs Dijkstra from each source.", "For a larger sparse map with occasional negative edges and no negative cycle, Johnson is the stronger option."),
        ("Recover the route", "Store a predecessor or next-hop table alongside distances; update it whenever a relaxation succeeds.", "Aarav checks that the displayed route actually sums to the reported distance."),
        ("Prove the edge cases", "Unreachable pairs stay infinite; negative cycles make shortest paths undefined for affected pairs.", "They add tests for disconnected districts, equal routes, and negative-cycle reporting."),
    ]),
    ("04 · The hidden one-way districts", "Strongly connected components", [
        ("Reachability is asymmetric", "In a directed graph, u reaching v does not imply v reaches u. SCCs group mutual reachability.", "Bittu notices one-way roads create districts that look connected on a map but cannot be traversed both ways."),
        ("Kosaraju’s two passes", "Run DFS finishing order, reverse every edge, then explore in decreasing finish time.", "Aarav sketches why the reverse graph exposes components in a safe order."),
        ("Tarjan’s stack", "One DFS uses discovery indices, low links, and a stack to emit SCCs in O(V+E).", "They choose Tarjan to avoid storing a second graph, while watching recursion depth."),
        ("Collapse the graph", "Contract each SCC to one node; the condensation graph is a DAG.", "The team can now reason about which one-way regions are reachable from the rescue depot."),
        ("Engineering detail", "Iterative DFS avoids stack overflow on deep graphs; distinguish tree edges from back edges carefully.", "Bittu reviews a chain with 200,000 vertices to catch recursion and low-link mistakes."),
    ]),
    ("05 · The rescue network", "Minimum spanning trees", [
        ("Connect every shelter cheaply", "A spanning tree connects all vertices with V−1 edges and no cycle.", "Aarav reframes emergency radio links as a minimum-cost connectivity problem."),
        ("Kruskal’s greedy choice", "Sort edges and add an edge only when its endpoints are in different DSU components.", "Bittu explains why skipping cycle-forming edges preserves the possibility of an optimum."),
        ("Disjoint set union", "Path compression plus union by size gives near-constant amortized operations: O(α(V)) each.", "They trace parent pointers and verify component sizes after each union."),
        ("Prim’s alternative", "Grow one tree by the cheapest crossing edge; a heap implementation suits adjacency-list graphs.", "The graph is now very dense, so they compare Prim’s practical behavior with Kruskal’s sort."),
        ("What an MST does not say", "An MST minimizes total connection cost, not every pair’s shortest-path distance.", "Aarav prevents the team from using the tree as a substitute route planner."),
    ]),
    ("06 · Capacity at the bridge", "Maximum flow and cuts", [
        ("Model bottlenecks", "Capacities bound how much rescue traffic each road can carry; flow conserves value at intermediate nodes.", "Bittu models the blocked bridge as a capacity bottleneck and asks how much traffic can still pass."),
        ("Residual graph", "A residual edge records unused forward capacity and the ability to cancel prior flow backward.", "Aarav walks through a rerouting path that only exists because reverse residual edges exist."),
        ("Dinic’s algorithm", "BFS builds a level graph; blocking-flow DFS pushes along increasing levels. Repeat until sink is unreachable.", "They use Dinic for the moderate network, while noting worst-case behavior depends on graph structure."),
        ("Max-flow min-cut", "The maximum flow value equals the minimum separating cut capacity.", "When the algorithm stops, reachable vertices in the residual graph reveal the limiting cut."),
        ("Recover a certificate", "Report both a feasible flow and a cut with equal value to make the answer independently checkable.", "Bittu gives operations a proof they can inspect instead of only a number."),
    ]),
    ("07 · Fuel for the evacuation", "Dynamic programming", [
        ("Define the state first", "Let dp[i][f] be the best value after i choices with fuel f; a precise state prevents accidental reuse.", "Aarav models limited supplies: each resource can be used once, so item order must not change the answer."),
        ("0/1 knapsack", "For each item, update capacities downward so the current item cannot be selected twice.", "Bittu traces a one-item example and catches the classic ascending-loop bug."),
        ("Compress dimensions", "A one-dimensional DP saves space when each row depends only on the previous row.", "They reduce O(nW) memory to O(W), then preserve the dependency order."),
        ("Reconstruct decisions", "Store choices or recompute carefully to recover which supplies were selected.", "The dispatcher needs the actual packing list, not just the maximum value."),
        ("Bound the state space", "Pseudo-polynomial O(nW) is only practical when W is modest; inspect numeric constraints.", "Aarav rejects an apparently polynomial solution when the capacity is 10^9."),
    ]),
    ("08 · Live updates in the control room", "Segment trees and Fenwick trees", [
        ("The map changes every second", "Point updates and range aggregates are a different workload from static prefix sums.", "Bittu needs the total delay over any road-id interval after individual delays change."),
        ("Fenwick tree", "A Fenwick tree supports point add and prefix sum in O(log n), with compact O(n) storage.", "Aarav derives the lowbit jump and checks the one-based index convention."),
        ("Segment tree", "A segment tree combines child summaries and supports point updates and range queries in O(log n).", "They choose a segment tree because the operation is a custom minimum-plus-count summary."),
        ("Lazy propagation", "Store a pending range operation on a node and push it only when descending into its children.", "Bittu tests two overlapping range additions, then queries a subrange to verify the push logic."),
        ("Monoid viewpoint", "Associativity and an identity element make summaries composable; order matters for noncommutative operations.", "Aarav checks that the query merge preserves left-to-right order for matrix products."),
    ]),
    ("09 · Predicting demand", "Monotonic structures and binary search", [
        ("Next greater delay", "A monotonic stack finds next-greater relationships in O(n), because each item is pushed and popped once.", "They identify the first future congestion reading that exceeds each current reading."),
        ("Sliding window maximum", "A monotonic deque keeps candidate indices in decreasing value order and expires old indices.", "Bittu contrasts the deque with a heap whose stale entries need extra bookkeeping."),
        ("Search the answer", "If feasibility is monotone in a candidate value, binary-search the boundary and prove the predicate direction.", "Aarav searches the minimum fleet size that can finish all deliveries by the deadline."),
        ("Parametric feasibility", "A greedy checker can turn an optimization problem into repeated yes/no decisions.", "They verify that adding more vehicles never changes a feasible instance back to infeasible."),
        ("Off-by-one defense", "Maintain a clear feasible/infeasible bracket and use overflow-safe midpoint arithmetic.", "Bittu writes down what lo and hi mean before coding the loop."),
    ]),
    ("10 · The dispatcher’s word index", "Tries and string matching", [
        ("Prefix lookup", "A trie shares common prefixes; memory depends on alphabet representation and node count.", "Aarav needs fast lookup of road names and command prefixes entered by operators."),
        ("Aho–Corasick", "Failure links extend trie matching to many patterns in one text scan: O(text + matches) after construction.", "Bittu scans incoming radio logs for thousands of alert phrases at once."),
        ("KMP invariant", "The prefix-function tracks the longest proper prefix that is also a suffix, avoiding rescanning text.", "They trace a repeated-prefix example to understand why fallback is safe."),
        ("Hashing caveat", "Rolling hashes are fast but collisions are possible; verify matches when correctness must be deterministic.", "Aarav chooses KMP for exact alert detection and reserves hashes for probabilistic filtering."),
        ("Memory and alphabet", "Compressed edges or sparse child maps can reduce trie memory when the alphabet is large.", "They estimate nodes before allocating the production index."),
    ]),
    ("11 · The stress test", "Amortized analysis and adversarial cases", [
        ("Worst-case is a workload", "Average-case assumptions are not guarantees; identify what an adversary can control.", "Aarav replays a burst of repeated updates designed to stress the service."),
        ("Aggregate method", "Sum total work across a sequence, then divide by the number of operations.", "Bittu counts stack pushes and pops: each element leaves once, so total pops are linear."),
        ("Potential method", "A potential function stores prepaid work; amortized cost equals actual cost plus potential change.", "They analyze dynamic-array resizing and show occasional expensive copies are paid for by prior cheap inserts."),
        ("Hash table warning", "Expected O(1) depends on hashing and load-factor assumptions; worst-case collisions can be linear.", "They set a load threshold and consider randomized hashing for untrusted input."),
        ("Profile the real bottleneck", "Big-O guides scale, but allocation, cache locality, and constants matter in measured workloads.", "Aarav compares adjacency lists and object-heavy edges under the same stress trace."),
    ]),
    ("12 · Sunrise and the proof", "Synthesis and review", [
        ("The route is restored", "Shortest paths answer cost; SCCs answer mutual reachability; spanning trees answer cheap connectivity.", "The team combines the right model for each request instead of forcing one algorithm everywhere."),
        ("The live dashboard", "Flow models capacity; DP models choices; range trees model updates and queries.", "Bittu explains how each data structure matches a specific operation pattern."),
        ("A proof checklist", "State assumptions, invariant, termination argument, complexity, and failure cases.", "Aarav asks the learner to justify one optimization before accepting the patch."),
        ("Choose under constraints", "Check input size, graph density, weight domain, update frequency, memory, and required output.", "They revisit each incident and explain why the chosen algorithm fits its constraints."),
        ("Your next on-call", "Model first. Prove the invariant. Test adversarial edges. Measure the implementation.", "Sunrise arrives. Aarav and Bittu leave a reviewable algorithm notebook for the next incident."),
    ]),
]


def font(size: int, bold: bool = False):
    for base in FONT_PATHS:
        path = base.replace("aptos.ttf", "aptos-bold.ttf").replace("segoeui.ttf", "segoeuib.ttf") if bold else base
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def wrap(draw, text, fnt, width):
    words, lines, line = text.split(), [], ""
    for word in words:
        test = f"{line} {word}".strip()
        if draw.textbbox((0, 0), test, font=fnt)[2] <= width:
            line = test
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def make_slide(chapter_no, chapter, topic, beat_no, title, body, story, idx):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((60, 48, 1220, 672), 26, fill=PANEL, outline=(35, 59, 83), width=2)
    d.text((96, 76), f"AARAV  ×  BITTU     /     ADVANCED DSA FIELD STORY", font=font(19, True), fill=CYAN)
    d.text((96, 116), f"CHAPTER {chapter_no:02d}  ·  {chapter.upper()}", font=font(18), fill=MUTED)
    d.text((96, 158), title, font=font(38, True), fill=WHITE)
    d.rounded_rectangle((96, 222, 1184, 360), 18, fill=(12, 23, 39))
    y = 250
    for line in wrap(d, body, font(25), 1035)[:3]:
        d.text((122, y), line, font=font(25), fill=WHITE)
        y += 37
    # A compact visual motif makes each lesson slide readable as a video frame.
    labels = ["MODEL", "INVARIANT", "ALGORITHM", "COST", "CHECK"]
    active = beat_no % len(labels)
    for j, label in enumerate(labels):
        x = 112 + j * 214
        col = CYAN if j == active else (70, 94, 122)
        d.rounded_rectangle((x, 395, x + 184, 444), 14, fill=(22, 43, 62), outline=col, width=2)
        d.text((x + 18, 408), label, font=font(16, True), fill=col)
        if j < len(labels) - 1:
            d.line((x + 185, 419, x + 209, 419), fill=(75, 108, 137), width=3)
    d.text((112, 485), f"PATTERN  /  {topic.upper()}", font=font(17, True), fill=GOLD)
    d.text((112, 526), "Story prompt", font=font(17, True), fill=GREEN)
    sy = 554
    for line in wrap(d, story, font(19), 1020)[:3]:
        d.text((112, sy), line, font=font(19), fill=MUTED)
        sy += 27
    d.line((96, 632, 1184, 632), fill=(35, 59, 83), width=1)
    d.text((96, 643), "60 MIN  ·  ADVANCED ALGORITHMS  ·  PYTHON-FOCUSED REASONING", font=font(14), fill=(117, 145, 174))
    d.text((1110, 641), f"{idx:02d} / 60", font=font(15, True), fill=CYAN)
    return im


def main():
    FRAMES.mkdir(exist_ok=True)
    outline = []
    idx = 0
    for chapter_no, (chapter, topic, beats) in enumerate(CHAPTERS, 1):
        for beat_no, (title, body, story) in enumerate(beats, 1):
            idx += 1
            make_slide(chapter_no, chapter, topic, beat_no, title, body, story, idx).save(FRAMES / f"slide_{idx:02d}.png")
            outline.append({"slide": idx, "start": f"{(idx - 1):02d}:00", "duration_seconds": 60,
                            "chapter": chapter, "topic": topic, "title": title,
                            "on_slide": body, "presenter_story_prompt": story})

    (OUT / "advanced_dsa_story_outline.json").write_text(json.dumps(outline, ensure_ascii=False, indent=2), encoding="utf-8")
    concat = FRAMES / "slides.ffconcat"
    entries = ["ffconcat version 1.0"]
    for i in range(1, 61):
        entries.extend([f"file 'slide_{i:02d}.png'", "duration 60"])
    entries.append("file 'slide_60.png'")
    concat.write_text("\n".join(entries) + "\n", encoding="utf-8")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        try:
            import imageio_ffmpeg
            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        except ImportError:
            raise SystemExit("Slides are ready. Install video-requirements.txt to add the bundled FFmpeg encoder, then rerun.")
    output = OUT / "advanced_dsa_story_1hr.mp4"
    # Preserve the one-minute presentation timestamps as variable frame rate.
    # Expanding each still to 30 fps would need 108,000 near-identical frames.
    cmd = [ffmpeg, "-y", "-safe", "0", "-f", "concat", "-i", str(concat), "-an",
           "-vf", "format=yuv420p", "-fps_mode", "vfr", "-c:v", "libx264", "-preset", "medium",
           "-crf", "22", "-movflags", "+faststart", str(output)]
    subprocess.run(cmd, cwd=FRAMES, check=True)
    print(f"Created {output} (60 slides, 60 seconds each, 01:00:00 target).")


if __name__ == "__main__":
    main()
