import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BrainCircuit,
  Check,
  ChevronRight,
  CircleCheck,
  Database,
  Eye,
  GitBranch,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
} from "lucide-react";

const starterTasks = [
  "Research three trusted resources about agentic AI and make a short study brief.",
  "Compare project ideas for a beginner portfolio website and recommend one.",
  "Plan a simple study planner app and list the first features to build.",
];

const agentSteps = [
  {
    id: "observe",
    label: "Understand the goal",
    tag: "OBSERVE",
    icon: Eye,
    description: "The agent extracts the goal, constraints and expected result from your instruction.",
    detail: "Separate the requested outcome from assumptions. Identify what information is missing before acting.",
    call: "parse_goal(task)",
    output: (task: string) => `Goal captured: ${task}`,
    learn: "A useful agent starts by interpreting a goal—not by immediately generating an answer.",
  },
  {
    id: "plan",
    label: "Create a plan",
    tag: "PLAN",
    icon: GitBranch,
    description: "The agent breaks the goal into a sequence of small actions.",
    detail: "1. Gather relevant information\n2. Organize evidence for the requested outcome\n3. Draft a result\n4. Check it against the goal",
    call: "planner.create_steps(goal, constraints)",
    output: () => "4 ordered steps · 1 expected deliverable · 2 checks",
    learn: "Planning makes multi-step work inspectable. Each step should move toward the same user goal.",
  },
  {
    id: "tools",
    label: "Select and use tools",
    tag: "TOOLS",
    icon: Wrench,
    description: "The agent chooses a tool only when it needs information or an action it cannot perform by reasoning alone.",
    detail: "Tool selected: search_web\nInput: the user's topic and requested scope\nMode: simulated result — no external request",
    call: "search_web(query, max_results=3)",
    output: () => "3 sample results returned · sources queued for review",
    learn: "Tool calls are explicit inputs and outputs. In a real system, validate tool permissions and results.",
  },
  {
    id: "memory",
    label: "Keep useful context",
    tag: "MEMORY",
    icon: Database,
    description: "The agent carries forward only the context that helps finish the task.",
    detail: "Short-term context: task goal, chosen plan and tool results\nLong-term memory: not written in this demo",
    call: "memory.add(relevant_context)",
    output: () => "2 useful facts retained · unrelated details discarded",
    learn: "Memory is not a transcript dump. Store only relevant context, and be clear about what persists.",
  },
  {
    id: "verify",
    label: "Verify and deliver",
    tag: "CHECK",
    icon: ShieldCheck,
    description: "Before returning a result, the agent checks whether it followed the goal and whether its evidence is adequate.",
    detail: "Goal coverage: checked\nTool evidence: marked as simulated\nHuman review: required before relying on the result",
    call: "evaluate(result, goal, evidence)",
    output: () => "Checks passed · result ready for human review",
    learn: "Evaluation and human oversight help catch incomplete, unsupported or unsafe output.",
  },
] as const;

export default function AgenticAiSheet({ onOpenBuilder }: { onOpenBuilder: () => void }) {
  const [task, setTask] = useState(starterTasks[0]);
  const [completedCount, setCompletedCount] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const currentStep = agentSteps[activeIndex];
  const isComplete = completedCount === agentSteps.length;
  const progress = useMemo(() => Math.round((completedCount / agentSteps.length) * 100), [completedCount]);
  const Icon = currentStep.icon;

  function start(event?: FormEvent) {
    event?.preventDefault();
    if (!task.trim()) return;
    setCompletedCount(1);
    setActiveIndex(0);
  }

  function advance() {
    if (completedCount >= agentSteps.length) return;
    setActiveIndex(completedCount);
    setCompletedCount((count) => count + 1);
  }

  function runAll() {
    setCompletedCount(agentSteps.length);
    setActiveIndex(agentSteps.length - 1);
  }

  function reset() {
    setCompletedCount(0);
    setActiveIndex(0);
  }

  return (
    <main className="agentic-sheet">
      <header className="agentic-sheet-hero">
        <div className="agentic-sheet-hero-copy">
          <span className="agentic-sheet-kicker"><span /> CODEXSHEET · INTERACTIVE AI SHEET</span>
          <h1>See how an AI agent <em>thinks and acts.</em></h1>
          <p>Give an agent a goal, then step through planning, tool use, memory and verification. Learn the building blocks behind useful agentic AI.</p>
          <div className="agentic-sheet-trust">
            <span><Check size={13} /> Learn by doing</span><i />
            <span><Check size={13} /> No setup required</span><i />
            <span><Check size={13} /> Safe simulation</span>
          </div>
        </div>
        <div className="agentic-loop-art" aria-label="Agent loop: observe, plan, act, evaluate">
          <div className="agentic-loop-ring agentic-loop-ring-outer" />
          <div className="agentic-loop-ring agentic-loop-ring-inner" />
          <div className="agentic-loop-core"><BrainCircuit size={25} /><strong>AGENT</strong></div>
          <span className="agentic-loop-node node-observe"><Eye size={14} /> Observe</span>
          <span className="agentic-loop-node node-plan"><Target size={14} /> Plan</span>
          <span className="agentic-loop-node node-act"><Wrench size={14} /> Act</span>
          <span className="agentic-loop-node node-check"><ShieldCheck size={14} /> Evaluate</span>
        </div>
      </header>

      <section className="agentic-sheet-workbench" aria-label="Agent simulation workbench">
        <div className="agentic-sheet-main">
          <form className="agentic-task-card" onSubmit={start}>
            <div className="agentic-card-heading">
              <span className="agentic-card-index">01</span>
              <div><h2>Give your agent a task</h2><p>Be clear about the outcome you want.</p></div>
              <span className="agentic-demo-badge"><Sparkles size={12} /> DEMO MODE</span>
            </div>
            <label htmlFor="agentic-task">YOUR GOAL</label>
            <textarea id="agentic-task" value={task} onChange={(event) => { setTask(event.target.value); reset(); }} maxLength={500} rows={3} />
            <div className="agentic-task-footer">
              <span>{task.length}/500 · Try an example</span>
              <div>
                <button className="agentic-quiet-button" type="button" onClick={reset}><RotateCcw size={13} /> Reset</button>
                <button className="agentic-run-button" type="submit"><Sparkles size={14} /> Run simulation <ArrowRight size={14} /></button>
              </div>
            </div>
            <div className="agentic-starters">
              {starterTasks.map((starter, index) => (
                <button key={starter} type="button" onClick={() => { setTask(starter); reset(); }}>
                  <span>0{index + 1}</span>{starter}<ChevronRight size={13} />
                </button>
              ))}
            </div>
          </form>

          <section className="agentic-timeline-card" aria-labelledby="agentic-timeline-title">
            <header className="agentic-card-heading">
              <span className="agentic-card-index">02</span>
              <div><h2 id="agentic-timeline-title">Agent run</h2><p>Follow each decision in order.</p></div>
              <span className="agentic-step-count">{completedCount}/{agentSteps.length} steps</span>
            </header>
            <div className="agentic-progress"><span style={{ width: `${progress}%` }} /></div>
            <ol className="agentic-step-list">
              {agentSteps.map(({ id, label, tag, icon: StepIcon }, index) => {
                const done = index < completedCount;
                const active = index === activeIndex;
                return (
                  <li key={id} className={`${done ? "done" : ""}${active ? " active" : ""}`}>
                    <button type="button" onClick={() => { if (done) setActiveIndex(index); }} disabled={!done} aria-current={active ? "step" : undefined}>
                      <span className="agentic-step-icon">{done ? <Check size={14} /> : <StepIcon size={14} />}</span>
                      <span className="agentic-step-copy"><strong>{label}</strong><small>{tag}</small></span>
                      <span className="agentic-step-state">{done ? "COMPLETE" : "WAITING"}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="agentic-run-actions">
              <span>{isComplete ? <><CircleCheck size={14} /> Run complete</> : completedCount ? "Review the current step, then continue." : "Your agent is ready when you are."}</span>
              <div>
                {completedCount > 0 && <button className="agentic-quiet-button" type="button" onClick={runAll} disabled={isComplete}>Run all</button>}
                <button className="agentic-run-button" type="button" onClick={completedCount ? advance : () => start()} disabled={isComplete || !task.trim()}>
                  {completedCount === 0 ? "Start" : isComplete ? "Complete" : "Next step"} <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </section>
        </div>

        <aside className="agentic-inspector">
          <div className="agentic-inspector-top">
            <span><Icon size={15} /> STEP {String(activeIndex + 1).padStart(2, "0")} · {currentStep.tag}</span>
            <span className={completedCount > activeIndex ? "agentic-live-status complete" : "agentic-live-status"}><i />{completedCount > activeIndex ? "DONE" : "READY"}</span>
          </div>
          <h2>{currentStep.label}</h2>
          <p>{completedCount ? currentStep.description : "Start the run to see how this agent component handles your task."}</p>
          <div className="agentic-inspector-divider" />
          <span className="agentic-inspector-label">WHAT THE AGENT DOES</span>
          <pre className="agentic-step-detail">{completedCount > activeIndex ? currentStep.detail : "Waiting for your instruction…"}</pre>
          <span className="agentic-inspector-label">SIMULATED TOOL TRACE</span>
          <code className="agentic-tool-call">{completedCount > activeIndex ? currentStep.call : "agent.wait_for_task()"}</code>
          <div className="agentic-output-box">
            <span><Search size={12} /> SIMULATED OUTPUT</span>
            <p>{completedCount > activeIndex ? currentStep.output(task.trim()) : "No tools run yet. Start the simulation to inspect each step."}</p>
          </div>
          <div className="agentic-learning-note"><BrainCircuit size={15} /><p><strong>What to notice</strong>{currentStep.learn}</p></div>
          <div className="agentic-safety-note"><ShieldCheck size={14} /><span>Training simulation only. Tool results are examples; this page makes no external AI or web requests.</span></div>
        </aside>
      </section>

      <section className="agentic-build-cta">
        <div><span className="agentic-sheet-kicker">NEXT: BUILD IT FOR REAL</span><h2>Turn what you learned into <em>a working website.</em></h2><p>Use AI to generate real code, refine the design, preview your app and copy a shareable preview link.</p></div>
        <button type="button" onClick={onOpenBuilder}>Open the AI website builder <ArrowRight size={15} /></button>
      </section>
    </main>
  );
}
