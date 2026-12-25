import { useMemo, useRef, useState, type FormEvent } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { Bot, Code2, ExternalLink, LoaderCircle, RotateCcw, Send, Sparkles } from "lucide-react";
import { DoubtVisual, hideDiagramWhileStreaming, parseDoubtReply } from "./DoubtVisual";
import { detectIntent, detectLevel, detectPattern, teachOffline, type MentorTurn } from "./dsa-mentor-brain";
import { problems } from "./dsaSheet";
import "./cody-doubt.css";

type DoubtMessage = {
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
  offline?: boolean;
};

export default function CodyDoubtPage({ onOpenCody }: { onOpenCody: (problemNumber: number) => void }) {
  const [problemNumber, setProblemNumber] = useState<number>(problems[0]?.number ?? 1);
  const [codeSnippet, setCodeSnippet] = useState<string>(
    `function solve(nums, target) {\n  // Paste your Cody solution.js code here\n}`,
  );
  const [errorNote, setErrorNote] = useState<string>("");
  const [messages, setMessages] = useState<DoubtMessage[]>([]);
  const [draft, setDraft] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);
  const endRef = useRef<HTMLDivElement>(null);

  const selectedProblem = useMemo(
    () => problems.find((p) => p.number === problemNumber) ?? problems[0],
    [problemNumber],
  );

  async function askCodyDoubt(rawQuestion: string) {
    const prompt = rawQuestion.trim();
    if (!prompt || busy) return;

    setBusy(true);
    setDraft("");

    const contextLines = [
      `Cody IDE Problem #${selectedProblem?.number ?? 1}: ${selectedProblem?.title ?? "DSA Problem"} (Pattern: ${selectedProblem?.pattern ?? "General"}, Difficulty: ${selectedProblem?.difficulty ?? "Easy"})`,
      errorNote.trim() ? `Observed error / failed test: ${errorNote.trim()}` : "",
      `Student doubt: ${prompt}`,
      codeSnippet.trim() ? `Current Cody code:\n\`\`\`javascript\n${codeSnippet.slice(0, 1_100)}\n\`\`\`` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const history = [
      ...messages.slice(-6).map((m) => ({ role: m.role, content: m.content.slice(0, 900) })),
      { role: "user" as const, content: contextLines.slice(0, 1_400) },
    ];

    setMessages((prev) => [
      ...prev,
      { role: "user", content: prompt },
      { role: "assistant", content: "", streaming: true },
    ]);

    try {
      const response = await fetch("/api/doubt-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona: "tutor", language: "en", stream: true, messages: history }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok || !response.body || !response.headers.get("content-type")?.includes("text/event-stream")) {
        throw new Error("Doubt AI stream unavailable.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let received = false;

      const append = (text: string) => {
        received = true;
        setMessages((prev) =>
          prev.map((m, idx) => (idx === prev.length - 1 && m.streaming ? { ...m, content: m.content + text } : m)),
        );
      };

      const consume = (event: string) => {
        const lines = event.split(/\r?\n/);
        const type = lines.find((l) => l.startsWith("event:"))?.slice(6).trim();
        const data = lines.filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("\n");
        if (!data) return;
        const payload = JSON.parse(data) as { text?: string; error?: string };
        if (type === "error") throw new Error(payload.error ?? "Doubt AI error");
        if (typeof payload.text === "string") append(payload.text);
      };

      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";
        events.forEach(consume);
        if (done) {
          if (buffer.trim()) consume(buffer);
          break;
        }
      }

      if (!received) throw new Error("Empty response");
      setMessages((prev) => prev.map((m, idx) => (idx === prev.length - 1 ? { ...m, streaming: false } : m)));
    } catch {
      const detected = detectPattern(`${selectedProblem?.pattern ?? ""} ${selectedProblem?.title ?? ""} ${prompt}`);
      const turn: MentorTurn | null = detected
        ? {
            pattern: detected,
            intent: detectIntent(prompt),
            level: detectLevel(prompt),
            problem: selectedProblem?.title ?? prompt.slice(0, 140),
          }
        : null;
      const fallback = turn
        ? teachOffline(turn, 0).join(" ")
        : `For "${selectedProblem?.title ?? "this problem"}" (${selectedProblem?.pattern ?? "DSA"}), start by verifying your base cases and loop bounds, then check if a hash map, two pointers, or sliding window eliminates nested loops.`;

      setMessages((prev) =>
        prev.map((m, idx) =>
          idx === prev.length - 1 && !m.content
            ? { ...m, content: fallback, streaming: false, offline: true }
            : { ...m, streaming: false },
        ),
      );
    } finally {
      setBusy(false);
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void askCodyDoubt(draft);
  }

  return (
    <section className="cody-doubt-page" aria-label="Cody AI Doubt Support">
      <header className="cody-doubt-hero">
        <div>
          <span className="cody-doubt-eyebrow">
            <Bot size={14} /> Cody IDE · Dedicated Doubt Support
          </span>
          <h1>
            Cody <em>AI Doubt Support</em>
          </h1>
          <p>
            Select your DSA problem, paste your <code>solution.js</code> code or failing test
            output, and get step-by-step hints, debugging help, and complexity feedback.
          </p>
        </div>

        <button
          type="button"
          className="cody-doubt-link-btn"
          onClick={() => onOpenCody(selectedProblem?.number ?? 1)}
        >
          <Code2 size={15} /> Open Problem in Cody IDE <ExternalLink size={13} />
        </button>
      </header>

      <div className="cody-doubt-grid">
        <div className="cody-doubt-card">
          <label className="cody-doubt-label" htmlFor="cody-doubt-problem">
            Problem Context
          </label>
          <select
            id="cody-doubt-problem"
            className="cody-doubt-select"
            value={problemNumber}
            onChange={(e) => setProblemNumber(Number(e.target.value))}
          >
            {problems.map((p) => (
              <option key={p.number} value={p.number}>
                {String(p.number).padStart(3, "0")} · {p.title} ({p.pattern} · {p.difficulty})
              </option>
            ))}
          </select>

          <label className="cody-doubt-label">Your Cody Code (JavaScript)</label>
          <div className="cody-doubt-code-wrap">
            <CodeMirror
              value={codeSnippet}
              height="190px"
              extensions={[javascript()]}
              onChange={(val: string) => setCodeSnippet(val)}
            />
          </div>

          <label className="cody-doubt-label" htmlFor="cody-doubt-error">
            Failing Test / Error Output (Optional)
          </label>
          <input
            id="cody-doubt-error"
            className="cody-doubt-input"
            value={errorNote}
            onChange={(e) => setErrorNote(e.target.value)}
            placeholder="e.g. Expected [0, 1] but got undefined on Case 2"
          />

          <div className="cody-doubt-quick">
            <button
              type="button"
              disabled={busy}
              onClick={() => void askCodyDoubt("Give me a gentle first hint without spoiling the full solution.")}
            >
              Get Hint
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void askCodyDoubt("Help me debug my code and find any edge-case bugs.")}
            >
              Debug Code
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void askCodyDoubt("Explain the optimal pattern and step-by-step approach.")}
            >
              Explain Pattern
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void askCodyDoubt("Analyze the time and space complexity of my code.")}
            >
              Complexity Check
            </button>
          </div>
        </div>

        <div className="cody-doubt-card cody-doubt-chat">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 12,
              marginBottom: 12,
              borderBottom: "1px solid #e2e8f0",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 14 }}>
              <Sparkles size={16} color="#2563eb" /> Cody Doubt Thread
            </span>
            {messages.length > 0 && (
              <button
                type="button"
                className="cody-doubt-link-btn"
                style={{ padding: "5px 10px", fontSize: 12 }}
                onClick={() => setMessages([])}
              >
                <RotateCcw size={13} /> Clear
              </button>
            )}
          </div>

          <div className="cody-doubt-messages" aria-live="polite">
            {messages.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 16px", color: "#64748b", fontSize: 14 }}>
                Pick a quick action on the left or ask your doubt below to start a session for{" "}
                <strong>{selectedProblem?.title}</strong>.
              </div>
            ) : (
              messages.map((msg, idx) => {
                const parsed =
                  msg.role === "assistant" && !msg.offline && !msg.streaming
                    ? parseDoubtReply(msg.content)
                    : null;
                const displayBody =
                  msg.role === "assistant" && msg.streaming
                    ? hideDiagramWhileStreaming(msg.content)
                    : parsed
                      ? parsed.text
                      : msg.content;
                return (
                  <article key={idx} className={`cody-doubt-msg ${msg.role}`}>
                    <div className="cody-doubt-msg-head">
                      <span>{msg.role === "user" ? "You" : msg.offline ? "Cody Hint (Offline)" : "Cody Doubt AI"}</span>
                    </div>
                    <div className="cody-doubt-msg-body">
                      {displayBody || (msg.streaming ? "Thinking..." : "")}
                    </div>
                    {parsed?.diagram && <DoubtVisual diagram={parsed.diagram} />}
                  </article>
                );
              })
            )}
            <div ref={endRef} />
          </div>

          <form className="cody-doubt-form" onSubmit={handleSubmit}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask a doubt about this problem or your Cody code..."
              disabled={busy}
              maxLength={1000}
            />
            <button type="submit" className="cody-doubt-btn" disabled={busy || !draft.trim()}>
              {busy ? <LoaderCircle size={15} /> : <Send size={15} />}
              {busy ? "Thinking..." : "Ask"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
