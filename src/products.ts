// CodexSheet sells named products and Aditya's own time. This module is the only
// place a price is written down, because the last
// time pricing lived in strings the page said ₹199 while the database still
// refused anything under ₹800 — and the student who paid the advertised price got
// nothing.
//
// Three rules keep this honest:
//   1. Every active price has a matching CHECK on public.mentorship_orders.
//      The row cannot land at any other figure, so the page cannot over-promise.
//   2. `gate` says exactly which view the product opens. Copy may describe more,
//      but only what is in `gate` is locked, and what was already free stays free.
//   3. Retired product ids stay in this list so old payment history and
//      entitlements continue to resolve. Legacy all-access claims remain valid.

import { rupees } from "./mentorship";

export type ProductId = "dsa250" | "interview-research" | "roadmap" | "patterns" | "battle" | "session" | "vibe-coding-session" | "codexsheet-pass" | "javascript-course" | "javascript-oop" | "dbms-course" | "dsa450" | "web-development-roadmap" | "hld-course";

export type CodexSheetProduct = {
  id: ProductId;
  /** The name a student sees on the checkout page and on their receipt. */
  name: string;
  /** The word that goes before the name in a sentence: "one-time", "per session". */
  cadence: string;
  price: number;
  tag: string;
  oneLine: string;
  includes: string[];
  /** The views this product opens. Empty means it buys a service, not a rail. */
  gate: WorkspaceGate[];
  /** A session is bought again for every call; a sheet is bought once and kept. */
  repeatable: boolean;
  /** On the checkout page. The rest of the list is entitlement history, not stock. */
  sold: boolean;
};

/** The views a product can lock. Mirrors WorkspaceView in App.tsx, without the union. */
export type WorkspaceGate = "problems" | "interview-research" | "roadmap" | "patterns" | "arena" | "mentees" | "dsa-voice" | "dsa-course" | "dsa-450" | "hld";

export const codexSheetProducts: CodexSheetProduct[] = [
  {
    id: "hld-course",
    name: "High-Level Design Interview Course",
    cadence: "one payment · lifetime access",
    price: 1000,
    tag: "HLD COURSE",
    oneLine: "An 8-module system design course with animated video-style explainers, an in-browser JavaScript lab, and a 150-prompt research sheet.",
    includes: [
      "Eight guided modules on estimation, storage, services, caching, messaging, reliability, security, and leadership",
      "Animated, narrated-style system walkthroughs with module explanations and diagrams",
      "Runnable JavaScript code editor for system-design building blocks",
      "150 original HLD practice prompts grouped by system and interview skill",
      "Saved module and question progress on this device",
      "One-time ₹1,000 payment with access that does not expire",
    ],
    gate: ["hld"],
    repeatable: false,
    sold: true,
  },
  {
    id: "codexsheet-pass",
    name: "CodexSheet Pass",
    cadence: "one payment · never expires",
    price: 101,
    tag: "FULL ACCESS",
    oneLine: "One ₹101 pass unlocks CodexSheet learning and practice, including the DSA 450 sheet, full Hindi JavaScript DSA course, and Priya’s voice tutor.",
    includes: [
      "Priya’s voice tutor and JavaScript DSA coding workspace",
      "The complete JavaScript DSA course with its Hindi story video and runnable editor",
      "One-time access to all current CodexSheet product rails",
      "The full 450-question pattern-wise DSA sheet",
      "Automatic approval when your payment claim is submitted",
      "A payment email alert is sent to the CodexSheet owner",
      "Refund inside 5 days if it was not worth it",
    ],
    gate: ["dsa-voice", "dsa-course", "problems", "dsa-450", "interview-research", "roadmap", "patterns", "arena", "mentees"],
    repeatable: false,
    sold: true,
  },
  {
    id: "dsa450",
    name: "DSA 450 Pattern Sheet",
    cadence: "free · complete sheet",
    price: 0,
    tag: "DSA 450",
    oneLine: "All 450 classic DSA questions, free and organized by study pattern.",
    includes: [
      "All 450 classic DSA questions with pattern and original topic filters",
      "Independent Todo, In progress, and Solved tracking",
      "Free access to the complete sheet",
      "Practice and save progress in your browser",
    ],
    gate: ["dsa-450"],
    repeatable: false,
    sold: false,
  },
  {
    id: "web-development-roadmap",
    name: "Web Development Roadmap",
    cadence: "one payment · keep forever",
    price: 10,
    tag: "WEB DEV ROADMAP",
    oneLine: "A practical, project-first path from HTML and CSS to React, APIs, Next.js, and a deployed portfolio. Start with the free preview, then unlock the complete plan for ₹10.",
    includes: [
      "Free preview of the first two learning phases",
      "Six more phases covering JavaScript, Git, React, TypeScript, APIs, auth, Next.js, and deployment",
      "A practical project outcome at every stage",
      "One-time ₹10 UPI purchase",
      "Complete roadmap emailed to the address on the payment claim",
    ],
    gate: [],
    repeatable: false,
    sold: true,
  },
  {
    id: "javascript-course",
    name: "JavaScript DSA Course",
    cadence: "one payment · never expires",
    price: 100,
    tag: "JS DSA COURSE",
    oneLine: "A complete Hindi JavaScript DSA course with a story-led video, guided topics, and a runnable code editor.",
    includes: [
      "A complete curriculum from complexity and arrays to trees, graphs, greedy methods, and dynamic programming",
      "Hindi story video introducing the core data structures and algorithms",
      "Step-by-step visual walkthroughs with JavaScript examples",
      "Runnable JavaScript editor with topic starters and saved progress",
      "One-time access that never expires",
    ],
    gate: ["dsa-course"],
    repeatable: false,
    sold: true,
  },
  {
    id: "javascript-oop",
    name: "JavaScript OOP Course",
    cadence: "one payment · daily assignments by email",
    price: 199,
    tag: "JS OOP COURSE",
    oneLine: "Learn JavaScript OOP in Hindi, then keep practicing with one daily assignment email after purchase.",
    includes: [
      "Beginner-friendly Hindi explanations for JavaScript OOP",
      "Eight core topics: objects, classes, constructors, encapsulation, inheritance, polymorphism, prototypes, and composition",
      "A daily JavaScript OOP assignment email after the payment is confirmed",
      "The email goes to the address entered with the payment claim and can be unsubscribed from",
      "One-time ₹199 payment",
    ],
    gate: [],
    repeatable: false,
    sold: true,
  },
  {
    id: "dbms-course",
    name: "DBMS Course + Daily Assignment Workbook",
    cadence: "one payment · keep forever",
    price: 100,
    tag: "DBMS COURSE",
    oneLine: "An original DBMS learning path with concise notes and a printable 30-day daily assignment workbook. The reference YouTube video is free to watch.",
    includes: [
      "Eight modules covering database foundations, ER design, relational algebra, SQL, normalization, transactions, concurrency, indexing, and recovery",
      "Concise notes and design checks for each module",
      "Thirty original daily assignments with a printable completion checklist",
      "Downloadable notes and assignment PDF",
      "A free reference video link supplied by the learner",
      "One-time ₹100 payment",
    ],
    gate: [],
    repeatable: false,
    sold: true,
  },
  {
    id: "dsa250",
    name: "Legacy CodexSheet DSA Sheet",
    cadence: "retired",
    price: 100,
    tag: "RETIRED",
    oneLine: "This product is no longer available. Existing claims remain in the payment history.",
    includes: [
      "All 250 DSA problems with your notes, status, XP and streak saved to your account",
    ],
    gate: ["problems"],
    repeatable: false,
    sold: false,
  },
  {
    id: "interview-research",
    name: "CodexSheet Interview Questions Research",
    cadence: "one payment · never expires",
    price: 100,
    tag: "INTERVIEW RESEARCH",
    oneLine: "Original company-grouped interview practice prompts, with official guide links.",
    includes: [
      "Original CodexSheet prompts for coding, system design, debugging and behavioral practice",
      "Company and question-type filters, plus follow-up prompts",
      "Official company interview-guide links for further preparation",
      "Evaluation guidance explaining what each practice prompt exercises",
      "Clear notice that prompts are not official or reported company questions",
      "Refund inside 5 days of the confirmed payment if it was not worth it",
    ],
    gate: ["interview-research"],
    repeatable: false,
    sold: false,
  },
  {
    id: "roadmap",
    name: "CodexSheet Roadmap",
    cadence: "retired · kept for existing claims",
    price: 159,
    tag: "PLAN",
    oneLine: "The 12-week roadmap board - no longer sold separately; kept for existing claims.",
    includes: [
      "The node-graph board with all 12 weeks, their patterns and their outcomes",
      "The pace counted from the real sheet, so no week promises a number that does not exist",
      "Your target placement season and the gap between plan and practice",
      "Refund inside 5 days of the confirmed payment",
    ],
    gate: ["roadmap"],
    repeatable: false,
    sold: false,
  },
  {
    id: "patterns",
    name: "CodexSheet Pattern Course",
    cadence: "retired · kept for existing claims",
    price: 200,
    tag: "COURSE",
    oneLine: "Sixteen patterns as spoken lesson films - no longer sold separately; kept for existing claims.",
    includes: [
      "All 16 pattern films: the mechanism runs on screen while the captions read themselves",
      "Narration in eight Indian languages, with the skeleton line spoken as it highlights",
      "The .pptx deck per pattern — speaker notes and the assignment set already inside it",
      "The 4-question pattern test on every card",
      "Refund inside 5 days of the confirmed payment",
    ],
    gate: ["patterns"],
    repeatable: false,
    sold: false,
  },
  {
    id: "battle",
    name: "CodexSheet Battle",
    cadence: "one payment · never expires",
    price: 200,
    tag: "AI DUEL",
    oneLine: "Play the 45-minute JavaScript battle against AI and unlock every battle level for ₹200.",
    includes: [
      "JavaScript-only battle challenges with hidden tests",
      "The full 100-level progression",
      "Character selection, wins, streaks and battle XP",
      "AI opponent solutions and post-match review",
    ],
    gate: ["arena"],
    repeatable: false,
    sold: false,
  },
  {
    id: "session",
    name: "CodexSheet Mentor Session",
    cadence: "per session · buy as many as you need",
    price: 100,
    tag: "1:1",
    oneLine: "Book a 45-minute 1:1 with Aditya on Topmate — pick your slot, pay there.",
    includes: [
      "Pick your slot on Topmate — payment is handled there, not on CodexSheet",
      "He reads your code line by line on the judged submission, not on a slide",
      "A written note after the call: what broke, what to fix this week",
      "The Meet link arrives from Topmate once you book",
    ],
    gate: ["mentees"],
    repeatable: true,
    sold: false,
  },
  {
    id: "vibe-coding-session",
    name: "Vibe Coding Session",
    cadence: "per session · 60 minutes",
    price: 199,
    tag: "VIBE CODING",
    oneLine: "Build a working first version of your idea with Aditya in a live Google Meet session.",
    includes: [
      "A 60-minute one-to-one build session with Aditya",
      "Choose a preferred date and time in IST; Aditya confirms the slot",
      "Work through the six Vibe Coding topic areas using your project idea",
      "Pay with the existing Paytm QR and submit your UTR",
      "Google Meet details are sent after the slot is confirmed",
    ],
    gate: ["mentees"],
    repeatable: true,
    sold: false,
  },
];

/** What a student can actually buy today, in the order the checkout shows it. */
export const soldProducts = codexSheetProducts.filter((product) => product.sold);

/** The current research product shown in the catalog and its lock card. */
export const interviewResearch = productById("interview-research")!;

export function productById(id: string): CodexSheetProduct | undefined {
  return codexSheetProducts.find((product) => product.id === id);
}

/** The rails a product opens, said the way a student would say it. */
export const gateLabels: Record<WorkspaceGate, string> = {
  hld: "the High-Level Design course, JavaScript lab, and 150-question practice sheet on /roadmap/hld",
  "dsa-voice": "DSA Voice Practice with Priya and the JavaScript IDE on /learn/dsa/voice",
  "dsa-course": "the full JavaScript DSA course on /learn/dsa",
  "dsa-450": "the free 450-question DSA pattern sheet on /dsa-450/practice",
  problems: "the 250-problem sheet on /problems",
  "interview-research": "Interview Questions Research on /interviews",
  roadmap: "the 12-week board on /roadmap",
  patterns: "the 16 films and PPT decks on /patterns",
  arena: "CodexSheet Battle on /battle",
  mentees: "your chat lane and 1:1 Meet slot on /mentees",
};

/** What buying this product opens, or the delivery promise when it buys a service. */
export function railLabel(product: CodexSheetProduct): string {
  if (product.id === "web-development-roadmap") return "the complete roadmap, unlocked on your account and emailed after purchase";
  if (!product.gate.length) return "the delivery Aditya sends you";
  return product.gate.map((gate) => gateLabels[gate]).join(", ");
}

export function productPrice(id: ProductId): number {
  return productById(id)?.price ?? 0;
}

/** The figure a claim must carry for this plan, or null when the plan is unknown. */
export function expectedAmount(id: string): number | null {
  return productById(id)?.price ?? null;
}

export function productLabel(id: ProductId): string {
  const product = productById(id);
  return product ? `${product.name} · ${rupees(product.price)}` : "";
}

/**
 * Plans the ledger still carries from earlier prices. They are not sold here and
 * they are not deleted: an old confirmed claim must keep opening what it bought,
 * so the migration leaves them legal on the table.
 */
export const legacyPlans: Record<string, string> = {
  family: "the old pay-what-you-can Sheet Pass (₹10–₹800), which opened every rail",
  "one-to-one": "₹19",
  "ltm-3-months": "₹100",
  "ltm-6-months": "₹499",
};

/** Everything a first-time buyer can get in one sitting, for the checkout page. */
export const catalogueTotal = soldProducts.reduce((sum, product) => sum + product.price, 0);
