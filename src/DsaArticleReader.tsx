import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Lightbulb,
  X,
} from "lucide-react";
import type { ArticleDetail } from "./articleDetails";

type DsaArticle = {
  category: string;
  title: string;
  read: string;
  summary: string;
  concept: string;
  body: string;
  takeaway: string;
  code: string;
};

type ArticleLesson = {
  detail: string;
  usefulWhen: string;
  complexity: string;
  steps: string[];
};

const articleToc = [
  { id: "art-intro", label: "Overview" },
  { id: "art-approach", label: "Approach" },
  { id: "art-steps", label: "Step by step" },
  { id: "art-visual", label: "Visual" },
  { id: "art-table", label: "Reference" },
  { id: "art-code", label: "Code" },
  { id: "art-complexity", label: "Complexity" },
  { id: "art-applications", label: "Applications" },
  { id: "art-tradeoffs", label: "Trade-offs" },
  { id: "art-faq", label: "FAQ" },
];

export default function DsaArticleReader({
  article,
  detail,
  lesson,
  articles,
  visual,
  onClose,
  onOpenRelated,
  onOpenIde,
}: {
  article: DsaArticle;
  detail: ArticleDetail;
  lesson: ArticleLesson;
  articles: DsaArticle[];
  visual: ReactNode;
  onClose: () => void;
  onOpenRelated: (concept: string) => void;
  onOpenIde: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState("art-intro");
  const bodyRef = useRef<HTMLDivElement>(null);
  const index = articles.findIndex((item) => item.concept === article.concept);
  const previous = articles[Math.max(0, index - 1)];
  const next = articles[Math.min(articles.length - 1, index + 1)];

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${article.title} — CodexSheet`;
    return () => {
      document.title = previousTitle;
    };
  }, [article.title]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    setActiveSection("art-intro");
  }, [article.concept]);

  useEffect(() => {
    const root = bodyRef.current;
    if (!root) return;
    const watcher = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { root, rootMargin: "-12% 0px -68% 0px" });

    for (const section of articleToc) {
      const node = root.querySelector(`#${section.id}`);
      if (node) watcher.observe(node);
    }
    return () => watcher.disconnect();
  }, [article.concept]);

  const copyCode = () => {
    void navigator.clipboard?.writeText(article.code).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }).catch(() => setCopied(false));
  };

  const jumpTo = (id: string) => {
    bodyRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(id);
  };

  return (
    <div className="codex-reader-backdrop" onMouseDown={onClose}>
      <article
        className="codex-reader"
        role="dialog"
        aria-modal="true"
        aria-labelledby="codex-reader-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="codex-reader-header">
          <button type="button" className="codex-reader-back" onClick={onClose}>
            <ArrowLeft size={16} />
            <span>Library</span>
          </button>
          <div className="codex-reader-breadcrumb">
            <span>DSA</span>
            <ChevronRight size={13} />
            <span>{article.category}</span>
          </div>
          <button type="button" className="codex-reader-close" onClick={onClose} aria-label="Close article">
            <X size={18} />
          </button>
        </header>

        <div className="codex-reader-layout">
          <aside className="codex-reader-toc">
            <div className="codex-reader-toc-title">In this article</div>
            <nav aria-label="Article sections">
              {articleToc.map((section, sectionIndex) => (
                <button
                  type="button"
                  key={section.id}
                  className={activeSection === section.id ? "active" : ""}
                  onClick={() => jumpTo(section.id)}
                >
                  <span>{String(sectionIndex + 1).padStart(2, "0")}</span>
                  {section.label}
                </button>
              ))}
            </nav>
          </aside>

          <div className="codex-reader-scroll" ref={bodyRef}>
            <div className="codex-reader-title">
              <div className="codex-reader-kicker">
                <span>{article.category}</span>
                <i />
                <span>{detail.difficulty}</span>
              </div>
              <h2 id="codex-reader-title">{article.title}</h2>
              <p>{article.summary}</p>
              <div className="codex-reader-meta">
                <span>{detail.updated}</span>
                <span>{article.read}</span>
              </div>
            </div>

            <section id="art-intro" className="codex-reader-section">
              <span className="codex-reader-section-number">01</span>
              <div>
                <h3>Overview</h3>
                <p>{article.body}</p>
              </div>
            </section>

            <section id="art-approach" className="codex-reader-section">
              <span className="codex-reader-section-number">02</span>
              <div>
                <h3>The approach</h3>
                <p>{detail.approach}</p>
                <div className="codex-reader-callout">
                  <Lightbulb size={17} />
                  <p><strong>Core idea</strong>{article.takeaway}</p>
                </div>
              </div>
            </section>

            <section id="art-steps" className="codex-reader-section">
              <span className="codex-reader-section-number">03</span>
              <div>
                <h3>How it works</h3>
                <ol className="codex-reader-steps">
                  {detail.algorithm.map((line, stepIndex) => (
                    <li key={line}>
                      <span>{String(stepIndex + 1).padStart(2, "0")}</span>
                      <p>{line}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section id="art-visual" className="codex-reader-section codex-reader-wide">
              <span className="codex-reader-section-number">04</span>
              <div>
                <h3>Visual walkthrough</h3>
                <p>{lesson.usefulWhen}</p>
                <div className="codex-reader-visual">{visual}</div>
              </div>
            </section>

            <section id="art-table" className="codex-reader-section codex-reader-wide">
              <span className="codex-reader-section-number">05</span>
              <div>
                <h3>Reference table</h3>
                <div className="codex-reader-table-wrap">
                  <table>
                    <caption>{detail.table.caption}</caption>
                    <thead>
                      <tr>{detail.table.head.map((cell) => <th key={cell}>{cell}</th>)}</tr>
                    </thead>
                    <tbody>
                      {detail.table.rows.map((row) => (
                        <tr key={row.join("|")}>
                          {row.map((cell, cellIndex) => (
                            <td key={cell} className={cellIndex === 0 ? "key" : ""}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section id="art-code" className="codex-reader-section codex-reader-wide">
              <span className="codex-reader-section-number">06</span>
              <div>
                <h3>Code example</h3>
                <div className="codex-reader-code">
                  <header>
                    <span>JavaScript</span>
                    <div>
                      <button type="button" onClick={copyCode}>
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                      <button type="button" className="primary" onClick={onOpenIde}>
                        Try in Cody <ArrowRight size={14} />
                      </button>
                    </div>
                  </header>
                  <pre><code>{article.code}</code></pre>
                </div>
              </div>
            </section>

            <section id="art-complexity" className="codex-reader-section">
              <span className="codex-reader-section-number">07</span>
              <div>
                <h3>Complexity</h3>
                <div className="codex-reader-complexity">
                  <div><span>Time</span><strong>{detail.complexity.time}</strong></div>
                  <div><span>Auxiliary space</span><strong>{detail.complexity.space}</strong></div>
                  <div><span>Lesson note</span><strong>{lesson.complexity}</strong></div>
                </div>
              </div>
            </section>

            <section id="art-applications" className="codex-reader-section">
              <span className="codex-reader-section-number">08</span>
              <div>
                <h3>Applications</h3>
                <ul className="codex-reader-list">
                  {detail.applications.map((line) => <li key={line}><ArrowRight size={14} />{line}</li>)}
                </ul>
              </div>
            </section>

            <section id="art-tradeoffs" className="codex-reader-section">
              <span className="codex-reader-section-number">09</span>
              <div>
                <h3>Trade-offs</h3>
                <div className="codex-reader-tradeoffs">
                  <div>
                    <h4>Advantages</h4>
                    <ul>{detail.advantages.map((line) => <li key={line}><Check size={14} />{line}</li>)}</ul>
                  </div>
                  <div>
                    <h4>Limitations</h4>
                    <ul>{detail.limitations.map((line) => <li key={line}><X size={14} />{line}</li>)}</ul>
                  </div>
                </div>
              </div>
            </section>

            <section id="art-faq" className="codex-reader-section">
              <span className="codex-reader-section-number">10</span>
              <div>
                <h3>Frequently asked questions</h3>
                <div className="codex-reader-faq">
                  {detail.faq.map((item) => (
                    <details key={item.q}>
                      <summary>{item.q}</summary>
                      <p>{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>

            <nav className="codex-reader-pager" aria-label="Article pagination">
              <button type="button" disabled={previous === article} onClick={() => onOpenRelated(previous.concept)}>
                <ChevronLeft size={16} />
                <span><small>Previous</small>{previous.title}</span>
              </button>
              <button type="button" className="next" disabled={next === article} onClick={() => onOpenRelated(next.concept)}>
                <span><small>Next</small>{next.title}</span>
                <ChevronRight size={16} />
              </button>
            </nav>
          </div>
        </div>
      </article>
    </div>
  );
}
