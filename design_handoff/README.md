# Handoff: Dominic Ross — Personal Website

## Overview
A personal portfolio/education site for Dominic Ross (University of Michigan, CS & Cognitive Science). It turns an academic record into something explorable: a homepage with a terminal-style natural-language search, a scroll-driven coursework **timeline** with live per-discipline degree-progress bars, six **discipline** deep-dives, a **projects** showcase with detail pages, and a **writing** section. Dark/light themes throughout.

The aesthetic is "agentic engineer" expressed through *design choices only* — a dark technical canvas, hairline panels, a mono/sans pairing, a single blue/teal accent, and a command-line search. There are **no explicit "AI orchestrator" claims** anywhere in the copy; the technical confidence is communicated visually, not stated. Keep it that way.

---

## About the Design Files
The files in `designs/` are **design references created in HTML/CSS/vanilla JS** — working prototypes that show the intended look, content, and behavior. They are **not** meant to be shipped as-is.

**Your task:** recreate these designs in the target codebase's environment. The original source app is **Vite + React + TypeScript + Tailwind + React Router** (an uploaded project called `Website2`), and the natural move is to re-implement these prototypes as React components/routes there, using its existing patterns. If you are starting fresh, React + Vite + React Router is the recommended stack (it mirrors the data model below cleanly). Either way: lift the **exact** colors, spacing, typography, copy, and interaction logic from the prototypes — they are high-fidelity — but express them through real components, not by copy-pasting the HTML.

The prototypes are intentionally framework-free so they render anywhere. The one piece worth porting almost verbatim is `designs/assets/site-data.js` — it is the single source of truth for all content (courses, projects, posts, disciplines) plus helper methods. Convert it to a typed module (`data/site.ts`) and import it everywhere.

---

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, motion, and copy are all decided. Recreate the UI pixel-accurately using the codebase's libraries. Do not re-style or "improve" — match the prototypes. The only deliberately unfinished asset is `assets/headshot.png`, a generated placeholder portrait the user will replace with a real photo at the same path.

---

## Design Language (read first — applies to every screen)

This project is governed by the **Dominic Ross "Reference Portal" Design System**, but adapted to a **dark-first** technical surface. The non-negotiable rules:

- **Single accent, no rainbow.** One blue accent and one teal "success/complete" accent. Disciplines are **never** color-coded individually — they all use the same accent. (This was an explicit user correction; do not reintroduce per-discipline colors.)
- **Full names always.** "Computer Science" and "Cognitive Science" — never "CS"/"CogSci" abbreviations in UI labels.
- **Hairline borders, no shadows for separation.** Depth comes from 1px borders + surface color, not drop shadows. (A soft accent `glow` is used sparingly on focus/active dots and primary buttons only.)
- **Mono for systemy text** (labels, codes, metadata, the terminal), **Geist sans for content.**
- **No emoji. No marketing superlatives. No explicit AI-orchestration claims.** Voice is first-person, humble, specific ("Welcome to my education", "Classes I took that count for nothing").
- **Theme swaps must be instant and clean.** See "Theme System" — there is a specific Chromium bug to avoid.

---

## Design Tokens

All tokens live in `designs/assets/site.css` as CSS custom properties on `:root` (dark) and `[data-theme="light"]`. Port these to your theme system (Tailwind config, CSS vars, etc.).

### Color — Dark (default)
| Token | Value | Use |
|---|---|---|
| `--bg` | `#07080c` | Page canvas |
| `--bg-2` | `#0c0e15` | Cards, panels |
| `--bg-3` | `#11131d` | Insets, inputs |
| `--line` | `rgba(255,255,255,0.07)` | Hairline borders |
| `--line-2` | `rgba(255,255,255,0.13)` | Stronger borders |
| `--text` | `#e9ebf2` | Primary text |
| `--muted` | `#8a90a3` | Secondary text |
| `--faint` | `#555a6c` | Tertiary/labels |
| `--accent` | `#5b8cff` | The one accent (links, fills, primary btn) |
| `--accent-2` | `#2ee6c5` | "Complete/success" accent (teal) |
| `--accent-soft` | `rgba(91,140,255,0.14)` | Accent tint backgrounds |
| `--glow` | `0 0 36px rgba(91,140,255,0.20)` | Sparingly: focus dots, primary btn |

### Color — Light (`[data-theme="light"]`)
| Token | Value |
|---|---|
| `--bg` | `#f3f5fa` |
| `--bg-2` | `#ffffff` |
| `--bg-3` | `#eef1f8` |
| `--line` | `rgba(12,16,28,0.09)` |
| `--line-2` | `rgba(12,16,28,0.16)` |
| `--text` | `#0e1018` |
| `--muted` | `#5a6175` |
| `--faint` | `#9aa0b2` |
| `--accent` | `#3b6ef0` |
| `--accent-2` | `#0fb89a` |
| `--accent-soft` | `rgba(59,110,240,0.10)` |

> Note: the design-system stylesheet at the repo root also defines `--cs/--cog/--biz/--phi/--ent/--ext` discipline colors, but in the **final** design these are all aliased to `--accent`. Do not use distinct discipline hues.

### Typography
- **Geist** (sans) — all content, headings, UI. Weights: 300, 400, 500, 600, 700, 800.
- **Geist Mono** — labels, course codes, metadata, the terminal, stat readouts. Weights: 400, 500, 600.
- Loaded via Google Fonts in `site.css` (`@import`). Self-host `.woff2` if you want no Google dependency.
- Scale (clamped, responsive): hero `clamp(42px,5.6vw,74px)` / page H1 `clamp(36px,5vw,60px)` / section H2 ~30–34px / card title 18–24px / body 14–17px / mono labels 10.5–13px.
- Letter-spacing: tight on display (`-.02em` to `-.035em`); wide on uppercase mono eyebrows (`.12em`).
- `text-wrap: pretty` on long copy where supported.

### Spacing, Radius, Motion
- Spacing: 4px base. Cards `p-5/p-6` (20/24px). Section rhythm ~60px (`section.block { padding: 60px 0 }`).
- Page width: `--wrap` 1100px standard, `--wrap-wide` 1240px for grid pages. Gutters 28px.
- Radius: `--r` 14px (cards), 10–12px (buttons/inputs/panels), `999px` (pills/chips/dots), 16–18px (hero panels).
- Motion: short, functional, <450ms. Easing `cubic-bezier(.4,0,.2,1)`. Hover = border/color shifts and 2–3px translate on cards; **no** scale bounces. Respect `prefers-reduced-motion` (the prototypes disable animation under it).

---

## Theme System (important — there is a bug to avoid)

Theme is set via `document.documentElement.setAttribute('data-theme', 'dark'|'light')`, persisted to `localStorage['v2-theme']`. The shared `Site.initTheme()` / `Site.mountChrome()` in `site-data.js` wires the toggle button.

**Critical Chromium bug:** if you put a CSS `transition` on a property whose value is a theme-dependent `var()` (e.g. `transition: background-color .3s` or `transition: all .2s` on `color`), Chromium can leave the property **stuck on the stale (pre-toggle) value** after a theme switch — producing invisible text/buttons in the new theme. Two-part fix used throughout, replicate it:
1. **Never transition `color`/`background-color` on theme-dependent elements.** Transition only `border-color`, `filter`, `transform`, `opacity`. The `<body>` transitions nothing theme-dependent.
2. **Belt-and-suspenders:** on every theme switch, add a `.no-trans` class (`* { transition: none !important }`) to `<html>` for one frame, then remove it via double-`requestAnimationFrame`. This guarantees no property can get stuck mid-fade. (Implemented in `Site.initTheme`'s `set()`.)

---

## Shared Chrome (every page)

Injected by `Site.mountChrome(activePage)`:
- **Top bar** (`.bar`): sticky, blurred, hairline bottom border. Left: brand lockup `● dominic ross · michigan` (mono, the `●` is an `--accent-2` dot with a slow blink). Right: nav (`home` · `timeline` · `projects` · `writing`) with the active item marked `aria-current="page"` (gets `--accent-soft` background), plus a pill **theme toggle** (`◐ dark` / `○ light`).
- **Footer** (`footer.site`): hairline top border, mono. A row of nav links (home/timeline/projects/writing/email/linkedin) + signature `Dominic Ross · University of Michigan · EECS`.

---

## Screens / Views

### 1. Homepage (`designs/Homepage.html`)
**Purpose:** front door; orient the visitor and let them search or browse.

**Layout:** centered, max 1180px. Faint fixed grid background (radial-masked at top). Sections stacked with hairline dividers, each tagged with a mono section label (`01 explore by discipline ——— N disciplines · M courses`).

**Hero** — two-column grid (`0.92fr / 1.08fr`), ~70px top padding:
- **Left:** mono eyebrow `University of Michigan · CS & Cognitive Science`; H1 **"Welcome to my education."** (the word "my" must be the **same color/weight as the rest** — an earlier version highlighted it blue; the user rejected that. No emphasis on "my."); a one-paragraph pitch in `--muted` (the "top 10 in all five… probably less a flex than an explanation for why I haven't graduated yet" line); two buttons — primary `View full timeline →` (→ `pages/timeline.html`) and ghost `Explore disciplines ↓`.
- **Right:** the **terminal search panel** (see Interactions). Below it, a 4-cell mono **stat strip** (`majors 02 · minors 03 · disciplines 06 · courses {N}` — last value pulled live from data).
- **Below hero:** a **skills marquee** — a horizontally auto-scrolling mono strip, label `skills //`, pausing on hover. Contents are a fixed, user-approved list (see Assets/Content). It is *not* a "tech stack" framing.

**Discipline tiles** (`#disciplines`): 3-col grid of 6 tiles. Each: hairline card with a 3px **accent** left edge and a soft accent corner glow on hover (translateY -3px). Top row: `{N} courses` pill + `→`. Title (full discipline name) + one-line description. A thin **progress bar** with a caption + percent — this shows **completion toward the discipline's requirement** (see Timeline for the exact numbers/logic). Links to `pages/discipline.html?slug=…`.

**Selected work** (`#work`): vertical list of project rows (`.deploy`), each a link to `pages/project.html?id=…`. Row = status dot (`live` teal glow / `paused` amber) + name + tagline + right-aligned mono tag chips.

**Song rec** (`#song`): a two-column module. Left: heading "Want a song rec?" + "You get three. No re-rolls." Right: a panel with 3 token pips, a `hit me →` button that reveals a Spotify link (green `#1DB954` button) and decrements; after 3 picks it locks with "that's all you get. make it count." Tracks previous picks. (Song list in data.)

**Identity** (`#identity`): 2-col. Left: framed headshot (4:5) with corner-bracket overlay and a `DR` placeholder fallback (`onerror` hides the img). Right: name, mono meta rows (at / studying / into), email + LinkedIn ghost buttons.

### 2. Timeline (`designs/pages/timeline.html`) — the centerpiece
**Purpose:** browse all coursework chronologically and watch degree progress accumulate.

**Layout:** stat strip on top, then a 2-col layout — **sticky left rail** (270px) + the **spine** (course list).

**Top stat strip** (no header text — the user explicitly removed a "corny" header; the numbers speak): 4 mono cells — `courses {total} · credits {total} · disciplines 06 · span 2022→26`.

**Left rail (sticky, scrollable):**
- **"Now reading"** — the semester currently in view.
- **"Progress as you scroll"** — a **Total credits** bar (`{earned}/120 cr`, the graduation target) plus **six per-discipline bars**. Each discipline bar fills toward its **required credits per degree**, NOT toward total earned: **Computer Science /55, Cognitive Science /27, Business /19, Philosophy /15, Entrepreneurship /15, Extracurricular /(no requirement → fills toward its own all-time total)**. A bar that meets/exceeds its requirement flips to the teal `--accent-2` "complete" state and may overfill (e.g. `40/27`). Labels are full names on one line — don't let them truncate.
- The six discipline rows **double as the filter**: clicking one isolates that track (dims non-matching courses in the spine, `opacity .24`); an "◇ all disciplines" chip resets.
- **"Jump to semester"** — a list of semester links; clicking scrolls to that semester; the active one is highlighted.

**Spine (course list):** **newest semester first** (Winter 2026 at top, descending to Fall 2022 — the user does not want oldest-first; there is **no order toggle**). Each semester = a header (`{Season} {Year}` + `N courses · M credits`) with a node dot on the spine (active semester's dot + title turn accent). Each course = mono code (left) + name + `{credits} cr` + a `--muted` note + discipline chips. Courses flagged `long` are expandable ("+ read more" → reveals `longtxt` in an accent-bordered inset).

### 3. Projects index (`designs/pages/projects.html`)
**Purpose:** showcase work. Standard page header (eyebrow / H1 "Selected Work" / lead). One **pinned feature card** (the `pinned:true` project — Resume Tailorer) rendered large with a split layout (story left, stack/links right). Then a 2-col grid of the remaining projects as `.pcard`s (status dot, title, tagline, tag chips, footer with discipline names + `view →`). All link to `project.html?id=…`.

### 4. Project detail (`designs/pages/project.html?id=…`)
**Purpose:** tell one project's story. Reads `?id=` param. Layout: breadcrumb → header (status dot + started date, H1 title, tagline, discipline chips, action buttons `Live demo ↗` / `Repository ↗` when present) → 2-col body: **prose** (optional image gallery with captions, lead description, "How it works" details, optional caveats, prev/next nav) + **sticky sidebar** panels (Details / Stack chips / Resources links). Sets `document.title`.

### 5. Discipline (`designs/pages/discipline.html` and `?slug=…`)
**Purpose:** index of all six, or one discipline's deep-dive.
- **No slug:** page header + a 3-col grid of discipline tiles (`{N} courses`, name, description, `open →`).
- **With slug:** breadcrumb → big header with a faint oversized count **watermark**, an accent rule, title, description, and a stat line (`courses · credits · related projects`). A **discipline switcher** (pill row, full names, single accent, current = filled). Then a 2-col grid of **course cards** (mono code + semester + credits, name, note) with an accent left edge. Then, if any, a **"related work"** grid linking to projects that share the discipline.

### 6. Writing index (`designs/pages/blog.html`)
**Purpose:** list posts. Page header (eyebrow "Thoughts & notes" / H1 "Writing"). Posts as full-width rows (`date | content | →`), pinned first then newest. Video posts show a thumbnail with a ▶ overlay under the date. Hover slides the row right and accents the title.

### 7. Post detail (`designs/pages/post.html?id=…`)
**Purpose:** read one post. Centered 720px article column. Breadcrumb → header (date · tags, H1, optional subtitle, tag chips) → optional **16:9 video embed** (YouTube iframe) → prose rendered from a typed block array (`paragraph` / `blockquote` / `pullquote`). The two real posts: **"Try this if you use LLMs"** (text, pinned) and **"Anthropic"** (a YouTube presentation embed). Sets `document.title`.

---

## Interactions & Behavior

### Terminal search (Homepage hero) — the signature interaction
A faux command line that is **both** a natural-language search **and** site navigation. Implemented in `Homepage.html`'s inline script; port it as a self-contained component.
- An intro prints on load (mono dim hint lines + a row of clickable suggestion chips).
- The input accepts free text. On Enter, the line is **echoed** with a `search~$` prompt, then routed:
  - **Commands:** `help`/`?`, `disciplines`/`classes`, `projects`/`work`, `song`/`music`, `contact`/`email`, `timeline` (navigates to the timeline page after a short delay), `theme` (toggles), `clear`/`cls`.
  - `disciplines` and `projects` print clickable lists that **link into** `pages/discipline.html?slug=…` / `pages/project.html?id=…`.
  - **Anything else** is treated as a **question** → `cmd_ask()` keyword-matches (ai/build, business/finance, mind/cognition) and prints an `[ answer ]` block with a short synthesized response + source links to the relevant section/page. Has a graceful fallback.
- A blinking block caret sits after the input. The body auto-scrolls. Clicking anywhere in the panel refocuses the input.
- This is **suggestive, not literal** — it reads as "a technical person made this," with zero copy claiming AI orchestration. In a real build, the keyword matcher is a stand-in; it can later be swapped for a real retrieval/LLM call, but the **fallback-first, grounded-citation** shape should stay.

### Timeline scroll progress — the other signature interaction
As the user scrolls, an `IntersectionObserver` tracks which semester is in view (`activeIndex`). Because the list is **newest-first**, the cumulative totals "as of the semester you're reading" = that semester **plus every older one below it** (`semNodes.slice(activeIndex)`). On each change, `updateProgress()` recomputes: total earned credits (→ `/120` bar) and per-discipline earned credits (→ each discipline's `/required` bar), updates the "now reading" label, and highlights the active semester + jump link. At the top (now), bars are full/overfilled; scrolling back in time recedes them to their historical values. Port this logic faithfully — it's the feature the user cares most about.

### Other behaviors
- **Theme toggle:** see Theme System. Persists to `localStorage`.
- **Song rec:** max 3 picks, no repeats until exhausted, then locks. Spotify links open in a new tab.
- **Expandable courses:** click toggles `.open`; label flips "+ read more" ↔ "– show less".
- **Discipline filter (timeline):** click a rail discipline row to dim non-matching courses; "all" resets.
- **Hover:** cards translateY(-2/-3px) + border→accent; rows slide right; nav/links color-shift. No scale.
- **Responsive:** rail/2-col layouts collapse to single column (~820–900px); tile grids 3→2→1; nav hides secondary links on small screens. Mobile hit targets ≥44px.

---

## State Management
Mostly local/ephemeral — convert to component state/hooks:
- `theme` → `localStorage['v2-theme']`, applied to `<html data-theme>`. Global.
- **Terminal:** output buffer (list of printed lines), command history (↑/↓ optional), input value.
- **Timeline:** `activeIndex` (from IntersectionObserver), `filter` (active discipline | "all"). Derived: per-discipline cumulative credits as of `activeIndex`.
- **Song rec:** `history[]` of picked songs (cap 3).
- **Project/Post/Discipline detail:** the `?id=`/`?slug=` URL param → looked up in data. In React Router, use route params (`/projects/:id`, `/disciplines/:slug`, `/writing/:id`) instead of query strings.
- No server state or auth. All content is static, from the data module.

---

## Data Model (`designs/assets/site-data.js` — port to typed module)
Single source of truth. Exposes `window.Site` with:
- **`DISCIPLINES`** — `{ slug, key, label, cssvar(→ all `--accent`), kind, desc, progress, progressLabel }`. Six entries.
- **`COURSES`** — `{ code, name, disc[], sem, year, credits, note, long? }`. ~47 entries spanning Fall 2022 → Winter 2026. `disc` holds discipline `key`s (`CS`, `CogSci`, `Business`, `Philosophy`, `Entrepreneurship`, `Extracurricular`).
- **`PROJECTS`** — `{ id, title, status('active'|'paused'), start('YYYY-MM'), tagline, disc[], tags[], description, details?, link?, repo?, images?[{src,caption}], resources?[{label,url}], pinned?, linkCaveats? }`. Five: Modus AI, Resume Tailorer (pinned), Cartwise, This Website, SolStove.
- **`POSTS`** — `{ id, title, date, tags[], preview?/subtitle?, content?[blocks], videoUrl?, thumbnail?, pinned? }`. Blocks: `{type:'paragraph'|'blockquote'|'pullquote', text}`.
- **`SKILLS`** — the approved marquee list (see Assets).
- **Helpers:** `countFor(key)`, `coursesForDiscipline(key)`, `projectsForDiscipline(key)`, `totalCourses()`, `totalCredits()`, `semesters(order)` (groups+sorts), `disc/discBySlug`, `project/post`, `discChips()`, `esc()`, `param()`, `fmtDate/fmtMonth`, plus `mountChrome()`/`initTheme()` for shared chrome.

**Required-credit targets** (used by timeline bars; currently a literal map in `timeline.html` — keep it with the data when porting): `{ CS:55, CogSci:27, Business:19, Philosophy:15, Entrepreneurship:15, Extracurricular:0 }`. Graduation total: **120**.

---

## Assets
- **`designs/assets/headshot.png`** — generated placeholder portrait (`DR` monogram). The user replaces this with a real photo at the same path. All pages reference it with an `onerror` fallback.
- **`designs/assets/projects/`** — real project screenshots: `modus-1.png`, `solstove-1..4.png`. Used in project detail galleries.
- **Fonts:** Geist + Geist Mono via Google Fonts (`@import` in `site.css`).
- **No icon library** — the design uses Unicode glyphs (`→ ↗ ↓ ● ◐ ○ ◇ ♫ ▶`) and text labels. If you add icons later, use outline/1.5-stroke (Lucide/Heroicons) at `--muted`→`--accent`, never filled/colored.
- **Skills marquee list (user-approved, keep this order — deliberately scrambled):** `C++`, `SQL`, `Data Structures & Algorithms`, `Database Management Systems`, `Computer Organization`, `Claude Skills`, `Claude Design`, `Claude MCPs`, `Codex`, `Project Management`, `Leadership`, `Entrepreneurship`, `Artificial Intelligence`, `Automation`, `Consulting`. (Confirm against `Site.SKILLS` in the data file; if they differ, the data file wins — it's the source the user last approved.)

---

## Files (in this bundle)
```
designs/
├── Homepage.html              # Homepage (terminal search, tiles, work, song, identity)
├── assets/
│   ├── site.css               # All design tokens + shared chrome/component styles
│   ├── site-data.js           # Single source of truth: data + helpers + chrome mount
│   ├── headshot.png           # Placeholder portrait (user replaces)
│   └── projects/              # modus-1.png, solstove-1..4.png
└── pages/
    ├── timeline.html          # Scroll-progress coursework timeline (the centerpiece)
    ├── projects.html          # Projects index (pinned feature + grid)
    ├── project.html           # Project detail (?id=)
    ├── discipline.html        # Discipline index + detail (?slug=)
    ├── blog.html              # Writing index
    └── post.html              # Post detail (?id=)
```

Open any file directly in a browser to see the intended result, or serve the `designs/` folder. Start with `Homepage.html`.

---

## Implementation checklist
1. Stand up routes: `/` (home), `/timeline`, `/projects`, `/projects/:id`, `/disciplines`, `/disciplines/:slug`, `/writing`, `/writing/:id`.
2. Port `site-data.js` → typed `data/site.ts` (the `Website2` upload already has `data/courses.ts`, `projects.ts`, `posts.ts` you can reconcile against).
3. Build a theme provider implementing the **no-trans** safeguard; tokens from `site.css`.
4. Build shared chrome (top bar + footer) as layout components.
5. Recreate each screen pixel-accurately; lift values from the prototypes.
6. Port the two signature interactions (terminal search; timeline scroll-progress) carefully.
7. Verify both themes have no stuck-stale colors, full discipline names everywhere, single-accent (no rainbow), newest-first timeline with required-credit bars.
