import { useEffect, useRef, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { Check, CirclePlay, Code2, ExternalLink, RotateCcw, Save, X } from "lucide-react";
import type { Dsa450Problem } from "./dsa450Sheet";
import "./dsa450-code-editor.css";

type RunResult = { status: string; output: string; error?: string; time?: string | null; memory?: number | null };

function starterFor(problem: Dsa450Problem) {
  return `// Problem ${String(problem.number).padStart(3, "0")}: ${problem.title}
// Pattern: ${problem.pattern}

function solution(input) {
  // Write your JavaScript solution here.
}
`;
}

export default function Dsa450CodeEditor({
  problem,
  onClose,
  onMarkSolved,
}: {
  problem: Dsa450Problem | null;
  onClose: () => void;
  onMarkSolved: (number: number) => void;
}) {
  const [code, setCode] = useState("");
  const [stdin, setStdin] = useState("");
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [saveMessage, setSaveMessage] = useState("Saved in this browser");
  const runRef = useRef<() => void>(() => undefined);
  const codeKey = problem ? `codexsheet-dsa450-code-v1:${problem.number}` : "";

  useEffect(() => {
    if (!problem) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, problem]);

  useEffect(() => {
    if (!problem) return;
    let saved = "";
    try {
      saved = localStorage.getItem(codeKey) ?? "";
    } catch {
      setSaveMessage("Browser storage unavailable");
    }
    setCode(saved || starterFor(problem));
    setStdin("");
    setResult(null);
  }, [codeKey, problem]);

  async function runCode() {
    if (running) return;
    setRunning(true);
    setResult(null);
    try {
      const response = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source_code: code, language: "javascript", stdin }),
        signal: AbortSignal.timeout(25_000),
      });
      const text = await response.text();
      let data: {
        status?: string;
        stdout?: string;
        stderr?: string;
        compile_output?: string;
        time?: string | null;
        memory?: number | null;
        error?: string;
      };
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("The compiler returned an invalid response. Start the API runner and try again.");
      }
      if (!response.ok) throw new Error(data.error ?? "The compiler could not run this code.");
      const status = data.status ?? "Finished";
      const compilerError = [data.compile_output, data.stderr].filter(Boolean).join("\n")
        || (/finished|accepted|success|complete/i.test(status) ? undefined : status);
      setResult({
        status,
        output: data.stdout ?? "",
        error: compilerError,
        time: data.time,
        memory: data.memory,
      });
    } catch (error) {
      setResult({
        status: "Could not run",
        output: "",
        error: error instanceof Error ? error.message : "The JavaScript runner failed.",
      });
    } finally {
      setRunning(false);
    }
  }

  runRef.current = () => void runCode();

  const handleEditorMount: OnMount = (editor, monaco) => {
    monaco.editor.defineTheme("dsa450-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "82927f", fontStyle: "italic" },
        { token: "keyword", foreground: "a7cf91" },
        { token: "string", foreground: "e8c48a" },
        { token: "number", foreground: "d3a6e8" },
      ],
      colors: {
        "editor.background": "#111814",
        "editor.foreground": "#e5ebe1",
        "editorLineNumber.foreground": "#657166",
        "editorLineNumber.activeForeground": "#c7d7bd",
        "editorCursor.foreground": "#c1df9b",
        "editor.selectionBackground": "#47604388",
        "editor.lineHighlightBackground": "#ffffff08",
      },
    });
    monaco.editor.setTheme("dsa450-dark");
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current());
  };

  if (!problem) return null;
  const activeProblem = problem;

  function updateCode(value: string) {
    setCode(value);
    setResult(null);
    try {
      localStorage.setItem(codeKey, value);
      setSaveMessage("Saved in this browser");
    } catch {
      setSaveMessage("Could not save in this browser");
    }
  }

  function resetCode() {
    const starter = starterFor(activeProblem);
    updateCode(starter);
  }

  return (
    <div className="dsa450-editor-backdrop">
      <section className="dsa450-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="dsa450-editor-title">
        <header className="dsa450-editor-header">
          <div className="dsa450-editor-heading">
            <span className="dsa450-editor-icon"><Code2 size={17} /></span>
            <div>
              <span className="dsa450-editor-kicker">DSA 450 · JAVASCRIPT WORKSPACE</span>
              <h2 id="dsa450-editor-title"><b>{String(problem.number).padStart(3, "0")}</b>{problem.title}</h2>
              <div className="dsa450-editor-tags"><span>{problem.sourceTopic}</span><span>{problem.pattern}</span></div>
            </div>
          </div>
          <button type="button" className="dsa450-editor-close" onClick={onClose} aria-label="Close editor"><X size={18} /></button>
        </header>

        <div className="dsa450-editor-toolbar">
          <span className="dsa450-editor-file"><i /><i /><i /><b>solution.js</b></span>
          <span className="dsa450-editor-save"><Save size={13} />{saveMessage}</span>
          <a href={problem.link} target="_blank" rel="noreferrer"><ExternalLink size={13} /> Problem statement</a>
          <button type="button" onClick={resetCode}><RotateCcw size={13} /> Reset</button>
          <button type="button" className="dsa450-editor-run" onClick={() => void runCode()} disabled={running}>
            <CirclePlay size={15} />{running ? "Running…" : "Run code"}<kbd>Ctrl ↵</kbd>
          </button>
        </div>

        <div className="dsa450-editor-body">
          <div className="dsa450-editor-code">
            <Editor
              height="min(48vh, 480px)"
              language="javascript"
              value={code}
              theme="dsa450-dark"
              onMount={handleEditorMount}
              onChange={(value = "") => updateCode(value)}
              options={{
                automaticLayout: true,
                minimap: { enabled: false },
                fontFamily: "'DM Mono', Consolas, monospace",
                fontSize: 13,
                lineHeight: 23,
                tabSize: 2,
                insertSpaces: true,
                lineNumbers: "on",
                folding: true,
                bracketPairColorization: { enabled: true },
                renderLineHighlight: "all",
                scrollBeyondLastLine: false,
                wordWrap: "on",
                padding: { top: 18, bottom: 18 },
              }}
            />
          </div>
          <aside className="dsa450-editor-side">
            <section>
              <span className="dsa450-editor-section-label">YOUR APPROACH</span>
              <p>Write your solution in JavaScript. Use <code>console.log()</code> to inspect values in the output panel.</p>
            </section>
            <label className="dsa450-editor-input">
              <span className="dsa450-editor-section-label">STANDARD INPUT <small>OPTIONAL</small></span>
              <textarea value={stdin} onChange={(event) => setStdin(event.target.value)} placeholder="Input available as input or stdin" rows={5} />
            </label>
            <section className={`dsa450-editor-output${result?.error ? " has-error" : ""}`} aria-live="polite">
              <div><span className="dsa450-editor-section-label">OUTPUT</span><small>{running ? "RUNNING" : result ? `${result.status.toUpperCase()}${result.time ? ` · ${result.time}s` : ""}${result.memory ? ` · ${Math.round(result.memory / 1024)} MB` : ""}` : "READY"}</small></div>
              {result?.error && <pre className="dsa450-editor-error" role="alert">{result.error}</pre>}
              <pre>{result?.output || (result ? "(no output)" : "Run your code to see the result here.")}</pre>
            </section>
            <button type="button" className="dsa450-editor-solved" onClick={() => { onMarkSolved(activeProblem.number); onClose(); }}>
              <Check size={15} /> Mark problem solved
            </button>
          </aside>
        </div>
        <footer className="dsa450-editor-footer"><span><i /> JavaScript</span><span>Ctrl / ⌘ + Enter to run</span><span>{problem.pattern}</span></footer>
      </section>
    </div>
  );
}
