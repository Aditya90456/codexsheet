import { ArrowRight, Bot, Code2, Eye, Sparkles } from "lucide-react";
import { VibeBuilder } from "./VibeCodingCourse";

export default function AiBuilderPage() {
  return (
    <div className="ai-builder-page">
      <header className="ai-builder-heading">
        <div>
          <span className="ai-builder-eyebrow"><Sparkles size={14} /> CODEXSHEET AI STUDIO</span>
          <h1>From a clear prompt<br /><em>to your first app.</em></h1>
          <p>Describe what you want to make. Generate a starter project, preview the interface, ask for changes, then download the source to keep building.</p>
        </div>
        <a href="/learn/vibe-coding">See the guided Vibe Coding course <ArrowRight size={15} /></a>
      </header>
      <ol className="ai-builder-steps" aria-label="How the app builder works">
        <li><span><Bot size={16} /></span><div><strong>Describe</strong><small>Write your app idea</small></div></li>
        <li><span><Eye size={16} /></span><div><strong>Preview</strong><small>See the first version</small></div></li>
        <li><span><Sparkles size={16} /></span><div><strong>Refine</strong><small>Request improvements</small></div></li>
        <li><span><Code2 size={16} /></span><div><strong>Download</strong><small>Keep the project files</small></div></li>
      </ol>
      <VibeBuilder />
    </div>
  );
}
