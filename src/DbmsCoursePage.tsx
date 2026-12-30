import { ArrowDown, ArrowRight, BookOpen, Check, Database, Download, ExternalLink, FileText, Play, ShieldCheck } from "lucide-react";
import course from "./dbms-course-data.json";
import "./dbms-course.css";

const videoUrl = "https://youtu.be/YcF3rhW3b6o?si=gjUCkgCLqhrr-kBE";
const videoEmbed = "https://www.youtube-nocookie.com/embed/YcF3rhW3b6o";

export default function DbmsCoursePage() {
  return <div className="dbms-course">
    <section className="dbms-hero">
      <div className="dbms-hero-copy">
        <span className="dbms-eyebrow"><Database size={14} /> CODEXSHEET LEARN <i /> DATABASE SYSTEMS</span>
        <h1>DBMS ko samjho.<br /><em>Data ko sahi design karo.</em></h1>
        <p>ER diagrams se SQL, normalization, transactions, indexing aur recovery tak. Video dekho, notes banao, phir roz ek assignment solve karo.</p>
        <div className="dbms-hero-actions">
          <a className="dbms-button dbms-button-primary" href="#dbms-curriculum">See course details <ArrowDown size={16} /></a>
          <a className="dbms-video-link" href={videoUrl} target="_blank" rel="noreferrer"><Play size={15} /> Watch the free reference video <ExternalLink size={13} /></a>
        </div>
        <div className="dbms-trust"><span><Check size={14} /> Beginner friendly</span><span><Check size={14} /> 30 daily assignments</span><span><Check size={14} /> Downloadable PDF</span></div>
      </div>
      <div className="dbms-hero-card">
        <div className="dbms-card-icon"><Database size={24} /></div>
        <span className="dbms-card-kicker">DBMS COURSE · SELF-PACED</span>
        <strong className="dbms-price">₹100 <small>one-time</small></strong>
        <p>Notes, topic explanations, and a full month of structured daily practice.</p>
        <a className="dbms-button dbms-button-primary dbms-buy-button" href="/mentorship" onClick={() => { try { window.sessionStorage.setItem("codexsheet-checkout-product", "dbms-course"); } catch { /* Keep the checkout link usable without storage. */ } }}>Buy the course · ₹100 <ArrowRight size={16} /></a>
        <small className="dbms-payment-note">UPI checkout · enter your payment reference to activate your claim</small>
      </div>
    </section>

    <section className="dbms-video-section" aria-label="Free DBMS reference video">
      <div className="dbms-section-heading"><div><span className="dbms-section-kicker">START WITH THE REFERENCE</span><h2>The video is <em>free to watch.</em></h2></div><a href={videoUrl} target="_blank" rel="noreferrer">Open on YouTube <ExternalLink size={14} /></a></div>
      <div className="dbms-video-frame"><iframe src={videoEmbed} title="Free DBMS reference video supplied by the learner" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
      <p className="dbms-source-note">Use the free video as a companion. The notes and assignments below are original CodexSheet study materials.</p>
    </section>

    <section className="dbms-curriculum" id="dbms-curriculum">
      <div className="dbms-section-heading"><div><span className="dbms-section-kicker">THE LEARNING PATH</span><h2>From first table to <em>reliable systems.</em></h2></div><span className="dbms-module-count">08 MODULES</span></div>
      <div className="dbms-module-grid">{course.modules.map((module) => <article className="dbms-module-card" id={`dbms-module-${module.id}`} key={module.id}>
        <div className="dbms-module-top"><span>{module.id}</span><BookOpen size={17} /></div>
        <h3>{module.title}</h3><p className="dbms-module-summary">{module.summary}</p>
        <div className="dbms-note-list"><strong>STUDY NOTES</strong><ul>{module.notes.map((note) => <li key={note}>{note}</li>)}</ul></div>
      </article>)}</div>
    </section>

    <section className="dbms-assignments" id="dbms-assignments">
      <div className="dbms-section-heading"><div><span className="dbms-section-kicker">PRACTICE EVERY DAY</span><h2>One useful task, <em>each day.</em></h2><p>Work through these 30 prompts in order. Show assumptions, diagrams, and query results in your answers.</p></div>
        <a className="dbms-button dbms-button-light" href="/dbms-daily-assignments-and-notes.pdf" download><Download size={16} /> Download notes + assignments PDF</a>
      </div>
      <div className="dbms-day-grid">{course.assignments.map((assignment) => <article className="dbms-day-card" key={assignment.day}>
        <span className="dbms-day-number">DAY {String(assignment.day).padStart(2, "0")}</span><h3>{assignment.title}</h3><p>{assignment.task}</p><div className="dbms-day-check"><span /><small>Mark complete in your notes</small></div>
      </article>)}</div>
    </section>

    <section className="dbms-final-cta">
      <div><span className="dbms-eyebrow"><ShieldCheck size={14} /> YOUR NEXT STEP</span><h2>Design the data.<br /><em>Then prove it works.</em></h2><p>Get the complete DBMS course, concise module notes, and 30 days of focused assignment practice.</p></div>
      <div className="dbms-final-card"><span>DBMS COURSE</span><strong>₹100</strong><small>one-time payment</small><a className="dbms-button dbms-button-primary" href="/mentorship" onClick={() => { try { window.sessionStorage.setItem("codexsheet-checkout-product", "dbms-course"); } catch { /* Keep the checkout link usable without storage. */ } }}>Get course access <ArrowRight size={16} /></a><a className="dbms-pdf-secondary" href="/dbms-daily-assignments-and-notes.pdf" download><FileText size={14} /> Get the printable workbook</a></div>
    </section>
    <footer className="dbms-footer"><span><Database size={15} /> CODEXSHEET · DBMS</span><span>FREE VIDEO REFERENCE · ₹100 COURSE</span><a href="#dbms-curriculum">Back to modules ↑</a></footer>
  </div>;
}
