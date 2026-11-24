import { ArrowDown, ArrowRight, Check, Code2, Lightbulb, Play, Sparkles, Wrench } from "lucide-react";
import { topmateSessionUrl } from "./mentorship";
import "./vibe-coding-course.css";

const lessons = [
  { step: "01", icon: Lightbulb, title: "Shape the idea", body: "Turn a rough thought into a small product brief.", topics: ["Who the app is for and what problem it solves", "The smallest useful first version (MVP)", "A simple first-user journey and feature list"] },
  { step: "02", icon: Sparkles, title: "Set up AI to help", body: "Give the coding assistant context it can act on.", topics: ["Choosing a suitable AI builder or coding assistant", "Writing clear prompts with goals and constraints", "Breaking the build into small, reviewable tasks"] },
  { step: "03", icon: Code2, title: "Build the interface", body: "Create the screens a person will use.", topics: ["Page layout, navigation, and reusable UI pieces", "Forms, buttons, and helpful empty or loading states", "Basic responsive design for smaller screens"] },
  { step: "04", icon: Code2, title: "Make it work", body: "Connect the interface to the app’s behavior.", topics: ["Inputs, state, and the flow of information", "A simple data model for the chosen idea", "External APIs or integrations when the idea needs them"] },
  { step: "05", icon: Wrench, title: "Test and refine", body: "Use the app, find rough edges, and improve them with AI.", topics: ["Run through the main user journey", "Read an error and turn it into a useful debugging prompt", "Make a change, then check that it still works"] },
  { step: "06", icon: Check, title: "Understand what you made", body: "Leave knowing how to continue after the session.", topics: ["Recognize the main files and what they do", "Save your work and capture the next improvements", "Choose a sensible next step for sharing or deploying the app"] },
];
const projectBuilds = [
  { tag: "CAREER · PLACEMENTS", name: "Job application tracker", result: "A usable dashboard for managing your real placement or job search.", build: ["Add a company, role, and application date", "Track stages: applied, test, interview, offer", "Set follow-ups and filter what needs attention"] },
  { tag: "STUDENT · ORGANIZATION", name: "Study planner", result: "A working planner for the subjects and deadlines you already have.", build: ["Create tasks with subject and due date", "Mark work complete and review today’s list", "See upcoming deadlines and progress"] },
  { tag: "SMALL BUSINESS · CUSTOMERS", name: "Business catalog and enquiry page", result: "A simple customer-facing page for a real shop or service.", build: ["Show products or services with clear details", "Add a request form or tap-to-WhatsApp action", "Make the page readable on a customer’s phone"] },
];

export default function VibeCodingCourse() {
  return (
    <main className="vibe-course">
      <section className="vibe-hero">
        <div className="vibe-hero-copy">
          <div className="vibe-eyebrow"><span className="vibe-live-dot" /> CODEXSHEET · 1:1 VIBE CODING</div>
          <h1>From “what if…”<br /><em>to a working app.</em></h1>
          <p className="vibe-hero-lede">You build a real first version while AI handles the repetitive coding and Aditya coaches you through the choices. No coding background needed.</p>
          <div className="vibe-hero-actions">
            <a className="vibe-primary-cta" href={topmateSessionUrl} target="_blank" rel="noopener noreferrer">Book your ₹100 session <ArrowRight size={16} /></a>
            <a className="vibe-secondary-cta" href="#vibe-session">See what we’ll build <ArrowDown size={15} /></a>
          </div>
          <div className="vibe-proof-row"><span><Check size={14} /> Beginner friendly</span><i /><span><Check size={14} /> Your idea, your app</span><i /><span><Check size={14} /> 1:1 with Aditya</span></div>
        </div>
        <div className="vibe-hero-art" aria-label="Idea to app workflow illustration">
          <div className="vibe-art-glow" />
          <div className="vibe-idea-chip"><Lightbulb size={16} /><span>your idea</span></div>
          <div className="vibe-build-orbit"><div className="vibe-orbit-ring" /><div className="vibe-ai-core"><Sparkles size={28} /><span>AI</span></div><i className="vibe-orbit-dot dot-a"/><i className="vibe-orbit-dot dot-b"/><i className="vibe-orbit-dot dot-c"/></div>
          <div className="vibe-app-window"><div className="vibe-app-bar"><span/><span/><span/><b>YOUR FIRST APP</b></div><div className="vibe-app-content"><div className="vibe-app-side"><i/><i/><i/></div><div className="vibe-app-main"><span className="vibe-app-label">A FIRST VERSION</span><strong>Made with<br /><em>your idea.</em></strong><i/><i/><div><Play size={11} fill="currentColor"/> Try it</div></div></div></div>
          <span className="vibe-art-caption">IDEA <i>→</i> PROMPT <i>→</i> APP</span>
        </div>
      </section>

      <section className="vibe-playlist" aria-labelledby="vibe-playlist-heading">
        <div className="vibe-section-heading">
          <span className="vibe-section-kicker">WATCH · LEARN · BUILD</span>
          <h2 id="vibe-playlist-heading">Your video <em>classroom.</em></h2>
          <p>Follow the lessons in this curated playlist, then put each idea to work in your own project.</p>
        </div>
        <div className="vibe-video-shell">
          <div className="vibe-video-toolbar"><span className="vibe-youtube-mark"><Play size={18} fill="currentColor" /></span><div><strong>YouTube player</strong><small>Vibe Coding playlist</small></div><a href="https://youtube.com/playlist?list=PLTV_nsuD2lf7pJiDqd32HW6G3RcWwwzQw" target="_blank" rel="noopener noreferrer">Watch on YouTube <ArrowRight size={14} /></a></div>
          <div className="vibe-video-frame">
          <iframe
            src="https://www.youtube-nocookie.com/embed/videoseries?list=PLTV_nsuD2lf7pJiDqd32HW6G3RcWwwzQw"
            title="Vibe Coding course video playlist"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          </div>
        </div>
        <a className="vibe-playlist-link" href="https://youtube.com/playlist?list=PLTV_nsuD2lf7pJiDqd32HW6G3RcWwwzQw" target="_blank" rel="noopener noreferrer">Open full playlist on YouTube <ArrowRight size={15} /></a>
      </section>

      <section className="vibe-projects" aria-labelledby="vibe-project-heading">
        <div className="vibe-section-heading"><span className="vibe-section-kicker">REAL PROJECTS · YOU DO THE BUILD</span><h2 id="vibe-project-heading">Build something <em>you can use.</em></h2><p>Choose a practical project or bring a real workflow of your own. We’ll scope one useful MVP, build it together, then run its main flow.</p></div>
        <div className="vibe-project-grid">{projectBuilds.map((project, index) => <article className="vibe-project-card" key={project.name}><div className="vibe-project-top"><span>{project.tag}</span><b>0{index + 1}</b></div><h3>{project.name}</h3><p>{project.result}</p><div className="vibe-project-build-label">USEFUL MVP FEATURES</div><ul>{project.build.map((feature) => <li key={feature}><Check size={12}/>{feature}</li>)}</ul></article>)}</div>
        <p className="vibe-project-note"><Sparkles size={14}/> You make the decisions and test the app. AI helps generate and refine the code as you build.</p>
        <div className="vibe-credit-callout"><Sparkles size={18} /><span><strong>1,000 AI tool credits included</strong><small>Use them while building and refining your project.</small></span></div>
      </section>

      <section className="vibe-session" id="vibe-session">
        <div className="vibe-section-heading"><span className="vibe-section-kicker">ONE SESSION · SIX TOPIC AREAS</span><h2>Make the idea <em>real.</em></h2><p>We’ll work through these topics using one small project. The exact build depends on your idea; APIs and integrations are covered when they’re useful.</p></div>
        <div className="vibe-lesson-grid">{lessons.map(({ step, icon: Icon, title, body, topics }) => <article className="vibe-lesson" key={step}><span className="vibe-lesson-step">{step}</span><span className="vibe-lesson-icon"><Icon size={18}/></span><h3>{title}</h3><p>{body}</p><ul>{topics.map((topic) => <li key={topic}><Check size={12}/><span>{topic}</span></li>)}</ul></article>)}</div>
      </section>

      <section className="vibe-bottom-cta">
        <div><span className="vibe-section-kicker">START WITH YOUR IDEA</span><h2>Let’s build something <em>useful.</em></h2><p>Choose a slot on Topmate. Bring a laptop and a small idea you’d like to try.</p></div>
        <a className="vibe-primary-cta" href={topmateSessionUrl} target="_blank" rel="noopener noreferrer">Book 1:1 · ₹100 <ArrowRight size={16}/></a>
      </section>
      <p className="vibe-booking-note">One-to-one session with Aditya Bakshi. Booking and payment are handled by Topmate.</p>
    </main>
  );
}
