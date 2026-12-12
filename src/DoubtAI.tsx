import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, BookOpen, Bot, CircleHelp, Code2, Lightbulb, Plus, Sparkles } from "lucide-react";
import { DoubtVisual, hideDiagramWhileStreaming, parseDoubtReply } from "./DoubtVisual";
import { detectIntent, detectLevel, detectPattern, teachOffline, type MentorTurn } from "./dsa-mentor-brain";
import "./doubt-ai.css";

type ChatMessage = { role: "user" | "assistant"; content: string; streaming?: boolean; offline?: boolean };

const starters = [
  { icon: Lightbulb, title: "Find the right pattern", prompt: "How do I recognize whether a problem needs sliding window or two pointers?" },
  { icon: Code2, title: "Get a gentle hint", prompt: "Give me a first hint for Two Sum without showing the full solution." },
  { icon: CircleHelp, title: "Understand a concept", prompt: "Explain recursion using a small tree example." },
  { icon: Sparkles, title: "See an animated diagram", prompt: "Show me an animated diagram of breadth-first search on a small graph, and explain each step." },
];

function renderAnswer(content: string) {
  return content.split(/(```[\s\S]*?```)/g).filter(Boolean).map((part, index) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      const code = part.slice(3, -3).replace(/^[a-zA-Z0-9+#.-]+\s*\n/, "");
      return <pre className="doubt-code" key={index}><code>{code}</code></pre>;
    }
    return <span className="doubt-copy" key={index}>{part}</span>;
  });
}

function citations(content: string) {
  return [...new Set(Array.from(content.matchAll(/\[([^\]\n]{2,64})\]/g), (match) => match[1].trim()))];
}

export default function DoubtAI() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy]);

  async function ask(raw: string, retry = false) {
    const question = raw.trim();
    if (!question || busy) return;
    const retryQuestionIndex = retry ? messages.map((message) => message.role).lastIndexOf("user") : -1;
    const baseMessages = retry && retryQuestionIndex >= 0 ? messages.slice(0, retryQuestionIndex) : messages;
    const history = [...baseMessages.slice(-8), { role: "user" as const, content: question }];
    setMessages([...baseMessages, { role: "user", content: question }, { role: "assistant", content: "", streaming: true }]);
    setDraft("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/doubt-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona: "tutor", language: "en", stream: true, messages: history.map((message) => ({ role: message.role, content: message.content.slice(0, 1200) })) }),
        // The tutor function is capped at 60 seconds in Vercel. Leave a small
        // margin so the UI can show a retry state before the platform cuts off.
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) {
        const body = await response.json() as { error?: string };
        throw new Error(body.error ?? "Doubt AI could not answer just now.");
      }
      if (!response.headers.get("content-type")?.includes("text/event-stream") || !response.body) throw new Error("Doubt AI returned an unreadable response.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let receivedAnswer = false;
      const appendAnswer = (text: string) => {
        receivedAnswer = true;
        setMessages((current) => current.map((message, index) => index === current.length - 1 && message.streaming ? { ...message, content: message.content + text } : message));
      };
      const consume = (event: string) => {
        const type = event.split(/\r?\n/).find((line) => line.startsWith("event:"))?.slice(6).trim();
        const data = event.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("\n");
        if (!data) return;
        const payload = JSON.parse(data) as { text?: string; error?: string };
        if (type === "error") throw new Error(payload.error ?? "Doubt AI could not finish the answer.");
        if (typeof payload.text === "string") appendAnswer(payload.text);
      };
      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";
        events.forEach(consume);
        if (done) { if (buffer.trim()) consume(buffer); break; }
      }
      if (!receivedAnswer) throw new Error("The tutor connection ended before an answer arrived. Please try again.");
      setMessages((current) => current.map((message, index) => index === current.length - 1 ? { ...message, streaming: false } : message));
    } catch (cause) {
      const timedOut = cause instanceof Error && (cause.name === "TimeoutError" || cause.name === "AbortError");
      const turn: MentorTurn | null = (() => {
        const pattern = detectPattern(question);
        return pattern ? { pattern, intent: detectIntent(question), level: detectLevel(question), problem: question.slice(0, 160) } : null;
      })();
      const quickAnswer = turn
        ? teachOffline(turn, 0).join(" ")
        : "Try naming the pattern or pasting the part of the problem that feels confusing. I’ll start with a small hint.";
      setError(timedOut ? "AI is taking longer than usual. Here’s a quick study hint while you retry." : cause instanceof Error ? cause.message : "The AI connection was interrupted. Here’s a quick study hint.");
      setMessages((current) => {
        const last = current[current.length - 1];
        if (last?.streaming && !last.content) return [...current.slice(0, -1), { role: "assistant", content: quickAnswer, offline: true }];
        return current.map((item) => ({ ...item, streaming: false }));
      });
    } finally { setBusy(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void ask(draft); }
  function reset() { if (busy) return; setMessages([]); setError(""); setDraft(""); inputRef.current?.focus(); }
  const lastAssistant = [...messages].reverse().find((message) => message.role === "assistant" && !message.streaming);
  const usedSources = lastAssistant ? citations(lastAssistant.content) : [];

  return (
    <section className="doubt-app" aria-label="Doubt AI DSA tutor">
      <aside className="doubt-sidebar">
        <a href="/" className="doubt-brand"><span className="doubt-brand-mark"><Bot size={19} /></span><span>CODEXSHEET<small>STUDENT WORKSPACE</small></span></a>
        <button className="doubt-new-chat" type="button" onClick={reset}><Plus size={16} /> New question</button>
        <div className="doubt-side-section"><span className="doubt-side-label">LEARN WITH AI</span><button className="doubt-side-active" type="button"><Sparkles size={15} /> Doubt AI <span>LIVE</span></button></div>
        <div className="doubt-side-bottom"><span className="doubt-side-orb"><BookOpen size={16} /></span><p><strong>Stay curious.</strong><br />Ask one question at a time. You can always follow up.</p></div>
      </aside>

      <div className="doubt-main">
        <header className="doubt-topbar"><div><span className="doubt-status-dot" /> DSA TUTOR <span className="doubt-top-sep">/</span> DOUBT AI</div><span className="doubt-rag-chip"><i /> OPENAI · RAG</span></header>
        <div className={`doubt-content${messages.length ? " has-messages" : ""}`}>
          {messages.length === 0 ? (
            <div className="doubt-welcome">
              <div className="doubt-sparkle"><Sparkles size={17} /></div>
              <span className="doubt-eyebrow">YOUR DSA STUDY PARTNER</span>
              <h1>What are you<br /><em>stuck on?</em></h1>
              <p>Ask a question, share where you got stuck, or name a problem. We’ll work through the idea together.</p>
              <div className="doubt-starters">
                {starters.map(({ icon: Icon, title, prompt }) => <button key={title} type="button" onClick={() => void ask(prompt)}><Icon size={17} /><span>{title}<small>{prompt}</small></span><span className="doubt-starter-arrow">↗</span></button>)}
              </div>
            </div>
          ) : (
            <div className="doubt-thread" aria-live="polite">
              {messages.map((message, index) => <article key={index} className={`doubt-message ${message.role}`}>
                <span className="doubt-message-avatar">{message.role === "assistant" ? <Bot size={16} /> : "Y"}</span>
                <div className="doubt-message-body"><span className="doubt-message-name">{message.role === "assistant" ? message.offline ? "Quick offline hint" : "Doubt AI" : "You"}</span><div className="doubt-message-text">{message.content ? renderAnswer(message.role === "assistant" && message.streaming ? hideDiagramWhileStreaming(message.content) : message.role === "assistant" && !message.offline ? parseDoubtReply(message.content).text : message.content) : message.streaming ? <span className="doubt-typing"><i /><i /><i /></span> : null}</div>
                  {message.role === "assistant" && !message.streaming && message.content && parseDoubtReply(message.content).diagram && <DoubtVisual diagram={parseDoubtReply(message.content).diagram!} />}
                  {message.role === "assistant" && message.content && !message.streaming && citations(message.content).length > 0 && <div className="doubt-citations"><BookOpen size={13} /><span>Reference notes</span>{citations(message.content).map((source) => <b key={source}>{source}</b>)}</div>}
                </div>
              </article>)}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <div className="doubt-composer-wrap">
          {error && <div className="doubt-error" role="alert">{error}<button type="button" onClick={() => { const previousQuestion = messages.filter((message) => message.role === "user").slice(-1)[0]?.content; if (previousQuestion) void ask(previousQuestion, true); }}>Try again</button></div>}
          <form className="doubt-composer" onSubmit={submit}><textarea ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void ask(draft); } }} placeholder="Ask your DSA doubt…" aria-label="Ask your DSA doubt" rows={1} maxLength={2000} /><button type="submit" aria-label="Send question" disabled={busy || !draft.trim()}><ArrowUp size={17} /></button></form>
          <div className="doubt-composer-foot"><span>Shift + Enter for a new line</span><span>Hints first. Solutions when you ask.</span></div>
        </div>
      </div>

      <aside className="doubt-context">
        <div className="doubt-context-head"><span>RETRIEVAL LAYER</span><span className="doubt-context-icon"><Sparkles size={15} /></span></div>
        <h2>Reference guided<br />DSA answers.</h2>
        <p>Search finds up to four relevant CodexSheet DSA notes and adds them to the tutor context.</p>
        <div className="doubt-rag-flow"><div><span>01</span><b>Question</b><small>Your doubt, pattern, or problem</small></div><i /><div><span>02</span><b>Retrieve</b><small>BM25-style search finds relevant notes</small></div><i /><div><span>03</span><b>Explain</b><small>Relevant context guides the tutor</small></div></div>
        <div className="doubt-context-divider" />
        <div className="doubt-sources-head"><BookOpen size={14} /><span>{usedSources.length ? "CITED IN THE LAST ANSWER" : "REFERENCE LIBRARY"}</span></div>
        {usedSources.length ? <ul className="doubt-source-list">{usedSources.map((source) => <li key={source}>{source}</li>)}</ul> : <div className="doubt-source-empty"><span>19</span><p>Focused notes on patterns, data structures, and complexity are ready to ground your answers.</p></div>}
        <div className="doubt-context-foot">Answers may be imperfect. Use the notes as a guide and verify code before submitting.</div>
      </aside>
    </section>
  );
}
