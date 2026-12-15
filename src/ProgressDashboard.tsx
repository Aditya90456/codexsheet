import { useMemo } from "react";
import {
  ArrowRight,
  BarChart3,
  Check,
  Cloud,
  CloudOff,
  LoaderCircle,
  RotateCcw,
  Target,
} from "lucide-react";
import type { Problem } from "./dsaSheet";

type ProblemStatus = "Todo" | "In progress" | "Solved";
type ProgressMap = Record<number, { status: ProblemStatus; notes: string }>;
type SyncStatus = "local" | "loading" | "synced" | "error";

type ProgressDashboardProps = {
  problems: Problem[];
  progress: ProgressMap;
  syncStatus: SyncStatus;
  syncError: string;
  lastSyncedAt: string | null;
  onRetrySync: () => void;
  onPractice: () => void;
};

export default function ProgressDashboard({
  problems,
  progress,
  syncStatus,
  syncError,
  lastSyncedAt,
  onRetrySync,
  onPractice,
}: ProgressDashboardProps) {
  const stats = useMemo(() => {
    const solved = problems.filter((problem) => progress[problem.number]?.status === "Solved").length;
    const inProgress = problems.filter((problem) => progress[problem.number]?.status === "In progress").length;
    const percent = problems.length ? Math.round((solved / problems.length) * 100) : 0;
    const patterns = new Map<string, { total: number; solved: number; active: number }>();

    for (const problem of problems) {
      const current = patterns.get(problem.pattern) ?? { total: 0, solved: 0, active: 0 };
      const status = progress[problem.number]?.status;
      current.total += 1;
      if (status === "Solved") current.solved += 1;
      if (status === "In progress") current.active += 1;
      patterns.set(problem.pattern, current);
    }

    const patternRows = [...patterns.entries()]
      .map(([name, counts]) => ({ name, ...counts }))
      .sort((left, right) => right.active - left.active || right.solved / right.total - left.solved / left.total);

    const activeProblems = problems.filter((problem) => progress[problem.number]?.status === "In progress").slice(0, 4);
    const nextProblem = problems.find((problem) => progress[problem.number]?.status !== "Solved");

    return { solved, inProgress, percent, patternRows, activeProblems, nextProblem };
  }, [problems, progress]);

  const statusLabel = {
    local: "Saved on this device",
    loading: "Connecting to Supabase",
    synced: "Synced with Supabase",
    error: "Sync needs attention",
  }[syncStatus];

  return (
    <section className="progress-dashboard" aria-label="DSA progress dashboard">
      <header className="progress-dashboard-hero">
        <div className="progress-dashboard-intro">
          <span className="progress-dashboard-eyebrow"><BarChart3 size={14} /> YOUR LEARNING, IN FOCUS</span>
          <h1>Progress, made <em>visible.</em></h1>
          <p>See what you’ve solved, where you’re building momentum, and the next problem to take on.</p>
        </div>
        <div className={`progress-sync-badge is-${syncStatus}`} role="status" aria-live="polite">
          {syncStatus === "loading" ? <LoaderCircle size={16} className="progress-spin" /> : syncStatus === "error" ? <CloudOff size={16} /> : <Cloud size={16} />}
          <span>{statusLabel}</span>
          {syncStatus === "error" && (
            <button type="button" onClick={onRetrySync} aria-label="Retry Supabase sync"><RotateCcw size={14} /></button>
          )}
        </div>
      </header>

      {syncError && <p className="progress-sync-error" role="alert">{syncError}</p>}

      <section className="progress-overview" aria-label="Progress summary">
        <div className="progress-overview-main">
          <div className="progress-overview-heading">
            <span>DSA practice sheet</span>
            <strong>{stats.percent}<small>%</small></strong>
          </div>
          <div className="progress-overview-track" role="progressbar" aria-label="Sheet completion" aria-valuenow={stats.percent} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${stats.percent}%` }} />
          </div>
          <p><strong>{stats.solved}</strong> of {problems.length} problems solved</p>
        </div>
        <div className="progress-overview-stat">
          <span><Check size={15} /> Solved</span>
          <strong>{stats.solved}</strong>
        </div>
        <div className="progress-overview-stat">
          <span><Target size={15} /> In progress</span>
          <strong>{stats.inProgress}</strong>
        </div>
        <div className="progress-overview-stat">
          <span><Cloud size={15} /> Last synced</span>
          <strong className="progress-sync-time">
            {lastSyncedAt ? new Date(lastSyncedAt).toLocaleString() : syncStatus === "loading" ? "Loading" : "Not yet"}
          </strong>
        </div>
      </section>

      <div className="progress-dashboard-grid">
        <section className="progress-panel progress-patterns">
          <header className="progress-panel-heading">
            <div><span>SKILL COVERAGE</span><h2>Patterns in your practice</h2></div>
            <span className="progress-panel-count">{stats.patternRows.length} patterns</span>
          </header>
          <div className="progress-pattern-list">
            {stats.patternRows.map((pattern) => {
              const percent = pattern.total ? Math.round((pattern.solved / pattern.total) * 100) : 0;
              return (
                <div className="progress-pattern-row" key={pattern.name}>
                  <div className="progress-pattern-meta">
                    <strong>{pattern.name}</strong>
                    <span>{pattern.solved}/{pattern.total} solved{pattern.active ? ` · ${pattern.active} in progress` : ""}</span>
                  </div>
                  <div className="progress-pattern-track" role="progressbar" aria-label={`${pattern.name} completion`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                    <i style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="progress-panel progress-next">
          <header className="progress-panel-heading">
            <div><span>KEEP THE MOMENTUM</span><h2>{stats.activeProblems.length ? "Pick up where you left off" : "Your next problem"}</h2></div>
          </header>
          {stats.activeProblems.length ? (
            <div className="progress-active-list">
              {stats.activeProblems.map((problem) => (
                <div className="progress-active-row" key={problem.number}>
                  <span className="progress-problem-number">{String(problem.number).padStart(3, "0")}</span>
                  <div><strong>{problem.title}</strong><small>{problem.pattern} · {problem.difficulty}</small></div>
                  <span className="progress-active-mark">In progress</span>
                </div>
              ))}
            </div>
          ) : stats.nextProblem ? (
            <div className="progress-next-card">
              <span className="progress-problem-number">{String(stats.nextProblem.number).padStart(3, "0")}</span>
              <strong>{stats.nextProblem.title}</strong>
              <small>{stats.nextProblem.pattern} · {stats.nextProblem.difficulty}</small>
            </div>
          ) : (
            <div className="progress-complete"><Check size={18} /><strong>Every problem is solved.</strong><span>That’s a remarkable milestone.</span></div>
          )}
          <button type="button" className="progress-practice-button" onClick={onPractice}>
            Open practice sheet <ArrowRight size={16} />
          </button>
        </section>
      </div>
    </section>
  );
}
