import { ArrowRight, Check, CodeXml, Flame, ShieldCheck, Sparkles } from "lucide-react";
import { dsa450Problems, dsa450Source, dsa450Topics } from "./dsa450Sheet";
import "./dsa450-redesign.css";

const patternCount = new Set(dsa450Problems.map((problem) => problem.pattern)).size;

export default function Dsa450ProductPage({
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
    <main className="dsa450-redesign">
      <header className="dsa450-redesign-nav">
        <a className="dsa450-redesign-brand" href="/">
          <span>CS</span>
          <b>CODEXSHEET</b>
        </a>
        <a className="dsa450-redesign-nav-tag" href="/dsa-450">450 DSA Sheet <b>₹20 only</b></a>
        <a className="dsa450-redesign-topmate" href="/mentorship">
          Mentorship <ArrowRight size={15} />
        </a>
      </header>

      <section className="dsa450-redesign-hero">
        <div className="dsa450-redesign-copy">
          <span className="dsa450-redesign-kicker"><i /> 450 QUESTIONS · 26 PATTERNS</span>
          <h1>Master DSA,<br /><em>one pattern at a time.</em></h1>
          <p>Stop collecting random problems. Follow a clear pattern-wise path, practise the 450 classic questions, and build the instinct interviews reward.</p>

          <div className="dsa450-redesign-facts">
            <div><b>{dsa450Problems.length}</b><span>curated questions</span></div>
            <div><b>{patternCount}</b><span>study patterns</span></div>
            <div><b>{dsa450Topics.length}</b><span>topic groups</span></div>
          </div>

          <div className="dsa450-redesign-actions">
            <button type="button" className="dsa450-redesign-primary" onClick={onPrimaryAction}>
              {hasFullAccess ? "Open DSA 450 practice" : "Unlock all 450"} <ArrowRight size={17} />
            </button>
          </div>

          <div className="dsa450-redesign-promise">
            <ShieldCheck size={16} />
            <span>{hasFullAccess ? "Full access active · Lifetime access" : "One-time ₹20 · UPI checkout · Lifetime access"}</span>
          </div>
        </div>

        <div className="dsa450-redesign-visual" aria-label="Preview of the pattern-wise DSA sheet">
          <div className="dsa450-redesign-glow" />
          <div className="dsa450-redesign-window">
            <div className="dsa450-redesign-window-top">
              <span><i /><i /><i /></span>
              <b>CODEXSHEET / PATTERN MAP</b>
              <em>450</em>
            </div>
            <div className="dsa450-redesign-window-body">
              <div className="dsa450-redesign-rail">
                <b>YOUR PATTERNS</b>
                <span className="active"><i>01</i> Arrays & Hashing <em>36</em></span>
                <span><i>02</i> Two Pointers <em>11</em></span>
                <span><i>03</i> Sliding Window <em>05</em></span>
                <span><i>04</i> Graph Traversal <em>31</em></span>
                <small>+ {patternCount - 4} more patterns</small>
              </div>
              <div className="dsa450-redesign-list">
                <div className="dsa450-redesign-list-head"><span>FREE TRIAL</span><b>01–50</b></div>
                <div><i>01</i><span><strong>Reverse the array</strong><small>Arrays · Two pointers</small></span><Check size={14} /></div>
                <div><i>02</i><span><strong>Find maximum and minimum</strong><small>Arrays · One pass</small></span><span className="dsa450-redesign-circle" /></div>
                <div><i>03</i><span><strong>Sort 0s, 1s and 2s</strong><small>Arrays · Three-way partition</small></span><span className="dsa450-redesign-circle" /></div>
                <div className="dsa450-redesign-progress"><span /><small>50-question free preview</small></div>
              </div>
            </div>
            <div className="dsa450-redesign-window-foot">
              <span><Sparkles size={13} /> Study by technique</span>
              <span>Progress saves here</span>
            </div>
          </div>

          <div className="dsa450-redesign-float dsa450-redesign-float-pattern">
            <CodeXml size={16} />
            <span><b>{patternCount}</b><small>patterns</small></span>
          </div>
          <div className="dsa450-redesign-float dsa450-redesign-float-streak">
            <Flame size={16} />
            <span><b>One step</b><small>at a time</small></span>
          </div>
        </div>
      </section>

      <section className="dsa450-redesign-offers" aria-label="DSA sheet offers">
        <button type="button" className="dsa450-redesign-offer dsa450-redesign-offer-featured" onClick={onPrimaryAction}>
          <span>COMPLETE SHEET</span>
          <strong>All 450 questions</strong>
          <small>Pattern-wise practice · lifetime access</small>
          <b>{hasFullAccess ? "Open practice" : "Unlock for ₹20"} <ArrowRight size={15} /></b>
        </button>
      </section>

      <a className="dsa450-redesign-source" href={dsa450Source} target="_blank" rel="noreferrer">
        View the original DSA source <ArrowRight size={13} />
      </a>
    </main>
  );
}
