import { useEffect, useMemo, useRef, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { Code2, House, Monitor, Play, RotateCcw, Save, Smartphone, Tablet, Trash2 } from "lucide-react";

type FileKind = "html" | "css" | "javascript";
type ConsoleEntry = { type: "log" | "info" | "warn" | "error"; text: string };

const defaults: Record<FileKind, string> = {
  html: `<main class="hero">
  <span class="badge">LIVE PLAYGROUND</span>
  <h1>Build something <em>brilliant.</em></h1>
  <p>Edit HTML, CSS, and JavaScript to see your idea come to life.</p>
  <button id="hello-button">Click me</button>
</main>`,
  css: `* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #0f1210;
  color: #f4f7ef;
  font-family: Inter, system-ui, sans-serif;
}

.hero {
  width: min(680px, calc(100% - 40px));
  text-align: center;
}

.badge {
  display: inline-block;
  padding: 7px 12px;
  border: 1px solid #7f9f71;
  border-radius: 999px;
  color: #bed0ad;
  font-size: 11px;
  letter-spacing: .12em;
}

h1 { margin: 22px 0 12px; font-size: clamp(42px, 8vw, 78px); line-height: .95; }
h1 em { color: #afd0a0; font-style: italic; }
p { color: #aab5a5; font-size: 18px; }

button {
  margin-top: 16px;
  padding: 13px 18px;
  border: 0;
  border-radius: 10px;
  background: #c2dda9;
  color: #1b2918;
  font-weight: 800;
  cursor: pointer;
}`,
  javascript: `document.querySelector("#hello-button").addEventListener("click", () => {
  const button = document.querySelector("#hello-button");
  button.textContent = "You did it!";
  button.style.background = "#f1cb74";
  console.log("Button clicked");
});`,
};

const fileMeta: Record<FileKind, { label: string; language: string; extension: string }> = {
  html: { label: "HTML", language: "html", extension: "index.html" },
  css: { label: "CSS", language: "css", extension: "styles.css" },
  javascript: { label: "JavaScript", language: "javascript", extension: "script.js" },
};

export default function LiveCodeEditor({ onNavigateHome }: { onNavigateHome?: () => void }) {
  const [activeFile, setActiveFile] = useState<FileKind>("html");
  const [files, setFiles] = useState<Record<FileKind, string>>(defaults);
  const [preview, setPreview] = useState("");
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [previewWidth, setPreviewWidth] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [saveMessage, setSaveMessage] = useState("Saved locally");
  const [previewKey, setPreviewKey] = useState(0);
  const runRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("codexsheet-live-code-editor");
      if (saved) setFiles(JSON.parse(saved));
    } catch {
      setSaveMessage("Browser storage unavailable");
    }
  }, []);

  const srcDoc = useMemo(() => {
    const consoleBridge = `<script>
      (() => {
        const format = (value) => {
          if (typeof value === "string") return value;
          try { return JSON.stringify(value); } catch { return String(value); }
        };
        ["log","info","warn","error"].forEach((type) => {
          const original = console[type].bind(console);
          console[type] = (...args) => {
            parent.postMessage({ source: "codexsheet-live-editor", type, text: args.map(format).join(" ") }, "*");
            original(...args);
          };
        });
        window.addEventListener("error", (event) => {
          parent.postMessage({ source: "codexsheet-live-editor", type: "error", text: event.message || "Unknown browser error" }, "*");
        });
      })();
    </script>`;
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${files.css}</style></head><body>${files.html}${consoleBridge}<script>${files.javascript}<\/script></body></html>`;
  }, [files]);

  useEffect(() => {
    setPreview(srcDoc);
  }, [srcDoc]);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.data?.source !== "codexsheet-live-editor") return;
      setConsoleEntries((current) => [...current.slice(-29), {
        type: event.data.type === "warn" || event.data.type === "error" || event.data.type === "info" ? event.data.type : "log",
        text: String(event.data.text ?? ""),
      }]);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  function runCode() {
    setConsoleEntries([]);
    setPreview(srcDoc);
    setPreviewKey((key) => key + 1);
  }

  runRef.current = runCode;

  function updateFile(value: string = "") {
    setFiles((current) => {
      const next = { ...current, [activeFile]: value };
      try {
        localStorage.setItem("codexsheet-live-code-editor", JSON.stringify(next));
        setSaveMessage("Saved locally");
      } catch {
        setSaveMessage("Could not save");
      }
      return next;
    });
  }

  function resetCode() {
    setFiles(defaults);
    try { localStorage.setItem("codexsheet-live-code-editor", JSON.stringify(defaults)); } catch { /* optional */ }
    setSaveMessage("Reset complete");
  }

  function clearCode() {
    setFiles({ html: "", css: "", javascript: "" });
    setConsoleEntries([]);
    setSaveMessage("Files cleared");
  }

  const handleMount: OnMount = (editor, monaco) => {
    monaco.editor.defineTheme("codex-live-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "7f917e", fontStyle: "italic" },
        { token: "tag", foreground: "8cc69a" },
        { token: "attribute.name", foreground: "d7c68f" },
        { token: "keyword", foreground: "e29aac" },
        { token: "string", foreground: "e6c882" },
        { token: "number", foreground: "bba1d8" },
      ],
      colors: {
        "editor.background": "#101510",
        "editor.foreground": "#e2e9de",
        "editorLineNumber.foreground": "#667267",
        "editorLineNumber.activeForeground": "#b8c9b1",
        "editorCursor.foreground": "#bcd49d",
        "editor.selectionBackground": "#526b4a88",
        "editor.lineHighlightBackground": "#ffffff08",
      },
    });
    monaco.editor.setTheme("codex-live-dark");
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current());
  };

  return (
    <section className="live-code-editor">
      <header className="live-code-header">
        <div className="live-code-brand">
          <span><Code2 size={17} /></span>
          <div><small>CODEX PLAYGROUND</small><h1>Live code editor</h1></div>
        </div>
        <div className="live-code-actions">
          <span className="live-code-saved"><Save size={13} /> {saveMessage}</span>
          {onNavigateHome && <button type="button" onClick={onNavigateHome} title="Go to home"><House size={14} /> Home</button>}
          <button type="button" onClick={resetCode} title="Restore starter code"><RotateCcw size={14} /> Reset</button>
          <button type="button" onClick={clearCode} title="Clear all files"><Trash2 size={14} /> Clear</button>
          <button type="button" className="live-code-run" onClick={runCode}><Play size={15} /> Run <kbd>Ctrl ↵</kbd></button>
        </div>
      </header>

      <div className="live-code-workbench">
        <div className="live-code-pane">
          <nav className="live-code-files" aria-label="Code files">
            {(Object.keys(fileMeta) as FileKind[]).map((kind) => (
              <button type="button" key={kind} className={activeFile === kind ? "active" : ""} onClick={() => setActiveFile(kind)}>
                <i className={`file-dot ${kind}`} /> {fileMeta[kind].label}
              </button>
            ))}
          </nav>
          <div className="live-code-editor-label">
            <span>{fileMeta[activeFile].extension}</span>
            <small>{fileMeta[activeFile].language}</small>
          </div>
          <Editor
            height="100%"
            language={fileMeta[activeFile].language}
            value={files[activeFile]}
            onChange={updateFile}
            onMount={handleMount}
            theme="codex-live-dark"
            options={{
              automaticLayout: true,
              minimap: { enabled: false },
              fontFamily: "'DM Mono', Consolas, monospace",
              fontSize: 13,
              lineHeight: 22,
              tabSize: 2,
              insertSpaces: true,
              bracketPairColorization: { enabled: true },
              scrollBeyondLastLine: false,
              padding: { top: 16, bottom: 16 },
              wordWrap: "on",
            }}
          />
          <footer className="live-code-status"><span><i /> Ready</span><span>Ln 1, Col 1</span><span>{fileMeta[activeFile].language}</span></footer>
        </div>

        <div className="live-code-preview-pane">
          <header className="live-code-preview-header">
            <span><Monitor size={14} /> Preview</span>
            <div aria-label="Preview width">
              <button type="button" className={previewWidth === "desktop" ? "active" : ""} onClick={() => setPreviewWidth("desktop")} title="Desktop preview"><Monitor size={13} /></button>
              <button type="button" className={previewWidth === "tablet" ? "active" : ""} onClick={() => setPreviewWidth("tablet")} title="Tablet preview"><Tablet size={13} /></button>
              <button type="button" className={previewWidth === "mobile" ? "active" : ""} onClick={() => setPreviewWidth("mobile")} title="Mobile preview"><Smartphone size={13} /></button>
            </div>
          </header>
          <div className="live-code-preview-stage">
            <iframe
              key={previewKey}
              title="Live code preview"
              srcDoc={preview}
              sandbox="allow-scripts"
              className={`live-code-frame ${previewWidth}`}
            />
          </div>
          <section className="live-code-console" aria-label="Console">
            <header><span>CONSOLE</span><button type="button" onClick={() => setConsoleEntries([])}>Clear</button></header>
            <div>
              {consoleEntries.length ? consoleEntries.map((entry, index) => (
                <div className={entry.type} key={`${index}-${entry.text}`}><b>{entry.type}</b><span>{entry.text}</span></div>
              )) : <p>Console output appears here.</p>}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
