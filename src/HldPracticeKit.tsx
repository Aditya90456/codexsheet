import { useMemo, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { EditorView } from "@codemirror/view";
import { Download, Search, Check, Code2, FileQuestion, RotateCcw, CirclePlay, Terminal } from "lucide-react";
import "./hld-course.css";

type Prompt = { id: number; system: string; focus: string; question: string };

const designCases = [
  ["URL shortener", "billions of links, read-heavy redirects, custom aliases, expiry"],
  ["Social news feed", "high read volume, celebrity fan-out, ranking, freshness"],
  ["Real-time chat", "persistent connections, ordering, offline delivery, group fan-out"],
  ["Video streaming", "large uploads, transcoding, adaptive playback, global delivery"],
  ["Ride-hailing", "live location updates, nearby search, matching, trip records"],
  ["Ticket booking", "flash-sale traffic, seat holds, payment timeouts, no double booking"],
  ["Notification service", "multi-channel delivery, retries, preferences, deduplication"],
  ["File synchronization", "large files, chunking, concurrent edits, conflict resolution"],
  ["Search autocomplete", "fast prefix lookup, ranking, typo tolerance, changing popularity"],
  ["Payment ledger", "idempotency, exact balances, audit history, provider outages"],
  ["Metrics platform", "high-cardinality writes, time windows, aggregation, retention"],
  ["Distributed rate limiter", "shared quotas, burst handling, low overhead, store failure"],
  ["Object storage", "large objects, multipart upload, durability, access control"],
  ["Food delivery", "order state, restaurant capacity, driver matching, live tracking"],
  ["Collaborative editor", "concurrent changes, presence, history, reconnect and merge"],
] as const;

const lenses = [
  ["Requirements", "Which two user journeys and which non-functional targets would you clarify first?"],
  ["Workload", "Estimate peak reads, writes, storage, and bandwidth; state assumptions and show the math."],
  ["Interfaces", "Define the core API or event contracts, including idempotency and pagination where needed."],
  ["Data model", "Choose the key entities, partition key, indexes, and retention rule for the dominant access path."],
  ["First design", "Draw the smallest architecture that meets the requirements and trace one successful request end to end."],
  ["Bottleneck", "Find the first component likely to saturate at 10× load and explain how you would measure it."],
  ["Consistency", "Name the read-after-write and ordering guarantees the user needs; where is eventual consistency acceptable?"],
  ["Failure", "Trace a dependency outage and a retry storm. What degrades, what is queued, and what must never be lost?"],
  ["Security", "Identify the abuse path, authorization boundary, sensitive data, and one practical mitigation."],
  ["Operations", "Choose the SLO and three signals you would alert on; explain a safe rollout and rollback."],
] as const;

export const hldResearchPrompts: Prompt[] = designCases.flatMap(([system, pressure], caseIndex) =>
  lenses.map(([focus, prompt], lensIndex) => ({
    id: caseIndex * lenses.length + lensIndex + 1,
    system,
    focus,
    question: `For ${system.toLowerCase()} (${pressure}), ${prompt[0].toLowerCase()}${prompt.slice(1)}`,
  })),
);

const starter = `// HLD lab · JavaScript
// Model a token bucket rate limiter.
// Return true when the request can proceed; otherwise return false.

function allowRequest(bucket, nowMs, capacity, refillPerSecond) {
  // TODO: refill tokens based on elapsed time
  // TODO: consume one token when available
  return false;
}

const bucket = { tokens: 3, updatedAt: 0 };
console.log(allowRequest(bucket, 1000, 5, 2));
console.log(bucket);`;

const questionKey = "codexsheet-hld-questions-v1";
const codeKey = "codexsheet-hld-js-lab-v1";

export default function HldPracticeKit() {
  const [query, setQuery] = useState("");
  const [focus, setFocus] = useState("All topics");
  const [done, setDone] = useState<number[]>(() => {
    try { const saved = JSON.parse(localStorage.getItem(questionKey) ?? "[]"); return Array.isArray(saved) ? saved : []; } catch { return []; }
  });
  const [code, setCode] = useState(() => {
    try { return localStorage.getItem(codeKey) ?? starter; } catch { return starter; }
  });
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const visible = useMemo(() => hldResearchPrompts.filter((item) =>
    (focus === "All topics" || item.focus === focus) &&
    `${item.system} ${item.focus} ${item.question}`.toLowerCase().includes(query.toLowerCase()),
  ), [focus, query]);

  function toggle(id: number) {
    const next = done.includes(id) ? done.filter((item) => item !== id) : [...done, id];
    setDone(next);
    try { localStorage.setItem(questionKey, JSON.stringify(next)); } catch { /* Keep progress in memory if storage is unavailable. */ }
  }

  function downloadSheet() {
    const quote = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const csv = ["No,System,Skill,Practice question,Complete", ...hldResearchPrompts.map((item) =>
      [item.id, item.system, item.focus, item.question, done.includes(item.id) ? "Yes" : "No"].map((value) => quote(String(value))).join(","),
    )].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "codexsheet-hld-150-practice-questions.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function runCode() {
    setRunning(true);
    setOutput("Running…");
    const workerSource = `self.onmessage = async ({ data }) => {
      const lines = [];
      const show = (value) => { if (typeof value === "string") return value; try { const result = JSON.stringify(value); return result === undefined ? String(value) : result; } catch { return String(value); } };
      const write = (...values) => lines.push(values.map(show).join(" "));
      const browserConsole = { log: write, info: write, warn: write, error: write, debug: write, table: write };
      try {
        const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
        await new AsyncFunction("console", data.source)(browserConsole);
        self.postMessage({ output: lines.join("\\n") || "Program completed with no output." });
      } catch (error) { self.postMessage({ output: [...lines, error?.stack || String(error)].join("\\n") }); }
    };`;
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
      setRunning(false);
    };
    try {
      workerUrl = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));
      worker = new Worker(workerUrl);
      timer = window.setTimeout(() => finish("Stopped: code ran for more than 8 seconds."), 8000);
      worker.onmessage = (event: MessageEvent<{ output: string }>) => finish(event.data.output);
      worker.onerror = (event) => finish(`Runner error: ${event.message || "Could not start this code."}`);
      worker.postMessage({ source: code });
    } catch (error) {
      finish(`Could not start the browser runner: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return (
    <section className="hld-tools" aria-label="HLD question sheet and JavaScript lab">
      <header className="hld-tools-head">
        <span>YOUR PRACTICE WORKSPACE</span>
        <h2>Turn the design into a decision.</h2>
        <p>Work through 150 original practice prompts, then model a system building block in JavaScript.</p>
      </header>

      <section className="hld-question-sheet" aria-label="150 HLD practice questions">
        <div className="hld-tool-title">
          <div><span className="hld-tool-icon"><FileQuestion size={17} /></span><div><h3>HLD question sheet</h3><p>{done.length} of 150 marked complete</p></div></div>
          <button type="button" className="hld-tool-download" onClick={downloadSheet}><Download size={15} /> Export CSV</button>
        </div>
        <div className="hld-question-filters">
          <label className="hld-question-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search systems or prompts" /></label>
          <select value={focus} onChange={(event) => setFocus(event.target.value)} aria-label="Filter by interview skill">
            {["All topics", ...lenses.map(([label]) => label)].map((label) => <option key={label}>{label}</option>)}
          </select>
        </div>
        <div className="hld-question-list">
          {visible.map((item) => (
            <article className={`hld-question-row${done.includes(item.id) ? " is-done" : ""}`} key={item.id}>
              <button type="button" className="hld-question-check" onClick={() => toggle(item.id)} aria-label={`${done.includes(item.id) ? "Unmark" : "Mark"} question ${item.id} complete`} aria-pressed={done.includes(item.id)}>{done.includes(item.id) && <Check size={13} />}</button>
              <span className="hld-question-no">{String(item.id).padStart(3, "0")}</span>
              <div><div className="hld-question-meta"><strong>{item.system}</strong><span>{item.focus}</span></div><p>{item.question}</p></div>
            </article>
          ))}
          {visible.length === 0 && <p className="hld-question-empty">No prompts match that search.</p>}
        </div>
        <p className="hld-research-note">These are original practice prompts, not leaked or verified company interview questions. The topic coverage follows public interview guidance from <a href="https://d3no4ktch0fdq4.cloudfront.net/public/course/files/Meta_SWE_full_loop_guide.pdf" target="_blank" rel="noreferrer">Meta’s SWE full loop guide</a> and the <a href="https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html" target="_blank" rel="noreferrer">AWS Well-Architected Framework</a>.</p>
      </section>

      <section className="hld-js-lab" aria-label="JavaScript HLD code editor">
        <div className="hld-tool-title">
          <div><span className="hld-tool-icon"><Code2 size={17} /></span><div><h3>JavaScript system lab</h3><p>Draft a token bucket and reason about state, time, and limits.</p></div></div>
          <div className="hld-code-actions">
            <button type="button" className="hld-tool-download" onClick={() => { setCode(starter); setOutput(""); try { localStorage.removeItem(codeKey); } catch { /* Reset still works in memory. */ } }}><RotateCcw size={14} /> Reset</button>
            <button type="button" className="hld-code-run" onClick={runCode} disabled={running}><CirclePlay size={14} /> {running ? "Running…" : "Run JS"}</button>
          </div>
        </div>
        <div className="hld-code-frame"><div className="hld-code-bar"><span className="hld-code-dots"><i /><i /><i /></span><strong>rate-limiter.js</strong><small>JavaScript · saved in this browser</small></div>
          <CodeMirror value={code} height="340px" extensions={[javascript(), EditorView.lineWrapping]} basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true, bracketMatching: true, closeBrackets: true, tabSize: 2 }} onChange={(value: string) => { setCode(value); try { localStorage.setItem(codeKey, value); } catch { /* Keep edits in memory when storage is unavailable. */ } }} aria-label="JavaScript editor for the HLD course" />
        </div>
        <div className="hld-js-output" role="status" aria-live="polite"><span><Terminal size={12} /> OUTPUT</span><pre>{output || "Run your code to see console output."}</pre></div>
        <p className="hld-js-note">Runs in a short-lived browser worker with an 8-second limit. Your draft stays in this browser.</p>
      </section>
    </section>
  );
}
