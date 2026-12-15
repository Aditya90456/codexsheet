import { BookOpenCheck, Code2, ScanEye } from "lucide-react";
import DsaCourseStudio from "./DsaCourseStudio";
import { courseLessons, courseUnits } from "./deva-course-lessons";
import "./dsa-topic-lab.css";

export default function DsaTopicLab({ userId }: { userId: string | null }) {
  return (
    <main className="dsa-topic-lab articles-page">
      <header className="articles-hero editorial-hero dsa-topic-lab-hero">
        <div className="articles-hero-copy">
          <span className="articles-kicker"><BookOpenCheck size={14} /> CODEXSHEET · VISUAL DSA LAB</span>
          <h1>Read the idea.<br /><em>See it in motion.</em></h1>
          <p>Explore a DSA concept, follow every algorithm step in a live visualization, then test your understanding in the code editor.</p>
          <div className="editorial-hero-meta">
            <span>{courseUnits.length} TOPIC GROUPS</span><i />
            <span>{courseLessons.length} VISUAL LESSONS</span><i />
            <span>LIVE JAVASCRIPT EDITOR</span>
          </div>
        </div>
        <div className="editorial-hero-index">
          <span>YOUR LEARNING LOOP</span>
          <strong>01<span> / </span>03</strong>
          <p>Read the concept<br />Watch each step<br />Write the solution</p>
          <div className="editorial-index-line" />
        </div>
      </header>
      <section className="dsa-topic-lab-workspace" aria-label="Interactive DSA lessons">
        <div className="dsa-topic-lab-section-heading">
          <div>
            <span className="articles-kicker"><ScanEye size={13} /> THE INTERACTIVE CLASSROOM</span>
            <h2>Choose a concept. <em>Trace every move.</em></h2>
          </div>
          <span className="dsa-topic-lab-language"><Code2 size={14} /> JavaScript practice</span>
        </div>
        <DsaCourseStudio showCourseHeader={false} showCurriculum javascriptOnly notesUserId={userId} />
      </section>
    </main>
  );
}
