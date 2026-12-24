import { ArrowUpRight, BookOpen, Play, Sparkles } from "lucide-react";
import LessonVideoRail from "./LessonVideoRail";
import { lessonLectures, lessonHours } from "./love-babbar-lessons";
import "./love-babbar-videos.css";

const playlistUrl = "https://www.youtube.com/playlist?list=PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA";

export default function LoveBabbarVideosPage() {
  return <main className="love-babbar-videos-page lessons-public">
    <header className="love-babbar-videos-hero">
      <div className="love-babbar-videos-copy">
        <span className="love-babbar-videos-kicker"><Sparkles size={14} /> CODEHELP · LOVE BABBAR</span>
        <h1>Learn DSA<br /><em>one video at a time.</em></h1>
        <p>Browse the placement series by topic and play each lesson here. Start with C++ foundations, then follow along through the DSA topics.</p>
        <div className="love-babbar-videos-stats"><span><strong>{lessonLectures.length}</strong> lessons</span><span><strong>{lessonHours}h</strong> of lessons</span><span><BookOpen size={14} /> topic filters</span></div>
      </div>
      <a className="love-babbar-videos-source" href={playlistUrl} target="_blank" rel="noopener noreferrer">Open YouTube playlist <ArrowUpRight size={15} /></a>
      <span className="love-babbar-videos-mark" aria-hidden="true"><Play size={36} fill="currentColor" /></span>
    </header>
    <LessonVideoRail problems={[]} pattern="" sheetLocked onOpenTopic={() => undefined} />
  </main>;
}
