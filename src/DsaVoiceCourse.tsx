import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, AudioLines, Check, Headphones, Mic2, Sparkles, Waves } from "lucide-react";
import "./dsa-voice-course.css";

const AGENT_ID = "agent_8401m7z5s784f9qt2c4gxeewfx35";
const TALK_URL = `https://elevenlabs.io/app/talk-to?agent_id=${AGENT_ID}`;
type PracticeProblem = { number: number; title: string; pattern: string; difficulty: "Easy" | "Medium" | "Hard"; link?: string };
const warmups = [
  { label: "Start with hints", prompt: "Give me a gentle hint for this problem, one step at a time." },
  { label: "Explain my idea", prompt: "I want to explain my approach. Ask me questions and help me find gaps." },
  { label: "Mock interview", prompt: "Run this like a mock interview. Ask me to clarify constraints first." },
];

export default function DsaVoiceCourse({ problems }: { problems: PracticeProblem[] }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState(0);
  const problem = problems[0];

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let cancelled = false;
    const attach = () => {
      if (cancelled || !mount.isConnected || mount.querySelector("elevenlabs-convai")) return;
      const widget = document.createElement("elevenlabs-convai");
      widget.setAttribute("agent-id", AGENT_ID);
      widget.setAttribute("variant", "expanded");
      mount.appendChild(widget);
      setReady(true);
    };
    if (customElements.get("elevenlabs-convai")) {
      attach();
      return () => { cancelled = true; };
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-elevenlabs-convai="true"]');
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", attach, { once: true });
    if (!existing) {
      script.src = "https://unpkg.com/@elevenlabs/convai-widget-embed";
      script.async = true;
      script.type = "text/javascript";
      script.dataset.elevenlabsConvai = "true";
      document.body.appendChild(script);
    }
    return () => { cancelled = true; script.removeEventListener("load", attach); };
  }, []);

  const chooseWarmup = (index: number) => {
    setSelected(index);
  };

  return (
    <main className="dsa-voice-practice">
      <header className="dvp-heading">
        <div className="dvp-title-lockup"><span className="dvp-brand-icon"><AudioLines size={18} /></span><div><span>CODEXSHEET <i>/</i> DSA VOICE PRACTICE</span><h1>Think it through <em>with Priya</em></h1></div></div>
        <span className="dvp-free-pill"><Check size={13} /> PASS ACCESS</span>
      </header>

      <section className="dvp-stage" aria-label="Voice practice with Priya">
        <div className="dvp-stage-top"><span className="dvp-session-label"><i /> VOICE SESSION</span><span className="dvp-session-mode"><Sparkles size={13} /> DSA COACHING</span></div>
        <div className="dvp-orb-scene" aria-hidden="true">
          <div className="dvp-orb-halo dvp-orb-halo-one"/><div className="dvp-orb-halo dvp-orb-halo-two"/>
          <div className="dvp-orb"><div className="dvp-orb-glow"/><div className="dvp-orb-face"><span/><span/><i/></div></div>
          <div className="dvp-waveform">{Array.from({ length: 35 }, (_, i) => <i key={i} style={{ "--bar": `${10 + ((i * 17 + 13) % 25)}px`, "--delay": `${(i % 11) * -0.13}s` } as CSSProperties}/>)}</div>
        </div>
        <div className="dvp-coach-copy"><span className="dvp-priya-name"><Waves size={15}/> PRIYA <i className="dvp-online-dot"/></span><h2>Start a conversation with Priya.</h2><p>{warmups[selected].prompt}</p></div>
        <div className="dvp-widget-slot" ref={mountRef}>{!ready && <div className="dvp-connect-state"><span className="dvp-pulse"><Mic2 size={15}/></span>Connecting voice…</div>}</div>
        <div className="dvp-stage-foot"><span><span className="dvp-live-dot"/> {ready ? "ElevenLabs widget loaded" : "Connecting to ElevenLabs"}</span><span>Allow microphone access when prompted</span></div>
      </section>

      <section className="dvp-practice-grid">
        <article className="dvp-problem-card"><span className="dvp-card-kicker">TODAY&apos;S PRACTICE</span><h2>{problem?.title ?? "Choose a DSA problem"}</h2><p>{problem ? `${problem.pattern} · ${problem.difficulty}` : "Ask Priya for a warm-up problem to begin."}</p><div className="dvp-problem-note"><AudioLines size={15}/><span>Start by explaining the problem in your own words. No code editor needed.</span></div></article>
        <article className="dvp-warmup-card"><span className="dvp-card-kicker">PICK A STARTING POINT</span><div className="dvp-warmup-options">{warmups.map((item, index) => <button key={item.label} className={selected === index ? "active" : ""} onClick={() => chooseWarmup(index)}><span className="dvp-choice-mark">{index === 0 ? "01" : index === 1 ? "02" : "03"}</span><span>{item.label}</span><ArrowUpRight size={14}/></button>)}</div><a className="dvp-fallback-link" href={TALK_URL} target="_blank" rel="noreferrer"><Headphones size={14}/> Open Priya in ElevenLabs <ArrowUpRight size={13}/></a></article>
      </section>
      <footer className="dvp-footer"><span>One question at a time. Think aloud, then refine.</span><span>Voice sessions are handled by ElevenLabs.</span></footer>
    </main>
  );
}
