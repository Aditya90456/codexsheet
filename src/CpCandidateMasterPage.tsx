import { useMemo, useState } from "react";
import { ArrowDown, ArrowUpRight, BookOpen, CheckCircle2, CircleDot, Code2, ExternalLink, Filter, Play, Search, Sparkles, Target } from "lucide-react";
import tracks from "./cp-candidate-master-data.json";
import "./cp-candidate-master.css";

const sourceLearn = "https://oldcmsheet.asksenior.in/learn";
const sourceSolve = "https://oldcmsheet.asksenior.in/solve";
const sampleVideo = "https://www.youtube-nocookie.com/embed/3alGcdteYgY";
const phases = ["All stages", "Novice foundations", "Pattern fluency", "Algorithm systems", "Candidate Master toolkit"];
type Track = (typeof tracks)[number];

export default function CpCandidateMasterPage() {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState("All stages");
  const visible = useMemo(() => tracks.filter((track: Track) => (phase === "All stages" || track.phase === phase) && [track.title, track.focus, track.challenge].join(" ").toLowerCase().includes(query.toLowerCase())), [phase, query]);
  const phaseCount = (name: string) => tracks.filter((track: Track) => track.phase === name).length;
  const trackNumber = (track: Track) => String(tracks.indexOf(track) + 1).padStart(2, "0");

  return <div className="cp-master">
    <header className="cpm-hero">
      <div className="cpm-hero-copy">
        <span className="cpm-eyebrow"><Code2 size={15} /> CODEXSHEET × ASKSENIOR <i /> BEGINNER TO CANDIDATE MASTER</span>
        <h1>Start as a noob.<br /><em>Think like a Candidate Master.</em></h1>
        <p>A structured competitive-programming path from C++ basics to advanced algorithms. Learn a pattern, solve a focused challenge, then train with the AskSenior question bank and its video solutions.</p>
        <div className="cpm-actions"><a className="cpm-button cpm-primary" href="#cpm-roadmap">Explore the roadmap <ArrowDown size={16}/></a><a className="cpm-button cpm-ghost" href={sourceLearn} target="_blank" rel="noreferrer">Explore AskSenior questions + videos <ExternalLink size={15}/></a></div>
        <div className="cpm-proof"><span><CheckCircle2 size={15}/> 27 learning tracks</span><span><CheckCircle2 size={15}/> Four staged milestones</span><span><CheckCircle2 size={15}/> Questions and video solutions linked at source</span></div>
      </div>
      <aside className="cpm-hero-card"><span className="cpm-card-icon"><Target size={23}/></span><small>THE TRAINING LOOP</small><strong>Learn → Solve<br/>→ Review → Repeat</strong><p>Keep an error log. Re-solve misses after a delay. Move on when you can explain the invariant and complexity.</p><a href={sourceSolve} target="_blank" rel="noreferrer">Open the source solver <ArrowUpRight size={15}/></a></aside>
    </header>

    <section className="cpm-stages" aria-label="Course stages">
      <div className="cpm-section-head"><div><span>THE PROGRESSION</span><h2>Build range, then <em>build speed.</em></h2></div><p>Each stage adds a new layer: coding fluency, reusable patterns, core algorithms, then harder synthesis.</p></div>
      <div className="cpm-stage-grid">{phases.slice(1).map((name, i) => <article className="cpm-stage" key={name}><span className="cpm-stage-no">STAGE 0{i + 1}</span><h3>{name}</h3><strong>{phaseCount(name)} tracks</strong><p>{["Get comfortable with C++, the STL, elementary math, and direct implementations.","Recognize repeatable tools and prove when sorting, searching, or counting helps.","Model states and relationships with DP, graphs, DSU, and range structures.","Handle unusual state spaces and combine several ideas under tight limits."][i]}</p></article>)}</div>
    </section>

    <section className="cpm-roadmap" id="cpm-roadmap">
      <div className="cpm-section-head"><div><span>27 TRACKS · ORIGINAL STUDY GUIDE</span><h2>Choose a track.<br/><em>Then solve its question bank.</em></h2></div><a className="cpm-button cpm-primary" href={sourceLearn} target="_blank" rel="noreferrer">AskSenior question bank <ExternalLink size={15}/></a></div>
      <div className="cpm-controls"><label className="cpm-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a topic or pattern" aria-label="Find a topic or pattern"/></label><label className="cpm-filter"><Filter size={15}/><select value={phase} onChange={(event) => setPhase(event.target.value)} aria-label="Filter by course stage">{phases.map((item) => <option key={item}>{item}</option>)}</select></label><span>{visible.length} of {tracks.length} tracks</span></div>
      <div className="cpm-track-list">{visible.map((track: Track) => <article className="cpm-track" key={track.title}><div className="cpm-track-index">{trackNumber(track)}</div><div className="cpm-track-main"><div className="cpm-track-top"><span>{track.phase}</span><span>TRACK {trackNumber(track)}</span></div><h3>{track.title}</h3><p>{track.focus}</p><div className="cpm-challenge"><Sparkles size={14}/><span><b>Try this:</b> {track.challenge}</span></div></div><div className="cpm-track-actions"><a href={sourceLearn} target="_blank" rel="noreferrer"><BookOpen size={15}/> Questions + videos <ArrowUpRight size={14}/></a><a href={sourceSolve} target="_blank" rel="noreferrer"><CircleDot size={15}/> Open solver <ExternalLink size={13}/></a></div></article>)}</div>
      {visible.length === 0 && <div className="cpm-empty">No tracks match that search. Try a broader topic name.</div>}
      <p className="cpm-source-note">AskSenior hosts the full per-track problem statements, progress state, and attached video solutions. Open the sheet, choose the same track, then select a question to view its video and external problem link.</p>
    </section>

    <section className="cpm-video" id="cpm-video"><div className="cpm-section-head"><div><span>VIDEO PREVIEW</span><h2>Start with a short <em>C++ lesson.</em></h2></div><a href="https://www.youtube.com/watch?v=3alGcdteYgY" target="_blank" rel="noreferrer">Watch on YouTube <ExternalLink size={15}/></a></div><div className="cpm-video-frame"><iframe src={sampleVideo} title="Say Hello With C++ — C++ Basic Sheet video by Senior" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div><p className="cpm-source-note">This is one public lesson video from the source sheet. The complete collection of question-specific video solutions remains available in the AskSenior question bank.</p></section>

    <section className="cpm-final"><div><span><Play size={15}/> YOUR NEXT PRACTICE SESSION</span><h2>Pick one topic.<br/><em>Finish with a review.</em></h2><p>Before you submit a solution, write down the idea, the invariant, time and space complexity, and one edge case that could break a careless implementation.</p></div><a className="cpm-button cpm-primary" href={sourceLearn} target="_blank" rel="noreferrer">Go to the complete question sheet <ExternalLink size={16}/></a></section>
    <footer className="cpm-footer"><span><Code2 size={15}/> CODEXSHEET × ASKSENIOR · CP ROAD TO CANDIDATE MASTER</span><a href="#cpm-roadmap">Back to roadmap ↑</a></footer>
  </div>;
}
