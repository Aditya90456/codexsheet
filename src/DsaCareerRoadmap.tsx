import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowRight, BriefcaseBusiness, Check, ChevronDown, Clock3, Code2, GraduationCap, Layers3, Link2, Sparkles, Target, TrendingUp } from "lucide-react";
import "./dsa-career-roadmap.css";

type Track = "student" | "professional";
type Phase = { title: string; weeks: string; goal: string; topics: string[]; project: string; sourceIndex?: number };
type StudentInputs = { linkedinUrl: string; stage: "foundations" | "patterns" | "interview"; hoursPerWeek: number };
type CareerPlan = { label: string; duration: string; pace: string; audience: string; phases: Phase[] };
const tracks: Record<Track, { label: string; duration: string; pace: string; audience: string; phases: Phase[] }> = {
  student: {
    label: "Student track", duration: "24 weeks", pace: "6–8 hrs / week", audience: "For campus placements, internships, and building strong fundamentals.",
    phases: [
      { title: "Build the foundations", weeks: "Weeks 1–3", goal: "Get comfortable with the tools behind every solution.", topics: ["Big O & complexity", "Arrays and strings", "Hash maps and sets", "Sorting basics"], project: "Solve 20 easy problems and explain the trade-offs out loud." },
      { title: "Master core structures", weeks: "Weeks 4–7", goal: "Choose the right structure and use it with confidence.", topics: ["Linked lists", "Stacks and queues", "Trees and BSTs", "Heaps and tries"], project: "Build a small visualiser for a tree or priority queue." },
      { title: "Learn problem patterns", weeks: "Weeks 8–12", goal: "Recognise the shape of a problem before writing code.", topics: ["Two pointers", "Sliding window", "Prefix sums", "Binary search", "Backtracking"], project: "Keep a pattern journal: clue, invariant, and one solved example." },
      { title: "Explore graphs and DP", weeks: "Weeks 13–18", goal: "Break complex problems into clear, testable steps.", topics: ["BFS and DFS", "Topological sort", "Union-find", "Greedy", "Dynamic programming"], project: "Trace one graph and one DP solution by hand, then implement them." },
      { title: "Prepare for interviews", weeks: "Weeks 19–24", goal: "Turn knowledge into calm, repeatable interview performance.", topics: ["Mixed timed sets", "Mock interviews", "Revision loops", "Communication"], project: "Complete 3 mock interviews and revisit every missed pattern." },
    ],
  },
  professional: {
    label: "Professional track", duration: "12 weeks", pace: "5–7 hrs / week", audience: "For working engineers refreshing DSA or preparing for a role change.",
    phases: [
      { title: "Refresh the essentials", weeks: "Weeks 1–2", goal: "Rebuild fluency without spending weeks on basics.", topics: ["Complexity review", "Arrays and hashing", "Sorting", "Binary search"], project: "Complete a diagnostic set and focus only on weak areas." },
      { title: "Cover high-yield patterns", weeks: "Weeks 3–5", goal: "Practice the patterns that unlock the most interview questions.", topics: ["Two pointers", "Sliding window", "Stacks", "Intervals", "Heaps"], project: "Solve 3 focused problems per pattern; write down the invariant." },
      { title: "Strengthen trees and graphs", weeks: "Weeks 6–8", goal: "Handle traversal, connectivity, and ordering problems cleanly.", topics: ["Tree traversal", "BFS and DFS", "Topological sort", "Union-find", "Shortest paths"], project: "Run two timed graph sessions and review where time went." },
      { title: "Sharpen DP and interview form", weeks: "Weeks 9–12", goal: "Improve recall, speed, and clear communication under pressure.", topics: ["DP state design", "Greedy proofs", "Mixed timed sets", "Mock interviews"], project: "Schedule 4 mocks; keep a concise error log and revisit it weekly." },
    ],
  },
};

const storageKey = "codexsheet:dsa-career-roadmap:v1";
function loadProgress(): Record<Track, string[]> {
  try { const value = JSON.parse(localStorage.getItem(storageKey) || "{}"); return { student: Array.isArray(value.student) ? value.student : [], professional: Array.isArray(value.professional) ? value.professional : [] }; } catch { return { student: [], professional: [] }; }
}

function linkedInProfileUrl(value: string) {
  const raw = value.trim();
  if (!raw) throw new Error("Add your LinkedIn profile URL to continue.");
  const normalized = /^(?:[a-z]{2}\.)?(?:www\.)?linkedin\.com\//i.test(raw) ? `https://${raw}` : raw;
  let url: URL;
  try { url = new URL(normalized); } catch { throw new Error("Enter a valid LinkedIn profile URL, such as https://www.linkedin.com/in/your-name."); }
  const hostname = url.hostname.toLowerCase();
  const isLinkedIn = hostname === "linkedin.com" || hostname === "www.linkedin.com" || /^[a-z]{2}\.linkedin\.com$/.test(hostname);
  if (url.protocol !== "https:" || !isLinkedIn || !/^\/(?:in|pub)\/[^/]+(?:\/|$)/i.test(url.pathname)) {
    throw new Error("Use a public LinkedIn profile link, such as https://www.linkedin.com/in/your-name.");
  }
  url.search = "";
  url.hash = "";
  return url.href;
}

function buildPersonalizedPlan(inputs: StudentInputs): CareerPlan {
  const startingIndex = inputs.stage === "foundations" ? 0 : inputs.stage === "patterns" ? 2 : 4;
  const phases = tracks.student.phases.slice(startingIndex).map((phase, offset) => {
    const sourceIndex = startingIndex + offset;
    const range = phase.weeks.match(/(\d+)[–-](\d+)/);
    const baselineWeeks = range ? Number(range[2]) - Number(range[1]) + 1 : 3;
    const weeksInPhase = Math.ceil(baselineWeeks * 7 / inputs.hoursPerWeek);
    const weekStart = phasesWeek(offset, startingIndex, inputs.hoursPerWeek);
    const firstPhase = offset === 0;
    return {
      ...phase,
      sourceIndex,
      weeks: `Weeks ${weekStart}–${weekStart + weeksInPhase - 1}`,
      goal: firstPhase
        ? `Based on your selected starting point and ${inputs.hoursPerWeek} study hours per week. ${phase.goal}`
        : phase.goal,
    };
  });
  const duration = phases.reduce((total, phase) => {
    const range = phase.weeks.match(/(\d+)[–-](\d+)/);
    return total + (range ? Number(range[2]) - Number(range[1]) + 1 : 3);
  }, 0);
  return {
    label: "Your personalized student track",
    duration: `${duration} weeks`,
    pace: `${inputs.hoursPerWeek} hrs / week`,
    audience: "A focused DSA plan based on your selected experience level and weekly study time.",
    phases,
  };
}

function phasesWeek(offset: number, startingIndex: number, hoursPerWeek: number) {
  if (offset === 0) return 1;
  const prior = tracks.student.phases.slice(startingIndex, startingIndex + offset);
  return prior.reduce((week, phase) => {
    const range = phase.weeks.match(/(\d+)[–-](\d+)/);
    const baselineWeeks = range ? Number(range[2]) - Number(range[1]) + 1 : 3;
    return week + Math.ceil(baselineWeeks * 7 / hoursPerWeek);
  }, 1);
}

export default function DsaCareerRoadmap({ onOpenPractice }: { onOpenPractice: () => void }) {
  const [track, setTrack] = useState<Track>("student");
  const [open, setOpen] = useState(0);
  const [progress, setProgress] = useState(loadProgress);
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [stage, setStage] = useState<StudentInputs["stage"]>("foundations");
  const [hoursPerWeek, setHoursPerWeek] = useState(5);
  const [diagnosis, setDiagnosis] = useState<StudentInputs | null>(null);
  const [profileError, setProfileError] = useState("");
  const plan = diagnosis && track === "student" ? buildPersonalizedPlan(diagnosis) : tracks[track];
  const completedPhases = plan.phases.filter((phase, index) => progress[track].includes(`${track}-${phase.sourceIndex ?? index}`)).length;
  const percent = useMemo(() => Math.round(completedPhases / plan.phases.length * 100), [completedPhases, plan.phases.length]);
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch { /* local storage may be unavailable */ } }, [progress]);
  function toggleComplete(index: number, sourceIndex?: number) { const id = `${track}-${sourceIndex ?? index}`; setProgress((current) => ({ ...current, [track]: current[track].includes(id) ? current[track].filter((item) => item !== id) : [...current[track], id] })); }
  function generateRoadmap(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileError("");
    setDiagnosis(null);
    try {
      const validatedUrl = linkedInProfileUrl(linkedinUrl);
      setDiagnosis({ linkedinUrl: validatedUrl, stage, hoursPerWeek });
      setTrack("student");
      setOpen(0);
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "We couldn't build your roadmap. Please check the form and try again.");
    }
  }

  return <main className="career-roadmap" aria-label="DSA roadmap for students and professionals">
    <section className="cr-hero">
      <div className="cr-hero-glow" aria-hidden="true" />
      <div className="cr-hero-copy"><span className="cr-kicker"><Sparkles size={14}/> THE DSA PLAYBOOK</span><h2>Make every<br/><em>practice session count.</em></h2><p>A clear, animated path from fundamentals to interview confidence. Pick the pace that fits your life and keep moving one milestone at a time.</p>
        <div className="cr-hero-stats"><span><Layers3 size={15}/><b>{plan.phases.length} phases</b></span><span><Clock3 size={15}/><b>{plan.duration}</b></span><span><Target size={15}/><b>Practice-led</b></span></div>
      </div>
      <div className="cr-orbit-art" aria-hidden="true"><div className="cr-orbit cr-orbit-one"/><div className="cr-orbit cr-orbit-two"/><div className="cr-orbit-core"><Code2 size={34}/></div><span className="cr-orbit-node node-a">ARRAYS</span><span className="cr-orbit-node node-b">GRAPHS</span><span className="cr-orbit-node node-c">DP</span><span className="cr-orbit-node node-d">PATTERNS</span></div>
      <div className="cr-track-switch" role="tablist" aria-label="Choose your learning track">
        <button type="button" role="tab" aria-selected={track === "student"} className={track === "student" ? "active" : ""} onClick={() => { setTrack("student"); setOpen(0); }}><GraduationCap size={16}/> Student</button>
        <button type="button" role="tab" aria-selected={track === "professional"} className={track === "professional" ? "active" : ""} onClick={() => { setTrack("professional"); setOpen(0); }}><BriefcaseBusiness size={15}/> Professional</button>
      </div>
    </section>

    <section className="cr-profile" aria-labelledby="cr-profile-title">
      <div className="cr-profile-heading"><span className="cr-eyebrow">YOUR STARTING POINT</span><h3 id="cr-profile-title">Make a plan that fits you.</h3><p>Add your LinkedIn profile link, then choose your DSA starting point and weekly study time.</p></div>
      <form className="cr-profile-form" onSubmit={generateRoadmap}>
        <label><span><Link2 size={14}/> LinkedIn profile URL</span><input type="url" aria-label="LinkedIn profile URL" autoComplete="url" placeholder="https://www.linkedin.com/in/your-name" value={linkedinUrl} onChange={(event) => setLinkedinUrl(event.target.value)} /></label>
        <label><span><GraduationCap size={14}/> Your DSA starting point</span><select aria-label="Your DSA starting point" value={stage} onChange={(event) => setStage(event.target.value === "patterns" ? "patterns" : event.target.value === "interview" ? "interview" : "foundations")}><option value="foundations">I’m new to DSA</option><option value="patterns">I know the basics; building patterns</option><option value="interview">I’m preparing for interviews</option></select></label>
        <label><span><Clock3 size={14}/> Study time each week</span><select aria-label="Study time each week" value={hoursPerWeek} onChange={(event) => setHoursPerWeek(Number(event.target.value))}><option value={3}>3 hours</option><option value={5}>5 hours</option><option value={8}>8 hours</option></select></label>
        <button type="submit">Generate my roadmap <ArrowRight size={15}/></button>
      </form>
      <div className="cr-profile-privacy"><span><Check size={13}/> LinkedIn URL only</span><span>LinkedIn is not scanned. Your URL and diagnostic answers stay in this page and are not saved.</span></div>
      {profileError && <p className="cr-profile-error" role="alert">{profileError}</p>}
      {diagnosis && <div className="cr-profile-result" aria-live="polite">
        <div className="cr-analysis-summary"><span className="cr-eyebrow"><Sparkles size={13}/> ROADMAP ANALYSIS</span><h3>Start with {diagnosis.stage === "foundations" ? "the foundations" : diagnosis.stage === "patterns" ? "problem patterns" : "interview readiness"}.</h3><p>Based on your selected DSA stage and {diagnosis.hoursPerWeek} study hours each week, your plan covers {plan.phases.length} focused milestones over an estimated {plan.duration}.</p></div>
        <article className="cr-profile-stat"><span className="cr-profile-icon"><Link2 size={16}/></span><div><small>LINKEDIN · REFERENCE ONLY</small><strong>Profile link added</strong><p>{diagnosis.linkedinUrl.replace(/^https?:\/\/(www\.)?/, "")}</p></div><a href={diagnosis.linkedinUrl} target="_blank" rel="noreferrer" aria-label="Open LinkedIn profile"><ArrowRight size={14}/></a></article>
        <div className="cr-profile-focus"><Target size={16}/><p><b>Your first milestone: {plan.phases[0].title}.</b> LinkedIn is not analyzed; the recommendations come from the DSA stage and study time you selected.</p></div>
      </div>}
    </section>

    <section className="cr-overview"><div><span className="cr-eyebrow">{plan.label.toUpperCase()}</span><h3>{plan.audience}</h3><p><Clock3 size={14}/> {plan.pace}<i/> <TrendingUp size={14}/> Build momentum, not burnout.</p></div><div className="cr-progress"><span><b>{completedPhases}</b> / {plan.phases.length} milestones</span><strong>{percent}%</strong><div><i style={{ width: `${percent}%` }}/></div></div></section>

    <section className="cr-path" aria-label={`${plan.label} milestones`}>
      <header className="cr-path-head"><div><span className="cr-eyebrow">YOUR LEARNING PATH</span><h3>Small steps. Strong fundamentals.</h3></div><button type="button" onClick={onOpenPractice}>Open DSA practice <ArrowRight size={15}/></button></header>
      <div className="cr-timeline">{plan.phases.map((phase, index) => { const sourceIndex = phase.sourceIndex ?? index; const id = `${track}-${sourceIndex}`; const done = progress[track].includes(id); const expanded = open === index; return <article className={`cr-phase ${expanded ? "expanded" : ""} ${done ? "complete" : ""}`} key={`${track}-${phase.title}`} style={{ "--phase-index": index } as CSSProperties}>
        <div className="cr-marker"><span>{done ? <Check size={15}/> : String(index + 1).padStart(2, "0")}</span><i/></div>
        <div className="cr-phase-card"><button className="cr-phase-toggle" type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? -1 : index)}><span className="cr-phase-main"><small>{phase.weeks}</small><strong>{phase.title}</strong><em>{phase.goal}</em></span><span className="cr-phase-meta">{phase.topics.length} focus areas <ChevronDown size={16}/></span></button>
          {expanded && <div className="cr-phase-detail"><div className="cr-topic-pills">{phase.topics.map((topic) => <span key={topic}><i/> {topic}</span>)}</div><div className="cr-project"><span>PUT IT INTO PRACTICE</span><p>{phase.project}</p></div><button className={`cr-complete ${done ? "done" : ""}`} type="button" onClick={() => toggleComplete(index, sourceIndex)}>{done ? <><Check size={14}/> Milestone complete</> : <>Mark milestone complete <ArrowRight size={14}/></>}</button></div>}
        </div>
      </article>; })}</div>
    </section>
    <footer className="cr-footer"><span><Sparkles size={15}/></span><p><b>Consistency beats cramming.</b> A few focused sessions each week build pattern recognition that lasts beyond your next interview.</p><button type="button" onClick={onOpenPractice}>Start practicing <ArrowRight size={14}/></button></footer>
  </main>;
}
