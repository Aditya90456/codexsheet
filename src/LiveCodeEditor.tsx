import { useEffect, useMemo, useRef, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { Code2, House, LayoutTemplate, Monitor, Play, RotateCcw, Save, Search, Smartphone, Tablet, Trash2, X } from "lucide-react";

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

type TemplateCategory = "Landing page" | "Dashboard" | "Portfolio" | "Form";
type CodeTemplate = { name: string; category: TemplateCategory; description: string; files: Record<FileKind, string> };

const templates: CodeTemplate[] = [
  {
    name: "Product launch",
    category: "Landing page",
    description: "A bold hero, feature highlights, and a call to action.",
    files: {
      html: `<main class="page">
  <nav><strong>northstar</strong><a href="#features">Features</a><a href="#join">Get early access</a></nav>
  <section class="hero">
    <span class="eyebrow">YOUR NEXT BIG IDEA</span>
    <h1>Make room for<br><em>what matters.</em></h1>
    <p>A calmer way to plan your work, find your focus, and make progress every day.</p>
    <a class="button" id="join" href="#features">Explore the product <span>→</span></a>
  </section>
  <section class="features" id="features"><article><b>01</b><h2>Find your focus</h2><p>Bring your priorities into one thoughtful space.</p></article><article><b>02</b><h2>Move with clarity</h2><p>Turn small steps into meaningful momentum.</p></article></section>
</main>`,
      css: `*{box-sizing:border-box}body{margin:0;background:#f4f3ee;color:#222a24;font-family:Inter,system-ui,sans-serif}.page{max-width:980px;margin:auto;padding:28px 7vw}nav{display:flex;align-items:center;gap:24px}nav strong{margin-right:auto;font-size:19px}nav a{color:#626b62;text-decoration:none;font-size:13px}.hero{padding:clamp(64px,12vh,130px) 0 70px;max-width:670px}.eyebrow,.features b{color:#77926f;font-size:11px;font-weight:800;letter-spacing:.15em}.hero h1{margin:20px 0;font-size:clamp(48px,9vw,88px);line-height:.98;letter-spacing:-.07em}.hero h1 em{color:#77926f;font-style:normal}.hero p,.features p{max-width:490px;color:#72796f;line-height:1.75}.button{display:inline-flex;gap:28px;margin-top:18px;padding:14px 18px;border-radius:8px;background:#24372c;color:white;text-decoration:none;font-size:13px}.features{display:grid;grid-template-columns:repeat(2,1fr);gap:24px}.features article{padding:22px;border:1px solid #e1e2d9;border-radius:12px}.features h2{font-size:18px}`,
      javascript: `document.querySelector(".button").addEventListener("click", () => console.log("Thanks for exploring Northstar!"));`,
    },
  },
  {
    name: "Studio dashboard",
    category: "Dashboard",
    description: "A responsive overview with stats and a recent activity list.",
    files: {
      html: `<main class="dashboard">
  <aside><b>◈ studio</b><a class="selected">Overview</a><a>Projects</a><a>Activity</a><a>Settings</a></aside>
  <section class="content"><header><div><small>MONDAY, OCTOBER 21</small><h1>Good morning, Alex</h1></div><button id="new-project">+ New project</button></header>
    <div class="stats"><article><small>ACTIVE PROJECTS</small><strong>08</strong><span>+2 this month</span></article><article><small>TASKS COMPLETED</small><strong>124</strong><span>↑ 12% this week</span></article><article><small>FOCUS TIME</small><strong>18.5h</strong><span>On track this week</span></article></div>
    <h2>Recent projects</h2><div class="project"><i></i><span>Website redesign<small>Updated 2 hours ago</small></span><b>In progress</b></div><div class="project"><i></i><span>Mobile app concept<small>Updated yesterday</small></span><b>Planning</b></div><div class="project"><i></i><span>Brand guidelines<small>Updated Friday</small></span><b>Complete</b></div>
  </section>
</main>`,
      css: `*{box-sizing:border-box}body{margin:0;background:#f5f6f4;color:#252c27;font-family:Inter,system-ui,sans-serif}.dashboard{display:grid;grid-template-columns:190px 1fr;min-height:100vh}aside{display:flex;flex-direction:column;gap:12px;padding:26px 18px;background:#1f3028;color:#e6eee8}aside b{margin-bottom:28px;font-size:16px}aside a{padding:11px;border-radius:7px;color:#adbbb1;font-size:13px}.selected{background:#30483a;color:white} .content{max-width:950px;width:100%;margin:auto;padding:42px clamp(20px,5vw,56px)}header{display:flex;align-items:center;justify-content:space-between;gap:14px}header small,.stats small{color:#89958d;font-size:10px;font-weight:700;letter-spacing:.1em}h1{margin:8px 0 26px;font-size:clamp(24px,4vw,36px)}button{padding:11px 15px;border:0;border-radius:7px;background:#42694f;color:white;font-weight:700}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.stats article{display:grid;gap:10px;padding:17px;border:1px solid #e4e9e4;border-radius:10px;background:white}.stats strong{font-size:28px}.stats span{color:#67836d;font-size:11px}.content h2{margin-top:34px;font-size:17px}.project{display:flex;align-items:center;gap:12px;padding:15px 4px;border-bottom:1px solid #e5e9e4;font-size:13px}.project i{width:9px;height:9px;border-radius:3px;background:#89a992}.project span{display:grid;gap:5px;margin-right:auto}.project small{color:#89958d;font-size:10px}.project>b{color:#628069;font-size:10px}@media(max-width:620px){.dashboard{grid-template-columns:1fr}aside{flex-direction:row;align-items:center;overflow:auto;padding:12px}aside b{flex:none;margin:0 10px 0 0}aside a{flex:none}.content{padding:25px 18px}.stats{grid-template-columns:1fr 1fr}.stats article:last-child{grid-column:span 2}}`,
      javascript: `document.querySelector("#new-project").addEventListener("click", () => alert("Your new project is ready to plan."));`,
    },
  },
  {
    name: "Creator portfolio",
    category: "Portfolio",
    description: "A personal intro, selected work, and contact link.",
    files: {
      html: `<main class="portfolio">
  <header><a class="mark" href="#">AM.</a><a href="#work">Selected work</a><a href="#contact">Say hello ↗</a></header>
  <section class="intro"><span>DESIGNER & CREATIVE DEVELOPER</span><h1>Ideas made<br><em>visible.</em></h1><p>I partner with ambitious people to create thoughtful digital experiences with a little more feeling.</p><a class="contact" id="contact" href="mailto:hello@example.com">Let's make something good ↗</a></section>
  <section id="work" class="work"><article><div class="art coral">01</div><h2>Goodday — A better morning</h2><p>Brand identity · Digital product</p></article><article><div class="art blue">02</div><h2>Common Ground — Shared spaces</h2><p>Strategy · Website</p></article></section>
</main>`,
      css: `*{box-sizing:border-box}body{margin:0;background:#f8f6f1;color:#262720;font-family:Inter,system-ui,sans-serif}.portfolio{max-width:1050px;margin:auto;padding:28px 7vw}header{display:flex;align-items:center;gap:25px}header .mark{margin-right:auto;font-weight:900;font-size:20px}header a{color:#4b4d45;text-decoration:none;font-size:12px}.intro{padding:clamp(72px,13vh,130px) 0 86px;max-width:700px}.intro>span{font-size:10px;letter-spacing:.18em;color:#898c7e;font-weight:800}.intro h1{margin:20px 0;font-size:clamp(64px,12vw,116px);line-height:.88;letter-spacing:-.08em}.intro h1 em{color:#d16e51;font-style:normal}.intro p{max-width:450px;color:#73746c;line-height:1.8}.contact{display:inline-block;margin-top:18px;color:#33372d;font-size:13px;font-weight:700}.work{display:grid;grid-template-columns:1fr 1fr;gap:22px}.art{display:grid;place-items:center;min-height:220px;border-radius:10px;font-size:54px;font-weight:900;color:#fff}.coral{background:#d77d60}.blue{background:#607d8b}.work h2{font-size:15px}.work p{color:#88897e;font-size:11px}@media(max-width:560px){.work{grid-template-columns:1fr}.art{min-height:180px}}`,
      javascript: `document.querySelectorAll(".work article").forEach((card) => card.addEventListener("click", () => console.log(card.querySelector("h2").textContent)));`,
    },
  },
  {
    name: "Contact form",
    category: "Form",
    description: "A clean contact form with client-side feedback.",
    files: {
      html: `<main class="form-wrap"><a class="back" href="#">← Back home</a><section class="card"><span class="eyebrow">WE'D LOVE TO HEAR FROM YOU</span><h1>Let's talk.</h1><p>Tell us a little about what you're working on. We'll get back to you soon.</p><form id="contact-form"><label>Your name<input required name="name" placeholder="Alex Morgan"></label><label>Email address<input required type="email" name="email" placeholder="alex@example.com"></label><label>What can we help with?<textarea required name="message" rows="4" placeholder="A few details about your project..."></textarea></label><button type="submit">Send message <span>→</span></button><output aria-live="polite"></output></form></section></main>`,
      css: `*{box-sizing:border-box}body{margin:0;background:#edf1ed;color:#26332a;font-family:Inter,system-ui,sans-serif}.form-wrap{max-width:650px;margin:auto;padding:32px 20px}.back{color:#748276;text-decoration:none;font-size:12px}.card{margin:clamp(28px,8vh,80px) 0;padding:clamp(24px,6vw,48px);border:1px solid #e3e9e2;border-radius:14px;background:white;box-shadow:0 16px 50px #30402d0b}.eyebrow{color:#6e8b6a;font-size:10px;font-weight:800;letter-spacing:.13em}h1{margin:12px 0;font-size:clamp(36px,8vw,56px);letter-spacing:-.06em}.card>p{margin-bottom:28px;color:#7c887c;font-size:13px;line-height:1.7}form,label{display:grid;gap:8px}form{gap:17px}label{color:#475348;font-size:11px;font-weight:700}input,textarea{width:100%;padding:12px;border:1px solid #dfe6de;border-radius:7px;outline:0;color:#29362d;font:13px Inter,system-ui,sans-serif}input:focus,textarea:focus{border-color:#86a57d;box-shadow:0 0 0 3px #86a57d20}textarea{resize:vertical}button{display:flex;justify-content:space-between;padding:13px 15px;border:0;border-radius:7px;background:#2c4632;color:#fff;font-weight:700}output{color:#527754;font-size:12px}`,
      javascript: `document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = new FormData(event.currentTarget).get("name");
  document.querySelector("output").textContent = \`Thanks, \${name}! Your message is ready to send.\`;
});`,
    },
  },
];

const templateCategories = ["All", "Landing page", "Dashboard", "Portfolio", "Form"] as const;

const fileMeta: Record<FileKind, { label: string; language: string; extension: string }> = {
  html: { label: "HTML", language: "html", extension: "index.html" },
  css: { label: "CSS", language: "css", extension: "styles.css" },
  javascript: { label: "JavaScript", language: "javascript", extension: "script.js" },
};

export default function LiveCodeEditor({ onNavigateHome }: { onNavigateHome?: () => void }) {
  const [activeFile, setActiveFile] = useState<FileKind>("html");
  const [mobilePanel, setMobilePanel] = useState<"code" | "preview" | "console">("code");
  const [templateBrowserOpen, setTemplateBrowserOpen] = useState(false);
  const [templateCategory, setTemplateCategory] = useState<(typeof templateCategories)[number]>("All");
  const [templateSearch, setTemplateSearch] = useState("");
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

  const visibleTemplates = templates.filter((template) => {
    const matchesCategory = templateCategory === "All" || template.category === templateCategory;
    const query = templateSearch.trim().toLowerCase();
    return matchesCategory && (!query || `${template.name} ${template.category} ${template.description}`.toLowerCase().includes(query));
  });

  function applyTemplate(template: CodeTemplate) {
    setFiles(template.files);
    setActiveFile("html");
    setMobilePanel("code");
    setTemplateBrowserOpen(false);
    try {
      localStorage.setItem("codexsheet-live-code-editor", JSON.stringify(template.files));
      setSaveMessage(`Loaded ${template.name}`);
    } catch {
      setSaveMessage("Template loaded; could not save");
    }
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
          <button type="button" className="live-code-template-toggle" onClick={() => setTemplateBrowserOpen(true)} title="Browse starter templates"><LayoutTemplate size={14} /> Templates</button>
          <button type="button" onClick={resetCode} title="Restore starter code"><RotateCcw size={14} /> Reset</button>
          <button type="button" className="live-code-clear" onClick={clearCode} title="Clear all files"><Trash2 size={14} /> Clear</button>
          <button type="button" className="live-code-run" onClick={runCode}><Play size={15} /> Run <kbd>Ctrl ↵</kbd></button>
        </div>
      </header>

      <div className={`live-code-workbench live-code-mobile-${mobilePanel}`}>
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
      <nav className="live-code-mobile-tabs" aria-label="Android editor panels">
        <button type="button" className={mobilePanel === "code" ? "active" : ""} onClick={() => setMobilePanel("code")}><Code2 size={18} /><span>Code</span></button>
        <button type="button" className={mobilePanel === "preview" ? "active" : ""} onClick={() => setMobilePanel("preview")}><Monitor size={18} /><span>Preview</span></button>
        <button type="button" className={mobilePanel === "console" ? "active" : ""} onClick={() => setMobilePanel("console")}><span className="live-code-console-icon">&gt;_</span><span>Console</span></button>
        <button type="button" className="live-code-mobile-run" onClick={runCode}><Play size={18} /><span>Run</span></button>
      </nav>
      {templateBrowserOpen && (
        <div className="live-code-template-backdrop" onClick={() => setTemplateBrowserOpen(false)}>
          <section className="live-code-template-dialog" role="dialog" aria-modal="true" aria-labelledby="live-code-template-title" onClick={(event) => event.stopPropagation()}>
            <header>
              <div><small>STARTER PROJECTS</small><h2 id="live-code-template-title">Choose a template</h2></div>
              <button type="button" onClick={() => setTemplateBrowserOpen(false)} aria-label="Close templates"><X size={18} /></button>
            </header>
            <label className="live-code-template-search"><Search size={16} /><input value={templateSearch} onChange={(event) => setTemplateSearch(event.target.value)} placeholder="Search templates..." /></label>
            <div className="live-code-template-categories" aria-label="Filter templates">
              {templateCategories.map((category) => <button type="button" key={category} className={templateCategory === category ? "active" : ""} onClick={() => setTemplateCategory(category)}>{category}</button>)}
            </div>
            <div className="live-code-template-list">
              {visibleTemplates.map((template) => (
                <article key={template.name}>
                  <div><span>{template.category}</span><h3>{template.name}</h3><p>{template.description}</p></div>
                  <button type="button" onClick={() => applyTemplate(template)}>Use template</button>
                </article>
              ))}
              {!visibleTemplates.length && <p className="live-code-template-empty">No templates match your search.</p>}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
