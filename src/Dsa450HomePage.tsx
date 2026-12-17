import { ArrowRight, BookOpenCheck, Check, Code2, CodeXml, GraduationCap, Layers3, Sparkles } from "lucide-react";
import { dsa450Problems, dsa450Topics } from "./dsa450Sheet";
import "./dsa450-home.css";

const patternCount = new Set(dsa450Problems.map((problem) => problem.pattern)).size;

export default function Dsa450HomePage({
  hasFullAccess,
  onPayNow,
  onPractice,
}: {
  hasFullAccess: boolean;
  onPayNow: () => void;
  onPractice: () => void;
}) {
  const onPrimaryAction = hasFullAccess ? onPractice : onPayNow;

  return (
    <main className="dsa450-home">
      <header className="dsa450-home-nav">
        <a className="dsa450-home-brand" href="/" aria-label="CodexSheet home">
          <span>CS</span>
          <b>CODEXSHEET</b>
        </a>
        <nav aria-label="Primary navigation">
          <a className="dsa450-home-nav-link" href="/articles"><BookOpenCheck size={15} /><span>Articles & Blog</span><b>Free</b></a>
          <a className="dsa450-home-nav-link" href="/dsa-450"><CodeXml size={15} /><span>450 DSA Sheet</span><b>₹20 only</b></a>
          <a className="dsa450-home-nav-link dsa450-home-ai-link" href="/code-review"><Code2 size={15} /><span>Code Review</span><b>AI</b></a>
          <a className="dsa450-home-nav-link" href="/mentorship"><GraduationCap size={15} /><span>Mentorship</span><b>1:1</b></a>
        </nav>
      </header>

      <section className="dsa450-home-hero">
        <span className="dsa450-home-kicker"><Sparkles size={14} /> ONE-STOP DSA LEARNING PLATFORM</span>
        <h1>Crack DSA around <em>your schedule.</em></h1>
        <p>Get a clear pattern-wise plan, practise 450 classic questions, and track every step in one place.</p>
        <div className="dsa450-home-actions">
          <button type="button" onClick={onPrimaryAction}>
            {hasFullAccess ? "Open DSA 450 practice" : <>Unlock full sheet <b>₹20</b></>}
          </button>
        </div>
      </section>

      <section className="dsa450-home-preview" aria-label="DSA 450 learning path preview">
        <article>
          <span className="dsa450-home-card-index">01</span>
          <div className="dsa450-home-card-title"><CodeXml size={17} /><strong>Your goals</strong></div>
          <p>Choose your DSA target and weekly study time.</p>
          <div className="dsa450-home-choice active"><Check size={13} /> 450 DSA sheet</div>
          <div className="dsa450-home-choice"><Check size={13} /> Interview preparation</div>
          <small>Set your focus</small>
        </article>
        <article>
          <span className="dsa450-home-card-index">02</span>
          <div className="dsa450-home-card-title"><Layers3 size={17} /><strong>Pattern plan</strong></div>
          <p>Follow a clear path through the most important patterns.</p>
          <div className="dsa450-home-plan"><span>W1</span><b>Arrays & hashing</b><i>36</i></div>
          <div className="dsa450-home-plan"><span>W2</span><b>Two pointers</b><i>11</i></div>
          <div className="dsa450-home-plan"><span>W3</span><b>Sliding window</b><i>05</i></div>
          <small>Built for consistency</small>
        </article>
        <article>
          <span className="dsa450-home-card-index">03</span>
          <div className="dsa450-home-card-title"><Sparkles size={17} /><strong>Daily practice</strong></div>
          <p>Open a question, practise, and mark your progress.</p>
          <div className="dsa450-home-task"><span>01</span><b>Reverse the array</b><em>20m</em></div>
          <div className="dsa450-home-task"><span>02</span><b>Find maximum and minimum</b><em>25m</em></div>
          <div className="dsa450-home-task"><span>03</span><b>Sort 0s, 1s and 2s</b><em>30m</em></div>
          <small>Learn by doing</small>
        </article>
        <article>
          <span className="dsa450-home-card-index">04</span>
          <div className="dsa450-home-card-title"><Check size={17} /><strong>Weekly progress</strong></div>
          <p>See what you finished and what to tackle next.</p>
          <div className="dsa450-home-progress"><span>WEEK 01</span><b>8 / 10</b><i><em /></i></div>
          <div className="dsa450-home-progress"><span>WEEK 02</span><b>6 / 10</b><i><em /></i></div>
          <div className="dsa450-home-progress"><span>WEEK 03</span><b>4 / 10</b><i><em /></i></div>
          <small>Example only · your progress stays private</small>
        </article>
      </section>

      <section className="dsa450-home-stats" aria-label="Sheet statistics">
        <div><strong>{dsa450Problems.length}</strong><span>curated questions</span></div>
        <div><strong>{patternCount}</strong><span>study patterns</span></div>
        <div><strong>{dsa450Topics.length}</strong><span>topic groups</span></div>
        <div><strong>₹20</strong><span>one-time access</span></div>
      </section>

      <section className="dsa450-home-offer">
        <div>
          <span>{hasFullAccess ? "ACCESS ACTIVE" : "ONE-TIME OFFER"}</span>
          <h2>{hasFullAccess ? "Your complete 450 DSA sheet is ready." : "Unlock the complete 450 DSA sheet."}</h2>
          <p>Pattern-wise practice, lifetime access, and progress saved in your browser.</p>
        </div>
        <button type="button" onClick={onPrimaryAction}>
          {hasFullAccess ? "Open practice" : "Unlock for ₹20"} <ArrowRight size={16} />
        </button>
      </section>
    </main>
  );
}
