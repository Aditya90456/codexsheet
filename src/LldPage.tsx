/**
 * LLD (Low-Level Design) Practice Page
 * 6-phase roadmap: requirements → domain → concurrency → data → reliability → leadership
 * Includes an interactive interview simulation drill and progress persistence.
 */
import { useEffect, useState } from "react";
import {
  ArrowRight, AudioLines, BookOpen, Check, ChevronLeft, ChevronRight,
  Layers3, ShieldCheck, Zap,
} from "lucide-react";

// ── Data ──────────────────────────────────────────────────────────────────────

type Phase = {
  id: number;
  weeks: string;
  title: string;
  short: string;
  summary: string;
  article: string;
  topics: string[];
  deliverable: string;
  case: string;
  seniorSignal: string;
};

const phases: Phase[] = [
  {
    id: 1, weeks: "WEEK 01–02", title: "Scope the problem", short: "Requirements",
    summary: "Turn an ambiguous prompt into a bounded design with explicit users, workflows, and constraints.",
    article: "Senior interviews rarely reward the fastest class diagram. They reward the engineer who first discovers what must be true for the product to work. Clarify actors, the main success path, expected traffic, latency needs, and failure behavior before choosing abstractions. Record assumptions so the interviewer can correct them early.",
    topics: ["Ask clarifying questions and quantify scale", "Separate functional and quality requirements", "Define APIs, events, and system boundaries"],
    deliverable: "A one-page problem brief with assumptions, core use cases, and API contracts.",
    case: "Design a parking garage",
    seniorSignal: "State which requirements change your design and which details you are intentionally deferring.",
  },
  {
    id: 2, weeks: "WEEK 03–04", title: "Model the domain", short: "Object modeling",
    summary: "Build a coherent domain model before reaching for patterns. Make ownership and invariants visible.",
    article: "A useful object model mirrors the rules of the domain, not the tables in a database. Give each object a clear responsibility, keep related state behind the object that owns its invariant, and use interfaces where behavior truly varies. Prefer a small model that can explain the critical workflow over a large catalog of patterns.",
    topics: ["Identify entities, value objects, and aggregates", "Assign responsibilities with SOLID and composition", "Use patterns only when they clarify a real change point"],
    deliverable: "A class and sequence diagram that shows the primary flow and its invariants.",
    case: "Design an inventory service",
    seniorSignal: "Explain why each object owns its data and name the invariant that would be at risk if ownership moved.",
  },
  {
    id: 3, weeks: "WEEK 05–06", title: "Make state safe", short: "Concurrency",
    summary: "Design for simultaneous requests, retries, and partial failure without corrupting business state.",
    article: "Concurrency becomes a product problem when two valid requests compete for the same state. Identify the write boundary, decide how conflicts are detected, and make retries safe. Choose the smallest mechanism that preserves the invariant: a database constraint, optimistic version, atomic update, or a lock with a clear scope and timeout.",
    topics: ["Choose locks, optimistic versions, or atomic operations", "Make writes idempotent and define conflict behavior", "Protect invariants across threads and transactions"],
    deliverable: "A concurrency plan with race conditions, consistency rules, and recovery paths.",
    case: "Design a ticket booking system",
    seniorSignal: "Walk through two requests arriving at the same instant and show exactly where one is rejected or retried.",
  },
  {
    id: 4, weeks: "WEEK 07–08", title: "Persist and evolve", short: "Data & evolution",
    summary: "Choose storage around access patterns, then make migrations and interfaces safe to evolve.",
    article: "Storage choices should follow the reads, writes, and consistency guarantees the domain needs. Design the important queries first, then add indexes and retention rules. Senior engineers also plan for change: APIs need compatibility, schemas need safe migrations, and caches need a clear invalidation or freshness policy.",
    topics: ["Map aggregates to relational or document storage", "Add indexes, cache boundaries, and pagination", "Version APIs and plan backward-compatible migrations"],
    deliverable: "A data model with indexes, retention rules, and a safe migration sequence.",
    case: "Design a notification platform",
    seniorSignal: "Describe how the design changes as data volume grows without requiring a risky all-at-once rewrite.",
  },
  {
    id: 5, weeks: "WEEK 09–10", title: "Design for failure", short: "Reliability",
    summary: "Move beyond the happy path: bound work, isolate failure, and make system behavior observable.",
    article: "Reliable systems make failure visible and limit how far it spreads. Bound every network call, retry only when the operation is safe, and use queues when asynchronous work improves isolation. Pair each mechanism with an operational signal so the team can tell whether the system is healthy and how users are affected.",
    topics: ["Use timeouts, retries with jitter, and circuit breakers", "Add queues and backpressure where they fit", "Define logs, metrics, traces, and operational alerts"],
    deliverable: "A failure-mode table with mitigations, SLOs, and operational signals.",
    case: "Design a rate limiter",
    seniorSignal: "For each failure mode, explain the user impact, containment boundary, and signal that would page the team.",
  },
  {
    id: 6, weeks: "WEEK 11–12", title: "Lead the design", short: "Senior interview",
    summary: "Communicate the simplest design that meets the constraints, then explain how it grows and what you would change.",
    article: "At senior level, the interview is a collaboration exercise. Keep a visible structure, invite feedback, explain the cost of your choices, and adapt when constraints change. Separate the core domain design from infrastructure concerns, then show how the design can evolve without pretending every future requirement belongs in version one.",
    topics: ["Drive a 45-minute design conversation", "Compare trade-offs with cost and failure impact", "Separate the LLD core from infrastructure and HLD concerns"],
    deliverable: "A timed design walkthrough, reviewed for clarity, trade-offs, and extensibility.",
    case: "Design a ride dispatch service",
    seniorSignal: "Show judgment: make a defensible choice, name its downside, and say what evidence would make you revisit it.",
  },
];

const lldDrillRounds = [
  {
    label: "PAYMENT IS ASYNC",
    prompt: ""Payment now redirects to a third-party provider and can take up to four minutes. Users may close the browser, and callbacks can arrive late or more than once."",
    question: "Change request 1 · What changes in your state machine and consistency boundary?",
    options: [
      { title: "Keep the seat lock until payment finishes", detail: "Few moving parts; preserve the current synchronous checkout flow.", verdict: "This preserves a simple invariant, but couples scarce inventory to an unbounded external dependency. A four-minute provider delay can strand seats and amplify checkout retries. If you choose this, cap the hold, make the timeout explicit, and explain the conversion impact." },
      { title: "Use a short inventory hold; confirm from an idempotent payment result", detail: "Separate inventory ownership from payment progress. Expiry releases seats; a callback can be retried safely.", verdict: "A strong baseline. Create a hold with an absolute expiresAt, then start payment against a stable booking id. On verified success, atomically transition Held → Confirmed only if the hold is still valid. On expiry, transition Held → Expired and release seats. Deduplicate provider events by providerEventId." },
      { title: "Release seats as soon as the redirect starts", detail: "Avoid inventory being held while the customer is away from the app.", verdict: "This avoids long holds but breaks the user expectation that checkout reserves seats. A payment can succeed after another booking has taken them. You would need an explicit authorization-before-capture flow or a compensation policy for paid-but-unassigned orders." },
    ],
    artifacts: ["Booking: PendingPayment → Confirmed | Expired | PaymentFailed", "SeatHold: Held → Consumed | Released (with expiresAt)", "PaymentAttempt: Created → Pending → Succeeded | Failed | RefundPending", "Invariant: each seat has at most one active hold or confirmed booking"],
    interviewer: "Name the owner of the seat invariant. Walk through expiry racing with payment success. Which write wins, and what does the losing path do?",
  },
  {
    label: "GROUP BOOKING ARRIVES",
    prompt: ""Product now supports up to six adjacent seats in one booking. The request must succeed for all selected seats or none. A popular event can receive thousands of checkout attempts per second."",
    question: "Change request 2 · How do you preserve all-or-nothing holds under contention?",
    options: [
      { title: "Acquire each seat independently and compensate on failure", detail: "Lock seats one at a time; release earlier locks if a later seat is unavailable.", verdict: "This can work, but creates partial-hold states and deadlock risk when requests acquire the same seats in different orders. If you use it, sort seat ids before acquisition, keep the transaction short, rollback all seats on any miss, and set a strict lock timeout." },
      { title: "Atomically claim the requested seat set in one short transaction", detail: "Validate the complete set, claim all seats together, or commit nothing. Keep payment outside the transaction.", verdict: "A defensible design. In one transaction, verify event/section and adjacency rules, claim all requested seats with a unique active-claim constraint, and write one hold record. If any seat loses the race, rollback the whole transaction and return a conflict with alternatives. At high contention, partition inventory by event/section and use optimistic retries with jitter." },
      { title: "Put a distributed lock around the entire event", detail: "Serialize every booking request for an event to simplify correctness.", verdict: "Correctness is easy to state, throughput is not. A single hot event becomes a single-writer bottleneck. Only defend this if event-level serialization meets measured traffic and you specify fencing tokens plus recovery. Otherwise narrow coordination to the requested seats or inventory partition." },
    ],
    artifacts: ["BookingRequest: idempotencyKey + ordered seatIds + customerId", "Hold: one bookingId owns the complete seat set or none", "DB boundary: conditional claim + unique active seat claim", "API: 409 SeatsUnavailable with fresh alternatives; retry uses same idempotency key"],
    interviewer: "Show the competing transaction. What stops two workers from both reading Available and then both claiming the same seat? Which constraint is the final guardrail?",
  },
];

const progressKey = "codexsheet-lld-progress-v2";

// ── Animated flow diagram ──────────────────────────────────────────────────

function LldFlowDiagram() {
  return (
    <div className="lld2-flow" aria-label="Ticket-booking request flow animation">
      <div className="lld2-flow-caption">
        <span>LIVE REQUEST FLOW</span><span>SEAT HOLD · 90 SEC</span>
      </div>
      <svg viewBox="0 0 300 200" aria-hidden="true">
        <defs>
          <marker id="lld2-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0 0L6 3L0 6Z" fill="#81a894" />
          </marker>
        </defs>
        <path className="lld2-path" d="M150 38V78" markerEnd="url(#lld2-arrow)" />
        <path className="lld2-path" d="M130 112C110 129 77 132 62 150" markerEnd="url(#lld2-arrow)" />
        <path className="lld2-path" d="M170 112C190 129 223 132 238 150" markerEnd="url(#lld2-arrow)" />
        <path className="lld2-path lld2-path-callback" d="M228 149C212 122 190 118 173 109" markerEnd="url(#lld2-arrow)" />
        <circle r="3" className="lld2-packet"><animateMotion dur="1.8s" repeatCount="indefinite" path="M150 38V78" /></circle>
        <circle r="3" className="lld2-packet lld2-pkt-hold"><animateMotion dur="2.2s" repeatCount="indefinite" path="M130 112C110 129 77 132 62 150" /></circle>
        <circle r="3" className="lld2-packet lld2-pkt-pay"><animateMotion dur="2.5s" repeatCount="indefinite" path="M170 112C190 129 223 132 238 150" /></circle>
        <circle r="3" className="lld2-packet lld2-pkt-cb"><animateMotion dur="2.8s" repeatCount="indefinite" path="M228 149C212 122 190 118 173 109" /></circle>
      </svg>
      <div className="lld2-flow-nodes">
        <div className="lld2-node lld2-node-client"><span>01 · REQUEST</span><strong>Web / Mobile</strong></div>
        <div className="lld2-node lld2-node-api"><span>02 · ORCHESTRATE</span><strong>Booking API</strong></div>
        <div className="lld2-node lld2-node-inv"><span>03 · ATOMIC CLAIM</span><strong>Seat Store</strong></div>
        <div className="lld2-node lld2-node-pay"><span>04 · ASYNC</span><strong>Payment</strong></div>
      </div>
      <div className="lld2-flow-foot">
        <span>Hold created</span><span>Callback confirms · expiry releases</span>
      </div>
    </div>
  );
}

// ── Interview drill ────────────────────────────────────────────────────────

function InterviewDrill() {
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([null, null]);
  const reset = () => { setStarted(false); setRound(0); setAnswers([null, null]); };
  const selectedAnswer = answers[round];
  const currentRound = lldDrillRounds[round];

  return (
    <section className="lld2-drill">
      <div className="lld2-drill-head">
        <span><AudioLines size={14} /> LIVE INTERVIEW SIMULATION · 12–15 MIN</span>
        <span>2 REQUIREMENT CHANGES</span>
      </div>
      <h3>Ticket booking: reserve seats without overselling</h3>
      <p className="lld2-drill-lead">You have 45 minutes with the interviewer. A customer selects seats for an event and checks out. Prevent double booking, explain the core objects, and sketch the reservation flow. Start by stating assumptions: one event, assigned seating, signed-in customer, payment required.</p>

      <div className="lld2-drill-baseline">
        <strong>Put these on your first-pass board</strong>
        <div><span>Entities</span>Event · Seat · Booking · Payment</div>
        <div><span>Core invariant</span>A seat belongs to at most one confirmed booking</div>
        <div><span>Happy path</span>Select → Hold → Pay → Confirm → Ticket</div>
      </div>

      <div className="lld2-drill-timeline">
        {["Frame the brief", "Payment changes", "Contention changes", "Debrief"].map((label, i) => (
          <div key={label} className={`lld2-drill-step${(i === 0 || (started && i <= round + 1) || (round >= 2 && i === 3)) ? " active" : ""}`}>
            <b>{String(i + 1).padStart(2, "0")}</b><span>{label}</span>
          </div>
        ))}
      </div>

      {!started ? (
        <button type="button" className="lld2-drill-cta" onClick={() => setStarted(true)}>
          I've sketched my first-pass design <ArrowRight size={14} />
          <small>Start the interview — a new requirement arrives after your baseline.</small>
        </button>
      ) : round < lldDrillRounds.length ? (
        <>
          <div className="lld2-drill-round-label">FOLLOW-UP {round + 1} OF {lldDrillRounds.length} · {currentRound.label}</div>
          <div className="lld2-drill-twist"><span><Zap size={14} /> THE INTERVIEWER ADDS A REQUIREMENT</span><p>{currentRound.prompt}</p></div>
          <div className="lld2-drill-question"><strong>{currentRound.question}</strong><span>Take a moment before choosing. In a live round, narrate what changes and what stays invariant.</span></div>
          <div className="lld2-drill-choices">
            {currentRound.options.map((opt, i) => (
              <button key={opt.title} type="button"
                className={`lld2-drill-choice${selectedAnswer === i ? " selected" : ""}`}
                onClick={() => setAnswers((a) => a.map((v, idx) => idx === round ? i : v))}
              >
                <span className="lld2-drill-radio">{selectedAnswer === i ? <Check size={12} /> : String.fromCharCode(65 + i)}</span>
                <span><strong>{opt.title}</strong><small>{opt.detail}</small></span>
              </button>
            ))}
          </div>
          {selectedAnswer !== null && (
            <>
              <div className={`lld2-drill-verdict${selectedAnswer === 1 ? " good" : ""}`}>
                <strong>{selectedAnswer === 1 ? "A defensible senior-level direction" : "Trade-off analysis"}</strong>
                <p>{currentRound.options[selectedAnswer].verdict}</p>
                <span>Don't jump straight to a new component: state the invariant, identify its owner, then show the changed transition.</span>
              </div>
              <div className="lld2-drill-artifacts">
                <strong>What a strong whiteboard answer makes explicit</strong>
                {currentRound.artifacts.map((item, i) => (
                  <div key={item}><span>{String(i + 1).padStart(2, "0")}</span>{item}</div>
                ))}
              </div>
              <div className="lld2-drill-probe"><strong>Interviewer probe</strong><p>{currentRound.interviewer}</p></div>
              <button type="button" className="lld2-drill-cta lld2-drill-next" onClick={() => setRound((r) => r + 1)}>
                Continue to the next requirement <ArrowRight size={14} />
              </button>
            </>
          )}
        </>
      ) : (
        <div className="lld2-drill-debrief">
          <span><Check size={14} /> DRILL COMPLETE</span>
          <h4>Close with the decisions, not just the diagram.</h4>
          <p>A senior answer ties the changed requirements back to a small set of invariants, names the transaction boundary, and describes the losing race and recovery path.</p>
          <ul>
            <li>Walk through two simultaneous requests for the same seat.</li>
            <li>Explain hold expiry racing payment success.</li>
            <li>State how idempotency works for client retries and provider callbacks.</li>
            <li>Show which constraints live in the database as the final guardrail.</li>
            <li>Name one operational signal: hold expiry rate, payment-to-confirmation lag, or seat-claim conflicts.</li>
          </ul>
          <button type="button" className="lld2-drill-reset" onClick={reset}>Run the drill again</button>
        </div>
      )}
    </section>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function LldPage({ onOpenWhiteboard }: { onOpenWhiteboard: () => void }) {
  const [activePhase, setActivePhase] = useState(1);
  const [completed, setCompleted] = useState<number[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(progressKey) ?? "[]");
      return Array.isArray(saved) ? (saved as unknown[]).filter((id): id is number => Number.isInteger(id)) : [];
    } catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem(progressKey, JSON.stringify(completed)); } catch { /* ignore */ }
  }, [completed]);

  const phase = phases.find((p) => p.id === activePhase) ?? phases[0];
  const isDone = completed.includes(phase.id);

  const toggleComplete = () => {
    setCompleted((c) => isDone ? c.filter((id) => id !== phase.id) : [...c, phase.id].sort((a, b) => a - b));
    if (!isDone && phase.id < phases.length) setActivePhase(phase.id + 1);
  };

  return (
    <main className="lld2-page">

      {/* Hero */}
      <section className="lld2-hero">
        <div className="lld2-hero-copy">
          <span className="lld2-eyebrow"><span />STAFF-LEVEL DESIGN PRACTICE</span>
          <h1>Think in systems.<br /><em>Design with intent.</em></h1>
          <p>A practical 12-week Low-Level Design roadmap for Senior SDE interviews: from requirements and domain models to concurrency, reliability, and technical leadership.</p>
          <div className="lld2-hero-tags">
            <span><Check size={13} /> 6 progressive phases</span>
            <span><Check size={13} /> 12 real design drills</span>
            <span><Check size={13} /> Saved on this device</span>
            <button type="button" onClick={onOpenWhiteboard}><Layers3 size={14} /> Open LLD whiteboard <ArrowRight size={13} /></button>
          </div>
        </div>
        <div className="lld2-hero-diagram"><LldFlowDiagram /></div>
      </section>

      {/* Roadmap */}
      <section className="lld2-roadmap">
        <header className="lld2-roadmap-head">
          <div>
            <span className="lld2-section-kicker">YOUR 12-WEEK PATH</span>
            <h2>From fundamentals to <em>staff-level trade-offs.</em></h2>
            <p>Choose a phase to see the concepts, practice, and outcome to focus on.</p>
          </div>
          <div className="lld2-completion">
            <strong>{completed.length}<small> / {phases.length}</small></strong>
            <span>PHASES COMPLETE</span>
            <i><b style={{ width: `${Math.round(completed.length / phases.length * 100)}%` }} /></i>
          </div>
        </header>

        <div className="lld2-layout">

          {/* Chapter index */}
          <aside className="lld2-index">
            <span className="lld2-index-kicker">THE LEARNING PATH</span>
            <strong>Senior SDE · LLD</strong>
            <div className="lld2-index-list">
              {phases.map((p) => (
                <button key={p.id} type="button"
                  className={`lld2-index-item${activePhase === p.id ? " active" : ""}`}
                  onClick={() => setActivePhase(p.id)}
                >
                  <span className="lld2-index-num">{completed.includes(p.id) ? <Check size={11} /> : String(p.id).padStart(2, "0")}</span>
                  <span><b>{p.title}</b><small>{p.weeks}</small></span>
                  <ChevronRight size={13} />
                </button>
              ))}
            </div>
            <div className="lld2-index-progress">
              <span>YOUR PROGRESS</span>
              <strong>{completed.length} of {phases.length} chapters</strong>
              <i><b style={{ width: `${Math.round(completed.length / phases.length * 100)}%` }} /></i>
            </div>
          </aside>

          {/* Article */}
          <article className="lld2-article">
            <div className="lld2-article-breadcrumb">
              <span>System design</span><ChevronRight size={12} /><span>Low-Level Design</span><ChevronRight size={12} />
              <strong>Chapter {String(phase.id).padStart(2, "0")}</strong>
            </div>
            <div className="lld2-article-meta">
              <span>{phase.weeks}</span><span>·</span><span>{phase.short}</span>
              <span className={`lld2-status${isDone ? " done" : ""}`}>{isDone ? <><Check size={11} /> COMPLETED</> : "IN PROGRESS"}</span>
            </div>
            <h2>{phase.title}</h2>
            <p className="lld2-article-lead">{phase.summary}</p>

            <div className="lld2-article-body">
              <p>{phase.article}</p>
              <div className="lld2-tip"><BookOpen size={15} /><p><strong>Keep this in mind:</strong> a good design starts with the problem's constraints and keeps each important decision easy to explain.</p></div>

              <h3>What you'll learn</h3>
              <ol className="lld2-topics">
                {phase.topics.map((topic, i) => (
                  <li key={topic}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h4>{topic}</h4>
                      <p>{i === 0 ? "Start with the domain signal and make the constraints explicit before choosing a solution." : i === 1 ? "Compare the options against the requirements, failure cases, and expected changes." : "Write down the boundary and the trade-off so another engineer can review the decision."}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {phase.id === 6 && <InterviewDrill />}

              <section className="lld2-exercise">
                <span className="lld2-exercise-kicker"><Layers3 size={14} /> PUT IT INTO PRACTICE</span>
                <h3>{phase.case}</h3>
                <p>Sketch the primary workflow, show which component owns each state change, and call out one failure path before adding more detail.</p>
                <div><span>YOUR DELIVERABLE</span><strong>{phase.deliverable}</strong></div>
                <button type="button" onClick={onOpenWhiteboard}>Open the design whiteboard <ArrowRight size={14} /></button>
              </section>

              <section className="lld2-signal">
                <ShieldCheck size={16} />
                <p><span>SENIOR SDE CHECKPOINT</span><strong>{phase.seniorSignal}</strong></p>
              </section>
            </div>

            <footer className="lld2-article-foot">
              <button type="button" disabled={phase.id === 1} onClick={() => setActivePhase(phase.id - 1)}><ChevronLeft size={14} /> Previous</button>
              <button type="button" className="lld2-complete-btn" onClick={toggleComplete}>
                {isDone ? "Reopen chapter" : "Mark complete"}<Check size={14} />
              </button>
              <button type="button" disabled={phase.id === phases.length} onClick={() => setActivePhase(phase.id + 1)}>Next <ArrowRight size={14} /></button>
            </footer>
          </article>

          {/* Right rail */}
          <aside className="lld2-rail">
            <section>
              <span className="lld2-rail-kicker">IN THIS CHAPTER</span>
              {phase.topics.map((topic, i) => (
                <a key={topic} href={`#lld2-topic-${i + 1}`}>{String(i + 1).padStart(2, "0")} · {topic}</a>
              ))}
            </section>
            <section className="lld2-rail-outcome">
              <span className="lld2-rail-kicker">CHAPTER OUTCOME</span>
              <p>{phase.deliverable}</p>
            </section>
            <button type="button" onClick={onOpenWhiteboard}><Layers3 size={14} /> Open whiteboard</button>
          </aside>

        </div>

        <div className="lld2-bottom-note">
          <span><ShieldCheck size={16} /></span>
          <p><strong>Senior-level signal:</strong> explain what you deliberately left out, what would break first, and how you would change the design as constraints shift.</p>
        </div>
      </section>
    </main>
  );
}
