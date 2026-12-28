import { useEffect, useRef, useState, type FormEvent } from "react";
import { LoaderCircle, MessageCircleQuestion, Send } from "lucide-react";
import { loadDirectory, loadHistory, openChat, sendDm, type DmMessage } from "./studentGraph";
import "./ask-doubt.css";

export default function AskDoubtPage({ userId, userName }: { userId: string; userName: string }) {
  const [topic, setTopic] = useState("DSA");
  const [chatId, setChatId] = useState<number | null>(null);
  const [messages, setMessages] = useState<DmMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const tailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const directory = await loadDirectory("Aditya Bakshi", 60);
      const mentor = directory.rows.find((person) => person.name.trim().toLowerCase() === "aditya bakshi");
      if (cancelled) return;
      if (!mentor) { setError("The mentor chat is not available yet. Please try again later."); setLoading(false); return; }
      const opened = await openChat(mentor.userId);
      if (cancelled) return;
      if (!opened.chatId) { setError(opened.problem || "Could not open your private chat."); setLoading(false); return; }
      setChatId(opened.chatId);
      const history = await loadHistory(opened.chatId, undefined, 80);
      if (cancelled) return;
      setMessages(history.rows);
      setError(history.problem);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => { tailRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function refreshMessages() {
    if (!chatId) return;
    const history = await loadHistory(chatId, undefined, 80);
    if (!history.problem) setMessages(history.rows);
  }
  useEffect(() => {
    if (!chatId) return;
    const timer = window.setInterval(() => { void refreshMessages(); }, 5000);
    return () => window.clearInterval(timer);
  }, [chatId]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !chatId || sending) return;
    setSending(true); setError("");
    const result = await sendDm(chatId, `[${topic}] ${text}`);
    if (result.problem || !result.message) setError(result.problem || "Your doubt could not be sent.");
    else { setMessages((current) => current.some((message) => message.id === result.message!.id) ? current : [...current, result.message!]); setDraft(""); }
    setSending(false);
  }

  return <section className="ask-doubt-page">
    <div className="ask-doubt-card" aria-label="Private doubt chat">
      <header className="ask-doubt-heading"><span className="ask-doubt-icon"><MessageCircleQuestion size={23} /></span><div><p className="ask-doubt-eyebrow">PRIVATE CHAT WITH YOUR MENTOR</p><h2>Ask your doubt</h2></div></header>
      <p className="ask-doubt-intro">Send a DSA or AI question directly to Aditya. Your conversation is private.</p>
      <div className="ask-doubt-topics" aria-label="Doubt topic">{["DSA", "AI"].map((value) => <button key={value} type="button" aria-pressed={topic === value} className={topic === value ? "selected" : ""} onClick={() => setTopic(value)}>{value}</button>)}</div>
      <div className="ask-doubt-log" role="log" aria-live="polite">
        {loading && <p className="ask-doubt-empty"><LoaderCircle size={16} className="spin" /> Opening private chat…</p>}
        {!loading && !messages.length && !error && <p className="ask-doubt-empty">Start the private conversation with your question.</p>}
        {messages.map((message) => <article className={`ask-doubt-message${message.from === userId ? " mine" : ""}`} key={message.id}><strong>{message.from === userId ? userName || "You" : "Aditya"}</strong><p>{message.content}</p><time dateTime={message.at}>{new Date(message.at).toLocaleString()}</time></article>)}<div ref={tailRef} />
      </div>
      {error && <p className="ask-doubt-error" role="alert">{error}</p>}
      <form className="ask-doubt-compose" onSubmit={sendMessage}><textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={`Ask a ${topic} question…`} rows={2} maxLength={2000} required /><button className="ask-doubt-send" type="submit" disabled={loading || sending || !chatId || !draft.trim()}>{sending ? <LoaderCircle size={16} className="spin" /> : <Send size={16} />}<span>{sending ? "Sending" : "Send doubt"}</span></button></form>
    </div>
  </section>;
}
