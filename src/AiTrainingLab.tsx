import { useEffect, useMemo, useState, type FormEvent } from "react";
import { BookOpen, Braces, Download, Plus, Sparkles, Trash2 } from "lucide-react";

type TrainingExample = {
  id: string;
  input: string;
  expected_output: string;
  topic: string;
  created_at: string;
};

type TrainingDataset = {
  dataset_name: string;
  assistant_name: string;
  format_version: number;
  response_method: string;
  examples: TrainingExample[];
};

type SimulationResult = {
  matched: boolean;
  answer: string;
  queryWords: string[];
  matchedWords: string[];
  score: number;
  matchedExample: TrainingExample | null;
};

const storageKey = "codexsheet:student-ai-builder:v1";
const maxExamples = 500;

const ignoredWords = new Set([
  "a", "an", "and", "are", "can", "could", "do", "does", "explain", "for", "how",
  "i", "in", "is", "it", "me", "of", "please", "tell", "the", "this", "to", "what",
  "when", "where", "which", "why", "with", "you",
]);

function tokenize(value: string) {
  return new Set(
    value.toLowerCase().match(/[a-z0-9+#]+/g)?.filter((word) => word.length > 1 && !ignoredWords.has(word)) ?? [],
  );
}

function answerFromExamples(question: string, examples: TrainingExample[]) {
  const queryWords = tokenize(question);
  if (!queryWords.size) return { queryWords: [], match: null, matchedWords: [], score: 0 };

  let best: { example: TrainingExample; score: number } | null = null;
  for (const example of examples) {
    const exampleWords = tokenize(example.input);
    const matchedWords = [...queryWords].filter((word) => exampleWords.has(word));
    const overlap = matchedWords.length;
    const score = overlap / queryWords.size;
    if (overlap > 0 && (!best || score > best.score)) best = { example, score };
  }
  const matchedWords = best ? [...queryWords].filter((word) => tokenize(best.example.input).has(word)) : [];
  return {
    queryWords: [...queryWords],
    match: best?.example ?? null,
    matchedWords,
    score: best?.score ?? 0,
  };
}

function isTrainingExample(value: unknown): value is TrainingExample {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string"
    && typeof item.input === "string"
    && typeof item.expected_output === "string"
    && typeof item.topic === "string"
    && typeof item.created_at === "string";
}

function readSavedAi(): { examples: TrainingExample[]; assistantName: string; error: string } {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return { examples: [], assistantName: "My Study AI", error: "" };
    const parsed: unknown = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.every(isTrainingExample)) {
      return { examples: parsed, assistantName: "My Study AI", error: "" };
    }
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const savedAi = parsed as Record<string, unknown>;
      if (Array.isArray(savedAi.examples) && savedAi.examples.every(isTrainingExample)) {
        return {
          examples: savedAi.examples,
          assistantName: typeof savedAi.assistantName === "string" ? savedAi.assistantName : "My Study AI",
          error: "",
        };
      }
    }
    return { examples: [], assistantName: "My Study AI", error: "Saved AI data is not valid. Add a new example to start a fresh dataset." };
  } catch {
    return { examples: [], assistantName: "My Study AI", error: "Could not read saved data from this browser. You can still add examples for this session and download them." };
  }
}

function createDataset(assistantName: string, examples: TrainingExample[]): TrainingDataset {
  return {
    dataset_name: `${assistantName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student-ai"}-learning-data`,
    assistant_name: assistantName,
    format_version: 1,
    response_method: "On-device nearest-example retrieval for an AI learning simulation; no neural model is trained or updated.",
    examples,
  };
}

export default function AiTrainingLab() {
  const [savedAi] = useState(readSavedAi);
  const [examples, setExamples] = useState<TrainingExample[]>(savedAi.examples);
  const [assistantName, setAssistantName] = useState(savedAi.assistantName);
  const [input, setInput] = useState("");
  const [expectedOutput, setExpectedOutput] = useState("");
  const [topic, setTopic] = useState("General");
  const [testInput, setTestInput] = useState("");
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [storageError, setStorageError] = useState(savedAi.error);
  const [notice, setNotice] = useState("");

  const dataset = useMemo(() => createDataset(assistantName, examples), [assistantName, examples]);
  const json = useMemo(() => JSON.stringify(dataset, null, 2), [dataset]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ assistantName, examples }));
      setStorageError("");
    } catch {
      setStorageError("Browser storage is unavailable or full. Download your JSON to keep these examples.");
    }
  }, [assistantName, examples]);

  function addTrainingExample(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanInput = input.trim();
    const cleanOutput = expectedOutput.trim();
    if (!cleanInput || !cleanOutput) return;
    if (examples.length >= maxExamples) {
      setNotice(`This dataset has reached its ${maxExamples}-example limit. Download it before starting another dataset.`);
      return;
    }

    const example: TrainingExample = {
      id: crypto.randomUUID(),
      input: cleanInput,
      expected_output: cleanOutput,
      topic: topic.trim() || "General",
      created_at: new Date().toISOString(),
    };
    setExamples((current) => [example, ...current]);
    setInput("");
    setExpectedOutput("");
    setNotice("Learning example saved. Try how your AI responds to similar questions.");
  }

  function testStudentAi(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = testInput.trim();
    if (!query) return;
    const match = answerFromExamples(query, examples);
    const matched = Boolean(match.match && match.score >= 0.34);
    setSimulation({
      matched,
      answer: matched && match.match
        ? match.match.expected_output
        : "I couldn't find a close enough example. Add another question and answer, or try wording the question using the same key terms.",
      queryWords: match.queryWords,
      matchedWords: matched ? match.matchedWords : [],
      score: match.score,
      matchedExample: matched ? match.match : null,
    });
  }

  function loadSampleExamples() {
    if (examples.length > 0) return;
    const createdAt = new Date().toISOString();
    const samples: TrainingExample[] = [
      {
        id: crypto.randomUUID(),
        input: "What is a stack?",
        expected_output: "A stack is a data structure that follows last in, first out (LIFO). The most recently added item is removed first.",
        topic: "Data structures",
        created_at: createdAt,
      },
      {
        id: crypto.randomUUID(),
        input: "Explain Big O notation",
        expected_output: "Big O describes how an algorithm's work grows as its input gets larger. For example, O(n) grows linearly with the input size.",
        topic: "Algorithms",
        created_at: createdAt,
      },
      {
        id: crypto.randomUUID(),
        input: "What is a queue?",
        expected_output: "A queue follows first in, first out (FIFO): the earliest item added is the first one removed.",
        topic: "Data structures",
        created_at: createdAt,
      },
    ];
    setExamples(samples);
    setNotice("Sample knowledge added. Try a similar question in the simulator.");
  }

  function removeExample(id: string) {
    setExamples((current) => current.filter((example) => example.id !== id));
    setNotice("Example removed from your dataset.");
  }

  function downloadDataset() {
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "student-ai-learning-examples.json";
    link.click();
    URL.revokeObjectURL(url);
    setNotice("JSON dataset downloaded.");
  }

  return (
    <div className="ai-training-page">
      <header className="ai-training-heading">
        <span className="ai-training-eyebrow"><Sparkles size={14} /> STUDENT AI LEARNING LAB</span>
        <h1>Explore how AI<br /><em>learns from examples.</em></h1>
        <p>Create a tiny assistant using your own question-and-answer examples, then simulate how it finds an answer in your browser—no API key or account required.</p>
      </header>

      <section className="ai-training-how" aria-labelledby="ai-training-how-title">
        <div className="ai-training-how-icon"><BookOpen size={20} /></div>
        <div>
          <h2 id="ai-training-how-title">A hands-on learning simulation</h2>
          <p>Add example questions and answers. The simulator compares a new question with your examples and returns the closest answer, entirely on this device. This demonstrates retrieval from examples; it does not create or update a neural-network model. Your examples are saved locally and exported as JSON.</p>
        </div>
      </section>

      <section className="ai-training-learning" aria-labelledby="ai-training-learning-title">
        <div>
          <span className="ai-training-eyebrow">THE REAL AI LEARNING PATH</span>
          <h2 id="ai-training-learning-title">What to learn next about AI</h2>
          <p>Move from this retrieval demo to machine-learning basics, data quality, and model evaluation. These resources explain how broader AI systems work.</p>
        </div>
        <ol>
          <li>
            <span>01 · LEARN</span>
            <strong>Start with ML basics</strong>
            <p>Understand features, labels, classification, loss, overfitting, and evaluation.</p>
            <a href="https://developers.google.com/machine-learning/crash-course" target="_blank" rel="noreferrer">Google Machine Learning Crash Course</a>
          </li>
          <li>
            <span>02 · PRACTICE</span>
            <strong>Explore a small model</strong>
            <p>Learn how scikit-learn represents examples, fits a model, and evaluates it on separate data.</p>
            <a href="https://scikit-learn.org/stable/getting_started.html" target="_blank" rel="noreferrer">scikit-learn getting started</a>
          </li>
          <li>
            <span>03 · ADVANCE</span>
            <strong>Explore language models</strong>
            <p>Learn Transformers and fine-tuning after building Python and deep-learning foundations.</p>
            <a href="https://huggingface.co/learn/llm-course/chapter1/1" target="_blank" rel="noreferrer">Hugging Face LLM Course</a>
          </li>
        </ol>
      </section>

      <div className="ai-training-grid">
        <section className="ai-training-card">
          <div className="ai-training-card-heading">
            <span className="ai-training-step">01</span>
            <div><h2>Build its example library</h2><p>Add what a student might ask and the answer they should learn.</p></div>
          </div>
          <form onSubmit={addTrainingExample}>
            <label htmlFor="assistant-name">Give your AI a name</label>
            <input id="assistant-name" className="ai-training-text-input" maxLength={50} value={assistantName} onChange={(event) => setAssistantName(event.target.value)} />
            <label htmlFor="training-input">Student question or phrase</label>
            <textarea
              id="training-input"
              maxLength={2000}
              placeholder="Example: What does a stack do?"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              required
            />
            <div className="ai-training-field-meta">{input.length} / 2,000 characters</div>
            <label htmlFor="training-output">Answer your AI should give</label>
            <textarea id="training-output" maxLength={4000} placeholder="Write a helpful answer in your own words..." value={expectedOutput} onChange={(event) => setExpectedOutput(event.target.value)} required />
            <div className="ai-training-field-meta">{expectedOutput.length} / 4,000 characters</div>
            <label htmlFor="training-topic">Topic label</label>
            <input id="training-topic" className="ai-training-text-input" maxLength={40} value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. DSA, science, history" />
            {notice && <p className="ai-training-notice" role="status">{notice}</p>}
            {storageError && <p className="ai-training-error" role="alert">{storageError}</p>}
            <div className="ai-training-form-actions">
                <button className="ai-training-primary" type="submit"><Plus size={16} /> Add learning example</button>
                <button className="ai-training-sample" type="button" onClick={loadSampleExamples} disabled={examples.length > 0}>Load sample data</button>
            </div>
          </form>
        </section>

        <section className="ai-training-card">
          <div className="ai-training-card-heading">
            <span className="ai-training-step">02</span>
            <div><h2>Try your AI</h2><p>{examples.length} learning examples ready · processed on this device</p></div>
          </div>
          <form onSubmit={testStudentAi}>
            <label htmlFor="test-input">Ask your assistant something</label>
            <textarea id="test-input" maxLength={2000} placeholder="Try a question similar to one you added..." value={testInput} onChange={(event) => setTestInput(event.target.value)} required />
            <button className="ai-training-primary" type="submit"><Sparkles size={16} /> Get local answer</button>
          </form>
          {simulation && (
            <div className={`ai-training-simulation ${simulation.matched ? "is-match" : "no-match"}`} role="status" aria-live="polite">
              <div className="ai-training-simulation-heading">
                <strong><Sparkles size={14} /> Simulation result</strong>
                <span>{simulation.matched ? "ANSWER FOUND" : "NO STRONG MATCH"}</span>
              </div>
              <div className="ai-training-simulation-flow">
                <div><small>01 · TOKENIZE</small><span>{simulation.queryWords.length ? simulation.queryWords.join(" · ") : "No searchable words"}</span></div>
                <i aria-hidden="true">→</i>
                <div><small>02 · COMPARE</small><span>{examples.length} saved examples</span></div>
                <i aria-hidden="true">→</i>
                <div><small>03 · SELECT</small><span>{simulation.matched ? "Best matching answer" : "Add more examples"}</span></div>
              </div>
              {simulation.matchedExample && (
                <div className="ai-training-match">
                  <div className="ai-training-match-label"><span>Closest training question</span><strong>{simulation.matchedExample.input}</strong></div>
                  <div className="ai-training-score" role="img" aria-label={`${Math.round(simulation.score * 100)} percent of question words matched`}>
                    <div className="ai-training-score-label"><span>Question word overlap</span><strong>{Math.round(simulation.score * 100)}%</strong></div>
                    <div className="ai-training-score-track"><span style={{ width: `${Math.round(simulation.score * 100)}%` }} /></div>
                  </div>
                  <div className="ai-training-match-words"><span>Matched words</span>{simulation.matchedWords.map((word) => <i key={word}>{word}</i>)}</div>
                </div>
              )}
              <div className="ai-training-answer"><strong><Sparkles size={14} /> {assistantName || "Your AI"}</strong><p>{simulation.answer}</p></div>
            </div>
          )}
          <div className="ai-training-mini-help"><strong>How matching works</strong><p>The assistant compares words in your question with the questions you added. A close match returns your saved answer; a weak match asks you to teach it more.</p></div>
        </section>
      </div>

      <section className="ai-training-card ai-training-json-card">
        <div className="ai-training-card-heading">
          <span className="ai-training-step"><Braces size={16} /></span>
          <div><h2>Live JSON examples</h2><p>{examples.length} / {maxExamples} learning examples · saved on this device</p></div>
        </div>
        <pre className="ai-training-json" aria-label="Live JSON dataset preview"><code>{json}</code></pre>
        <button className="ai-training-download" type="button" onClick={downloadDataset}><Download size={15} /> Download JSON</button>
      </section>

      <section className="ai-training-examples" aria-labelledby="ai-training-examples-title">
        <div className="ai-training-examples-heading">
          <div><span className="ai-training-eyebrow">YOUR LEARNING DATA</span><h2 id="ai-training-examples-title">Review your examples</h2></div>
          <span>{examples.length} total</span>
        </div>
        {examples.length === 0 ? (
          <p className="ai-training-empty">Add your first question-and-answer pair to start the simulation.</p>
        ) : (
          <ul className="ai-training-example-list">
            {examples.map((example) => (
              <li key={example.id}>
                <div className="ai-training-example-copy">
                  <span>{example.topic}</span>
                  <strong>{example.input}</strong>
                  <p>{example.expected_output}</p>
                </div>
                <button type="button" onClick={() => removeExample(example.id)} aria-label={`Remove example: ${example.input.slice(0, 60)}`}><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="ai-training-privacy">No AI API is used. Your assistant matches only examples created in this browser. Download the JSON to keep a backup.</p>
    </div>
  );
}
