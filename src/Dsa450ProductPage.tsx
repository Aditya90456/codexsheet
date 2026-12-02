import { ArrowRight, Check, ChevronDown, CodeXml, Flame, MessageSquareText, Play, ShieldCheck, Sparkles } from "lucide-react";
import { dsa450Problems, dsa450Source, dsa450Topics } from "./dsa450Sheet";
import "./dsa450-product.css";

const patternCount = new Set(dsa450Problems.map((problem) => problem.pattern)).size;

export default function Dsa450ProductPage({ onTrial, onPayNow }: { onTrial: () => void; onPayNow: () => void }) {
  function giveFeedback() {
    const form = document.querySelector<HTMLElement>(".site-footer-feedback");
    form?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => form?.querySelector<HTMLElement>("textarea")?.focus(), 350);
  }

  return <main className="dsa450-product-page">
    <header className="dsa450-product-nav"><a className="dsa450-product-brand" href="/"><span>CS</span> CODEXSHEET</a><span className="dsa450-product-nav-tag">DSA CRACKER SHEET · 450</span><button type="button" onClick={onTrial}>Try 50 free <ArrowRight size={14} /></button></header>

    <section className="dsa450-product-hero">
      <div className="dsa450-product-copy">
        <span className="dsa450-product-eyebrow"><i /> INTERVIEW PREP · PATTERN-WISE PRACTICE</span>
        <h1>Stop collecting questions.<br /><em>Start seeing patterns.</em></h1>
        <p>Build problem-solving instinct with 450 classic DSA questions. Choose a pattern, learn the clues that reveal it, then practise and track your progress. Try the first 50 free.</p>
        <div className="dsa450-product-facts"><span><b>{dsa450Problems.length}</b> curated questions</span><i /><span><b>{patternCount}</b> study patterns</span><i /><span><b>{dsa450Topics.length}</b> topic groups</span></div>
        <div className="dsa450-product-actions"><button type="button" className="dsa450-buy-button" onClick={onPayNow}>Pay ₹20 with UPI <ArrowRight size={16} /></button><button type="button" className="dsa450-free-button" onClick={onTrial}><Play size={13} /> Try 50 questions free</button></div>
        <div className="dsa450-product-promise"><ShieldCheck size={14} /> One-time ₹20 · UPI checkout · No card for the trial</div>
      </div>

      <div className="dsa450-product-visual" aria-label="Illustration of the pattern-wise question library">
        <div className="dsa450-product-orbit" /><div className="dsa450-product-orbit orbit-small" />
        <div className="dsa450-product-window">
          <div className="dsa450-product-window-top"><span><i /><i /><i /></span><b>CODEXSHEET / PATTERN MAP</b><span>450</span></div>
          <div className="dsa450-product-window-body"><div className="dsa450-product-mini-rail"><b>YOUR PATTERNS</b><span className="selected"><i>01</i> Arrays & Hashing <em>36</em></span><span><i>02</i> Two Pointers <em>11</em></span><span><i>03</i> Sliding Window <em>05</em></span><span><i>04</i> Graph Traversal <em>31</em></span><span className="mini-more">+ {patternCount - 4} more patterns</span></div><div className="dsa450-product-mini-list"><div className="mini-list-head"><span>FREE TRIAL</span><b>01–50</b></div><div><i>01</i><span><strong>Reverse the array</strong><small>Arrays · Two pointers</small></span><Check size={13} /></div><div><i>02</i><span><strong>Find maximum and minimum</strong><small>Arrays · One pass</small></span><span className="mini-circle" /></div><div><i>03</i><span><strong>Sort 0s, 1s and 2s</strong><small>Arrays · Three-way partition</small></span><span className="mini-circle" /></div><div className="mini-progress"><span /><small>50 question free preview</small></div></div></div>
          <div className="dsa450-product-window-foot"><span><Sparkles size={12} /> Study by technique</span><span>Progress saves here</span></div>
        </div>
        <div className="dsa450-product-float float-pattern"><CodeXml size={14} /><span><b>{patternCount}</b><small>patterns</small></span></div>
        <div className="dsa450-product-float float-streak"><Flame size={15} /><span><b>One step</b><small>at a time</small></span></div>
      </div>
    </section>

    <section className="dsa450-product-trial"><div><span>TRY BEFORE YOU BUY</span><h2>50 questions are on us.</h2><p>Explore the real sheet, use pattern filters, and track your first solves before purchasing access to the full collection.</p></div><button type="button" onClick={onTrial}>Open free trial <ArrowRight size={15} /></button></section>

    <section className="dsa450-product-benefits"><div className="dsa450-product-section-head"><span>MADE FOR CONSISTENT PRACTICE</span><h2>A question list is a start.<br /><em>A repeatable method takes you further.</em></h2></div><div className="dsa450-benefit-grid"><article><i>01</i><h3>Learn the recognition cues</h3><p>Each pattern has an original CodexSheet field note: what clues to look for and a practical first move.</p></article><article><i>02</i><h3>Practise across topics</h3><p>Filter by technique or original topic to see how a reusable idea applies to different classic questions.</p></article><article><i>03</i><h3>Keep your place</h3><p>Mark questions Todo, In progress, or Solved. Your sheet status stays saved in this browser.</p></article></div></section>

    <section className="dsa450-product-outline"><div><span>INSIDE THE SHEET</span><h2>From arrays to<br /><em>advanced structures.</em></h2><p>Work through the classic questions in manageable topic groups. The trial gives you 50 questions; the complete sheet contains all 450.</p><button type="button" className="dsa450-outline-trial" onClick={onTrial}>Preview the question list <ArrowRight size={14} /></button></div><div className="dsa450-outline-list">{dsa450Topics.map((topic, index) => <div key={topic}><span>{String(index + 1).padStart(2, "0")}</span><strong>{topic}</strong><i>{dsa450Problems.filter((problem) => problem.sourceTopic === topic).length} questions</i><ChevronDown size={13} /></div>)}</div></section>

    <section className="dsa450-product-purchase"><div><span>FULL SHEET ACCESS · ₹20 ONE TIME</span><h2>Ready for the next 400?</h2><p>Complete the free preview first, then unlock the full pattern-wise question library through UPI.</p><small>Pay ₹20 once. Access does not expire.</small></div><button type="button" className="dsa450-buy-button" onClick={onPayNow}>Pay ₹20 with UPI <ArrowRight size={16} /></button></section>

    <section className="dsa450-product-feedback"><div><MessageSquareText size={17} /><span><b>Help shape the sheet</b><small>Found a confusing pattern label or a question that needs a better link?</small></span></div><button type="button" onClick={giveFeedback}>Send feedback <ArrowRight size={14} /></button></section>

    <footer className="dsa450-product-footnote">Pattern tags are CodexSheet study classifications. <a href={dsa450Source} target="_blank" rel="noreferrer">View the public source list</a>. Two clearly marked foundation problems complete the 448 questions found in the source mirror.</footer>
  </main>;
}
