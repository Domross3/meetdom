# Codex Handoff — Reframe + Dark Redesign

**Author:** prepared by Claude for Dominic Ross. **Executor:** Codex.
**Goal:** Rebuild this site in the dark "agentic engineer" design **and** apply an honest content reframe. Two jobs, one pass — content first, then port the design.

This document is the **single source of truth for intent and copy.** The design system is specified in `design_handoff/README.md`; the content is specified in `design_handoff/designs/assets/site-data.js` (already updated — see §3). Where any older prose in the design README disagrees with this file or with `site-data.js`, **this file and `site-data.js` win.**

---

## 1. What exists in the repo

- **`design_handoff/`** — the hi-fi design handoff (copied in for you).
  - `README.md` — the complete design system: tokens, typography, every screen, the two signature interactions, the theme-toggle Chromium bug + fix. **Read it fully before building.**
  - `designs/Homepage.html` + `designs/pages/*.html` — framework-free, pixel-accurate prototypes. Recreate them as React components; don't ship the HTML.
  - `designs/assets/site.css` — all design tokens (dark + light).
  - `designs/assets/site-data.js` — **the content source of truth** (already reflects the reframe; port it to a typed `data/site.ts`).
  - `designs/assets/headshot.png` — placeholder portrait (user replaces later, same path).
- **`src/`** — the current (old, light) React/Vite/Tailwind/React-Router app. Its `src/data/*.ts` and components are the *previous* design. Treat `site-data.js` as authoritative and **reconcile/replace** the old data + components to match the new design. Keep the build tooling (Vite, Tailwind, Router).
- **`.claude/skills/`** — `grill-me`, `product-brainstorming` (unrelated to this task; leave as-is).

**Target stack:** Vite + React + TypeScript + Tailwind + React Router (already in place). Routes: `/`, `/timeline`, `/projects`, `/projects/:id`, `/disciplines`, `/disciplines/:slug`, `/writing`, `/writing/:id`.

---

## 2. The reframe — voice (read before touching copy)

Dominic wants the site to be **honest and self-branded, not a sales pitch.** Specifics, from him:

- He is **not** positioning as a software engineer — **say so plainly.** He does not claim that title.
- What he *does*: **plays with AI** — building with **agents, MCPs, Claude skills, and multi-agent workflows**, and using AI to develop. Currently **focused on learning these workflows and how to optimize them.**
- **Acknowledge shortcomings.** Humble, first-person, specific. No marketing superlatives, no "AI orchestrator/expert/visionary" grandiosity.
- He also wants to **get more active on the blog** — the writing section should read like someone just starting to publish more.

> **Reconciliation note (important):** the design README's rule "no explicit AI-orchestration *claims*" still holds in spirit — **no grandiosity.** But it is now **superseded** on one point: Dominic *does* want to name his AI-agent work honestly. Resolution: **state the AI-agent/MCP/skills/multi-agent work plainly and humbly** ("I play with…", "I'm learning to optimize…"), never as a boast. Keep the humble, no-emoji, mono-systemy voice everywhere else.

### Exact copy to use

**Homepage hero**
- Eyebrow (unchanged): `University of Michigan · Computer Science & Cognitive Science`
- H1 (keep): `Welcome to my education.` — no per-word emphasis (don't color "my").
- Pitch paragraph — **use this:**
  > I study Computer Science and Cognitive Science at the University of Michigan, with minors in Business, Philosophy, and Entrepreneurship. I'm not trying to convince you I'm a software engineer — I'm not one. What I actually do is play with AI: building with agents, MCPs, Claude skills, and multi-agent workflows, and trying to work out how to make those workflows better. That's where most of my curiosity is right now. This site is an honest record of where I've been and what I'm still figuring out — rough edges included.

**Terminal search — the `ask` answer for the AI/build branch** (`cmd_ask()` in `Homepage.html`). Replace the AI answer text with:
  > Mostly AI agents and the workflows around them — MCPs, Claude skills, multi-agent setups, and using AI to actually build things. I don't claim to be an expert; I'm focused on optimizing how these tools fit together. Aspera and the Resume Tailorer are the clearest examples, and I write about it under writing.

(Keep the terminal's other branches, suggestion chips, and grounded-citation/fallback shape exactly as designed.)

**Identity section meta rows** (`at / studying / into`):
- `at` — University of Michigan
- `studying` — Computer Science & Cognitive Science · minors in Business, Philosophy, Entrepreneurship
- `into` — AI agents, MCPs, Claude skills, multi-agent workflows — and making them work better

**Writing index** (`blog.html`):
- Eyebrow: `Thoughts & notes` · H1: `Writing`
- Lead — **use this:**
  > I'm just getting more serious about writing here — expect notes on AI workflows, things I'm learning (and getting wrong), and the occasional opinion. More coming soon.

---

## 3. Content changes already applied to `site-data.js`

These are **done** in `design_handoff/designs/assets/site-data.js`. Port them faithfully; do **not** re-decide them.

**Selected work / `PROJECTS`:**
- ❌ Removed **Cartwise**.
- ❌ Removed **Modus AI**.
- ✅ Added **Aspera** (`id:'aspera'`) — framed **workflow-first, stack included.** It's the honest centerpiece of the AI-agent story (Claude-powered, three surfaces, built fast at a hackathon with agents in the loop, "rough in places and still in progress"). Repo link only (no live demo); caveat noted.
- Unchanged: **Resume Tailorer** (pinned), **This Website**, **SolStove** (paused).
- Result order after pinned-first sort: Resume Tailorer → Aspera → This Website → SolStove.
- Note: `assets/projects/modus-1.png` is now an orphan; harmless. Aspera has no images yet.

**Timeline / `COURSES` — new summer block:**
- Added a **Spring/Summer 2025** group with two entries (both as course-style rows, per Dominic — "the class was for the internship"):
  - `AALTO — International Strategy` (3 cr, Business) — "Studied how European companies and countries approach international strategy at Aalto University in Finland."
  - `INTERNSHIP — Technical Sales Planning Intern · Toyoda Gosei` (0 cr, Business + CS) — "…building and automating with Excel, SQL, and Power Automate. The Aalto course was the academic credit attached to this experience."
- It sorts **between Winter 2025 and Fall 2025** (newest-first display ⇒ it appears just below Fall 2025). See **§6 open flag** about the year.

**Skills marquee / `SKILLS`:** added `Multi-Agent Workflows`, `AI-Assisted Development`, `Power Automate` to the existing approved list (keeps the scrambled order).

---

## 4. Build checklist (follow `design_handoff/README.md` for all detail)

1. **Port data:** `site-data.js` → typed `data/site.ts` (types for Discipline, Course, Project, Post, Skills + the helpers: `semesters()`, `coursesForDiscipline()`, `countFor()`, `totalCredits()`, etc.). Keep the required-credit map `{ CS:55, CogSci:27, Business:19, Philosophy:15, Entrepreneurship:15, Extracurricular:0 }` and graduation total `120` with the data. Reconcile/replace the old `src/data/*.ts`.
2. **Theme provider:** dark default + light, tokens from `site.css`. **Implement the `no-trans` safeguard** and never transition `color`/`background-color` on theme-dependent elements (see README "Theme System" — there's a real Chromium bug).
3. **Shared chrome:** top bar (`● dominic ross · michigan`, nav `home/timeline/projects/writing`, theme toggle) + footer, as layout components.
4. **Screens (pixel-accurate from prototypes):** Homepage (terminal search, discipline tiles, selected work, song rec, identity), Timeline (the centerpiece), Projects index + detail, Disciplines index + detail, Writing index + Post detail.
5. **Two signature interactions — port carefully:**
   - **Terminal search** (homepage): faux command line = NL search + navigation; grounded answer + source links; fallback-first. Apply the §2 AI-answer copy.
   - **Timeline scroll-progress**: `IntersectionObserver` → active semester; cumulative credit bars per discipline filling toward each requirement; "complete" flips to teal `--accent-2` and may overfill; newest-first, **no order toggle**.
6. **Non-negotiables (from README):** single accent (no per-discipline colors), **full discipline names** everywhere, hairline borders not shadows, mono for systemy text + Geist for content, no emoji, both themes verified for no stuck-stale colors.
7. **Apply the §2 reframe copy** to hero, terminal AI answer, identity rows, and the writing lead.

### Acceptance criteria
- [ ] Selected work shows **Aspera** (not Cartwise/Modus); pinned Resume Tailorer first.
- [ ] Timeline shows the **Spring/Summer 2025** block (International Strategy + Toyoda Gosei) in the right place; per-discipline + total-credit bars still compute correctly (the 0-cr internship adds a row without inflating credits).
- [ ] Hero, terminal AI answer, identity rows, and writing lead use the §2 copy; tone is humble and names the AI-agent work without grandiosity.
- [ ] Dark/light toggle is instant with no invisible text; single accent; full discipline names; newest-first timeline.

---

## 5. Suggested commit/PR
Branch is `claude/sharp-davinci-VoKmG`. Group the work: (1) port data + theme + chrome, (2) homepage + reframe copy, (3) timeline, (4) remaining screens. Don't open a PR unless Dominic asks.

---

## 6. Open flags for Dominic (confirm before/while building)

1. **Summer block year.** You first said "between Fall 2025 and Winter 2026," then "summer." There's no semester between Fall and Winter, so I placed International Strategy + the Toyoda Gosei internship in **Spring/Summer 2025** (the empty summer gap in your timeline). If it should be **Spring/Summer 2026** (i.e., this current summer), it's a one-word change to `year:` on both rows in `site-data.js`.
2. **Internship credits.** Modeled as **0 cr** (honest — it's an internship, with the 3-cr Aalto course as its academic credit). If you'd rather it carry credits, change `credits:` on the `INTERNSHIP` row.
3. **Discontinue = remove.** I read "discontinue Cartwise and Modus" as *remove from the site.* If you meant *keep them but mark paused/archived*, they can be re-added with `status:'paused'` instead.
4. **Skills additions.** I added `Multi-Agent Workflows`, `AI-Assisted Development`, `Power Automate`. Drop any that overreach.
5. **Hero H1.** Kept "Welcome to my education." If you want the headline itself to carry the reframe, say the word.
