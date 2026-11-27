import { useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check, ChevronRight, Code2, Maximize2, Pause, Play, Route, ScanEye, Volume2, VolumeX } from "lucide-react";
import "./dsa-roadmap-compare.css";

type CourseTopic = { id: string; title: string };
type DsaRoadmapCompareProps = {
  topics: CourseTopic[];
  activeTopic: string;
  completedTopics: string[];
  onSelectTopic: (id: string) => void;
};

const stages = [
  { title: "Build the foundation", subtitle: "Know what the code costs", topics: ["complexity", "arrays", "strings", "hashing"] },
  { title: "Learn core data structures", subtitle: "Choose the right way to store and process data", topics: ["linked-lists", "stacks", "queues", "trees", "bst", "heaps", "tries"] },
  { title: "Practice reusable patterns", subtitle: "Turn problem clues into a strategy", topics: ["two-pointers", "sliding-window", "prefix-sums", "sorting", "binary-search", "recursion", "backtracking"] },
  { title: "Move into graphs", subtitle: "Model connections and explore them safely", topics: ["graphs", "dfs", "topological", "union-find", "shortest-path"] },
  { title: "Study advanced techniques", subtitle: "Combine state, choices, and proof", topics: ["greedy", "intervals", "dp", "bit", "math"] },
];

const chapters = [
  { time: 0, label: "The roadmap" },
  { time: 20, label: "Foundations" },
  { time: 39, label: "Data structures" },
  { time: 57, label: "Problem patterns" },
  { time: 82, label: "Graphs & advanced" },
  { time: 106, label: "Practice loop" },
  { time: 123, label: "Stay consistent" },
];

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

export default function DsaRoadmapCompare({ topics, activeTopic, completedTopics, onSelectTopic }: DsaRoadmapCompareProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(144.1);
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  const total = topics.length;
  const progress = total ? Math.round(completedTopics.length / total * 100) : 0;
  const activeChapter = chapters.filter((chapter) => chapter.time <= time).slice(-1)[0] ?? chapters[0]!;

  async function togglePlayback() {
    const player = videoRef.current;
    if (!player) return;
    if (player.paused) {
      if (player.ended) player.currentTime = 0;
      try {
        await player.play();
        setHasStarted(true);
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      player.pause();
      setIsPlaying(false);
    }
  }

  function jumpToChapter(seconds: number) {
    const player = videoRef.current;
    if (!player) return;
    player.currentTime = seconds;
    setTime(seconds);
  }

  function toggleFullscreen() {
    const player = playerRef.current;
    if (!player) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void player.requestFullscreen();
  }

  return (
    <section className="roadmap-compare" aria-labelledby="roadmap-compare-title">
      <div className="roadmap-compare-head">
        <div>
          <span className="roadmap-compare-eyebrow"><Route size={14} /> ROADMAP-LED CURRICULUM</span>
          <h2 id="roadmap-compare-title">A clear path from basics to interview practice</h2>
          <p>Follow the stages in order. Understand the idea, trace it visually, write the code, then practice until you can explain your choices.</p>
        </div>
        <span className="roadmap-original-badge"><ScanEye size={14} /> CODEXSHEET ORIGINAL</span>
      </div>

      <div className="roadmap-video-layout">
        <div>
          <div className="roadmap-player" ref={playerRef}>
            <video
              ref={videoRef}
              src="/videos/dsa-learning-roadmap.mp4"
              playsInline
              preload="metadata"
              muted={muted}
              onLoadedMetadata={(event: { currentTarget: HTMLVideoElement }) => setDuration(event.currentTarget.duration || 144.1)}
              onTimeUpdate={(event: { currentTarget: HTMLVideoElement }) => setTime(event.currentTarget.currentTime)}
              onPlay={() => { setIsPlaying(true); setHasStarted(true); }}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              aria-label="DSA Learning Roadmap video"
            />
            {!hasStarted && <button className="roadmap-player-cover" type="button" onClick={() => void togglePlayback()} aria-label="Play DSA Learning Roadmap">
              <span className="roadmap-cover-orbit roadmap-orbit-a"/><span className="roadmap-cover-orbit roadmap-orbit-b"/>
              <span className="roadmap-cover-kicker">YOUR DSA JOURNEY STARTS HERE</span>
              <strong>From first principles<br/>to problem solving.</strong>
              <span className="roadmap-big-play"><Play size={18} fill="currentColor" /> <i>PLAY THE ROADMAP</i></span>
            </button>}
            <div className="roadmap-controls">
              <button type="button" onClick={() => void togglePlayback()} aria-label={isPlaying ? "Pause video" : "Play video"}>{isPlaying ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}</button>
              <span className="roadmap-timecode">{formatTime(time)} <i>/</i> {formatTime(duration)}</span>
              <input className="roadmap-seek" type="range" min="0" max={duration || 144.1} step="0.1" value={Math.min(time, duration)} onChange={(event: { target: { value: string } }) => jumpToChapter(Number(event.target.value))} style={{ "--seek-progress": `${duration ? time / duration * 100 : 0}%` } as CSSProperties} aria-label="Seek video" />
              <button type="button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Unmute video" : "Mute video"}>{muted ? <VolumeX size={16}/> : <Volume2 size={16}/>}</button>
              <button type="button" onClick={toggleFullscreen} aria-label="View fullscreen"><Maximize2 size={15}/></button>
            </div>
          </div>
          <nav className="roadmap-chapters" aria-label="Video chapters">{chapters.map((chapter) => <button type="button" key={chapter.time} className={activeChapter.time === chapter.time ? "active" : ""} onClick={() => jumpToChapter(chapter.time)}><small>{formatTime(chapter.time)}</small><span>{chapter.label}</span></button>)}</nav>
        </div>

        <aside className="roadmap-video-info">
          <span className="roadmap-info-kicker">START WITH THE BIG PICTURE</span>
          <h3>DSA Learning Roadmap</h3>
          <p>A short, story-led introduction to the order of topics and the practice habits that help them stick.</p>
          <div className="roadmap-video-facts"><span><i/> 2:24 min</span><span><i/> Beginner friendly</span><span><i/> Visual lesson</span></div>
          <div className="roadmap-now-playing"><small>NOW PLAYING</small><strong>{activeChapter.label}</strong><span>Chapter {chapters.indexOf(activeChapter) + 1} of {chapters.length}</span></div>
        </aside>
      </div>

      <div className="roadmap-progress-row"><span>YOUR COURSE PROGRESS</span><strong>{completedTopics.length} / {total} topics</strong><div className="roadmap-progress-track"><i style={{ width: `${progress}%` }} /></div><b>{progress}%</b></div>

      <div className="roadmap-stage-list">
        {stages.map((stage, index) => {
          const stageTopics = stage.topics.map((id) => topicById.get(id)).filter((topic): topic is CourseTopic => Boolean(topic));
          const stageDone = stageTopics.filter((topic) => completedTopics.includes(topic.id)).length;
          return <article className={`roadmap-stage${stageTopics.some((topic) => topic.id === activeTopic) ? " is-active" : ""}`} key={stage.title}>
            <div className="roadmap-stage-marker"><span>{stageDone === stageTopics.length && stageTopics.length > 0 ? <Check size={14} /> : String(index + 1).padStart(2, "0")}</span><i /></div>
            <div className="roadmap-stage-content">
              <header><div><span>STAGE {String(index + 1).padStart(2, "0")}</span><h3>{stage.title}</h3><p>{stage.subtitle}</p></div><small>{stageDone}/{stageTopics.length} done</small></header>
              <div className="roadmap-stage-topics">{stageTopics.map((topic) => <button type="button" key={topic.id} onClick={() => onSelectTopic(topic.id)} className={`${topic.id === activeTopic ? " selected" : ""}${completedTopics.includes(topic.id) ? " completed" : ""}`}><span>{completedTopics.includes(topic.id) ? <Check size={12} /> : <Code2 size={12} />}</span>{topic.title}<ChevronRight size={13} /></button>)}</div>
            </div>
          </article>;
        })}
      </div>

      <div className="roadmap-study-loop"><span><ScanEye size={15} /> HOW TO STUDY EACH TOPIC</span><div><b>Understand</b><ArrowRight size={13} /><b>Visualize</b><ArrowRight size={13} /><b>Code</b><ArrowRight size={13} /><b>Practice</b></div></div>
    </section>
  );
}
