import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowDown, ArrowRight, Check, Code2, Copy, Download, Eye, Lightbulb, LoaderCircle, Monitor, Play, RotateCcw, Share2, Smartphone, Sparkles, Wrench } from "lucide-react";
import "./vibe-coding-course.css";

const lessons = [
  { step: "01", icon: Lightbulb, title: "Shape the idea", body: "Turn a rough thought into a small product brief.", topics: ["Who the app is for and what problem it solves", "The smallest useful first version (MVP)", "A simple first-user journey and feature list"] },
  { step: "02", icon: Sparkles, title: "Set up AI to help", body: "Give the coding assistant context it can act on.", topics: ["Choosing a suitable AI builder or coding assistant", "Writing clear prompts with goals and constraints", "Breaking the build into small, reviewable tasks"] },
  { step: "03", icon: Code2, title: "Build the interface", body: "Create the screens a person will use.", topics: ["Page layout, navigation, and reusable UI pieces", "Forms, buttons, and helpful empty or loading states", "Basic responsive design for smaller screens"] },
  { step: "04", icon: Code2, title: "Make it work", body: "Connect the interface to the app’s behavior.", topics: ["Inputs, state, and the flow of information", "A simple data model for the chosen idea", "External APIs or integrations when the idea needs them"] },
  { step: "05", icon: Wrench, title: "Test and refine", body: "Use the app, find rough edges, and improve them with AI.", topics: ["Run through the main user journey", "Read an error and turn it into a useful debugging prompt", "Make a change, then check that it still works"] },
  { step: "06", icon: Check, title: "Understand what you made", body: "Leave knowing how to continue after the session.", topics: ["Recognize the main files and what they do", "Save your work and capture the next improvements", "Choose a sensible next step for sharing or deploying the app"] },
];
const projectBuilds = [
  { tag: "CAREER · PLACEMENTS", name: "Job application tracker", result: "A usable dashboard for managing your real placement or job search.", build: ["Add a company, role, and application date", "Track stages: applied, test, interview, offer", "Set follow-ups and filter what needs attention"] },
  { tag: "STUDENT · ORGANIZATION", name: "Study planner", result: "A working planner for the subjects and deadlines you already have.", build: ["Create tasks with subject and due date", "Mark work complete and review today’s list", "See upcoming deadlines and progress"] },
  { tag: "SMALL BUSINESS · CUSTOMERS", name: "Business catalog and enquiry page", result: "A simple customer-facing page for a real shop or service.", build: ["Show products or services with clear details", "Add a request form or tap-to-WhatsApp action", "Make the page readable on a customer’s phone"] },
];

const builderStarters = [
  "A habit tracker with a weekly streak calendar and a way to add habits",
  "A study planner with subjects, due dates, and a today's tasks view",
  "A clean portfolio website for a student designer with project cards",
];
const codeStarters = [
  "Write a binary search function with input validation",
  "Create a REST API request helper with retry and timeout",
  "Build a function that finds the longest non-repeating substring",
];
type GeneratedFile = { path: string; content: string };
type GeneratedProject = { files: GeneratedFile[]; preview_html: string; zip_base64: string };
type BuilderMode = "app" | "code";
type CodeLanguage = "javascript" | "typescript" | "python" | "java" | "cpp" | "html";

function encodePreview(html: string): string {
  const bytes = new TextEncoder().encode(html);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodePreview(): string | null {
  const encoded = new URLSearchParams(window.location.hash.slice(1)).get("preview");
  if (!encoded) return null;
  try {
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function VibeBuilder({ initialMode = "app" }: { initialMode?: BuilderMode }) {
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<BuilderMode>(initialMode);
  const [language, setLanguage] = useState<CodeLanguage>("javascript");
  const [revision, setRevision] = useState("");
  const [project, setProject] = useState<GeneratedProject | null>(null);
  const [selectedFile, setSelectedFile] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retryableError, setRetryableError] = useState(false);
  const [tab, setTab] = useState<"preview" | "code">(initialMode === "code" ? "code" : "preview");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [shareMessage, setShareMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  async function build(event?: FormEvent, starter?: string) {
    event?.preventDefault();
    const brief = (starter ?? prompt).trim();
    if (!brief || busy) return;
    setPrompt(brief);
    setError("");
    setRetryableError(false);
    setBusy(true);
    try {
      const response = await fetch("/api/vibe-build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: brief, mode, language, current_files: project?.files ?? [], change_request: revision.trim() }),
        signal: AbortSignal.timeout(120_000),
      });
      setRetryableError(response.status === 429 || response.status >= 500);
      const responseText = await response.text();
      let result: { project?: GeneratedProject; error?: string };
      try {
        result = JSON.parse(responseText) as { project?: GeneratedProject; error?: string };
      } catch {
        throw new Error(responseText.trim()
          ? `The builder API returned an unexpected response (HTTP ${response.status}). Check the /api/vibe-build deployment.`
          : `The builder API returned an empty response (HTTP ${response.status}). Check that the API server is running and /api/vibe-build is deployed.`);
      }
      if (!response.ok || !result.project?.files?.length) throw new Error(result.error ?? "The builder could not generate the requested result. Try a shorter prompt.");
      setProject(result.project);
      setSelectedFile(result.project.files[0].path);
      setRevision("");
      setTab(mode === "code" ? "code" : "preview");
    } catch (err) {
      const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
      const networkError = err instanceof TypeError;
      if (timedOut) {
        setRetryableError(true);
        setError("The AI service took too long to respond. Your prompt is saved; try again shortly.");
      } else if (networkError) {
        setRetryableError(true);
        setError("Could not reach the AI service. Check your connection and try again.");
      } else {
        setError(err instanceof Error ? err.message : "Could not generate a result. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function copySelectedFile() {
    const file = project?.files.find((item) => item.path === selectedFile);
    if (!file) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(file.content);
      setCopyMessage("Code copied to clipboard.");
    } catch (err) {
      setCopyMessage(err instanceof Error ? err.message : "Could not copy the code.");
    }
  }

  function download() {
    if (!project?.zip_base64) return;
    const binary = atob(project.zip_base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const file = new Blob([bytes], { type: "application/zip" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = mode === "code" ? "ai-generated-code.zip" : "my-mern-app.zip";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function sharePreview() {
    if (!project?.preview_html) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable in this browser.");
      const link = `${window.location.origin}/learn/vibe-coding#preview=${encodePreview(project.preview_html)}`;
      await navigator.clipboard.writeText(link);
      setShareMessage("Shareable preview link copied.");
    } catch (err) {
      setShareMessage(err instanceof Error ? err.message : "Could not copy the preview link.");
    }
  }

  return <section className={`vibe-builder${mode === "code" ? " code-mode" : ""}`} aria-labelledby="vibe-builder-title">
    <aside className="vibe-builder-sidebar">
      <div className="vibe-builder-copy">
        <span className="vibe-section-kicker">{mode === "code" ? "CODEXSHEET · AI CODE STUDIO" : "CODEXSHEET · VIBE BUILDER"}</span>
        <h2 id="vibe-builder-title">{mode === "code" ? <>Write <em>code.</em></> : <>Make it <em>real.</em></>}</h2>
        <p>{mode === "code" ? "Describe a function or script. Generate clean source code with a ready-to-save filename." : "Describe the app you want. Build a React frontend with an Express and MongoDB backend."}</p>
      </div>
      <div className="vibe-builder-mode" aria-label="Builder mode">
        <button type="button" className={mode === "app" ? "active" : ""} onClick={() => { setMode("app"); setProject(null); setSelectedFile(""); setTab("preview"); }} disabled={busy}><Monitor size={13}/> App</button>
        <button type="button" className={mode === "code" ? "active" : ""} onClick={() => { setMode("code"); setProject(null); setSelectedFile(""); setTab("code"); }} disabled={busy}><Code2 size={13}/> Code</button>
      </div>
      {mode === "code" && <label className="vibe-builder-language">Language<select value={language} onChange={(event) => setLanguage(event.target.value as CodeLanguage)} disabled={busy}><option value="javascript">JavaScript</option><option value="typescript">TypeScript</option><option value="python">Python</option><option value="java">Java</option><option value="cpp">C++</option><option value="html">HTML / CSS / JS</option></select></label>}
      <form className="vibe-builder-prompt" onSubmit={(event) => void build(event)}>
        <label htmlFor="vibe-builder-prompt">{mode === "code" ? "What code do you need?" : "What are we building?"}</label>
        <textarea id="vibe-builder-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder={mode === "code" ? "Write a function that… Include inputs, outputs, edge cases…" : "A simple app for… Describe who it helps and what it should do."} rows={4} maxLength={1800} disabled={busy} />
        <div className="vibe-builder-prompt-bottom"><span>{mode === "code" ? "Specify the language and expected behavior." : "Start small. Refine it after the first build."}</span><button type="submit" disabled={busy || !prompt.trim()}>{busy ? <><LoaderCircle size={15}/> Building…</> : <><Sparkles size={15}/> {mode === "code" ? "Generate code" : "Build app"}</>}</button></div>
      </form>
      {!project && <div className="vibe-builder-starters"><span>{mode === "code" ? "TRY A CODE IDEA" : "START WITH AN IDEA"}</span>{(mode === "code" ? codeStarters : builderStarters).map((item) => <button type="button" key={item} onClick={() => { setPrompt(item); void build(undefined, item); }} disabled={busy}>{item}<ArrowRight size={13}/></button>)}</div>}
      {!!project && <>
        <div className="vibe-project-ready"><span><Check size={13}/></span><div><strong>{mode === "code" ? "Code generated" : "First version ready"}</strong><small>{mode === "code" ? `${project.files.length} source ${project.files.length === 1 ? "file" : "files"} · ${language}` : `${project.files.length} project files · React + Express`}</small></div><button type="button" onClick={download} aria-label={mode === "code" ? "Download generated code" : "Download project ZIP"}><Download size={15}/></button></div>
        {mode === "app" && <button type="button" className="vibe-share-preview" onClick={() => void sharePreview()}><Share2 size={14}/><span>Copy shareable preview link</span><Copy size={13}/></button>}
        {mode === "app" && shareMessage && <p className="vibe-share-message" role="status">{shareMessage}</p>}
        {mode === "code" && copyMessage && <p className="vibe-share-message" role="status">{copyMessage}</p>}
        <form className="vibe-builder-refine" onSubmit={(event) => void build(event)}><span className="vibe-refine-sparkle"><Sparkles size={16}/></span><label className="vibe-chat-sr" htmlFor="vibe-builder-revision">What should change?</label><input id="vibe-builder-revision" value={revision} onChange={(event) => setRevision(event.target.value)} placeholder={mode === "code" ? "Ask for a code change…" : "Ask for a change…"} maxLength={1200} disabled={busy}/><button type="submit" disabled={busy || !revision.trim()} aria-label={mode === "code" ? "Refine code" : "Refine app"}>{busy ? <LoaderCircle size={15}/> : <ArrowRight size={15}/>}</button></form>
      </>}
      <p className="vibe-builder-note">{mode === "code" ? "Generated code is shown in the workspace. Copy it or download the source files, then review and test before use." : "Your project includes a React client, Express API, MongoDB setup, and run instructions. Review generated code before use."}</p>
    </aside>
    <section className="vibe-builder-stage" aria-label={mode === "code" ? "AI code workspace" : "App workspace"}>
      <div className="vibe-builder-toolbar"><div className="vibe-builder-dots"><i/><i/><i/></div><strong>{prompt ? prompt.slice(0, 34) + (prompt.length > 34 ? "…" : "") : mode === "code" ? "NEW CODE" : "NEW PROJECT"}</strong><div className="vibe-builder-tabs"><button type="button" className={tab === "preview" ? "active" : ""} onClick={() => setTab("preview")} disabled={mode === "code"}><Eye size={14}/> Preview</button><button type="button" className={tab === "code" ? "active" : ""} onClick={() => setTab("code")} disabled={!project && mode !== "code"}><Code2 size={14}/> {mode === "code" ? "Code" : "Files"}</button></div>{mode === "app" && <div className="vibe-device-switch" aria-label="Preview size"><button type="button" className={device === "desktop" ? "active" : ""} onClick={() => setDevice("desktop")} aria-label="Desktop preview"><Monitor size={14}/></button><button type="button" className={device === "mobile" ? "active" : ""} onClick={() => setDevice("mobile")} aria-label="Mobile preview"><Smartphone size={14}/></button></div>}{project && <button className="vibe-builder-download" type="button" onClick={download}><Download size={14}/> ZIP</button>}</div>
      <div className="vibe-builder-canvas">
        {error && <div className={`vibe-builder-output-error${retryableError ? " retryable" : ""}`} role="alert">
          <span className="vibe-output-error-icon">{retryableError ? <RotateCcw size={17}/> : <Wrench size={17}/>}</span>
          <div><strong>{retryableError ? "AI service is temporarily busy" : "Could not generate a result"}</strong><p>{error}</p>{retryableError && <small>Your request is still here. Wait a moment, then retry.</small>}</div>
          {retryableError && <button type="button" onClick={() => void build()} disabled={busy}><RotateCcw size={14}/> Retry</button>}
        </div>}
        {busy ? <div className="vibe-builder-loading"><span className="vibe-builder-spinner"><Sparkles size={20}/></span><strong>{mode === "code" ? "Writing your code" : "Building your app"}</strong><span>{mode === "code" ? "Generating source files and edge-case handling…" : "Creating the UI, API, and database files…"}</span></div>
          : tab === "preview" && project ? <div className={`vibe-builder-preview ${device}`}><div className="vibe-preview-browser"><span>●</span><span>●</span><span>●</span><b>LIVE PREVIEW</b></div><iframe title="Visual preview of your generated app" sandbox="allow-scripts" srcDoc={project.preview_html}/><small>Visual preview · Download the ZIP to run your full MERN app</small></div>
          : tab === "code" && project ? <div className="vibe-code-workspace"><div className="vibe-code-toolbar"><span><Code2 size={14}/>{selectedFile || "source file"}</span><button type="button" onClick={() => void copySelectedFile()}><Copy size={13}/> Copy code</button></div><div className="vibe-file-viewer"><nav aria-label="Generated source files">{project.files.map((item) => <button type="button" key={item.path} className={selectedFile === item.path ? "selected" : ""} onClick={() => { setSelectedFile(item.path); setCopyMessage(""); }}><Code2 size={13}/>{item.path}</button>)}</nav><pre><code>{project.files.find((item) => item.path === selectedFile)?.content ?? ""}</code></pre></div></div>
          : <div className="vibe-preview-empty"><div className="vibe-empty-orbit"><div><Sparkles size={25}/></div><i/><i/><i/></div><span className="vibe-section-kicker">{mode === "code" ? "YOUR CODE WORKSPACE" : "YOUR PREVIEW CANVAS"}</span><h3>{mode === "code" ? "Write with AI." : "Your idea starts here."}</h3><p>{mode === "code" ? "Describe a function or script, choose a language, and generate clean source files." : "Describe a project on the left or choose a starter idea. Your app preview will show up here."}</p><div className="vibe-stack-tags">{mode === "code" ? <><span>{language}</span><span>Generated files</span><span>ZIP download</span></> : <><span>React</span><span>Express</span><span>MongoDB</span></>}</div></div>}
      </div>
      <div className="vibe-builder-status"><span><i className={busy ? "busy" : project ? "ready" : ""}/>{busy ? mode === "code" ? "Generating code" : "Generating project" : project ? mode === "code" ? "Code ready" : "Preview ready" : "Ready when you are"}</span><small>{mode === "code" ? language : <>React <b>·</b> Express <b>·</b> MongoDB</>}</small></div>
    </section>
  </section>;
}

export default function VibeCodingCourse({ bookingSlot }: { bookingSlot: ReactNode }) {
  const [sharedPreview, setSharedPreview] = useState<string | null>(null);

  useEffect(() => {
    const updatePreview = () => setSharedPreview(decodePreview());
    updatePreview();
    window.addEventListener("hashchange", updatePreview);
    return () => window.removeEventListener("hashchange", updatePreview);
  }, []);

  if (sharedPreview) {
    return (
      <main className="vibe-course vibe-shared-preview">
        <div className="vibe-shared-preview-heading">
          <div><span className="vibe-section-kicker">MADE WITH CODEXSHEET AI</span><h1>A project built with AI.</h1><p>This is a shareable visual preview. The full source project can be downloaded from the builder.</p></div>
          <button type="button" className="vibe-secondary-cta" onClick={() => { window.location.hash = ""; setSharedPreview(null); }}>Build your own <ArrowRight size={14}/></button>
        </div>
        <iframe title="Shared AI-generated project preview" sandbox="allow-scripts" srcDoc={sharedPreview}/>
      </main>
    );
  }

  return (
    <main className="vibe-course">
      <section className="vibe-hero">
        <div className="vibe-hero-copy">
          <div className="vibe-eyebrow"><span className="vibe-live-dot" /> CODEXSHEET · 1:1 VIBE CODING</div>
          <h1>From “what if…”<br /><em>to a working app.</em></h1>
          <p className="vibe-hero-lede">You build a real first version while AI handles the repetitive coding and Aditya coaches you through the choices. No coding background needed.</p>
          <div className="vibe-hero-actions">
            <a className="vibe-primary-cta" href="#vibe-booking">Book your ₹199 session <ArrowRight size={16} /></a>
            <a className="vibe-secondary-cta" href="#vibe-session">See what we’ll build <ArrowDown size={15} /></a>
          </div>
          <div className="vibe-proof-row"><span><Check size={14} /> Beginner friendly</span><i /><span><Check size={14} /> Your idea, your app</span><i /><span><Check size={14} /> 1:1 with Aditya</span></div>
        </div>
        <div className="vibe-hero-art" aria-label="Idea to app workflow illustration">
          <div className="vibe-art-glow" />
          <div className="vibe-idea-chip"><Lightbulb size={16} /><span>your idea</span></div>
          <div className="vibe-build-orbit"><div className="vibe-orbit-ring" /><div className="vibe-ai-core"><Sparkles size={28} /><span>AI</span></div><i className="vibe-orbit-dot dot-a"/><i className="vibe-orbit-dot dot-b"/><i className="vibe-orbit-dot dot-c"/></div>
          <div className="vibe-app-window"><div className="vibe-app-bar"><span/><span/><span/><b>YOUR FIRST APP</b></div><div className="vibe-app-content"><div className="vibe-app-side"><i/><i/><i/></div><div className="vibe-app-main"><span className="vibe-app-label">A FIRST VERSION</span><strong>Made with<br /><em>your idea.</em></strong><i/><i/><div><Play size={11} fill="currentColor"/> Try it</div></div></div></div>
          <span className="vibe-art-caption">IDEA <i>→</i> PROMPT <i>→</i> APP</span>
        </div>
      </section>

      <VibeBuilder />

      <section className="vibe-playlist" aria-labelledby="vibe-playlist-heading">
        <div className="vibe-section-heading">
          <span className="vibe-section-kicker">WATCH · LEARN · BUILD</span>
          <h2 id="vibe-playlist-heading">Your video <em>classroom.</em></h2>
          <p>Follow the lessons in this curated playlist, then put each idea to work in your own project.</p>
        </div>
        <div className="vibe-video-shell">
          <div className="vibe-video-toolbar"><span className="vibe-youtube-mark"><Play size={18} fill="currentColor" /></span><div><strong>YouTube player</strong><small>Vibe Coding playlist</small></div><a href="https://youtube.com/playlist?list=PLTV_nsuD2lf7pJiDqd32HW6G3RcWwwzQw" target="_blank" rel="noopener noreferrer">Watch on YouTube <ArrowRight size={14} /></a></div>
          <div className="vibe-video-frame">
          <iframe
            src="https://www.youtube-nocookie.com/embed/videoseries?list=PLTV_nsuD2lf7pJiDqd32HW6G3RcWwwzQw"
            title="Vibe Coding course video playlist"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          </div>
        </div>
        <a className="vibe-playlist-link" href="https://youtube.com/playlist?list=PLTV_nsuD2lf7pJiDqd32HW6G3RcWwwzQw" target="_blank" rel="noopener noreferrer">Open full playlist on YouTube <ArrowRight size={15} /></a>
      </section>

      <section className="vibe-projects" aria-labelledby="vibe-project-heading">
        <div className="vibe-section-heading"><span className="vibe-section-kicker">REAL PROJECTS · YOU DO THE BUILD</span><h2 id="vibe-project-heading">Build something <em>you can use.</em></h2><p>Choose a practical project or bring a real workflow of your own. We’ll scope one useful MVP, build it together, then run its main flow.</p></div>
        <div className="vibe-project-grid">{projectBuilds.map((project, index) => <article className="vibe-project-card" key={project.name}><div className="vibe-project-top"><span>{project.tag}</span><b>0{index + 1}</b></div><h3>{project.name}</h3><p>{project.result}</p><div className="vibe-project-build-label">USEFUL MVP FEATURES</div><ul>{project.build.map((feature) => <li key={feature}><Check size={12}/>{feature}</li>)}</ul></article>)}</div>
        <p className="vibe-project-note"><Sparkles size={14}/> You make the decisions and test the app. AI helps generate and refine the code as you build.</p>
        <div className="vibe-credit-callout"><Sparkles size={18} /><span><strong>1,000 AI tool credits included</strong><small>Use them while building and refining your project.</small></span></div>
      </section>

      <section className="vibe-session" id="vibe-session">
        <div className="vibe-section-heading"><span className="vibe-section-kicker">ONE SESSION · SIX TOPIC AREAS</span><h2>Make the idea <em>real.</em></h2><p>We’ll work through these topics using one small project. The exact build depends on your idea; APIs and integrations are covered when they’re useful.</p></div>
        <div className="vibe-lesson-grid">{lessons.map(({ step, icon: Icon, title, body, topics }) => <article className="vibe-lesson" key={step}><span className="vibe-lesson-step">{step}</span><span className="vibe-lesson-icon"><Icon size={18}/></span><h3>{title}</h3><p>{body}</p><ul>{topics.map((topic) => <li key={topic}><Check size={12}/><span>{topic}</span></li>)}</ul></article>)}</div>
      </section>

      <section className="vibe-booking" id="vibe-booking" aria-labelledby="vibe-booking-heading">
        <div className="vibe-section-heading">
          <span className="vibe-section-kicker">₹199 · 60 MINUTES · GOOGLE MEET</span>
          <h2 id="vibe-booking-heading">Bring your idea. <em>Request a time.</em></h2>
          <p>Pay with the existing Paytm QR and submit your UTR. Your preferred IST time is a request; Aditya will confirm the slot and email the Google Meet invite.</p>
        </div>
        {bookingSlot}
      </section>

      <section className="vibe-bottom-cta">
        <div><span className="vibe-section-kicker">START WITH YOUR IDEA</span><h2>Let’s build something <em>useful.</em></h2><p>Request a time in the form above and bring a small idea you’d like to try.</p></div>
        <a className="vibe-primary-cta" href="#vibe-booking">Book 1:1 · ₹199 <ArrowRight size={16}/></a>
      </section>
      <p className="vibe-booking-note">One-to-one Vibe Coding session with Aditya Bakshi. Your requested time is not confirmed until Aditya replies.</p>
    </main>
  );
}
