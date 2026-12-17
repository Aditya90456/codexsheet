# 🚀 CodexSheet

> **A pattern-based DSA roadmap to help you prepare smarter for coding interviews.**

[CodexSheet](https://codexsheet.vercel.app/) is a curated **Data Structures & Algorithms (DSA) sheet** designed for students and developers preparing for coding interviews, placements, and top tech companies.

Instead of solving hundreds of random problems, CodexSheet focuses on **patterns, concepts, and progressive problem-solving**.

## 🌟 Why CodexSheet?

Preparing for DSA can feel overwhelming.

There are thousands of problems across platforms, but the real challenge is knowing:

* What should I solve first?
* Which problems are actually important?
* What pattern does this problem use?
* How do I recognize the same pattern in a new problem?
* When should I move to the next topic?

**CodexSheet is built to solve that problem.**

### 🎯 Learn Patterns → Solve Problems → Crack Interviews

---

## 🧠 What You'll Find

CodexSheet organizes DSA preparation around important interview patterns and topics.

### 📚 Core Topics

* Arrays
* Strings
* Hashing
* Two Pointers
* Sliding Window
* Binary Search
* Linked Lists
* Stack & Queue
* Recursion
* Backtracking
* Trees
* Binary Search Trees
* Heaps
* Graphs
* Dynamic Programming
* Greedy Algorithms
* Tries
* Bit Manipulation

And more topics will be added continuously.

---

## ⚡ Pattern-Based Learning

The goal isn't to memorize solutions.

It's to learn how to **identify patterns**.

For example:

```text
Problem
   ↓
Understand Constraints
   ↓
Identify Pattern
   ↓
Choose Data Structure
   ↓
Build Approach
   ↓
Code
   ↓
Analyze Complexity
```

Once you understand the underlying pattern, solving new problems becomes much easier.

---

## 🎓 Who Is CodexSheet For?

CodexSheet is useful for:

* 👨‍💻 College students
* 🎓 Placement preparation
* 💼 Software engineering interviews
* 🚀 Developers switching jobs
* 🧑‍💻 Competitive programmers
* 📖 Anyone starting DSA

Whether you're starting from scratch or revising before an interview, CodexSheet can be used as a structured roadmap.

---

## 🛠️ Features

### Gemini problem help

The Deva editor's **AI help** panel and other DSA tutor surfaces use the tutor API and Google Gemini. For DSA tutor and Guru requests, the API retrieves up to four relevant passages from CodexSheet's local DSA reference corpus and adds them as context; the tutor cites a passage title when it uses one. Retrieval uses local BM25-style keyword ranking and needs no vector database or additional secret. Add or revise passages in `runner/dsa_retrieval.py`. Configure the server-side `GEMINI_API_KEY` in Vercel (never expose it with a `VITE_` prefix), then redeploy. Gemini interactions are sent with `store: false`.

### AI code review

The **Code Review** page sends pasted code to the server-side `/api/code-review` function, which reviews it with the OpenAI Responses API and returns structured findings. The code is not executed. Configure `OPENAI_API_KEY` in the server environment; optionally set `OPENAI_CODE_REVIEW_MODEL` to a model available to your account. The API request uses `store: false`, limits input to 15,000 characters, and never exposes the key in the browser.

### Resume builder

The **Resume builder** lets you add contact details, a profile, experience, education, projects, and skills with a live resume preview. Drafts are saved only in the browser's local storage on the current device. Use **Print / Save PDF** to export; CodexSheet does not upload resume details.

### CodexSheet Battle

CodexSheet Battle is ₹200. Sign in or create an account to play: choose a character from Dhurandhar, Rohit Shetty's Cop Universe, YRF Spy Universe, or Marvel, then take on Byte in a 45-minute JavaScript code duel. A GSAP matchup reveal—such as Hamza vs Tiger—preloads the coding arena, and Byte gets a different random rival for each match. Byte displays original Hindi dialogue and can speak it with the browser's Hindi text-to-speech voice; voice playback can be muted. The unofficial fan character picker uses locally bundled CC0 Open Peeps cartoon avatars, not film artwork; characters are cosmetic and do not affect challenge difficulty or scoring. Byte generates a solution with the configured Gemini service and runs it in the browser sandbox. Win to advance through 100 levels; question difficulty unlocks from Easy to Medium to Hard, while Byte's target time gets shorter each level. Rematches pick a different question from the current level. Company tags are community-reported signals, not official hiring guarantees; see the [company-tag dataset](https://github.com/snehasishroy/leetcode-companywise-interview-questions). Drafts, character selection, wins, levels, streaks, and XP are saved locally in the browser.

The Battle area also includes a **Student Tournament**: pick a character and play nine JavaScript coding rounds against AI opponents named after IPL teams. Each round is server-judged against hidden test cases. After submitting, compare your solution with the AI's solution and study its approach. Team names are used as playful labels only; CodexSheet is not affiliated with the IPL or the teams. Configure the server-only `GEMINI_API_KEY` and code-execution service as described in [runner setup](./runner/README.md); the tournament does not use Supabase or require students to sign in.

### DSA 250 Problem Library

The 250-question sheet sourced from the [NeetCode LeetCode index](https://github.com/neetcode-gh/leetcode) is free. Filter by topic, pattern, difficulty, progress status, or community-reported company tags. Company tags are community signals, not official hiring guarantees; see the [tag dataset](https://github.com/snehasishroy/leetcode-companywise-interview-questions). Update Todo / In progress / Solved, save personal or AI-generated revision notes, and continue a selected question in the JavaScript code editor. The progress dashboard also launches timed, JavaScript-only DSA pattern mock tests. Existing progress and notes remain attached to each problem.

### Personal DSA roadmap

Add a LinkedIn profile URL, choose your DSA starting point and weekly study time, and generate a student roadmap with adjusted milestones. The LinkedIn URL is a reference link only: CodexSheet does not fetch or analyze LinkedIn profile data, and the URL and diagnostic answers are not saved. Roadmap milestone progress is saved locally in the browser.

### Interview Questions Research

CodexSheet's Interview Questions Research page groups sourced interview question themes and round formats, labels first-party material separately from candidate reports, and links to the source behind each item. Candidate reports are not guarantees of future interview questions; confirm current role-specific details with the recruiter. Interview research costs ₹100; the DSA library remains free.

### 📋 Curated DSA Sheet

A structured collection of important coding problems.

### 🧩 Pattern-Based Preparation

Problems are organized around common DSA patterns.

### 📈 Progressive Difficulty

Build your skills gradually instead of jumping directly into hard problems.

### 👥 Community

Learn, discuss, and share your preparation journey with other developers.

### 📝 Notes

Keep your own notes while solving problems and revising concepts.

---

## 🚀 Getting Started

Visit:

**https://codexsheet.vercel.app/**

Start with the fundamentals and work your way through the patterns.

Don't try to finish everything in one day.

Consistency > Speed.

---

## 💡 Recommended Strategy

A simple preparation strategy:

```text
1. Learn the concept
        ↓
2. Understand the pattern
        ↓
3. Solve an easy problem
        ↓
4. Solve medium problems
        ↓
5. Attempt without looking at the solution
        ↓
6. Review your mistakes
        ↓
7. Revise the pattern
```

### 🔥 Remember

> Don't memorize the solution.
> Understand why the solution works.

---

## 🗺️ Roadmap

CodexSheet is actively evolving.

Planned improvements include:

* [ ] More DSA patterns
* [ ] More curated problems
* [ ] Progress tracking
* [ ] User profiles
* [ ] Streaks & achievements
* [ ] Personalized DSA roadmap
* [ ] More community features
* [ ] Detailed interview preparation tracks

---

## 🤝 Contributing

Found a problem, typo, or improvement?

Contributions are welcome.

You can contribute by:

1. Forking the repository
2. Creating a new branch
3. Making your changes
4. Creating a Pull Request

Every contribution can help make DSA preparation easier for someone else.

---

## ⭐ Support CodexSheet

If CodexSheet helps you with your DSA preparation:

⭐ Star the project
📢 Share it with your friends
💬 Give feedback
🤝 Contribute to the project

Every bit of support helps.

---

## 👨‍💻 Built For Developers

CodexSheet is built with one simple idea:

> **You don't need to solve everything. You need to solve the right problems and understand the patterns.**

Start your DSA journey today.

### 🚀 [Start with CodexSheet](https://codexsheet.vercel.app/)

---

## 📄 License

This project is currently under development.

See the repository license for details.
