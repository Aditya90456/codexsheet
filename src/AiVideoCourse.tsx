import { useState } from "react";
import { ArrowUpRight, Check, CirclePlay, ExternalLink, Play, Sparkles } from "lucide-react";
import "./ai-video-course.css";

const playlistId = "PLTV_nsuD2lf7pJiDqd32HW6G3RcWwwzQw";
const lessons = Array.from({ length: 10 }, (_, index) => index + 1);

export default function AiVideoCourse() {
  const [selectedLesson, setSelectedLesson] = useState<number | null>(null);
  const playerUrl = selectedLesson
    ? `https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}&index=${selectedLesson - 1}&autoplay=1&rel=0`
    : "";

  return <main className="ai-video-course">
    <header className="ai-video-course-hero">
      <div className="ai-video-course-copy">
        <span className="ai-video-course-kicker"><Sparkles size={14} /> CODEXSHEET AI COURSE</span>
        <h1>Learn AI.<br /><em>Build what’s next.</em></h1>
        <p>Ten videos from the Complete Future-Ready AI Course 2027 playlist. Choose a lesson to load it here and continue learning in CodexSheet.</p>
        <div className="ai-video-course-stats"><span><strong>10</strong> lessons</span><span><strong>1</strong> course playlist</span><span><Check size={14} /> learn at your pace</span></div>
      </div>
      <a className="ai-video-course-youtube" href={`https://www.youtube.com/playlist?list=${playlistId}`} target="_blank" rel="noopener noreferrer">Open full YouTube playlist <ExternalLink size={15} /></a>
    </header>

    <section className="ai-video-course-content" aria-label="AI course videos">
      <div className="ai-video-course-player-wrap">
        <div className="ai-video-course-player">
          {selectedLesson ? <iframe key={selectedLesson} src={playerUrl} title={`AI course video ${String(selectedLesson).padStart(2, "0")}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> : <div className="ai-video-course-player-empty"><span><CirclePlay size={30} /></span><strong>Choose a lesson to begin</strong><small>The video will play here without leaving your course.</small></div>}
        </div>
        <div className="ai-video-course-now"><div><span>NOW PLAYING</span><h2>{selectedLesson ? `Course video ${String(selectedLesson).padStart(2, "0")}` : "Your AI course"}</h2></div>{selectedLesson && <a href={`https://www.youtube.com/playlist?list=${playlistId}&index=${selectedLesson - 1}`} target="_blank" rel="noopener noreferrer">Watch on YouTube <ArrowUpRight size={15} /></a>}</div>
      </div>

      <aside className="ai-video-course-lessons">
        <div className="ai-video-course-lessons-head"><div><span>COURSE PLAYLIST</span><h2>Video lessons</h2></div><b>10</b></div>
        <div className="ai-video-course-lesson-list">
          {lessons.map((lesson) => <button key={lesson} type="button" className={`ai-video-course-lesson${selectedLesson === lesson ? " active" : ""}`} aria-pressed={selectedLesson === lesson} onClick={() => setSelectedLesson(lesson)}>
            <span className="ai-video-course-lesson-number">{selectedLesson === lesson ? <Play size={14} fill="currentColor" /> : String(lesson).padStart(2, "0")}</span>
            <span className="ai-video-course-lesson-label"><strong>Course video {String(lesson).padStart(2, "0")}</strong><small>Future-Ready AI Course · Lesson {lesson}</small></span>
            <ArrowUpRight size={14} className="ai-video-course-lesson-arrow" />
          </button>)}
        </div>
      </aside>
    </section>
  </main>;
}
