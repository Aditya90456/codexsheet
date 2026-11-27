import { useState, type CSSProperties } from "react";
import { BookOpen, Check, Clock3, Code2, Languages, Sparkles, Volume2 } from "lucide-react";
import { dsaHindiLessons } from "./dsaHindiLessons";
import "./dsa-hindi-lesson.css";

export default function DsaHindiLessonPanel({ topicId, topicTitle }: { topicId: string; topicTitle: string }) {
  const lesson = dsaHindiLessons[topicId];
  const [scriptOpen, setScriptOpen] = useState(false);
  if (!lesson) return null;

  return (
    <section className="dsa-hi-lesson" aria-label={`Hindi lesson for ${topicTitle}`}>
      <div className="dsa-hi-lesson-topline">
        <span><Languages size={14} /> CODEXSHEET CLASSROOM <i>·</i> HINDI</span>
        <span className="dsa-hi-episode-state"><i /> VIDEO EPISODE NOT GENERATED</span>
      </div>
      <div className="dsa-hi-lesson-main">
        <div className="dsa-hi-lesson-art" aria-hidden="true">
          <div className="dsa-hi-art-grid" />
          <div className="dsa-hi-code-card"><small>LESSON {topicId.toUpperCase()}</small><strong>{topicTitle}</strong><div><i/><i/><i/><i/><i/><i/></div></div>
          <span className="dsa-hi-art-spark spark-a"><Sparkles size={15}/></span>
          <span className="dsa-hi-art-spark spark-b"><Code2 size={15}/></span>
          <div className="dsa-hi-voice-mark"><Volume2 size={14}/><span>{Array.from({ length: 15 }, (_, index) => <i key={index} style={{ "--bar": `${8 + ((index * 17) % 18)}px` } as CSSProperties} />)}</span><small>हिन्दी</small></div>
        </div>
        <div className="dsa-hi-lesson-copy">
          <span className="dsa-hi-overline">HINDI VIDEO LESSON</span>
          <h2>{lesson.title}</h2>
          <p>इस topic का Hindi narration script तैयार है। Connected video generator अभी episodes बनाने के लिए उपलब्ध नहीं है।</p>
          <div className="dsa-hi-lesson-meta"><span><Clock3 size={13}/> लगभग 1 मिनट</span><span><BookOpen size={13}/> उदाहरण + अभ्यास</span></div>
          <button type="button" className="dsa-hi-script-button" onClick={() => setScriptOpen((open) => !open)}>
            {scriptOpen ? <Check size={14}/> : <BookOpen size={14}/>} {scriptOpen ? "Script open" : "Read Hindi lesson"}
          </button>
        </div>
      </div>
      {scriptOpen && <div className="dsa-hi-script-body">
        <div><span><Volume2 size={14}/> NARRATION</span><p lang="hi">{lesson.script}</p></div>
        <aside><span><Sparkles size={14}/> TRY IT</span><p lang="hi">{lesson.practice}</p><button type="button" onClick={() => document.getElementById("course-workbench")?.scrollIntoView({ behavior: "smooth", block: "start" })}><Code2 size={13}/> Open code walkthrough</button></aside>
      </div>}
    </section>
  );
}
