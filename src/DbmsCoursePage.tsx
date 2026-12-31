import { useState } from "react";
import Editor from "@monaco-editor/react";
import { ArrowDown, ArrowRight, BookOpen, Check, Code2, Copy, Database, ExternalLink, Play, ShieldCheck } from "lucide-react";
import course from "./dbms-course-data.json";
import "./dbms-course.css";

const videoUrl = "https://youtu.be/YcF3rhW3b6o?si=gjUCkgCLqhrr-kBE";
const videoEmbed = "https://www.youtube-nocookie.com/embed/YcF3rhW3b6o";
const mysqlPlayground = "https://sqlfiddle.com/mysql/online-compiler";
const starterSql = `-- Shop schema · MySQL 8.4
CREATE TABLE customers (
  customer_id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

SELECT customer_id, full_name, email
FROM customers
WHERE email IS NOT NULL
ORDER BY created_at DESC, customer_id DESC
LIMIT 10;`;

export default function DbmsCoursePage() {
  const [sql, setSql] = useState(starterSql);
  const [copied, setCopied] = useState(false);
  const copySql = async () => {
    try { await navigator.clipboard.writeText(sql); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setCopied(false); }
  };
  return <div className="dbms-course">
    <section className="dbms-hero">
      <div className="dbms-hero-copy">
        <span className="dbms-eyebrow"><Database size={14} /> CODEXSHEET LEARN <i /> SQL · MYSQL</span>
        <h1>SQL ko samjho.<br /><em>MySQL mein build karo.</em></h1>
        <p>Beginner se advanced tak SQL queries, schema design, joins, transactions, query plans, aur secure database access. Har module mein detailed notes, video lesson outline, aur practice hai.</p>
        <div className="dbms-hero-actions">
          <a className="dbms-button dbms-button-primary" href="#dbms-curriculum">Explore the curriculum <ArrowDown size={16} /></a>
          <a className="dbms-video-link" href={videoUrl} target="_blank" rel="noreferrer"><Play size={15} /> Watch the free reference video <ExternalLink size={13} /></a>
        </div>
        <div className="dbms-trust"><span><Check size={14} /> Beginner friendly</span><span><Check size={14} /> 30 daily assignments</span><span><Check size={14} /> 12 video lesson plans</span></div>
      </div>
      <div className="dbms-hero-card">
        <div className="dbms-card-icon"><Database size={24} /></div>
        <span className="dbms-card-kicker">SQL + MYSQL COURSE · SELF-PACED</span>
        <strong className="dbms-price">₹150 <small>one-time</small></strong>
        <p>12 detailed modules, video outlines, MySQL editor, and a full month of structured practice.</p>
        <a className="dbms-button dbms-button-primary dbms-buy-button" href="/mentorship" onClick={() => { try { window.sessionStorage.setItem("codexsheet-checkout-product", "dbms-course"); } catch { /* Keep the checkout link usable without storage. */ } }}>Buy the course · ₹150 <ArrowRight size={16} /></a>
        <small className="dbms-payment-note">UPI checkout · enter your payment reference to activate your claim</small>
      </div>
    </section>

    <section className="dbms-video-section" aria-label="Free DBMS reference video">
      <div className="dbms-section-heading"><div><span className="dbms-section-kicker">START WITH THE REFERENCE</span><h2>Watch a free <em>DBMS companion video.</em></h2></div><a href={videoUrl} target="_blank" rel="noreferrer">Open on YouTube <ExternalLink size={14} /></a></div>
      <div className="dbms-video-frame"><iframe src={videoEmbed} title="External DBMS reference video" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
      <p className="dbms-source-note">Use the free video as a companion. Each module includes a three-beat video production outline with suggested timestamps and a hands-on lab. These are lesson plans; the full course video recordings have not been produced. This embedded DBMS companion is an external reference. The notes and assignments are original CodexSheet study materials.</p>
    </section>

    <section className="dbms-curriculum" id="dbms-curriculum">
      <div className="dbms-section-heading"><div><span className="dbms-section-kicker">THE LEARNING PATH</span><h2>From first query to <em>production-ready SQL.</em></h2></div><span className="dbms-module-count">12 MODULES</span></div>
      <div className="dbms-module-grid">{course.modules.map((module) => <article className="dbms-module-card" id={`dbms-module-${module.id}`} key={module.id}>
        <div className="dbms-module-top"><span>{module.id}</span><BookOpen size={17} /></div>
        <h3>{module.title}</h3><p className="dbms-module-summary">{module.summary}</p><div className="dbms-video-chip"><Play size={12} /> {module.video}</div>
        <div className="dbms-video-outline"><strong>VIDEO LESSON OUTLINE · {module.video}</strong><ol>{module.videoOutline.map((beat) => <li key={beat}>{beat}</li>)}</ol></div><div className="dbms-note-list"><strong>STUDY NOTES</strong><ul>{module.notes.map((note) => <li key={note}>{note}</li>)}</ul></div><div className="dbms-practice-prompt"><strong>HANDS-ON LAB</strong><p>{module.practice}</p></div>
      </article>)}</div>
    </section>

    <section className="dbms-sql-lab" id="mysql-editor">
      <div className="dbms-section-heading"><div><span className="dbms-section-kicker">YOUR PRACTICE WORKSPACE</span><h2>Write SQL.<br /><em>Run it in MySQL.</em></h2><p>Edit the starter query here, copy it, then run it against a real MySQL playground. Your draft stays in this page until you leave.</p></div><span className="dbms-module-count">MYSQL 8.4 · STARTER QUERY</span></div>
      <div className="dbms-editor-shell"><div className="dbms-editor-toolbar"><span><Code2 size={15} /> query.sql</span><span>MySQL dialect · InnoDB examples</span></div><div className="dbms-editor-body"><Editor height="340px" language="sql" theme="vs-dark" value={sql} onChange={(value: string | undefined) => setSql(value ?? "")} options={{ minimap: { enabled: false }, fontSize: 13, lineNumbers: "on", scrollBeyondLastLine: false, automaticLayout: true, wordWrap: "on", padding: { top: 14, bottom: 14 } }} /></div><div className="dbms-editor-actions"><button type="button" className="dbms-button dbms-button-light" onClick={() => void copySql()}><Copy size={15} /> {copied ? "Copied SQL" : "Copy query"}</button><a className="dbms-button dbms-button-primary" href={mysqlPlayground} target="_blank" rel="noreferrer">Open MySQL playground <ExternalLink size={15} /></a></div></div>
      <p className="dbms-source-note">Execution runs on SQL Fiddle’s MySQL service in a separate tab. This page does not send your query anywhere automatically. Course examples target MySQL 8.4; check the <a href="https://dev.mysql.com/doc/refman/8.4/en/" target="_blank" rel="noreferrer">MySQL 8.4 Reference Manual</a> for version-specific behavior.</p>
    </section>

    <section className="dbms-assignments" id="dbms-assignments">
      <div className="dbms-section-heading"><div><span className="dbms-section-kicker">PRACTICE EVERY DAY</span><h2>One useful task, <em>each day.</em></h2><p>Work through these 30 prompts in order. Run each query in the editor above, keep a copy of your SQL, and explain your assumptions and results.</p></div>
        <a className="dbms-button dbms-button-light" href="#mysql-editor"><Code2 size={16} /> Open the MySQL editor</a>
      </div>
      <div className="dbms-day-grid">{course.assignments.map((assignment) => <article className="dbms-day-card" key={assignment.day}>
        <span className="dbms-day-number">DAY {String(assignment.day).padStart(2, "0")}</span><h3>{assignment.title}</h3><p>{assignment.task}</p><div className="dbms-day-check"><span /><small>Mark complete in your notes</small></div>
      </article>)}</div>
    </section>

    <section className="dbms-final-cta">
      <div><span className="dbms-eyebrow"><ShieldCheck size={14} /> YOUR NEXT STEP</span><h2>Query the data.<br /><em>Then make it reliable.</em></h2><p>Get the complete MySQL course, 12 detailed modules, video lesson plans, an editor, and 30 days of focused SQL practice.</p></div>
      <div className="dbms-final-card"><span>SQL + MYSQL COURSE</span><strong>₹150</strong><small>one-time payment</small><a className="dbms-button dbms-button-primary" href="/mentorship" onClick={() => { try { window.sessionStorage.setItem("codexsheet-checkout-product", "dbms-course"); } catch { /* Keep the checkout link usable without storage. */ } }}>Get course access <ArrowRight size={16} /></a></div>
    </section>
    <footer className="dbms-footer"><span><Database size={15} /> CODEXSHEET · SQL + MYSQL</span><span>VIDEO LESSON PLAN · MYSQL PRACTICE · ₹150 COURSE</span><a href="#dbms-curriculum">Back to modules ↑</a></footer>
  </div>;
}
