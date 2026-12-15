import { useEffect, useRef, useState } from "react";
import { SignInButton } from "@clerk/clerk-react";
import { Check, LoaderCircle, NotebookPen, RotateCcw } from "lucide-react";
import { supabase } from "./lib/supabase";

type SaveState = "loading" | "ready" | "saving" | "saved" | "error";

export default function DsaTopicNotes({
  userId,
  topicId,
  topicTitle,
}: {
  userId: string | null;
  topicId: string;
  topicTitle: string;
}) {
  const noteKey = `${userId ?? ""}:${topicId}`;
  const [content, setContent] = useState("");
  const [loadedKey, setLoadedKey] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("loading");
  const [error, setError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const currentKeyRef = useRef(noteKey);
  const contentRef = useRef(content);
  const lastSavedRef = useRef({ key: "", content: "" });
  currentKeyRef.current = noteKey;
  contentRef.current = content;

  useEffect(() => {
    let active = true;
    const client = supabase;
    setLoadedKey("");
    setContent("");
    setError("");

    if (!userId) {
      setSaveState("ready");
      return () => { active = false; };
    }
    if (!client) {
      setSaveState("error");
      setError("Supabase is not configured, so topic notes cannot sync.");
      return () => { active = false; };
    }

    setSaveState("loading");
    void (async () => {
      try {
        const { data, error: loadError } = await client
          .from("dsa_topic_notes")
          .select("content")
          .eq("user_id", userId)
          .eq("topic_slug", topicId)
          .maybeSingle();
        if (!active) return;
        if (loadError) {
          setSaveState("error");
          setError(`Could not load notes for ${topicTitle}. ${loadError.message}`);
          return;
        }
        const savedContent = data?.content ?? "";
        lastSavedRef.current = { key: noteKey, content: savedContent };
        contentRef.current = savedContent;
        setContent(savedContent);
        setLoadedKey(noteKey);
        setSaveState("saved");
      } catch (cause: unknown) {
        if (!active) return;
        const detail = cause instanceof Error ? cause.message : "Network error.";
        setSaveState("error");
        setError(`Could not load notes for ${topicTitle}. ${detail}`);
      }
    })();

    return () => { active = false; };
  }, [loadAttempt, noteKey, topicId, topicTitle, userId]);

  useEffect(() => {
    const client = supabase;
    if (!userId || !client || loadedKey !== noteKey) return;
    if (lastSavedRef.current.key === noteKey && lastSavedRef.current.content === content) {
      setSaveState("saved");
      return;
    }

    const note = content;
    const timer = window.setTimeout(() => {
      if (currentKeyRef.current !== noteKey) return;
      setSaveState("saving");
      void (async () => {
        try {
          const { error: saveError } = await client
            .from("dsa_topic_notes")
            .upsert(
              { user_id: userId, topic_slug: topicId, content: note, updated_at: new Date().toISOString() },
              { onConflict: "user_id,topic_slug" },
            );
          if (currentKeyRef.current !== noteKey) return;
          if (saveError) {
            setSaveState("error");
            setError(`Could not save your ${topicTitle} notes. ${saveError.message}`);
            return;
          }
          lastSavedRef.current = { key: noteKey, content: note };
          setError("");
          setSaveState(contentRef.current === note ? "saved" : "ready");
        } catch (cause: unknown) {
          if (currentKeyRef.current !== noteKey) return;
          const detail = cause instanceof Error ? cause.message : "Network error.";
          setSaveState("error");
          setError(`Could not save your ${topicTitle} notes. ${detail}`);
        }
      })();
    }, 700);

    return () => window.clearTimeout(timer);
  }, [content, loadedKey, noteKey, topicId, topicTitle, userId]);

  if (!userId) {
    return (
      <section className="dsa-topic-notes" aria-label={`${topicTitle} personal notes`}>
        <header><span><NotebookPen size={15} /> YOUR PRIVATE NOTES</span><strong>{topicTitle}</strong></header>
        <p>Sign in to write notes for this topic and sync them across your devices.</p>
        <SignInButton mode="modal"><button type="button" className="dsa-topic-notes-signin">Sign in to sync notes</button></SignInButton>
      </section>
    );
  }

  const canEdit = Boolean(supabase) && loadedKey === noteKey;

  return (
    <section className="dsa-topic-notes" aria-label={`${topicTitle} personal notes`}>
      <header>
        <span><NotebookPen size={15} /> YOUR PRIVATE NOTES</span>
        <strong>{topicTitle}</strong>
        <small className={`dsa-topic-notes-status ${saveState}`} role="status">
          {saveState === "loading" ? <><LoaderCircle size={13} className="spin" /> Loading</>
            : saveState === "saving" ? <><LoaderCircle size={13} className="spin" /> Saving</>
              : saveState === "saved" ? <><Check size={13} /> Synced</>
                : saveState === "error" ? "Sync issue"
                  : "Unsaved"}
        </small>
      </header>
      {error && <p className="dsa-topic-notes-error" role="alert">{error}</p>}
      {saveState === "error" && loadedKey !== noteKey && supabase && (
        <button type="button" className="dsa-topic-notes-retry" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
          <RotateCcw size={13} /> Retry loading
        </button>
      )}
      <textarea
        aria-label={`Notes for ${topicTitle}`}
        placeholder={`Write your own explanation, edge cases, and questions about ${topicTitle}…`}
        value={loadedKey === noteKey ? content : ""}
        onChange={(event) => {
          const value = event.target.value;
          contentRef.current = value;
          setContent(value);
          setError("");
          setSaveState("ready");
        }}
        disabled={!canEdit}
        maxLength={100000}
      />
      <footer><span>Saved privately to your account</span><span>{content.length.toLocaleString()} / 100,000</span></footer>
    </section>
  );
}
