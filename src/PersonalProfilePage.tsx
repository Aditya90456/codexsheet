import { ArrowRight, ArrowUpRight, Code2, Link2, Mail, Sparkles } from "lucide-react";
import { mentorEmail, mentorProfile } from "./mentorship";

const amigzoProfileUrl = "https://amigzo.com/in/aditya.bakshi1";
import adityaPortrait from "./assets/aditya-bakshi.jpg";
import "./personal-profile-page.css";

const focusAreas = [
  { number: "01", title: "Data structures & algorithms", copy: "Build pattern recognition, trace state and learn to explain why each step works." },
  { number: "02", title: "Interview preparation", copy: "Practice the problem-solving habits and communication that make interviews clearer." },
  { number: "03", title: "Learning tools", copy: "Turn difficult ideas into visual, interactive experiences you can practice yourself." },
];

export default function PersonalProfilePage() {
  return <main className="aditya-profile" aria-label="Aditya Bakshi profile">
    <header className="aditya-profile-nav">
      <a className="aditya-profile-brand" href="/" aria-label="CodexSheet home"><span>CS</span><strong>CODEXSHEET</strong></a>
      <nav aria-label="Profile sections"><a href="#about">About</a><a href="#work">Work</a><a href="#approach">How I help</a></nav>
      <a className="aditya-nav-cta" href={amigzoProfileUrl} target="_blank" rel="noreferrer">Amigzo profile <ArrowUpRight size={15}/></a>
    </header>

    <section className="aditya-profile-hero" id="about">
      <div className="aditya-hero-copy">
        <span className="aditya-eyebrow"><i/> SOFTWARE DEVELOPER · COMPETITIVE PROGRAMMER · FOUNDER</span>
        <h1>Build a stronger<br/><em>way to think.</em></h1>
        <p className="aditya-hero-intro">I’m {mentorProfile.name}. I build CodexSheet to make data structures, algorithms, and interview preparation easier to understand and practice.</p>
        <div className="aditya-hero-actions"><a className="aditya-primary-cta" href="/learn/dsa">Explore the DSA course <ArrowRight size={16}/></a><a className="aditya-secondary-cta" href={amigzoProfileUrl} target="_blank" rel="noreferrer">Find me on Amigzo <ArrowUpRight size={15}/></a></div>
        <div className="aditya-profile-socials" aria-label="Social links"><a href="https://www.linkedin.com/in/aditya-bakshi-11923dd/" target="_blank" rel="noreferrer"><Link2 size={15}/> LinkedIn</a><a href="https://www.instagram.com/adityabakshi10/" target="_blank" rel="noreferrer"><Link2 size={15}/> Instagram</a><a href={`mailto:${mentorEmail}`}><Mail size={15}/> Email</a></div>
      </div>
      <div className="aditya-hero-art">
        <div className="aditya-art-orbit aditya-art-orbit-one"/><div className="aditya-art-orbit aditya-art-orbit-two"/>
        <div className="aditya-photo-frame"><img src={adityaPortrait} alt="Aditya Bakshi"/><span className="aditya-photo-index">01 / BUILDER</span></div>
        <div className="aditya-float-note"><Sparkles size={15}/><span>Learning by<br/><strong>doing the work.</strong></span></div>
        <div className="aditya-hero-caption"><span>FOUNDER</span><strong>CodexSheet</strong></div>
      </div>
      <div className="aditya-hero-bottom"><span>BUILT FOR THE NEXT PERSON LEARNING DSA</span><a href="#work">SCROLL TO EXPLORE <span>↓</span></a></div>
    </section>

    <section className="aditya-proof-strip" aria-label="Experience highlights">{mentorProfile.stats.map((stat, index) => <div key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span><small>0{index + 1}</small></div>)}</section>

    <section className="aditya-focus-section">
      <div className="aditya-section-heading"><div><span className="aditya-eyebrow">WHAT I WORK ON</span><h2>Make the hard parts<br/><em>feel learnable.</em></h2></div><p>My work sits where software engineering, problem solving and practical teaching meet.</p></div>
      <div className="aditya-focus-grid">{focusAreas.map((area) => <article key={area.number}><span>{area.number}</span><div><h3>{area.title}</h3><p>{area.copy}</p></div><ArrowUpRight size={18}/></article>)}</div>
    </section>

    <section className="aditya-work-section" id="work">
      <div className="aditya-section-heading"><div><span className="aditya-eyebrow">SELECTED WORK</span><h2>Things I’ve<br/><em>put into the world.</em></h2></div><p>Products and projects built around learning, practice and useful technology.</p></div>
      <article className="aditya-featured-project"><div className="aditya-featured-copy"><span>01 · THE MAIN PROJECT</span><h3>CodexSheet</h3><p>A DSA learning and practice workspace: curated problems, pattern lessons, a JavaScript course and visual walkthroughs.</p><a href="/learn/dsa">Explore CodexSheet <ArrowUpRight size={16}/></a></div><div className="aditya-project-preview" aria-hidden="true"><div className="aditya-preview-top"><span>CODEXSHEET / LEARN</span><i/><i/><i/></div><div className="aditya-preview-code"><small>01</small><code>function <b>learn</b>(pattern) {'{'}</code><small>02</small><code>  trace(pattern);</code><small>03</small><code>  practice(pattern);</code><small>04</small><code>{'}'} <em>// build confidence</em></code></div><div className="aditya-preview-tag">LEARN · TRACE · PRACTICE</div></div></article>
      <div className="aditya-project-grid">{mentorProfile.projects.map((project, index) => <a className="aditya-project-card" href={project.href} target="_blank" rel="noreferrer" key={project.name}><span>0{index + 2} · PROJECT</span><h3>{project.name}</h3><p>{project.blurb}</p><ArrowUpRight size={17}/></a>)}</div>
      <a className="aditya-amigzo-course" href={amigzoProfileUrl} target="_blank" rel="noreferrer"><span>COURSE OFFERING · AMIGZO</span><div><h3>Learn DSA with visual walkthroughs.</h3><p>Explore the course through my Amigzo profile.</p></div><strong>Explore on Amigzo <ArrowUpRight size={17}/></strong></a>
    </section>

    <section className="aditya-approach-section" id="approach"><div className="aditya-approach-mark">“</div><div><span className="aditya-eyebrow">HOW I HELP</span><h2>Learn the pattern.<br/><em>Then make it yours.</em></h2><p>Good mentoring gives you a clearer next step. We can work through DSA patterns, review a solution, or make an interview plan that fits what you’re preparing for.</p><a href={amigzoProfileUrl} target="_blank" rel="noreferrer">Connect on Amigzo <ArrowUpRight size={16}/></a></div><div className="aditya-approach-side"><strong>MY TOOLKIT</strong><div>{mentorProfile.stack.map((item) => <span key={item}>{item}</span>)}</div></div></section>

    <section className="aditya-contact-section" id="contact"><span className="aditya-eyebrow">HAVE A QUESTION?</span><h2>Let’s make your<br/><em>next step clearer.</em></h2><div><a href={amigzoProfileUrl} target="_blank" rel="noreferrer">Explore the course on Amigzo <ArrowUpRight size={17}/></a><a href={amigzoProfileUrl} target="_blank" rel="noreferrer">View my Amigzo profile <ArrowUpRight size={17}/></a><a href={`mailto:${mentorEmail}`}>Email me <ArrowUpRight size={17}/></a></div></section>

    <footer className="aditya-profile-footer"><a className="aditya-profile-brand" href="/"><span>CS</span><strong>CODEXSHEET</strong></a><small>Built by {mentorProfile.name}. Learn one pattern at a time.</small><a href="#about">Back to top ↑</a></footer>
  </main>;
}
