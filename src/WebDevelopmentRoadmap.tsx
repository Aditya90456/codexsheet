import { ArrowRight, Check, Code2, LockKeyhole, Mail, Rocket, Sparkles } from "lucide-react";
import "./web-development-roadmap.css";

const freeWeeks = [
  { week: "01", title: "How the web works", detail: "Browsers, URLs, HTTP, files, DevTools, and the request-response cycle." },
  { week: "02", title: "HTML + CSS foundations", detail: "Learn selectors, cascade, specificity, the box model, spacing, typography, colour, and reusable classes. Build responsive layouts with Flexbox, Grid, and media queries, then add hover and focus states and accessible forms." },
];

const paidPhases = [
  { phase: "03", title: "JavaScript that talks to the page", detail: "Variables, functions, arrays, objects, DOM events, modules, async code, and fetch. Build a searchable, filterable app without a framework." },
  { phase: "04", title: "Git, GitHub, and shipping", detail: "Use branches, commits, pull requests, environment variables, and deploy your first static site. Learn to read a failed build instead of guessing." },
  { phase: "05", title: "React + TypeScript", detail: "Components, props, state, effects, forms, routing, typed data, loading states, and error boundaries. Build a small dashboard with a clean component structure." },
  { phase: "06", title: "APIs, data, and authentication", detail: "Design tables, write safe queries, add sign-in, validate input, and protect user-owned data with server-side checks and row-level security." },
  { phase: "07", title: "Next.js and production", detail: "App Router, server and client components, route handlers, metadata, caching, and deployment. Know when a plain Vite app is enough and when you need a server-rendered app." },
  { phase: "08", title: "Portfolio capstone + interview prep", detail: "Plan and build one complete product, write its README, test its core user path, deploy it, and explain the trade-offs in a short walkthrough." },
];

export default function WebDevelopmentRoadmap({ hasPurchased, checking, onBuy }: { hasPurchased: boolean; checking: boolean; onBuy: () => void }) {
  return <main className="wd-roadmap">
    <section className="wd-hero"><div className="wd-hero-copy"><span className="wd-eyebrow"><Sparkles size={14}/> A practical path from zero to shipped</span><h1>Learn web development.<br/><em>Build things people use.</em></h1><p>A clear, project-first roadmap for beginners who want to build and deploy real websites. Start with the free preview, then unlock the full eight-phase plan for <strong>₹10 once</strong>.</p><div className="wd-hero-actions"><button type="button" onClick={onBuy} disabled={checking || hasPurchased}>{checking ? "Checking access…" : hasPurchased ? "Full roadmap unlocked" : "Unlock full roadmap · ₹10"}<ArrowRight size={16}/></button><span><Mail size={14}/> Full plan sent by email after purchase</span></div></div><div className="wd-hero-art" aria-hidden="true"><div className="wd-code-card"><div><i/><i/><i/><small>your-first-app.tsx</small></div><pre><span>const</span> idea = <b>"yours"</b>{"\n"}<span>function</span> build() {'{'}{ "\n"}  learn();{ "\n"}  ship();{ "\n"}{'}'}<br/><br/>build();</pre><strong><Rocket size={15}/> progress: shipped</strong></div></div></section>
    <section className="wd-plan-intro"><div><span className="wd-eyebrow">THE ROADMAP</span><h2>Small steps. Real projects.</h2></div><p>Learn one skill, use it immediately, then add the next. No course-hopping and no giant setup before you write your first line.</p></section>
    <section className="wd-roadmap-grid" aria-label="Roadmap phases">
      {freeWeeks.map((step) => <article className="wd-phase wd-free" key={step.week}><span className="wd-phase-tag"><Check size={12}/> FREE PREVIEW · PHASE {step.week}</span><h3>{step.title}</h3><p>{step.detail}</p><div className="wd-phase-outcome"><Code2 size={14}/> Outcome: {step.week === "02" ? "a styled, responsive profile page" : "a responsive personal profile page"}</div></article>)}
      {paidPhases.map((step) => <article className={`wd-phase${hasPurchased ? " wd-unlocked" : " wd-locked"}`} key={step.phase}><span className="wd-phase-tag">{hasPurchased ? <Check size={12}/> : <LockKeyhole size={12}/>} {hasPurchased ? "UNLOCKED" : "FULL ROADMAP"} · PHASE {step.phase}</span><h3>{step.title}</h3><p>{hasPurchased ? step.detail : "Unlock the roadmap to see the learning checklist, project milestone, and what to practise in this phase."}</p>{hasPurchased && <div className="wd-phase-outcome"><Check size={14}/> Checklist and project milestone included</div>}</article>)}
    </section>
    <section className="wd-roadmap-bottom"><div><span className="wd-eyebrow">A SIMPLE PLAN YOU CAN FOLLOW</span><h2>{hasPurchased ? "Your next step is ready." : "Free preview first. Full plan for ₹10."}</h2><p>{hasPurchased ? "The full roadmap is unlocked on this account. Check your email for a copy and direct link." : "Pay once with the existing UPI checkout. Submit your payment reference and the complete roadmap is emailed to you."}</p></div><button type="button" onClick={onBuy} disabled={checking || hasPurchased}>{hasPurchased ? "Already unlocked" : "Get the full roadmap · ₹10"}<ArrowRight size={16}/></button></section>
  </main>;
}
