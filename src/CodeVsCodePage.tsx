import { useEffect, useMemo, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import {
  CheckCircle2,
  Clock,
  Code2,
  Eye,
  Film,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
} from "lucide-react";
import { battleCharacters, type BattleCharacter, type BattleUniverse } from "./HumanVsAi";
import "./code-vs-code.css";

type MovieResearch = {
  filmTitle: string;
  archetype: string;
  signaturePattern: string;
  researchNote: string;
};

type CodeChallenge = {
  id: string;
  roundLabel: string;
  difficulty: "Easy" | "Medium" | "Hard";
  title: string;
  storyHook: string;
  prompt: string;
  fnName: string;
  starterCode: string;
  rivalSolution: string;
  rivalComplexity: string;
  cases: Array<{ args: unknown[]; expected: unknown }>;
};

const MOVIE_RESEARCH: Record<string, MovieResearch> = {
  "hamza-jaskirat": {
    filmTitle: "Dhurandhar (2025)",
    archetype: "Infiltrator & Pattern Analyst",
    signaturePattern: "Hash Maps & Frequency Counting",
    researchNote: "Operates behind enemy lines; prefers O(n) single-pass lookups that leave zero trace.",
  },
  "rehman-dakait": {
    filmTitle: "Dhurandhar (2025)",
    archetype: "Territory Strategist",
    signaturePattern: "Greedy & Sliding Window",
    researchNote: "Controls contested zones by maintaining tight window invariants under pressure.",
  },
  "chaudhary-aslam": {
    filmTitle: "Dhurandhar (2025)",
    archetype: "Methodical Investigator",
    signaturePattern: "Two Pointers & Binary Search",
    researchNote: "Narrows down suspect ranges deterministically by halving the search space.",
  },
  "ajay-sanyal": {
    filmTitle: "Dhurandhar (2025)",
    archetype: "Intelligence Architect",
    signaturePattern: "Dynamic Programming",
    researchNote: "Connects long-horizon subproblems into a unified national-level state table.",
  },
  "bajirao-singam": {
    filmTitle: "Singham (Cop Universe)",
    archetype: "Direct Enforcer",
    signaturePattern: "Linear Scan & Stack",
    researchNote: "Cuts through nested noise with clean, decisive stack-based validation.",
  },
  "sangram-simmba": {
    filmTitle: "Simmba (Cop Universe)",
    archetype: "Fast Responder",
    signaturePattern: "Prefix Sums",
    researchNote: "Precomputes cumulative state so range queries resolve in O(1).",
  },
  "veer-sooryavanshi": {
    filmTitle: "Sooryavanshi (Cop Universe)",
    archetype: "Tactical Commander",
    signaturePattern: "BFS & Shortest Path",
    researchNote: "Coordinates multi-unit sweeps level by level to defuse threats on time.",
  },
  "tiger-rathore": {
    filmTitle: "Tiger Series (Spy Universe)",
    archetype: "Field Veteran",
    signaturePattern: "In-Place Array Manipulation",
    researchNote: "Travels light with O(1) auxiliary space across hostile terrain.",
  },
  zoya: {
    filmTitle: "Tiger Series (Spy Universe)",
    archetype: "Adaptive Operative",
    signaturePattern: "Recursion & Backtracking",
    researchNote: "Pivots rapidly when a branch is compromised and prunes dead ends early.",
  },
  "kabir-dhaliwal": {
    filmTitle: "War (Spy Universe)",
    archetype: "Master Tactician",
    signaturePattern: "Graph Traversal & Memoization",
    researchNote: "Reads the entire mission graph before committing to the optimal strike.",
  },
  pathaan: {
    filmTitle: "Pathaan (Spy Universe)",
    archetype: "Resilient Specialist",
    signaturePattern: "Kadane & Subarray DP",
    researchNote: "Recovers from negative streaks immediately by resetting local state.",
  },
  jim: {
    filmTitle: "Pathaan (Spy Universe)",
    archetype: "Rogue Mercenary",
    signaturePattern: "Bitwise & Modular Tricks",
    researchNote: "Uses compact low-level state masks to outmaneuver standard defenses.",
  },
  "agent-vikram": {
    filmTitle: "War / Spy Universe",
    archetype: "Relentless Tracker",
    signaturePattern: "Heap / Priority Queue",
    researchNote: "Always extracts the highest-priority target in O(log n) time.",
  },
  "iron-man": {
    filmTitle: "Marvel Cinematic Universe",
    archetype: "Systems Engineer",
    signaturePattern: "Trie & Memoized DP",
    researchNote: "Builds reusable lookup structures (J.A.R.V.I.S. caches) to eliminate repeated work.",
  },
  "spider-man": {
    filmTitle: "Marvel Cinematic Universe",
    archetype: "Agile Problem Solver",
    signaturePattern: "Fast & Slow Pointers",
    researchNote: "Detects cycles and midpoints mid-swing using two-speed traversal.",
  },
  "captain-america": {
    filmTitle: "Marvel Cinematic Universe",
    archetype: "Squad Leader",
    signaturePattern: "Intervals & Merge Sort",
    researchNote: "Keeps timelines sorted and merges overlapping threats cleanly.",
  },
  "black-panther": {
    filmTitle: "Marvel Cinematic Universe",
    archetype: "Precision Strategist",
    signaturePattern: "Binary Search on Answer",
    researchNote: "Calculates exact minimum energy thresholds with monotonic search.",
  },
  thor: {
    filmTitle: "Marvel Cinematic Universe",
    archetype: "Heavy Hitter",
    signaturePattern: "Divide & Conquer",
    researchNote: "Splits massive problems in half and combines results with force.",
  },
  "black-widow": {
    filmTitle: "Marvel Cinematic Universe",
    archetype: "Counter-Intelligence",
    signaturePattern: "Monotonic Stack",
    researchNote: "Tracks next-greater threats in a single disciplined pass.",
  },
};

const CHALLENGES: CodeChallenge[] = [
  {
    id: "cipher-freq",
    roundLabel: "Round 1 · Opening Intel",
    difficulty: "Easy",
    title: "Intercepted Cipher Pair",
    storyHook: "Your character intercepts a numeric transmission. Find two distinct indices whose codes sum to the target key.",
    prompt: "Given an array of integers `nums` and an integer `target`, return `[i, j]` (`i < j`) such that `nums[i] + nums[j] === target`.",
    fnName: "findCipherPair",
    starterCode: `function findCipherPair(nums, target) {\n  // Write your O(n) solution\n  \n}`,
    rivalSolution: `function findCipherPair(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
    rivalComplexity: "O(n) time · O(n) space",
    cases: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[5, 5], 10], expected: [0, 1] },
    ],
  },
  {
    id: "safehouse-window",
    roundLabel: "Round 2 · Safehouse Sweep",
    difficulty: "Medium",
    title: "Max Signal Burst Window",
    storyHook: "Scan consecutive relay towers of size `k` to locate the highest total signal strength.",
    prompt: "Given an integer array `signals` and window size `k`, return the maximum sum of any contiguous subarray of length `k`.",
    fnName: "maxSignalBurst",
    starterCode: `function maxSignalBurst(signals, k) {\n  // Sliding window solution\n  \n}`,
    rivalSolution: `function maxSignalBurst(signals, k) {\n  let windowSum = 0;\n  for (let i = 0; i < k; i++) windowSum += signals[i];\n  let best = windowSum;\n  for (let i = k; i < signals.length; i++) {\n    windowSum += signals[i] - signals[i - k];\n    if (windowSum > best) best = windowSum;\n  }\n  return best;\n}`,
    rivalComplexity: "O(n) time · O(1) space",
    cases: [
      { args: [[2, 1, 5, 1, 3, 2], 3], expected: 9 },
      { args: [[2, 3, 4, 1, 5], 2], expected: 7 },
      { args: [[-1, -2, -3, -4], 2], expected: -3 },
    ],
  },
  {
    id: "vault-dp",
    roundLabel: "Round 3 · 45-Min Climax",
    difficulty: "Hard",
    title: "Vault Laser Bypass",
    storyHook: "Stepping on adjacent laser sensors triggers the alarm. Maximize intel collected without triggering two adjacent vaults.",
    prompt: "Given an array `vaults` of non-negative integers, return the maximum sum you can collect without picking two adjacent elements.",
    fnName: "maxVaultIntel",
    starterCode: `function maxVaultIntel(vaults) {\n  // Dynamic programming solution\n  \n}`,
    rivalSolution: `function maxVaultIntel(vaults) {\n  let prev2 = 0;\n  let prev1 = 0;\n  for (const val of vaults) {\n    const take = prev2 + val;\n    const skip = prev1;\n    prev2 = prev1;\n    prev1 = Math.max(take, skip);\n  }\n  return prev1;\n}`,
    rivalComplexity: "O(n) time · O(1) space",
    cases: [
      { args: [[2, 7, 9, 3, 1]], expected: 12 },
      { args: [[1, 2, 3, 1]], expected: 4 },
      { args: [[5, 1, 1, 5]], expected: 10 },
    ],
  },
];

const UNIVERSES: Array<{ id: BattleUniverse | "all"; label: string }> = [
  { id: "all", label: "All Movies" },
  { id: "dhurandhar", label: "Dhurandhar" },
  { id: "cop", label: "Cop Universe" },
  { id: "spy", label: "Spy Universe" },
  { id: "marvel", label: "Marvel" },
];

const MATCH_SECONDS = 45 * 60;

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function CodeVsCodePage() {
  const [universeFilter, setUniverseFilter] = useState<BattleUniverse | "all">("all");
  const [playerCharId, setPlayerCharId] = useState<string>("hamza-jaskirat");
  const [rivalCharId, setRivalCharId] = useState<string>("iron-man");

  const [secondsLeft, setSecondsLeft] = useState<number>(MATCH_SECONDS);
  const [clockRunning, setClockRunning] = useState<boolean>(false);

  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [codeByChallenge, setCodeByChallenge] = useState<Record<string, string>>(() =>
    Object.fromEntries(CHALLENGES.map((c) => [c.id, c.starterCode])),
  );
  const [resultsByChallenge, setResultsByChallenge] = useState<
    Record<string, Array<{ passed: boolean; label: string }>>
  >({});
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});
  const [revealRival, setRevealRival] = useState<Record<string, boolean>>({});
  const [runError, setRunError] = useState<string>("");

  useEffect(() => {
    if (!clockRunning || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [clockRunning, secondsLeft]);

  const visibleCharacters = useMemo(
    () =>
      universeFilter === "all"
        ? battleCharacters
        : battleCharacters.filter((c) => c.universe === universeFilter),
    [universeFilter],
  );

  const playerChar: BattleCharacter =
    battleCharacters.find((c) => c.id === playerCharId) ?? battleCharacters[0];
  const rivalChar: BattleCharacter =
    battleCharacters.find((c) => c.id === rivalCharId) ?? battleCharacters[1];

  const playerResearch = MOVIE_RESEARCH[playerChar.id];
  const rivalResearch = MOVIE_RESEARCH[rivalChar.id];
  const challenge = CHALLENGES[roundIdx];
  const currentCode = codeByChallenge[challenge.id] ?? challenge.starterCode;
  const currentResults = resultsByChallenge[challenge.id] ?? [];
  const solvedCount = Object.values(solvedIds).filter(Boolean).length;

  const runChallengeTests = () => {
    setRunError("");
    if (!clockRunning && secondsLeft === MATCH_SECONDS) {
      setClockRunning(true);
    }

    try {
      const factory = new Function(`${currentCode}\nreturn typeof ${challenge.fnName} === "function" ? ${challenge.fnName} : null;`);
      const fn = factory() as ((...args: unknown[]) => unknown) | null;
      if (!fn) {
        setRunError(`Define function \`${challenge.fnName}\` before running tests.`);
        return;
      }

      const outcomes = challenge.cases.map((tc, idx) => {
        const clonedArgs = tc.args.map((a) => JSON.parse(JSON.stringify(a)));
        const actual = fn(...clonedArgs);
        const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
        return {
          passed,
          label: `Case ${idx + 1}: expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(actual)}`,
        };
      });

      setResultsByChallenge((prev) => ({ ...prev, [challenge.id]: outcomes }));
      if (outcomes.every((o) => o.passed)) {
        setSolvedIds((prev) => ({ ...prev, [challenge.id]: true }));
        setRevealRival((prev) => ({ ...prev, [challenge.id]: true }));
      }
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "Runtime error while executing code.");
    }
  };

  return (
    <section className="cvc-page" aria-label="Code vs Code 45-Minute Movie Character Arena">
      <header className="cvc-hero">
        <div>
          <span className="cvc-eyebrow">
            <Film size={14} /> 45-Min Character Research &amp; Code Duel
          </span>
          <h1>
            Code vs Code: <em>Movie Character Arena</em>
          </h1>
          <p>
            Research iconic movie characters across Dhurandhar, Cop Universe, Spy Universe, and
            Marvel — then go head-to-head in a 45-minute 3-round JavaScript Code vs Code showdown.
          </p>
        </div>

        <div className="cvc-clock-card" aria-label="45 minute match timer">
          <Clock size={22} />
          <div>
            <div style={{ fontSize: 11, opacity: 0.75, fontWeight: 700, textTransform: "uppercase" }}>
              45-Min Match Clock
            </div>
            <div className={`cvc-clock-time${secondsLeft <= 300 ? " urgent" : ""}`}>
              {formatClock(secondsLeft)}
            </div>
          </div>
          <div className="cvc-clock-actions">
            <button
              type="button"
              className="cvc-icon-btn"
              onClick={() => setClockRunning((r) => !r)}
            >
              {clockRunning ? <Pause size={14} /> : <Play size={14} />}
              {clockRunning ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              className="cvc-icon-btn"
              onClick={() => {
                setClockRunning(false);
                setSecondsLeft(MATCH_SECONDS);
              }}
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </header>

      <section className="cvc-roster-panel" aria-label="Movie Character Research Roster">
        <div className="cvc-roster-top">
          <div>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
              Movie Character Research Dossiers
            </h2>
            <p style={{ margin: "3px 0 0", fontSize: 13, color: "#64748b" }}>
              Select your fighter and rival character to compare coding archetypes &amp; solutions.
            </p>
          </div>

          <div className="cvc-universe-pills">
            {UNIVERSES.map((u) => (
              <button
                key={u.id}
                type="button"
                className={`cvc-pill${universeFilter === u.id ? " active" : ""}`}
                onClick={() => setUniverseFilter(u.id)}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cvc-char-grid">
          {visibleCharacters.map((char) => {
            const info = MOVIE_RESEARCH[char.id];
            const isPlayer = char.id === playerCharId;
            const isRival = char.id === rivalCharId;
            return (
              <div
                key={char.id}
                className={`cvc-char-card${isPlayer ? " player-selected" : ""}${
                  isRival ? " rival-selected" : ""
                }`}
              >
                <div className="cvc-char-head">
                  <div className="cvc-avatar">{char.initials}</div>
                  <div>
                    <div className="cvc-char-name">{char.name}</div>
                    <div className="cvc-char-role">{info?.filmTitle ?? char.role}</div>
                  </div>
                </div>
                <div className="cvc-char-meta">
                  <strong>{info?.archetype ?? char.trait}</strong> ·{" "}
                  {info?.signaturePattern ?? char.style}
                </div>
                <div className="cvc-char-meta" style={{ color: "#64748b" }}>
                  {info?.researchNote ?? char.role}
                </div>
                <div className="cvc-char-actions">
                  <button
                    type="button"
                    className={`cvc-pick-btn${isPlayer ? " active-p" : ""}`}
                    onClick={() => setPlayerCharId(char.id)}
                  >
                    {isPlayer ? "Your Fighter" : "Pick You"}
                  </button>
                  <button
                    type="button"
                    className={`cvc-pick-btn${isRival ? " active-r" : ""}`}
                    onClick={() => setRivalCharId(char.id)}
                  >
                    {isRival ? "Rival" : "Pick Rival"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="cvc-matchup">
        <div className="cvc-fighter">
          <div className="cvc-avatar" style={{ background: "#2563eb" }}>
            {playerChar.initials}
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#2563eb" }}>YOU</div>
            <div style={{ fontSize: 16, fontWeight: 800 }}>{playerChar.name}</div>
            <div style={{ fontSize: 12.5, color: "#64748b" }}>
              {playerResearch?.signaturePattern} · {solvedCount}/{CHALLENGES.length} rounds cleared
            </div>
          </div>
        </div>

        <div className="cvc-vs-badge">
          <Swords size={15} style={{ verticalAlign: "text-bottom", marginRight: 5 }} />
          CODE VS CODE
        </div>

        <div className="cvc-fighter rival">
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#ea580c" }}>RIVAL</div>
            <div style={{ fontSize: 16, fontWeight: 800 }}>{rivalChar.name}</div>
            <div style={{ fontSize: 12.5, color: "#64748b" }}>
              {rivalResearch?.signaturePattern} · {rivalResearch?.filmTitle}
            </div>
          </div>
          <div className="cvc-avatar" style={{ background: "#ea580c" }}>
            {rivalChar.initials}
          </div>
        </div>
      </div>

      <div className="cvc-rounds-bar" role="tablist" aria-label="45-minute challenge rounds">
        {CHALLENGES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={roundIdx === idx}
            className={`cvc-round-tab${roundIdx === idx ? " active" : ""}`}
            onClick={() => {
              setRoundIdx(idx);
              setRunError("");
            }}
          >
            {solvedIds[item.id] ? <CheckCircle2 size={15} color="#10b981" /> : <Trophy size={15} />}
            <span>
              {item.roundLabel} ({item.difficulty})
            </span>
          </button>
        ))}
      </div>

      <div className="cvc-prompt-box">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <Sparkles size={15} color="#2563eb" />
          <strong style={{ fontSize: 16 }}>{challenge.title}</strong>
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: 999,
              background: "#eff6ff",
              color: "#1d4ed8",
            }}
          >
            {challenge.difficulty}
          </span>
        </div>
        <p style={{ margin: "0 0 6px", fontSize: 13.5, color: "#475569" }}>{challenge.storyHook}</p>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#13233f" }}>
          {challenge.prompt}
        </p>
      </div>

      <div className="cvc-arena-grid">
        <div className="cvc-pane">
          <div className="cvc-pane-header">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
              <Code2 size={16} color="#2563eb" /> Your Code ({playerChar.name})
            </span>
            <span style={{ fontSize: 12, color: "#64748b" }}>{challenge.fnName}()</span>
          </div>
          <div className="cvc-pane-body" style={{ padding: 0 }}>
            <CodeMirror
              value={currentCode}
              height="270px"
              extensions={[javascript()]}
              onChange={(val: string) =>
                setCodeByChallenge((prev) => ({ ...prev, [challenge.id]: val }))
              }
            />
          </div>
          <div className="cvc-run-bar">
            <button type="button" className="cvc-btn-primary" onClick={runChallengeTests}>
              <Play size={14} /> Run Code vs Tests
            </button>
            <button
              type="button"
              className="cvc-btn-secondary"
              onClick={() =>
                setCodeByChallenge((prev) => ({
                  ...prev,
                  [challenge.id]: challenge.starterCode,
                }))
              }
            >
              <RotateCcw size={13} /> Reset Code
            </button>
          </div>
          {(runError || currentResults.length > 0) && (
            <div className="cvc-pane-body" style={{ borderTop: "1px solid #e2e8f0" }}>
              {runError && <div className="cvc-case-row fail">{runError}</div>}
              {currentResults.length > 0 && (
                <div className="cvc-results">
                  {currentResults.map((res, i) => (
                    <div key={i} className={`cvc-case-row${res.passed ? " pass" : " fail"}`}>
                      {res.passed ? "PASS" : "FAIL"} · {res.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="cvc-pane">
          <div className="cvc-pane-header">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
              <Shield size={16} color="#ea580c" /> Rival Code ({rivalChar.name})
            </span>
            <span style={{ fontSize: 12, color: "#64748b" }}>{challenge.rivalComplexity}</span>
          </div>
          <div className="cvc-pane-body">
            <p style={{ margin: "0 0 12px", fontSize: 13.5, color: "#475569" }}>
              <strong>{rivalChar.name}</strong> ({rivalResearch?.filmTitle}) approaches this using{" "}
              <strong>{rivalResearch?.signaturePattern}</strong>.{" "}
              {rivalResearch?.researchNote}
            </p>

            {revealRival[challenge.id] ? (
              <pre className="cvc-rival-code">
                <code>{challenge.rivalSolution}</code>
              </pre>
            ) : (
              <div
                style={{
                  border: "1px dashed #cbd5e1",
                  borderRadius: 12,
                  padding: 24,
                  textAlign: "center",
                  background: "#f8fafc",
                }}
              >
                <p style={{ margin: "0 0 12px", fontSize: 13.5, color: "#475569" }}>
                  Pass all test cases to unlock {rivalChar.name}&apos;s reference implementation, or
                  reveal it now to compare Code vs Code.
                </p>
                <button
                  type="button"
                  className="cvc-btn-secondary"
                  onClick={() =>
                    setRevealRival((prev) => ({ ...prev, [challenge.id]: true }))
                  }
                >
                  <Eye size={14} /> Reveal Rival Code
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
