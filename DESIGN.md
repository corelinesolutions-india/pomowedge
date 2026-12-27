# Pomowedge — DESIGN.md

## 1. Subject, Audience, Job
- **Subject:** Pomowedge (`https://pomowedge.vercel.app`) is a 100% browser-side visual Pomodoro and focus timer modeled after a Braun / Time-Timer desktop focus instrument.
- **Audience:** Worldwide students, remote workers, developers, writers, exam-prep learners, and ADHD/visual-time users on desktop or mobile who want an immediate, zero-login visual countdown with optional procedural ambient sound and an inline task queue.
- **Job:** Start a drift-free visual countdown in one tap, watch remaining time shrink as a Swiss signal-vermilion wedge, check off tasks between chimes, and export a 1200×630 PNG daily focus summary card.

## 2. Peer Study (Relationships Borrowed & Flaws We Beat)
1. **Pomofocus:** Clean mode tabs + inline task list below the timer. *Flaw we beat:* flat red background flood with no visual time-remaining wedge, ad slots, and account upsells.
2. **Time Timer (physical & web):** Iconic shrinking red disk makes time tangible at a glance. *Flaw we beat:* paid/walled web versions and weak interval/task-queue ergonomics.
3. **Flocus / StudyWithMe:** Pleasant ambient focus vibe. *Flaw we beat:* heavy background images/audio streams, slow loads, and cluttered marketing above the fold.
- **Relationship borrowed:** Left control bench (presets, primary CTA, sound/chime toggles, inline task queue) paired beside the right tactile physical dial on desktop; stacked CTA-first above the dial on mobile so "Start focus" is always thumb-reachable above the fold.

## 3. Surface Modes
- **Operate (top bench):** Matte hardware restraint, crisp tactile pill buttons (≥ 44×44 px), live SVG countdown wedge, tabular numerals, zero decorative chrome.
- **Read (below the fold):** Calm editorial measure (64–72 ch) on alabaster paper with hairline dividers for the direct AEO answer, cadence reference table, and 4 FAQs.

## 4. Token Plan
- **Color Palette:**
  - `--desk`: `#DCE2E0` (cool architectural concrete-mist canvas)
  - `--bezel`: `#1F2426` (matte obsidian-graphite molded hardware casing)
  - `--bezel-rim`: `#2F3639` (subtle machined bevel highlight)
  - `--dial`: `#FBF9F4` (warm alabaster recessed dial face & task surface)
  - `--wedge-focus`: `#D9381E` (Swiss signal-vermilion focus countdown wedge)
  - `--wedge-break`: `#0F5C4D` (spruce-teal break countdown wedge)
  - `--cta`: `#0F5C4D` with `#FFFFFF` text (7.9:1 AAA contrast)
  - `--cta-hover`: `#0B483C`
  - `--ink`: `#18201E` (primary ink, ≥ 12:1 on alabaster, ≥ 9.5:1 on desk)
  - `--ink-muted`: `#43504C` (secondary ink, ≥ 6.2:1 on alabaster)
  - `--line`: `#B8C3BF` (hairline structural border)
  - `--focus-ring`: `#0F5C4D` (3 px visible focus outline)
- **Typography (Self-Hosted WOFF2 Only):**
  - Display & Tabular Countdown: **Rubik 700** (`font-variant-numeric: tabular-nums`)
  - UI & Body: **Manrope 400, 500, 600, 700**
  - Minimum rendered text size: **12 px** everywhere (including SVG dial numerals at 320 px viewport and 1200×630 PNG export).
  - Body text: 16 px on mobile and desktop, line-height 1.6.
- **Spacing & Radius:**
  - 4/8 px spacing scale (8 / 12 / 16 / 24 / 40 / 64 px).
  - Bezel radius: 24 px; recessed dial: circular; cards: 14 px; tactile pill controls: 10 px.
- **Controls Rule:** Zero native `<select>`, `<input type="range">`, or `<input type="color">`. All chip/action rows use `display: flex; flex-wrap: wrap; overflow-x: visible; gap: 8px` so 320 px mobile never clips or scrolls horizontally.

## 5. Layout Wireframes

### Desktop (1440×900)
```
+----------------------------------------------------------------------+
| [●] Pomowedge         Pomodoro  Study  Focus  50/10  ADHD  Deep Work |
+----------------------------------------------------------------------+
| LEFT COLUMN (Control Bench)          | RIGHT COLUMN (Hardware Dial)  |
| H1: Free Pomodoro Timer              | +---------------------------+ |
| 1-line subtitle                      | |  OBSIDIAN BEZEL (#1F2426) | |
| [25/5] [50/10] [15/3] [90/20] [-5m]  | |   +-------------------+   | |
| [+5m]                                | |   |   ALABASTER DIAL  |   | |
| [ Start focus ] [Reset] [Skip]       | |   |  [VERMILION ARC]  |   | |
| [Sound: Off|Brown|Rain] [Chime: On]  | |   |       25:00       |   | |
| [Share setup]                        | |   |       FOCUS       |   | |
| +----------------------------------+ | |   +-------------------+   | |
| | Active Task Queue                | | |  Round 1 of 4 · 0m today  | |
| | [ Add a task for this block... ] | | |  [ Download PNG summary ] | |
| | [ ] Task rows...                 | | +---------------------------+ |
| +----------------------------------+ |                               |
+----------------------------------------------------------------------+
| Below fold: Direct AEO Answer · Cadence Table · 4 FAQs · Related     |
+----------------------------------------------------------------------+
```

### Mobile (375×812 & 320×640)
```
+----------------------------------+
| [●] Pomowedge             [Menu] |
+----------------------------------+
| H1: Free Pomodoro Timer          |
| 1-line subtitle                  |
| [25/5] [50/10] [15/3] [90/20]    |  <-- flex-wrap: wrap, gap: 8px
| [-5m] [+5m]                      |
| [ Start focus ] [Reset] [Skip]   |  <-- Primary CTA bottom <= 380px
| [Sound: Off] [Chime: On] [Share] |
| +------------------------------+ |
| |    OBSIDIAN BEZEL DIAL       | |
| |     [VERMILION WEDGE]        | |
| |          25:00               | |
| |  Round 1 of 4 · [PNG Card]   | |
| +------------------------------+ |
| +------------------------------+ |
| | Active Task Queue            | |
| +------------------------------+ |
+----------------------------------+
```

## 6. Signature Element & Uniqueness Review
- **Signature Element:** The Braun / Time-Timer obsidian bezel holding a warm alabaster recessed dial with a smooth sweeping Swiss signal-vermilion SVG sector wedge (switching to spruce-teal during breaks), calibrated 5-minute ticks, and Rubik 700 tabular countdown numerals.
- **Uniqueness Check vs Portfolio (#1–#13):** Distinct concrete-mist + obsidian-graphite + alabaster + signal-vermilion + spruce-teal palette, distinct Rubik + Manrope pairing, and distinct circular hardware dial instrument. Zero overlap with Clackdeck (powder-blue keycap deck), Folioplaten (olive-enamel platen), Stubquill (periwinkle carbonless pad), Trimjaw (rose-grey tape deck), or Rosterdraw (classroom timer).

## Mobile dial revision
Keep the desktop bench at 960px and wider. On phones show heading, actions, instrument, then setup. Keep the live SVG and phase tabs together. Darken label inks independently of the vermilion wedge.
