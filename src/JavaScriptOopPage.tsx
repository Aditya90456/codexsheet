import { ArrowDown, ArrowRight, Braces, Check, Code2, Layers3, LockKeyhole, Sparkles } from "lucide-react";

const lessons = [
  ["01", "Objects, properties & methods", "Keep related data and behavior together. Read properties, call methods, and follow what this refers to."],
  ["02", "Classes & instances", "Use a class as a reusable shape, then create independent objects with new."],
  ["03", "Constructors & this", "Initialize each instance and understand how the current object is available inside a method."],
  ["04", "Encapsulation & private fields", "Keep internal state behind a class boundary with fields such as #balance."],
  ["05", "Inheritance with extends & super", "Build a specialized class on a base class and reuse its setup and behavior."],
  ["06", "Overriding & polymorphism", "Give related objects a shared interface while each provides its own implementation."],
  ["07", "Prototype chain", "Trace how JavaScript looks up properties and methods through prototype links."],
  ["08", "Composition & a mini project", "Combine focused behaviors and choose a design that stays easy to change."],
];

export default function JavaScriptOopPage() {
  return <div className="oop-course">
    <section className="oop-hero" aria-labelledby="oop-title">
      <div className="oop-hero-copy">
        <div className="oop-eyebrow"><span className="oop-live-dot" /> CODEXSHEET LEARN <i /> JAVASCRIPT · HINDI</div>
        <h1 id="oop-title">Code ko objects mein socho<span>.</span><br /><em>JavaScript OOP, simply.</em></h1>
        <p className="oop-hero-intro">Classes, objects aur inheritance ko ratne ki jagah samjho. Chhote examples se OOP ka mental model banao, phir use ek mini project mein lagao.</p>
        <div className="oop-hero-actions"><a className="oop-button oop-button-primary" href="#oop-curriculum">Explore the course <ArrowDown size={16} /></a><span className="oop-hero-note"><Check size={14} /> Beginner friendly <i /> Hindi explanations</span></div>
      </div>
      <div className="oop-hero-art" aria-label="JavaScript class example">
        <div className="oop-orbit oop-orbit-one" /><div className="oop-orbit oop-orbit-two" />
        <div className="oop-code-window">
          <div className="oop-window-bar"><span><i /><i /><i /></span><small>oop-basics.js</small><Braces size={15} /></div>
          <pre><code><span className="oop-code-purple">class</span> <span className="oop-code-blue">Account</span> {'{'}{"\n"}  <span className="oop-code-purple">#balance</span> = <span className="oop-code-green">0</span>;{"\n\n"}  <span className="oop-code-yellow">deposit</span>(amount) {'{'}{"\n"}    <span className="oop-code-purple">this</span>.#balance += amount;{"\n"}  {'}'}{"\n"}{' }'}</code></pre>
          <div className="oop-code-status"><span><i /> EXAMPLE 01</span><span>ENCAPSULATION</span></div>
        </div>
        <div className="oop-float-card oop-float-instance"><span><Layers3 size={15} /></span><small>INSTANCE</small><strong>myAccount</strong></div>
        <div className="oop-float-card oop-float-private"><span><LockKeyhole size={15} /></span><small>PRIVATE FIELD</small><strong>#balance</strong></div>
        <div className="oop-art-spark">✳</div>
      </div>
      <div className="oop-hero-bottom"><span>LEARN THE MODEL</span><span className="oop-hero-line" /><span>WRITE THE CODE</span><span className="oop-hero-line" /><span>BUILD A MINI PROJECT</span></div>
    </section>

    <section className="oop-course-meta" aria-label="Course information">
      <div><span>FORMAT</span><strong>Guided beginner lessons</strong></div><div><span>LANGUAGE</span><strong>Hindi explanations · JS code</strong></div><div><span>CURRICULUM</span><strong>8 focused topics</strong></div><div className="oop-price-meta"><span>ONE-TIME PRICE</span><strong>₹199</strong></div>
    </section>

    <div className="oop-content-layout">
      <aside className="oop-sidebar" aria-label="Course navigation">
        <div className="oop-sidebar-heading"><span>COURSE GUIDE</span><Braces size={15} /></div>
        <a className="oop-sidebar-section" href="#oop-intro">The idea <ArrowRight size={13} /></a>
        <span className="oop-sidebar-caption">CURRICULUM</span>
        <nav aria-label="JavaScript OOP topics">{lessons.map(([number, title]) => <a className="oop-sidebar-link" href={"#oop-topic-" + number} key={number}><i>{number}</i><span>{title}</span></a>)}</nav>
        <div className="oop-sidebar-offer"><span>BEGINNER COURSE</span><strong>₹199</strong><small>One-time course price</small><a href="#oop-enroll">Course details <ArrowRight size={13} /></a></div>
      </aside>
      <div className="oop-content-main">
    <section className="oop-intro-section">
      <span id="oop-intro" className="oop-anchor-target" />
      <div className="oop-section-label"><span>01 / THE IDEA</span><i /></div>
      <div className="oop-intro-grid"><h2>OOP ka goal?<br /><em>Code ko samajhne layak banana.</em></h2><div><p>Object-oriented programming related data aur behavior ko saath organize karne ka tareeqa hai. JavaScript mein objects aur prototypes buniyadi hissa hain; <code>class</code> syntax un patterns ko likhne ka structured tareeqa deta hai.</p><p>Course ek hi running example ko aage badhata hai, taaki har naya concept pichhle concept se juda rahe.</p></div></div>
      <div className="oop-concept-strip">
        <div><span className="oop-concept-icon"><Code2 size={18} /></span><small>MAKE A SHAPE</small><strong>Class</strong><p>Object ka reusable structure.</p></div><b className="oop-concept-arrow">→</b>
        <div><span className="oop-concept-icon"><Layers3 size={18} /></span><small>CREATE A COPY</small><strong>Instance</strong><p>Apne data wala ek object.</p></div><b className="oop-concept-arrow">→</b>
        <div><span className="oop-concept-icon"><Sparkles size={18} /></span><small>GIVE IT ACTIONS</small><strong>Methods</strong><p>Behavior jo object perform kare.</p></div>
      </div>
    </section>

    <section className="oop-curriculum" id="oop-curriculum" aria-labelledby="oop-curriculum-title">
      <div className="oop-section-label"><span>02 / THE CURRICULUM</span><i /></div>
      <div className="oop-curriculum-heading"><div><h2 id="oop-curriculum-title">Har topic ka ek clear <em>next step.</em></h2><p>Foundations se design choices tak, JavaScript examples ke saath.</p></div><span className="oop-topic-count">08 <i>TOPICS</i></span></div>
      <div className="oop-lesson-list">{lessons.map(([number, title, detail]) => <article className="oop-lesson" id={"oop-topic-" + number} key={number}><span className="oop-lesson-number">{number}</span><div><h3>{title}</h3><p>{detail}</p></div><ArrowRight className="oop-lesson-arrow" size={17} /></article>)}</div>
    </section>

    <section className="oop-example-section">
      <div className="oop-section-label"><span>03 / SEE IT IN CODE</span><i /></div>
      <div className="oop-example-grid">
        <div className="oop-example-copy"><span className="oop-example-tag">INHERITANCE · OVERRIDING</span><h2>Same promise.<br /><em>Different behavior.</em></h2><p>Dog, Animal se inherit karta hai. Phir apna <code>speak()</code> method deta hai. Call wahi hai; output object ke type ke mutabik badalta hai.</p><div className="oop-output"><span>CONSOLE OUTPUT</span><code>Milo barks</code></div></div>
        <div className="oop-example-code"><div className="oop-window-bar"><span><i /><i /><i /></span><small>inheritance.js</small><Braces size={15} /></div><pre><code><span className="oop-code-purple">class</span> <span className="oop-code-blue">Animal</span> {'{'}{"\n"}  <span className="oop-code-yellow">constructor</span>(name) {'{'}{"\n"}    <span className="oop-code-purple">this</span>.name = name;{"\n"}  {'}'}{"\n"}  <span className="oop-code-yellow">speak</span>() {'{'}{"\n"}    <span className="oop-code-purple">return</span> <span className="oop-code-green">"sound"</span>;{"\n"}  {'}'}{"\n"}{' }'}{"\n\n"}<span className="oop-code-purple">class</span> <span className="oop-code-blue">Dog</span> <span className="oop-code-purple">extends</span> Animal {'{'}{"\n"}  <span className="oop-code-yellow">speak</span>() {'{'}{"\n"}    <span className="oop-code-purple">return</span> <span className="oop-code-green">"Milo barks"</span>;{"\n"}  {'}'}{"\n"}{' }'}{"\n\n"}<span className="oop-code-comment">new Dog("Milo").speak();</span></code></pre></div>
      </div>
      <p className="oop-example-footnote"><span>NOTE</span> JavaScript classes use prototype-based inheritance under the hood. The course explains both the class syntax and the lookup model.</p>
    </section>
      </div>
    </div>

    <section className="oop-enroll" id="oop-enroll">
      <div className="oop-enroll-copy"><span className="oop-eyebrow"><i /> READY WHEN YOU ARE</span><h2>OOP ko samjho.<br /><em>Phir khud likho.</em></h2><p>JavaScript OOP ke core ideas ko beginner-friendly Hindi lessons aur code examples ke saath padho.</p></div>
      <div className="oop-enroll-card"><span>JAVASCRIPT OOP · BEGINNER</span><div className="oop-enroll-price">₹199<small>one-time</small></div><ul><li><Check size={15} /> 8 focused OOP topics</li><li><Check size={15} /> JavaScript code examples</li><li><Check size={15} /> Mini project practice</li></ul><a href="/mentorship" onClick={() => { try { window.sessionStorage.setItem("codexsheet-checkout-product", "javascript-oop"); } catch { /* Checkout still opens if browser storage is disabled. */ } }} className="oop-button oop-button-primary">Buy the course · ₹199 <ArrowRight size={16} /></a><small className="oop-enroll-note">Pay by UPI, then submit your transaction reference to activate access.</small></div>
    </section>
    <footer className="oop-course-footer"><span><Braces size={15} /> CODEXSHEET LEARN</span><a href="#oop-title">Back to top ↑</a><span>BUILD YOUR MENTAL MODEL.</span></footer>
  </div>;
}
