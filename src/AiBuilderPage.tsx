import { ArrowRight, Bot, Code2, Eye, Sparkles } from "lucide-react";
import { VibeBuilder } from "./VibeCodingCourse";

export default function AiBuilderPage({ initialMode = "app" }: { initialMode?: "app" | "code" }) {
  return (
    <div className="ai-builder-page">
      <header className="ai-builder-heading">
        <div>
          <span className="ai-builder-eyebrow"><Sparkles size={14} /> CODEXSHEET {initialMode === "code" ? "CODE STUDIO" : "AI STUDIO"}</span>
          <h1>{initialMode === "code" ? <>Describe it.<br /><em>Get working code.</em></> : <>From a clear prompt<br /><em>to working code.</em></>}</h1>
          <p>{initialMode === "code"
            ? "Generate and refine Python, JavaScript, TypeScript, Java, C++, or web code. Your prompt stays here if the AI service needs a retry."
            : "Build a complete app or generate code in your language of choice. Review the result, ask for changes, then copy or download the source."}</p>
        </div>
        {initialMode === "app" && <a href="/learn/vibe-coding">See the guided Vibe Coding course <ArrowRight size={15} /></a>}
      </header>
      <ol className="ai-builder-steps" aria-label="How the app builder works">
        <li><span><Bot size={16} /></span><div><strong>Describe</strong><small>Write your app idea</small></div></li>
        <li><span><Eye size={16} /></span><div><strong>Review</strong><small>Inspect the result</small></div></li>
        <li><span><Sparkles size={16} /></span><div><strong>Refine</strong><small>Request improvements</small></div></li>
        <li><span><Code2 size={16} /></span><div><strong>Copy or download</strong><small>Keep your source code</small></div></li>
      </ol>
      <VibeBuilder initialMode={initialMode} />
    </div>
  );
}
