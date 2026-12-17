import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Check, Clipboard, Code2, ShieldCheck, Sparkles } from "lucide-react";
import "./code-review.css";

type ReviewLanguage = "javascript" | "typescript" | "python" | "java" | "cpp" | "go" | "sql" | "html";
type ReviewFocus = "balanced" | "correctness" | "security" | "performance" | "readability";
type ReviewSeverity = "critical" | "high" | "medium" | "low" | "info";
type ReviewFinding = {
  severity: ReviewSeverity;
  line: number | null;
  title: string;
  explanation: string;
  suggestion: string;
};
type CodeReview = { summary: string; findings: ReviewFinding[] };

const languages: Array<{ value: ReviewLanguage; label: string }> = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "go", label: "Go" },
  { value: "sql", label: "SQL" },
  { value: "html", label: "HTML / CSS" },
];

const focusOptions: Array<{ value: ReviewFocus; label: string }> = [
  { value: "balanced", label: "Full review" },
  { value: "correctness", label: "Correctness" },
  { value: "security", label: "Defensive security" },
  { value: "performance", label: "Performance" },
  { value: "readability", label: "Readability" },
];

function isReview(value: unknown): value is CodeReview {
  if (!value || typeof value !== "object") return false;
  const candidate = value as CodeReview;
  return typeof candidate.summary === "string" &&
    Array.isArray(candidate.findings) &&
    candidate.findings.every((finding) =>
      finding &&
      ["critical", "high", "medium", "low", "info"].includes(finding.severity) &&
      (finding.line === null || (Number.isInteger(finding.line) && finding.line > 0)) &&
      typeof finding.title === "string" &&
      typeof finding.explanation === "string" &&
      typeof finding.suggestion === "string"
    );
}

export default function CodeReviewPage() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<ReviewLanguage>("javascript");
  const [focus, setFocus] = useState<ReviewFocus>("balanced");
  const [review, setReview] = useState<CodeReview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retryable, setRetryable] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    setError("");
    setRetryable(false);
    setCopyStatus("");
    try {
      const response = await fetch("/api/code-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, focus }),
        signal: AbortSignal.timeout(90_000),
      });
      setRetryable(response.status === 429 || response.status >= 500);
      const responseText = await response.text();
      let payload: { review?: unknown; error?: string };
      try {
        payload = JSON.parse(responseText) as { review?: unknown; error?: string };
      } catch {
        throw new Error(responseText.trim()
          ? `The review service returned an unexpected response (HTTP ${response.status}).`
          : `The review endpoint returned an empty response (HTTP ${response.status}). Check that the server function is available and inspect its logs.`);
      }
      if (!response.ok) throw new Error(payload.error ?? "The review could not be completed.");
      if (!isReview(payload.review)) throw new Error("The AI returned an incomplete review. Try again.");
      setReview(payload.review);
    } catch (reason) {
      if (reason instanceof Error && (reason.name === "TimeoutError" || reason.name === "AbortError")) {
        setRetryable(true);
        setError("The review timed out. Your code is still here; try again shortly.");
      } else if (reason instanceof TypeError) {
        setRetryable(true);
        setError("Could not reach the review service. Check your connection and try again.");
      } else {
        setError(reason instanceof Error ? reason.message : "The review could not be completed.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function copyReview() {
    if (!review) return;
    const text = [
      review.summary,
      ...review.findings.map((item) =>
        `[${item.severity.toUpperCase()}] ${item.title}${item.line ? ` (line ${item.line})` : ""}\n${item.explanation}\nSuggestion: ${item.suggestion}`
      ),
    ].join("\n\n");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(text);
      setCopyStatus("Review copied.");
    } catch (reason) {
      setCopyStatus(reason instanceof Error ? reason.message : "Could not copy the review.");
    }
  }

  return (
    <div className="code-review-page">
      <header className="code-review-heading">
        <div>
          <span className="code-review-eyebrow"><Sparkles size={14} /> CODEXSHEET · AI CODE REVIEW</span>
          <h1>Review code.<br /><em>Ship with confidence.</em></h1>
          <p>Paste a snippet for a focused review of correctness, performance, readability, or defensive security. Your code is analyzed, never executed.</p>
        </div>
        <div className="code-review-promise"><ShieldCheck size={17} /><span><strong>Review, don’t run</strong><small>Never paste passwords, API keys, or private data.</small></span></div>
      </header>

      <main className="code-review-workspace">
        <form className="code-review-editor-card" onSubmit={(event) => void submit(event)}>
          <div className="code-review-editor-top">
            <div className="code-review-file-label"><span /><span /><span /><strong>Paste your code</strong></div>
            <label>Language
              <select value={language} onChange={(event) => setLanguage(event.target.value as ReviewLanguage)} disabled={busy}>
                {languages.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}
              </select>
            </label>
          </div>
          <label className="code-review-code-label" htmlFor="code-review-source">Source code</label>
          <textarea
            id="code-review-source"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder={"Paste a function, component, query, or short file…\n\n// Include the relevant context and expected behavior for a more useful review."}
            maxLength={15000}
            spellCheck={false}
            disabled={busy}
          />
          <div className="code-review-editor-footer">
            <span>{code.length.toLocaleString()} / 15,000 characters · Code is sent to OpenAI for analysis.</span>
            <button type="submit" disabled={busy || !code.trim()}>
              {busy ? <><span className="code-review-spinner" /> Reviewing…</> : <><Sparkles size={15} /> Review code <ArrowRight size={15} /></>}
            </button>
          </div>
          <div className="code-review-options">
            <label>Review focus
              <select value={focus} onChange={(event) => setFocus(event.target.value as ReviewFocus)} disabled={busy}>
                {focusOptions.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}
              </select>
            </label>
            <span><Code2 size={14} /> No code execution or repository access</span>
          </div>
        </form>

        <section className={`code-review-results${review ? " has-review" : ""}`} aria-live="polite">
          {error && <div className={`code-review-error${retryable ? " retryable" : ""}`} role="alert">
            <AlertCircle size={19} />
            <div><strong>{retryable ? "Review service temporarily unavailable" : "Could not review this code"}</strong><p>{error}</p></div>
            {retryable && <button type="button" onClick={() => void submit()} disabled={busy}><ArrowRight size={14} /> Retry</button>}
          </div>}
          {busy ? <div className="code-review-empty is-loading"><span><Sparkles size={22} /></span><strong>Reviewing your code</strong><p>Checking the selected review areas. This can take a little while.</p></div>
            : review ? <div className="code-review-report">
              <header className="code-review-report-heading">
                <div><span className="code-review-eyebrow">AI REVIEW · {languages.find((item) => item.value === language)?.label.toUpperCase()}</span><h2>Review results</h2></div>
                <button type="button" onClick={() => void copyReview()}><Clipboard size={14} /> Copy review</button>
              </header>
              <p className="code-review-summary">{review.summary}</p>
              <div className="code-review-findings-heading"><strong>Findings</strong><span>{review.findings.length}</span></div>
              {review.findings.length ? <div className="code-review-findings">{review.findings.map((finding, index) =>
                <article className={`code-review-finding severity-${finding.severity}`} key={`${finding.title}-${index}`}>
                  <div className="code-review-finding-meta"><span>{finding.severity}</span><small>{finding.line ? `Line ${finding.line}` : "General"}</small></div>
                  <h3>{finding.title}</h3>
                  <p>{finding.explanation}</p>
                  <div className="code-review-suggestion"><strong>Suggested improvement</strong><p>{finding.suggestion}</p></div>
                </article>
              )}</div> : <div className="code-review-no-findings"><Check size={17} /><p>No issues were identified in this review. Still test the code and verify the result.</p></div>}
              {copyStatus && <p className="code-review-copy-status" role="status">{copyStatus}</p>}
              <p className="code-review-disclaimer">AI reviews can miss issues. Validate recommendations and run your own tests before shipping.</p>
            </div> : !error && <div className="code-review-empty">
              <span><Code2 size={22} /></span><strong>Your review will appear here</strong>
              <p>Paste code, choose a review focus, and get actionable findings with line references.</p>
              <div><b>Correctness</b><b>Performance</b><b>Defensive security</b></div>
            </div>}
        </section>
      </main>
    </div>
  );
}
