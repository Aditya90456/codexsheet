import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  Brain,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  Gamepad2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import "./ai-game.css";

type GameMode = "grid-duel" | "speed-blitz";
type Difficulty = "novice" | "tactical" | "grandmaster";
type CellOwner = "P" | "A" | null;

type SavedStats = {
  gamesPlayed: number;
  wins: number;
  winStreak: number;
  bestBlitzScore: number;
};

type AiTelemetry = {
  nodesEvaluated: number;
  evalScore: number;
  thinkMs: number;
  reason: string;
};

type BlitzQuestion = {
  id: string;
  category: string;
  prompt: string;
  code?: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

type BlitzRoundRecord = {
  question: BlitzQuestion;
  playerChoice: number | null;
  aiChoice: number | null;
  playerPoints: number;
  aiPoints: number;
};

const STATS_KEY = "codexsheet:ai-game-stats:v1";

const DEFAULT_STATS: SavedStats = {
  gamesPlayed: 0,
  wins: 0,
  winStreak: 0,
  bestBlitzScore: 0,
};

function loadStats(): SavedStats {
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<SavedStats>;
    return {
      gamesPlayed: typeof parsed.gamesPlayed === "number" ? parsed.gamesPlayed : 0,
      wins: typeof parsed.wins === "number" ? parsed.wins : 0,
      winStreak: typeof parsed.winStreak === "number" ? parsed.winStreak : 0,
      bestBlitzScore: typeof parsed.bestBlitzScore === "number" ? parsed.bestBlitzScore : 0,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

function saveStats(stats: SavedStats) {
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

// 4x4 Grid winning lines (4 in a row, col, or diagonal)
const WIN_LINES_4X4: number[][] = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
  [0, 4, 8, 12],
  [1, 5, 9, 13],
  [2, 6, 10, 14],
  [3, 7, 11, 15],
  [0, 5, 10, 15],
  [3, 6, 9, 12],
];

const CENTER_CELLS = new Set([5, 6, 9, 10]);

function checkWinner4x4(board: CellOwner[]): { winner: "P" | "A" | "DRAW" | null; line: number[] } {
  for (const line of WIN_LINES_4X4) {
    const first = board[line[0]];
    if (first && line.every((idx) => board[idx] === first)) {
      return { winner: first, line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: "DRAW", line: [] };
  }
  return { winner: null, line: [] };
}

function evaluateBoard(board: CellOwner[]): number {
  let score = 0;
  for (const line of WIN_LINES_4X4) {
    let aiCount = 0;
    let pCount = 0;
    for (const idx of line) {
      if (board[idx] === "A") aiCount++;
      else if (board[idx] === "P") pCount++;
    }
    if (aiCount > 0 && pCount === 0) {
      if (aiCount === 4) return 1000;
      if (aiCount === 3) score += 28;
      else if (aiCount === 2) score += 7;
      else score += 1;
    } else if (pCount > 0 && aiCount === 0) {
      if (pCount === 4) return -1000;
      if (pCount === 3) score -= 32;
      else if (pCount === 2) score -= 8;
      else score -= 1;
    }
  }
  for (const c of CENTER_CELLS) {
    if (board[c] === "A") score += 3;
    else if (board[c] === "P") score -= 3;
  }
  return score;
}

function chooseAiMove(
  board: CellOwner[],
  difficulty: Difficulty,
): { move: number; telemetry: AiTelemetry } {
  const start = performance.now();
  const open = board
    .map((v, idx) => (v === null ? idx : -1))
    .filter((idx) => idx !== -1);

  if (open.length === 0) {
    return {
      move: -1,
      telemetry: { nodesEvaluated: 0, evalScore: 0, thinkMs: 0, reason: "Board is full." },
    };
  }

  if (difficulty === "novice") {
    const move = open[Math.floor(Math.random() * open.length)];
    return {
      move,
      telemetry: {
        nodesEvaluated: 1,
        evalScore: evaluateBoard(board),
        thinkMs: Math.max(1, Math.round(performance.now() - start)),
        reason: `Randomly sampled open cell #${move + 1} without lookahead.`,
      },
    };
  }

  if (difficulty === "tactical") {
    // 1. Immediate win
    for (const idx of open) {
      board[idx] = "A";
      if (checkWinner4x4(board).winner === "A") {
        board[idx] = null;
        return {
          move: idx,
          telemetry: {
            nodesEvaluated: open.length,
            evalScore: 1000,
            thinkMs: Math.max(1, Math.round(performance.now() - start)),
            reason: `Found immediate winning move at cell #${idx + 1}.`,
          },
        };
      }
      board[idx] = null;
    }
    // 2. Immediate block
    for (const idx of open) {
      board[idx] = "P";
      if (checkWinner4x4(board).winner === "P") {
        board[idx] = null;
        return {
          move: idx,
          telemetry: {
            nodesEvaluated: open.length * 2,
            evalScore: evaluateBoard(board),
            thinkMs: Math.max(1, Math.round(performance.now() - start)),
            reason: `Blocked player's 4-in-a-row threat at cell #${idx + 1}.`,
          },
        };
      }
      board[idx] = null;
    }
    // 3. Heuristic best 1-ply
    let bestMove = open[0];
    let bestScore = -Infinity;
    for (const idx of open) {
      board[idx] = "A";
      const s = evaluateBoard(board);
      board[idx] = null;
      if (s > bestScore) {
        bestScore = s;
        bestMove = idx;
      }
    }
    return {
      move: bestMove,
      telemetry: {
        nodesEvaluated: open.length * 3,
        evalScore: bestScore,
        thinkMs: Math.max(1, Math.round(performance.now() - start)),
        reason: `Selected cell #${bestMove + 1} using 1-ply heuristic (score ${bestScore}).`,
      },
    };
  }

  // Grandmaster: Minimax with alpha-beta pruning (depth 4)
  let nodes = 0;
  const maxDepth = open.length > 10 ? 4 : 5;

  function minimax(depth: number, isMax: boolean, alpha: number, beta: number): number {
    nodes++;
    const status = checkWinner4x4(board);
    if (status.winner === "A") return 1000 + depth;
    if (status.winner === "P") return -1000 - depth;
    if (status.winner === "DRAW" || depth === 0) return evaluateBoard(board);

    if (isMax) {
      let best = -Infinity;
      for (let i = 0; i < 16; i++) {
        if (board[i] !== null) continue;
        board[i] = "A";
        best = Math.max(best, minimax(depth - 1, false, alpha, beta));
        board[i] = null;
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 16; i++) {
        if (board[i] !== null) continue;
        board[i] = "P";
        best = Math.min(best, minimax(depth - 1, true, alpha, beta));
        board[i] = null;
        beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  let bestMove = open[0];
  let bestVal = -Infinity;
  // Order center cells first for better alpha-beta pruning
  const ordered = [...open].sort((a, b) => (CENTER_CELLS.has(b) ? 1 : 0) - (CENTER_CELLS.has(a) ? 1 : 0));

  for (const idx of ordered) {
    board[idx] = "A";
    const val = minimax(maxDepth, false, -Infinity, Infinity);
    board[idx] = null;
    if (val > bestVal) {
      bestVal = val;
      bestMove = idx;
    }
  }

  const thinkMs = Math.max(1, Math.round(performance.now() - start));
  const reason =
    bestVal >= 900
      ? `Minimax found a forced winning line via cell #${bestMove + 1}.`
      : bestVal <= -900
        ? `Defending against forced threat; cell #${bestMove + 1} delays loss longest.`
        : `Alpha-Beta search (depth ${maxDepth}) chose cell #${bestMove + 1} (eval ${bestVal >= 0 ? "+" : ""}${bestVal}).`;

  return {
    move: bestMove,
    telemetry: {
      nodesEvaluated: nodes,
      evalScore: bestVal,
      thinkMs,
      reason,
    },
  };
}

const BLITZ_BANK: BlitzQuestion[] = [
  {
    id: "q1",
    category: "Neural Networks",
    prompt: "Which activation function outputs values strictly in (0, 1) and is commonly used for binary classification probabilities?",
    options: ["ReLU", "Sigmoid", "Tanh", "Leaky ReLU"],
    answerIndex: 1,
    explanation: "Sigmoid maps real numbers to (0, 1), making it natural for binary probability outputs.",
  },
  {
    id: "q2",
    category: "DSA Complexity",
    prompt: "What is the time complexity of this JavaScript snippet?",
    code: `let count = 0;\nfor (let i = 1; i < n; i *= 2) {\n  count += i;\n}`,
    options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
    answerIndex: 1,
    explanation: "Because i doubles each iteration (1, 2, 4, ..., n), the loop runs log2(n) times.",
  },
  {
    id: "q3",
    category: "Transformers",
    prompt: "What is the primary role of the Self-Attention mechanism in a Transformer?",
    options: [
      "Compressing images into 1D vectors",
      "Weighing relationships between all tokens in a sequence",
      "Sorting training datasets alphabetically",
      "Replacing backpropagation with genetic search",
    ],
    answerIndex: 1,
    explanation: "Self-attention computes pairwise compatibility scores so each token attends to relevant context tokens.",
  },
  {
    id: "q4",
    category: "Code Output",
    prompt: "What does this JavaScript snippet log?",
    code: `const arr = [1, 2, 3];\narr[10] = 99;\nconsole.log(arr.length);`,
    options: ["3", "4", "11", "Throws RangeError"],
    answerIndex: 2,
    explanation: "Assigning index 10 creates a sparse array with length 11 (indices 0..10).",
  },
  {
    id: "q5",
    category: "ML Fundamentals",
    prompt: "Which technique directly helps prevent overfitting in deep neural networks?",
    options: [
      "Increasing learning rate to 10.0",
      "Dropout regularization",
      "Removing the validation split",
      "Training for 10x more epochs without early stopping",
    ],
    answerIndex: 1,
    explanation: "Dropout randomly zeroes activations during training, reducing co-adaptation and overfitting.",
  },
  {
    id: "q6",
    category: "Graph Algorithms",
    prompt: "Which algorithm guarantees the shortest path in an unweighted graph?",
    options: ["Depth-First Search (DFS)", "Breadth-First Search (BFS)", "Prim's Algorithm", "Topological Sort"],
    answerIndex: 1,
    explanation: "BFS explores vertices level by level in order of distance from the source.",
  },
  {
    id: "q7",
    category: "LLM Engineering",
    prompt: "In RAG (Retrieval-Augmented Generation), what are embeddings primarily used for?",
    options: [
      "Encrypting API keys",
      "Semantic similarity search over vector chunks",
      "Compiling TypeScript to WebAssembly",
      "Minifying HTML responses",
    ],
    answerIndex: 1,
    explanation: "Embeddings map text into dense vectors so semantically similar chunks can be retrieved via cosine/dot similarity.",
  },
  {
    id: "q8",
    category: "Code Output",
    prompt: "What is the output of this Python snippet?",
    code: `nums = [2, 4, 6, 8]\nprint(nums[-2:][0])`,
    options: ["2", "4", "6", "8"],
    answerIndex: 2,
    explanation: "nums[-2:] slices the last two elements [6, 8], and [0] selects 6.",
  },
  {
    id: "q9",
    category: "Game AI",
    prompt: "Why does Alpha-Beta pruning improve Minimax?",
    options: [
      "It skips branches that cannot influence the final decision",
      "It converts a 2-player game into a single-player game",
      "It uses random rollouts instead of a tree",
      "It increases search depth by ignoring opponent moves",
    ],
    answerIndex: 0,
    explanation: "Alpha-Beta pruning prunes subtrees proven worse than an already-found option, yielding the exact same optimal move faster.",
  },
  {
    id: "q10",
    category: "DSA Complexity",
    prompt: "Which data structure gives O(1) average lookup and insertion?",
    options: ["Balanced BST", "Hash Table", "Min Heap", "Linked List"],
    answerIndex: 1,
    explanation: "Hash tables provide O(1) average-case lookup and insertion via hashing.",
  },
  {
    id: "q11",
    category: "AI Training",
    prompt: "What does a higher 'temperature' parameter do during LLM token sampling?",
    options: [
      "Makes outputs more deterministic and repetitive",
      "Flattens the probability distribution, increasing randomness",
      "Reduces context window size",
      "Forces JSON-only output",
    ],
    answerIndex: 1,
    explanation: "Higher temperature scales logits down before softmax, giving lower-probability tokens more chance to be sampled.",
  },
  {
    id: "q12",
    category: "Dynamic Programming",
    prompt: "Which two properties signal that a problem is a strong candidate for Dynamic Programming?",
    options: [
      "Binary tree shape & recursion",
      "Overlapping subproblems & optimal substructure",
      "Sorted input & two pointers",
      "Undirected edges & cycle detection",
    ],
    answerIndex: 1,
    explanation: "DP shines when optimal solutions decompose into overlapping subproblems that can be memoized or tabulated.",
  },
];

function shuffleQuestions(count: number): BlitzQuestion[] {
  const copy = [...BLITZ_BANK];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export default function AiGamePage() {
  const [mode, setMode] = useState<GameMode>("grid-duel");
  const [difficulty, setDifficulty] = useState<Difficulty>("tactical");
  const [stats, setStats] = useState<SavedStats>(() => loadStats());

  // Grid Duel state
  const [board, setBoard] = useState<CellOwner[]>(() => Array(16).fill(null));
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [lastMove, setLastMove] = useState<number | null>(null);
  const [duelOutcome, setDuelOutcome] = useState<"P" | "A" | "DRAW" | null>(null);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [telemetry, setTelemetry] = useState<AiTelemetry>({
    nodesEvaluated: 0,
    evalScore: 0,
    thinkMs: 0,
    reason: "Make your first move on the 4×4 grid to challenge the AI.",
  });
  const aiTimerRef = useRef<number | null>(null);

  // Speed Blitz state
  const [blitzActive, setBlitzActive] = useState(false);
  const [blitzFinished, setBlitzFinished] = useState(false);
  const [questions, setQuestions] = useState<BlitzQuestion[]>(() => shuffleQuestions(10));
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestMatchStreak, setBestMatchStreak] = useState(0);
  const [playerChoice, setPlayerChoice] = useState<number | null>(null);
  const [aiChoice, setAiChoice] = useState<number | null>(null);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [usedFiftyFifty, setUsedFiftyFifty] = useState(false);
  const [usedFreeze, setUsedFreeze] = useState(false);
  const [roundRevealed, setRoundRevealed] = useState(false);
  const [history, setHistory] = useState<BlitzRoundRecord[]>([]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    return () => {
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    };
  }, []);

  const resetDuel = () => {
    if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    setBoard(Array(16).fill(null));
    setIsAiThinking(false);
    setLastMove(null);
    setDuelOutcome(null);
    setWinningLine([]);
    setTelemetry({
      nodesEvaluated: 0,
      evalScore: 0,
      thinkMs: 0,
      reason: "New match started. Click any cell to place X.",
    });
  };

  const recordDuelResult = (winner: "P" | "A" | "DRAW") => {
    setStats((prev) => ({
      ...prev,
      gamesPlayed: prev.gamesPlayed + 1,
      wins: winner === "P" ? prev.wins + 1 : prev.wins,
      winStreak: winner === "P" ? prev.winStreak + 1 : winner === "A" ? 0 : prev.winStreak,
    }));
  };

  const handleCellClick = (index: number) => {
    if (isAiThinking || duelOutcome || board[index] !== null) return;

    const next = [...board];
    next[index] = "P";
    setBoard(next);
    setLastMove(index);

    const playerCheck = checkWinner4x4(next);
    if (playerCheck.winner) {
      setDuelOutcome(playerCheck.winner);
      setWinningLine(playerCheck.line);
      recordDuelResult(playerCheck.winner);
      setTelemetry((prev) => ({
        ...prev,
        evalScore: playerCheck.winner === "P" ? -1000 : 0,
        reason:
          playerCheck.winner === "P"
            ? "You completed a 4-in-a-row line! Well played."
            : "Board full — match ended in a draw.",
      }));
      return;
    }

    setIsAiThinking(true);
    aiTimerRef.current = window.setTimeout(() => {
      const working = [...next];
      const { move, telemetry: aiInfo } = chooseAiMove(working, difficulty);
      if (move >= 0) {
        working[move] = "A";
        setBoard(working);
        setLastMove(move);
      }
      setTelemetry(aiInfo);
      setIsAiThinking(false);

      const aiCheck = checkWinner4x4(working);
      if (aiCheck.winner) {
        setDuelOutcome(aiCheck.winner);
        setWinningLine(aiCheck.line);
        recordDuelResult(aiCheck.winner);
      }
    }, 260);
  };

  const playerAdvantagePct = useMemo(() => {
    const clamped = Math.max(-200, Math.min(200, telemetry.evalScore));
    // Negative evalScore favors Player, positive favors AI
    return Math.round(50 - (clamped / 200) * 45);
  }, [telemetry.evalScore]);

  // Speed Blitz logic
  const currentQuestion = questions[roundIdx];

  const startBlitz = () => {
    setQuestions(shuffleQuestions(10));
    setRoundIdx(0);
    setTimeLeft(12);
    setPlayerScore(0);
    setAiScore(0);
    setStreak(0);
    setBestMatchStreak(0);
    setPlayerChoice(null);
    setAiChoice(null);
    setEliminated([]);
    setUsedFiftyFifty(false);
    setUsedFreeze(false);
    setRoundRevealed(false);
    setHistory([]);
    setBlitzFinished(false);
    setBlitzActive(true);
  };

  // Simulated AI answer timing per round
  useEffect(() => {
    if (!blitzActive || blitzFinished || roundRevealed || !currentQuestion) return;

    const accuracy = difficulty === "novice" ? 0.55 : difficulty === "tactical" ? 0.75 : 0.9;
    const minDelay = difficulty === "novice" ? 3800 : difficulty === "tactical" ? 2800 : 2000;
    const delay = minDelay + Math.floor(Math.random() * 1800);

    const id = window.setTimeout(() => {
      const isRight = Math.random() < accuracy;
      let pick = currentQuestion.answerIndex;
      if (!isRight) {
        const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentQuestion.answerIndex);
        pick = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
      }
      setAiChoice(pick);
    }, delay);

    return () => window.clearTimeout(id);
  }, [blitzActive, blitzFinished, roundRevealed, roundIdx, currentQuestion, difficulty]);

  // Countdown timer
  useEffect(() => {
    if (!blitzActive || blitzFinished || roundRevealed) return;
    if (timeLeft <= 0) {
      finalizeRound(null);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  });

  const finalizeRound = (chosen: number | null) => {
    if (roundRevealed || !currentQuestion) return;
    setPlayerChoice(chosen);
    setRoundRevealed(true);

    const finalAiChoice =
      aiChoice !== null
        ? aiChoice
        : Math.random() < (difficulty === "grandmaster" ? 0.85 : 0.65)
          ? currentQuestion.answerIndex
          : (currentQuestion.answerIndex + 1) % 4;
    if (aiChoice === null) setAiChoice(finalAiChoice);

    const pCorrect = chosen === currentQuestion.answerIndex;
    const aCorrect = finalAiChoice === currentQuestion.answerIndex;

    const nextStreak = pCorrect ? streak + 1 : 0;
    const mult = nextStreak >= 4 ? 2 : nextStreak >= 2 ? 1.5 : 1;
    const pPts = pCorrect ? Math.round((100 + timeLeft * 8) * mult) : 0;
    const aPts = aCorrect ? (difficulty === "grandmaster" ? 140 : difficulty === "tactical" ? 120 : 95) : 0;

    setStreak(nextStreak);
    setBestMatchStreak((b) => Math.max(b, nextStreak));
    setPlayerScore((s) => s + pPts);
    setAiScore((s) => s + aPts);
    setHistory((prev) => [
      ...prev,
      {
        question: currentQuestion,
        playerChoice: chosen,
        aiChoice: finalAiChoice,
        playerPoints: pPts,
        aiPoints: aPts,
      },
    ]);
  };

  const nextRound = () => {
    if (roundIdx + 1 >= questions.length) {
      setBlitzFinished(true);
      setBlitzActive(false);
      const won = playerScore > aiScore;
      setStats((prev) => ({
        gamesPlayed: prev.gamesPlayed + 1,
        wins: won ? prev.wins + 1 : prev.wins,
        winStreak: won ? prev.winStreak + 1 : playerScore < aiScore ? 0 : prev.winStreak,
        bestBlitzScore: Math.max(prev.bestBlitzScore, playerScore),
      }));
      return;
    }
    setRoundIdx((r) => r + 1);
    setTimeLeft(12);
    setPlayerChoice(null);
    setAiChoice(null);
    setEliminated([]);
    setRoundRevealed(false);
  };

  const triggerFiftyFifty = () => {
    if (usedFiftyFifty || roundRevealed || !currentQuestion) return;
    const wrong = [0, 1, 2, 3].filter((i) => i !== currentQuestion.answerIndex);
    for (let i = wrong.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
    }
    setEliminated(wrong.slice(0, 2));
    setUsedFiftyFifty(true);
  };

  const triggerTimeFreeze = () => {
    if (usedFreeze || roundRevealed) return;
    setTimeLeft((t) => t + 5);
    setUsedFreeze(true);
  };

  return (
    <section className="ai-game-page" aria-label="AI Game Arena">
      <header className="ai-game-hero">
        <span className="ai-game-eyebrow">
          <Gamepad2 size={14} /> Interactive AI Arena
        </span>
        <h1>
          Play against <em>CodexSheet AI</em>
        </h1>
        <p>
          Challenge an Alpha-Beta Minimax strategist on a 4×4 tactical grid, or race our AI
          opponent in a 10-round speed blitz covering AI, ML, and DSA code output.
        </p>
      </header>

      <div className="ai-game-stats-bar" aria-label="Player game statistics">
        <div className="ai-game-stat-card">
          <span className="ai-game-stat-label">Matches Played</span>
          <span className="ai-game-stat-value">{stats.gamesPlayed}</span>
        </div>
        <div className="ai-game-stat-card">
          <span className="ai-game-stat-label">Total Wins</span>
          <span className="ai-game-stat-value">{stats.wins}</span>
        </div>
        <div className="ai-game-stat-card">
          <span className="ai-game-stat-label">Win Streak</span>
          <span className="ai-game-stat-value">{stats.winStreak}</span>
        </div>
        <div className="ai-game-stat-card">
          <span className="ai-game-stat-label">Best Blitz Score</span>
          <span className="ai-game-stat-value">{stats.bestBlitzScore}</span>
        </div>
      </div>

      <div className="ai-game-controls">
        <div className="ai-game-tabs" role="tablist" aria-label="Game modes">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "grid-duel"}
            className={`ai-game-tab${mode === "grid-duel" ? " active" : ""}`}
            onClick={() => setMode("grid-duel")}
          >
            <Brain size={16} />
            <span>Neural Grid Duel (4×4)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "speed-blitz"}
            className={`ai-game-tab${mode === "speed-blitz" ? " active" : ""}`}
            onClick={() => setMode("speed-blitz")}
          >
            <Zap size={16} />
            <span>AI Speed Blitz</span>
          </button>
        </div>

        <div className="ai-game-difficulty" role="group" aria-label="AI Difficulty">
          <span className="ai-game-diff-label">AI Level:</span>
          {(["novice", "tactical", "grandmaster"] as Difficulty[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={`ai-game-diff-btn${difficulty === lvl ? " active" : ""}`}
              onClick={() => setDifficulty(lvl)}
            >
              {lvl === "novice" ? "Novice" : lvl === "tactical" ? "Tactical" : "Grandmaster"}
            </button>
          ))}
        </div>
      </div>

      {mode === "grid-duel" ? (
        <div className="ai-duel-layout">
          <div className="ai-game-panel">
            <div className="ai-duel-header">
              <div
                className={`ai-duel-turn${
                  duelOutcome === "P"
                    ? " done"
                    : duelOutcome === "A"
                      ? " lost"
                      : isAiThinking
                        ? " ai"
                        : ""
                }`}
              >
                {duelOutcome === "P" ? (
                  <>
                    <Trophy size={15} /> You win! (4 in a row)
                  </>
                ) : duelOutcome === "A" ? (
                  <>
                    <Bot size={15} /> AI wins!
                  </>
                ) : duelOutcome === "DRAW" ? (
                  <>
                    <Sparkles size={15} /> Draw match
                  </>
                ) : isAiThinking ? (
                  <>
                    <Cpu size={15} /> AI is computing move...
                  </>
                ) : (
                  <>
                    <Zap size={15} /> Your turn (Place X)
                  </>
                )}
              </div>

              <button type="button" className="ai-btn-secondary" onClick={resetDuel}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>

            <div className="ai-duel-board" role="grid" aria-label="4 by 4 tactical board">
              {board.map((cell, idx) => {
                const isWin = winningLine.includes(idx);
                const isLast = lastMove === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={cell !== null || isAiThinking || duelOutcome !== null}
                    onClick={() => handleCellClick(idx)}
                    aria-label={`Cell ${idx + 1}${cell ? `, occupied by ${cell === "P" ? "You" : "AI"}` : ""}`}
                    className={`ai-duel-cell${cell === "P" ? " player" : cell === "A" ? " ai" : ""}${
                      isWin ? " winning" : ""
                    }${isLast ? " last-move" : ""}`}
                  >
                    {cell === "P" ? "X" : cell === "A" ? "O" : ""}
                  </button>
                );
              })}
            </div>

            <div className="ai-duel-actions">
              <button type="button" className="ai-btn-primary" onClick={resetDuel}>
                <RotateCcw size={15} /> New Duel
              </button>
            </div>
          </div>

          <aside className="ai-game-panel" aria-label="AI Brain Telemetry">
            <h2 className="ai-telemetry-title">
              <Cpu size={18} /> Live AI Brain Telemetry
            </h2>

            <div className="ai-telemetry-grid">
              <div className="ai-telemetry-box">
                <span>States Evaluated</span>
                <strong>{telemetry.nodesEvaluated.toLocaleString()}</strong>
              </div>
              <div className="ai-telemetry-box">
                <span>Compute Time</span>
                <strong>{telemetry.thinkMs} ms</strong>
              </div>
            </div>

            <div className="ai-eval-meter">
              <div className="ai-eval-labels">
                <span>You ({playerAdvantagePct}%)</span>
                <span>AI ({100 - playerAdvantagePct}%)</span>
              </div>
              <div className="ai-eval-track">
                <div className="ai-eval-fill-player" style={{ width: `${playerAdvantagePct}%` }} />
                <div
                  className="ai-eval-fill-ai"
                  style={{ width: `${100 - playerAdvantagePct}%` }}
                />
              </div>
            </div>

            <div className="ai-thought-box">{telemetry.reason}</div>

            <ul className="ai-rules-list">
              <li>Align 4 marks horizontally, vertically, or diagonally to win.</li>
              <li>
                <strong>Novice</strong> picks randomly; <strong>Tactical</strong> blocks threats;{" "}
                <strong>Grandmaster</strong> runs Alpha-Beta Minimax search.
              </li>
              <li>Center cells (6, 7, 10, 11) give the highest positional advantage.</li>
            </ul>
          </aside>
        </div>
      ) : (
        <div className="ai-blitz-card">
          {!blitzActive && !blitzFinished ? (
            <div className="ai-blitz-summary">
              <span className="ai-game-eyebrow">
                <Zap size={13} /> 10-Round Speed Challenge
              </span>
              <h2>Beat Helios-7 AI on speed & accuracy</h2>
              <p style={{ maxWidth: 540, margin: "0 auto 20px", color: "#52637d", fontSize: 14.5 }}>
                Answer 10 questions on AI, Neural Nets, and DSA faster than the AI opponent. Build
                streaks for up to 2× score multipliers and use your 50/50 or Time Freeze power-ups
                wisely.
              </p>
              <button type="button" className="ai-btn-primary" onClick={startBlitz}>
                <Zap size={16} /> Start Speed Blitz
              </button>
            </div>
          ) : blitzFinished ? (
            <div className="ai-blitz-summary">
              <span className="ai-game-eyebrow">
                <Trophy size={13} /> Match Complete
              </span>
              <h2>
                {playerScore > aiScore
                  ? "Victory! You outscored Helios-7 AI"
                  : playerScore === aiScore
                    ? "Tie Game! Dead heat with Helios-7"
                    : "Helios-7 AI took this round"}
              </h2>
              <p style={{ color: "#52637d", fontSize: 15, marginBottom: 16 }}>
                Final Score: <strong>You {playerScore}</strong> vs <strong>AI {aiScore}</strong>{" "}
                · Best Streak: <strong>{bestMatchStreak}</strong>
              </p>

              <button type="button" className="ai-btn-primary" onClick={startBlitz}>
                <RotateCcw size={15} /> Play Again
              </button>

              <div className="ai-blitz-review-list">
                {history.map((item, idx) => {
                  const ok = item.playerChoice === item.question.answerIndex;
                  return (
                    <div key={item.question.id} className="ai-blitz-review-item">
                      <strong>
                        Q{idx + 1}. {item.question.prompt}
                      </strong>
                      <div style={{ marginTop: 4, color: ok ? "#047857" : "#b91c1c" }}>
                        {ok ? "Correct" : "Missed"} (+{item.playerPoints} pts) · Answer:{" "}
                        <strong>{item.question.options[item.question.answerIndex]}</strong>
                      </div>
                      <div style={{ marginTop: 3, color: "#64748b" }}>
                        {item.question.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              <div className="ai-blitz-topbar">
                <div className="ai-blitz-scores">
                  <span className="ai-score-pill">
                    <Sparkles size={14} /> You: {playerScore}
                  </span>
                  <span className="ai-score-pill ai">
                    <Bot size={14} /> AI: {aiScore}
                  </span>
                  <span className="ai-score-pill streak">
                    <Flame size={14} /> Streak: {streak}
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>
                    Round {roundIdx + 1} / {questions.length}
                  </span>
                  <span className={`ai-timer-pill${timeLeft <= 4 ? " urgent" : ""}`}>
                    <Clock size={14} /> {timeLeft}s
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: 8, fontSize: 12, fontWeight: 700, color: "#2563eb" }}>
                {currentQuestion.category.toUpperCase()}
              </div>
              <h3 className="ai-blitz-question">{currentQuestion.prompt}</h3>

              {currentQuestion.code && (
                <pre className="ai-blitz-code">
                  <code>{currentQuestion.code}</code>
                </pre>
              )}

              <div className="ai-blitz-options">
                {currentQuestion.options.map((opt, idx) => {
                  const isEliminated = eliminated.includes(idx);
                  const isCorrect = roundRevealed && idx === currentQuestion.answerIndex;
                  const isWrong =
                    roundRevealed &&
                    playerChoice === idx &&
                    idx !== currentQuestion.answerIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={roundRevealed || isEliminated}
                      onClick={() => finalizeRound(idx)}
                      className={`ai-blitz-option${isEliminated ? " eliminated" : ""}${
                        isCorrect ? " correct" : ""
                      }${isWrong ? " wrong" : ""}`}
                    >
                      <span>{opt}</span>
                      {roundRevealed && aiChoice === idx && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#c2410c",
                            background: "#ffedd5",
                            padding: "2px 7px",
                            borderRadius: 999,
                          }}
                        >
                          AI Pick
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="ai-blitz-footer">
                <div className="ai-blitz-powerups">
                  <button
                    type="button"
                    className="ai-btn-secondary"
                    disabled={usedFiftyFifty || roundRevealed}
                    onClick={triggerFiftyFifty}
                  >
                    <ShieldAlert size={14} /> 50/50 {usedFiftyFifty ? "(Used)" : ""}
                  </button>
                  <button
                    type="button"
                    className="ai-btn-secondary"
                    disabled={usedFreeze || roundRevealed}
                    onClick={triggerTimeFreeze}
                  >
                    <Clock size={14} /> +5s Freeze {usedFreeze ? "(Used)" : ""}
                  </button>
                </div>

                {roundRevealed ? (
                  <button type="button" className="ai-btn-primary" onClick={nextRound}>
                    {roundIdx + 1 >= questions.length ? "Finish Match" : "Next Question →"}
                  </button>
                ) : (
                  <span style={{ fontSize: 12.5, color: "#64748b", fontWeight: 600 }}>
                    {aiChoice !== null ? "Helios-7 AI has locked in its answer!" : "Helios-7 AI is thinking..."}
                  </span>
                )}
              </div>

              {roundRevealed && (
                <div className="ai-blitz-feedback">
                  <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <CheckCircle2 size={15} color="#059669" />
                    {playerChoice === currentQuestion.answerIndex
                      ? "Spot on!"
                      : playerChoice === null
                        ? "Time expired!"
                        : "Not quite."}
                  </strong>{" "}
                  {currentQuestion.explanation}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
