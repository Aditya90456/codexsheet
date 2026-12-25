import { useState } from "react";
import { BookOpen, ChevronRight, NotebookPen, Sparkles } from "lucide-react";
import DsaTopicNotes from "./DsaTopicNotes";
import { topics } from "./dsaSheet";
import { generatedNotes } from "./dsaGeneratedNotes";
import "./dsa-notes-page.css";

// Slug used as the topicId stored in Supabase.
function topicSlug(topic: string): string {
  return topic.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/, "");
}

export default function DsaNotesPage({ userId }: { userId: string | null }) {
  const [selected, setSelected] = useState<string | null>(null);
  const activeTopic = selected ?? topics[0];
  const note = generatedNotes[activeTopic];

  return (
    <main className="dsa-notes-page">
      <header className="dsa-notes-hero">
        <div className="dsa-notes-hero-copy">
          <span className="dsa-notes-kicker">
            <NotebookPen size={14} /> CODEXSHEET · DSA NOTES
          </span>
          <h1>
            Generated notes,<br />
            <em>one per topic.</em>
          </h1>
          <p>
            Every DSA topic comes with structured reference notes — concept overview, visual diagram,
            key patterns, complexity table and tips. Write your own notes alongside them.
          </p>
          <div className="dsa-notes-hero-meta">
            <span>{topics.length} TOPICS</span>
            <i />
            <span>DIAGRAMS INCLUDED</span>
            <i />
            <span>YOUR NOTES AUTO-SAVE</span>
          </div>
        </div>
        <div className="dsa-notes-hero-badge">
          <BookOpen size={28} />
          <strong>Reference + Notes</strong>
          <small>Read the concept, write your insight.</small>
        </div>
      </header>

      <section className="dsa-notes-workspace" aria-label="DSA topic notes">
        <div className="dsa-notes-layout">

          {/* ── Topic selector ── */}
          <nav className="dsa-notes-topic-nav" aria-label="DSA topics">
            <span className="dsa-notes-nav-heading">CHOOSE A TOPIC</span>
            {topics.map((topic) => (
              <button
                key={topic}
                type="button"
                className={`dsa-notes-topic-btn${activeTopic === topic ? " active" : ""}`}
                aria-pressed={activeTopic === topic}
                onClick={() => setSelected(topic)}
              >
                <span className="dsa-notes-topic-btn-label">{topic}</span>
                <ChevronRight size={14} className="dsa-notes-topic-btn-arrow" />
              </button>
            ))}
          </nav>

          {/* ── Main panel ── */}
          {note && (
            <div className="dsa-notes-editor-panel">

              {/* Overview */}
              <div className="dsa-notes-section dsa-notes-overview">
                <span className="dsa-notes-section-label"><Sparkles size={12} /> CONCEPT OVERVIEW</span>
                <h2>{activeTopic}</h2>
                <p>{note.overview}</p>
              </div>

              {/* Diagram */}
              <div className="dsa-notes-section dsa-notes-diagram-block">
                <span className="dsa-notes-section-label">VISUAL DIAGRAM</span>
                <pre className="dsa-notes-diagram" aria-label={`${activeTopic} diagram`}>{note.diagram}</pre>
              </div>

              {/* Patterns */}
              <div className="dsa-notes-section">
                <span className="dsa-notes-section-label">KEY PATTERNS</span>
                <div className="dsa-notes-patterns">
                  {note.patterns.map((p) => (
                    <div key={p.name} className="dsa-notes-pattern-card">
                      <strong>{p.name}</strong>
                      <span>{p.when}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Complexity */}
              <div className="dsa-notes-section">
                <span className="dsa-notes-section-label">COMPLEXITY</span>
                <div className="dsa-notes-table-wrap">
                  <table className="dsa-notes-table">
                    <thead>
                      <tr>
                        <th>Operation</th>
                        <th>Time</th>
                        <th>Space</th>
                      </tr>
                    </thead>
                    <tbody>
                      {note.complexity.map((row) => (
                        <tr key={row.operation}>
                          <td>{row.operation}</td>
                          <td className="dsa-notes-cell-mono">{row.time}</td>
                          <td className="dsa-notes-cell-mono">{row.space || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tips */}
              <div className="dsa-notes-section">
                <span className="dsa-notes-section-label">TIPS & PITFALLS</span>
                <ul className="dsa-notes-tips">
                  {note.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>

              {/* Personal notes */}
              <DsaTopicNotes
                key={activeTopic}
                userId={userId}
                topicId={topicSlug(activeTopic)}
                topicTitle={activeTopic}
              />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
