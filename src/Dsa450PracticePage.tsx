import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Check, ExternalLink, Filter, MessageSquareText, Search, Sparkles } from "lucide-react";
import { dsa450Patterns, dsa450Problems, dsa450Source, dsa450Topics } from "./dsa450Sheet";
import { dsa450PatternGuides } from "./dsa450PatternGuides";
import "./dsa450-sheet.css";

type ProblemStatus = "Todo" | "In progress" | "Solved";
type StatusMap = Record<number, ProblemStatus>;
const storageKey = "codexsheet-dsa450-progress-v1";
const pageSize = 30;
const trialSize = 50;
const trialProblems = dsa450Problems.filter((problem) => problem.number <= trialSize);
const activePatterns = dsa450Patterns.filter((pattern) => dsa450Problems.some((problem) => problem.pattern === pattern));

function readProgress(): StatusMap {
  try {
    const stored = localStorage.getItem(storageKey);
    return stored ? JSON.parse(stored) as StatusMap : {};
  } catch {
    return {};
  }
}

function nextStatus(status: ProblemStatus): ProblemStatus {
  return status === "Todo" ? "In progress" : status === "In progress" ? "Solved" : "Todo";
}

export default function Dsa450Sheet({ hasFullAccess, onPayNow }: { hasFullAccess: boolean; onPayNow: () => void }) {
  const [progress, setProgress] = useState<StatusMap>(readProgress);
  const [query, setQuery] = useState("");
  const [pattern, setPattern] = useState("All patterns");
  const [topic, setTopic] = useState("All topics");
  const [statusFilter, setStatusFilter] = useState("All status");
  const [page, setPage] = useState(0);
  const [feedbackReady, setFeedbackReady] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch { /* Progress stays usable for this visit. */ }
  }, [progress]);

  const counts = useMemo(() => {
    const available = hasFullAccess ? dsa450Problems.length : trialSize;
    const availableSolved = Object.entries(progress).filter(([number, status]) => Number(number) <= available && status === "Solved").length;
    return { solved: availableSolved, remaining: available - availableSolved, percent: Math.round(availableSolved / available * 100), available };
  }, [hasFullAccess, progress]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return dsa450Problems.filter((problem) => {
      if (!hasFullAccess && problem.number > trialSize) return false;
      const currentStatus = progress[problem.number] ?? "Todo";
      if (pattern !== "All patterns" && problem.pattern !== pattern) return false;
      if (topic !== "All topics" && problem.sourceTopic !== topic) return false;
      if (statusFilter !== "All status" && currentStatus !== statusFilter) return false;
      if (term && !`${problem.title} ${problem.pattern} ${problem.sourceTopic} ${problem.number}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [hasFullAccess, pattern, progress, query, statusFilter, topic]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice(page * pageSize, (page + 1) * pageSize);

  function choosePattern(value: string) {
    setPattern(value);
    setPage(0);
  }

  function setProblemStatus(number: number) {
    setProgress((current) => ({ ...current, [number]: nextStatus(current[number] ?? "Todo") }));
  }

  function scrollToFeedback() {
    const feedbackForm = document.querySelector<HTMLElement>(".site-footer-feedback");
    if (feedbackForm) {
      feedbackForm.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => feedbackForm.querySelector<HTMLElement>("textarea")?.focus(), 350);
    } else {
      setFeedbackReady(true);
    }
  }

  return (
    <main className="dsa450-page">
      <a className="dsa450-return-link" href="/dsa-450">← DSA 450 overview</a>
      <header className="dsa450-hero">
        <div className="dsa450-hero-copy">
          <span className="dsa450-kicker"><span /> THE CLASSIC DSA CRACKER · PATTERN FIRST</span>
          <h1>Learn the pattern.<br /><em>Crack the problem.</em></h1>
          <p>{hasFullAccess ? "Practice all 450 classic DSA questions by the idea behind each problem. Filter by study pattern or original topic and keep your progress in one place." : "Practice the classic DSA 450 collection by the idea behind each problem. Start with 50 trial questions, track your progress, and decide if the full sheet fits your prep."}</p>
          <div className="dsa450-hero-meta"><span><b>{activePatterns.length}</b> study patterns</span><i /><span><b>{dsa450Problems.length}</b> questions in the full sheet</span></div>
          <div className="dsa450-hero-actions"><button type="button" className="dsa450-trial-cta" onClick={() => document.querySelector(".dsa450-library")?.scrollIntoView({ behavior: "smooth", block: "start" })}>{hasFullAccess ? "Browse all 450" : "Try the first 50"} <ArrowRight size={15} /></button><button type="button" className="dsa450-feedback-cta" onClick={scrollToFeedback}><MessageSquareText size={14} /> Give feedback</button></div>
          {feedbackReady && <span className="dsa450-feedback-fallback">Feedback form is in the page footer.</span>}
        </div>
        <div className="dsa450-demo-card" aria-label="Preview of a DSA 450 problem card">
          <div className="dsa450-demo-top"><span><i /> LIVE PREVIEW</span><b>{hasFullAccess ? "FULL SHEET" : "FREE TRIAL"} <em>01–{counts.available}</em></b></div>
          <div className="dsa450-demo-sheet"><div className="dsa450-demo-sheet-head"><span>YOUR NEXT QUESTION</span><span>01 <i>/ {counts.available}</i></span></div><div className="dsa450-demo-problem"><b>01</b><span><strong>Reverse the array</strong><small>Arrays · Two pointers</small></span><ArrowRight size={14} /></div><div className="dsa450-demo-problem"><b>02</b><span><strong>Find the maximum element</strong><small>Arrays · Scan & compare</small></span><span className="dsa450-demo-dot" /></div><div className="dsa450-demo-problem demo-muted"><b>03</b><span><strong>Sort 0s, 1s and 2s</strong><small>Arrays · Dutch national flag</small></span><span className="dsa450-demo-dot" /></div><div className="dsa450-demo-bar"><i style={{ width: `${counts.percent}%` }} /></div><small className="dsa450-demo-caption">{counts.solved} of {counts.available} available solved · saved on this device</small></div>
          <div className="dsa450-demo-footer"><span><Sparkles size={13} /> Pattern-led practice</span><span>Responsive · progress tracked</span></div>
        </div>
        <div className="dsa450-orbit dsa450-orbit-one" /><div className="dsa450-orbit dsa450-orbit-two" />
      </header>

      <section className="dsa450-video-card" aria-labelledby="dsa450-video-title">
        <div className="dsa450-video-copy">
          <span className="dsa450-video-kicker"><span /> WATCH · 57 MIN</span>
          <h2 id="dsa450-video-title">DSA basics,<br /><em>made clear.</em></h2>
          <p>Build your foundation, then bring each idea into the pattern-wise practice below.</p>
          <a href="https://www.youtube.com/watch?v=qe5wlU7oljI" target="_blank" rel="noreferrer">Open on YouTube <ExternalLink size={14} /></a>
        </div>
        <div className="dsa450-video-frame"><iframe src="https://www.youtube-nocookie.com/embed/qe5wlU7oljI?start=0&rel=0" title="DSA Basics — 57 minute lesson" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
      </section>

      <section className="dsa450-stat-row" aria-label="Sheet progress">
        <article><span className="dsa450-stat-mark">01</span><small>{hasFullAccess ? "FULL SHEET" : "FREE TRIAL"}</small><strong>{counts.available}<i> / 450</i></strong><span>{hasFullAccess ? "All questions unlocked" : "Try the first 50 questions"}</span></article>
        <article><span className="dsa450-stat-mark">02</span><small>FINISHED</small><strong>{counts.solved}<i> / {counts.available}</i></strong><span>Marked solved by you</span></article>
        <article><span className="dsa450-stat-mark">03</span><small>TO GO</small><strong>{counts.remaining}</strong><span>Keep the streak alive</span></article>
      </section>

      <section className="dsa450-library" aria-label="Browse DSA questions">
        <div className="dsa450-library-heading">
          <div><span className="dsa450-eyebrow">{hasFullAccess ? "FULL 450-QUESTION SHEET" : "50-QUESTION FREE TRIAL"}</span><h2>Choose a pattern.<br /><em>Build the instinct.</em></h2><p className="dsa450-trial-note">{hasFullAccess ? "Browse all 450 questions. Your progress saves in this browser." : "Try the first 50 questions from the full 450 sheet. Your trial progress saves in this browser."}</p></div>
          <div className="dsa450-source-link"><BookOpen size={16} /><span>Built from the classic DSA Cracker list<br /><a href={dsa450Source} target="_blank" rel="noreferrer">View source list <ExternalLink size={12} /></a></span></div>
        </div>
        <div className="dsa450-workspace">
          <aside className="dsa450-pattern-rail" aria-label="Filter by pattern">
            <div className="dsa450-rail-title"><span>PATTERN MAP</span><small>{hasFullAccess ? dsa450Problems.length : trialSize} {hasFullAccess ? "questions" : "trial questions"}</small></div>
            <button type="button" className={`dsa450-pattern-button${pattern === "All patterns" ? " active" : ""}`} onClick={() => choosePattern("All patterns")}>
              <span className="dsa450-pattern-index">✳</span><span>All patterns</span><b>{hasFullAccess ? dsa450Problems.length : trialSize}</b>
            </button>
            {activePatterns.filter((item) => hasFullAccess ? dsa450Problems.some((problem) => problem.pattern === item) : trialProblems.some((problem) => problem.pattern === item)).map((item, index) => {
              const availableProblems = hasFullAccess ? dsa450Problems : trialProblems;
              const total = availableProblems.filter((problem) => problem.pattern === item).length;
              if (!total) return null;
              const solved = availableProblems.filter((problem) => problem.pattern === item && progress[problem.number] === "Solved").length;
              return <button key={item} type="button" className={`dsa450-pattern-button${pattern === item ? " active" : ""}`} onClick={() => choosePattern(item)}>
                <span className="dsa450-pattern-index">{String(index + 1).padStart(2, "0")}</span><span>{item}</span><b>{solved}/{total}</b>
              </button>;
            })}
          </aside>

          <div className="dsa450-results">
            <div className="dsa450-filter-bar">
              <label className="dsa450-search"><Search size={16} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder="Find a problem or pattern" aria-label="Search problems" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search">×</button>}</label>
              <label className="dsa450-select"><Filter size={14} /><select aria-label="Filter by original topic" value={topic} onChange={(event) => { setTopic(event.target.value); setPage(0); }}><option>All topics</option>{dsa450Topics.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className="dsa450-select"><select aria-label="Filter by progress" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(0); }}><option>All status</option><option>Todo</option><option>In progress</option><option>Solved</option></select></label>
            </div>
            <div className="dsa450-results-head"><div><span className="dsa450-results-kicker">{pattern === "All patterns" ? "ALL STUDY PATTERNS" : pattern.toUpperCase()}</span><h3>{filtered.length} <em>questions</em></h3></div><span className="dsa450-key-hint"><Sparkles size={13} /> Pick a pattern to focus your practice</span></div>

            {pattern !== "All patterns" && dsa450PatternGuides[pattern] && <aside className="dsa450-pattern-guide" aria-label={`${pattern} study guide`}>
              <div className="dsa450-pattern-guide-title"><span><Sparkles size={14} /> PATTERN FIELD NOTE</span><strong>{pattern}</strong></div>
              <div><small>CLUES TO NOTICE</small><p>{dsa450PatternGuides[pattern].signal}</p></div>
              <div><small>FIRST MOVE</small><p>{dsa450PatternGuides[pattern].firstMove}</p></div>
            </aside>}

            {pageRows.length ? <div className="dsa450-question-list">
              {pageRows.map((problem) => {
                const currentStatus = progress[problem.number] ?? "Todo";
                return <article className={`dsa450-question${currentStatus === "Solved" ? " is-solved" : ""}`} key={problem.number}>
                  <span className="dsa450-question-number">{String(problem.number).padStart(3, "0")}</span>
                  <div className="dsa450-question-copy"><strong>{problem.title}</strong><div><span className="dsa450-question-pattern">{problem.pattern}</span><span className="dsa450-question-topic">{problem.sourceTopic}{problem.supplemental && <em>CODEXSHEET PICK</em>}</span></div></div>
                  <a className="dsa450-open" href={problem.link} target="_blank" rel="noreferrer" aria-label={`Search GeeksforGeeks for ${problem.title}`}><span>Open</span><ExternalLink size={14} /></a>
                  <button type="button" className={`dsa450-status status-${currentStatus.toLowerCase().replace(" ", "-")}`} onClick={() => setProblemStatus(problem.number)} aria-label={`Problem ${problem.number}: ${currentStatus}. Change status`} title="Click to cycle: Todo → In progress → Solved">
                    {currentStatus === "Solved" ? <Check size={14} /> : currentStatus === "In progress" ? <span className="dsa450-status-dot" /> : <span className="dsa450-status-empty" />}
                    <span>{currentStatus}</span><span className="dsa450-status-arrow">↻</span>
                  </button>
                </article>;
              })}
            </div> : <div className="dsa450-empty"><Search size={22} /><strong>No matching questions</strong><span>Try another search or clear one of the filters.</span><button type="button" onClick={() => { setQuery(""); setPattern("All patterns"); setTopic("All topics"); setStatusFilter("All status"); }}>Clear filters</button></div>}

            {filtered.length > pageSize && <div className="dsa450-pagination"><span>Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}</span><div><button type="button" disabled={page === 0} onClick={() => setPage((value) => value - 1)} aria-label="Previous page"><ArrowUpRight size={15} /></button><b>{page + 1} <i>/ {pageCount}</i></b><button type="button" disabled={page + 1 >= pageCount} onClick={() => setPage((value) => value + 1)} aria-label="Next page"><ArrowDownRight size={15} /></button></div></div>}
          </div>
        </div>
        {!hasFullAccess && <div className="dsa450-trial-unlock"><div><span className="dsa450-eyebrow">READY FOR THE FULL TRACK?</span><strong>Unlock all 450 questions</strong><small>Keep the pattern map, all topics, and progress tracking in one place.</small></div><button type="button" className="dsa450-pay-cta" onClick={onPayNow}>Pay ₹20 with UPI <ArrowRight size={14} /></button></div>}
        <p className="dsa450-method-note">The public source mirror has 448 listed questions despite its “450” label. This sheet adds Union-Find and Segment Tree as two clearly marked fundamentals. Pattern tags are study guides; the original topic is shown beside each question.</p>
      </section>
    </main>
  );
}
