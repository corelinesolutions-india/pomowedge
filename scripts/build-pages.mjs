import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const ORIGIN = "https://pomowedge.vercel.app";
const GSC_TOKEN = "tOJptyvaE9GlFDanRX7YAf15_Y9Ti-y9KfUM5iKymT0";
const TODAY = "2026-12-27";

const NAV_LINKS = [
  { href: "/", label: "Pomodoro" },
  { href: "/study-timer", label: "Study" },
  { href: "/focus-timer", label: "Focus" },
  { href: "/50-10-pomodoro", label: "50/10" },
  { href: "/adhd-focus-timer", label: "ADHD" },
  { href: "/deep-work-timer", label: "Deep Work" }
];

const TOOL_PAGES = [
  {
    slug: "",
    file: "index.html",
    title: "Pomowedge — Free Visual Pomodoro & Focus Timer",
    description: "Free visual Pomodoro timer with a sweeping countdown wedge, synthesized brown noise and soft rain, inline task queue, and PNG focus summary card.",
    h1: "Free Visual Pomodoro Timer",
    subtitle: "25-minute focus blocks with a shrinking vermilion wedge, zero sign-up, and pure browser audio.",
    config: { focusMin: 25, shortMin: 5, longMin: 15, rounds: 4, sound: "off", chime: true, autoAdvance: false, singleMode: false },
    aeoHeading: "How the Visual Pomodoro Wedge Works",
    aeoAnswer: "A visual Pomodoro timer replaces abstract ticking digits with a shrinking Swiss signal-vermilion sector wedge on a calibrated dial. Starting with 25 minutes of focused work followed by a 5-minute break and a 15-minute long break after four rounds, Pomowedge runs drift-free in your browser with optional synthesized brown noise, soft rain, and an inline task queue.",
    related: ["/study-timer", "/50-10-pomodoro", "/adhd-focus-timer", "/pomodoro-with-ambient-sound"],
    faqs: [
      { q: "Does Pomowedge keep accurate time if I switch browser tabs?", a: "Yes. Pomowedge anchors every countdown to a real Date.now() end timestamp rather than counting intervals, so backgrounded tabs never drift and your browser tab title shows live remaining time." },
      { q: "Do I need an account or download to use the ambient sounds?", a: "No. Both Brown Noise and Soft Rain are synthesized live inside your browser using the Web Audio API with zero external audio downloads, zero tracking, and zero sign-up." },
      { q: "Where are my tasks and daily focus minutes stored?", a: "Your task queue and daily focus totals stay strictly in your own browser's localStorage and are written only after you start a timer or add a task." },
      { q: "How do I share my custom Pomodoro cadence?", a: "Click Share setup to copy a #s= preset link encoding your focus, break, rounds, and sound settings. Opening a shared link loads that cadence without overwriting your saved state." }
    ]
  },
  {
    slug: "study-timer",
    file: "study-timer.html",
    title: "Online Study Timer — 50/10 Visual Wedge | Pomowedge",
    description: "Free online study timer pre-set to 50-minute study blocks and 10-minute breaks with a shrinking visual countdown wedge, brown noise, and task list.",
    h1: "Online Study Timer",
    subtitle: "Pre-loaded for 50-minute exam and reading blocks with 10-minute recovery breaks.",
    config: { focusMin: 50, shortMin: 10, longMin: 20, rounds: 4, sound: "off", chime: true, autoAdvance: false, singleMode: false },
    aeoHeading: "Why 50/10 Blocks Work Better for Studying",
    aeoAnswer: "A 50-minute study block gives students enough runway to read dense chapters, solve multi-step problem sets, or write essays without breaking flow at 25 minutes. Pairing each block with a structured 10-minute break restores working memory while the shrinking vermilion wedge lets you pace your final ten minutes cleanly without staring at a ticking clock.",
    related: ["/50-10-pomodoro", "/deep-work-timer", "/pomodoro-with-ambient-sound", "/"],
    faqs: [
      { q: "Why is the study timer pre-set to 50 minutes instead of 25?", a: "Complex reading, math proofs, and exam practice often take 10 minutes just to enter flow. A 50-minute study block lets you finish full sections before taking a 10-minute break." },
      { q: "Can I list my textbook chapters or problem sets inside the timer?", a: "Yes. Add each chapter or assignment in the Active Task Queue beside the dial and check them off between chimes; your list stays saved locally in your browser." },
      { q: "Does the study timer work offline in a library or on a flight?", a: "Yes. Pomowedge caches its interface, self-hosted fonts, and Web Audio synthesizer via a service worker so it works offline after your first visit." },
      { q: "Can I export my study session totals for a study group?", a: "Yes. Click Download PNG summary on the bezel to save a crisp 1200×630 card with your completed focus minutes, rounds, and checked-off tasks." }
    ]
  },
  {
    slug: "focus-timer",
    file: "focus-timer.html",
    title: "Distraction-Free Focus Timer — Visual Dial | Pomowedge",
    description: "Clean distraction-free focus timer pre-set to 45/10 blocks with a Braun-inspired visual countdown wedge, zero ads, and pure browser brown noise.",
    h1: "Distraction-Free Focus Timer",
    subtitle: "45-minute calm focus dial with zero ads, zero pop-ups, and keyboard shortcuts.",
    config: { focusMin: 45, shortMin: 10, longMin: 20, rounds: 4, sound: "off", chime: true, autoAdvance: false, singleMode: false },
    aeoHeading: "How a Distraction-Free Visual Dial Protects Attention",
    aeoAnswer: "A distraction-free focus timer removes feeds, login banners, and flashing notifications so your screen stays calm while you work. Pomowedge opens straight into a 45-minute alabaster dial with a smooth shrinking vermilion wedge, keyboard controls (Space, R, S), and optional synthesized brown noise so you can start deep work in under three seconds.",
    related: ["/deep-work-timer", "/study-timer", "/adhd-focus-timer", "/"],
    faqs: [
      { q: "What keyboard shortcuts control the focus timer?", a: "Press Space to start or pause, R to reset the current phase, and S to skip to the next phase whenever your cursor is not inside the task input field." },
      { q: "Will my screen go to sleep while the focus dial is running?", a: "On supported browsers, Pomowedge requests the Screen Wake Lock API while the timer is actively running and releases it automatically when you pause or finish." },
      { q: "Can I adjust the 45-minute default quickly?", a: "Yes. Tap -5m or +5m above the Start button to step the active phase in 5-minute increments, or switch instantly to 25/5, 50/10, 15/3, or 90/20 presets." },
      { q: "Does Pomowedge show ads or require cookies?", a: "Never. There are zero ads, zero login walls, and zero third-party ad trackers. Only your own browser localStorage is used once you actively start or add tasks." }
    ]
  },
  {
    slug: "50-10-pomodoro",
    file: "50-10-pomodoro.html",
    title: "50/10 Pomodoro Timer — Extended Focus | Pomowedge",
    description: "Free 50/10 Pomodoro timer for 50 minutes of uninterrupted work and 10-minute breaks, featuring a visual countdown wedge and 25-minute long break.",
    h1: "50/10 Pomodoro Timer",
    subtitle: "50 minutes on, 10 minutes off, and a 25-minute long break after four rounds.",
    config: { focusMin: 50, shortMin: 10, longMin: 25, rounds: 4, sound: "off", chime: true, autoAdvance: false, singleMode: false },
    aeoHeading: "When to Use the 50/10 Pomodoro Cadence",
    aeoAnswer: "The 50/10 Pomodoro method doubles the classic 25/5 cycle into 50 minutes of uninterrupted focus followed by a 10-minute break and a 25-minute long break after four rounds. Developers, writers, and exam-prep students prefer 50/10 because it matches a full 60-minute hour on the clock while preventing mid-thought interruptions.",
    related: ["/study-timer", "/deep-work-timer", "/", "/work-break-timer"],
    faqs: [
      { q: "How many rounds are in a full 50/10 Pomodoro block?", a: "Four 50/10 rounds total four exact hours (200 focus minutes plus 40 break minutes), ending with a 25-minute long recovery break." },
      { q: "Does the 50-minute wedge fit accurately on the 60-minute dial?", a: "Yes. At 50:00, the vermilion wedge covers five-sixths of the calibrated 60-minute dial and sweeps smoothly back to 12 o'clock as each minute passes." },
      { q: "What color does the dial turn during the 10-minute break?", a: "During Short Break and Long Break phases, the wedge switches from Swiss signal-vermilion (#D9381E) to calm spruce-teal (#0F5C4D) so you can tell your state at a glance." },
      { q: "Can I make the break start automatically after 50 minutes?", a: "Yes. Toggle Auto-next: On in the utility row to transition seamlessly between 50-minute focus blocks and 10-minute breaks after the desk chime." }
    ]
  },
  {
    slug: "25-minute-timer",
    file: "25-minute-timer.html",
    title: "25 Minute Visual Timer — Shrinking Wedge | Pomowedge",
    description: "Free 25 minute visual countdown timer with a Time-Timer-style shrinking red wedge, live tab clock, and gentle desk chime. Runs 100% in your browser.",
    h1: "25 Minute Visual Timer",
    subtitle: "Single 25-minute visual wedge countdown with gentle acoustic chime at zero.",
    config: { focusMin: 25, shortMin: 5, longMin: 15, rounds: 1, sound: "off", chime: true, autoAdvance: false, singleMode: true },
    aeoHeading: "How a Single 25-Minute Visual Countdown Helps",
    aeoAnswer: "A single 25-minute visual timer gives you one clean, finite sprint without committing to a multi-hour schedule. Seeing a 25-minute vermilion wedge shrink toward zero makes the remaining time concrete at a glance—ideal for starting a dreaded task, clearing an inbox, or running a quick writing or coding sprint.",
    related: ["/online-countdown-timer", "/", "/adhd-focus-timer", "/focus-timer"],
    faqs: [
      { q: "Does this 25-minute timer stop cleanly at 00:00?", a: "Yes. This route starts in single-countdown mode: when 25 minutes finish, it rings the gentle two-tone desk chime, logs your 25 focus minutes, and resets cleanly." },
      { q: "Can I switch from a single 25-minute sprint into full Pomodoro rounds?", a: "Yes. Click 25/5 Classic or any other preset chip above the Start button to switch immediately into multi-round focus and break intervals." },
      { q: "Can I silence the chime if I am in a quiet office or library?", a: "Yes. Click Chime: On to toggle it to Chime: Off; the visual wedge and browser tab title continue updating silently." },
      { q: "Can I add or subtract 5 minutes while the 25-minute timer is running?", a: "Yes. Tap -5m or +5m at any time, even mid-countdown, to adjust the remaining time without restarting." }
    ]
  },
  {
    slug: "adhd-focus-timer",
    file: "adhd-focus-timer.html",
    title: "Visual ADHD Focus Timer — 15/3 Sprints | Pomowedge",
    description: "Free visual ADHD focus timer with 15-minute shrinking wedge sprints, 3-minute resets, synthesized brown noise, and a simple task checklist.",
    h1: "Visual ADHD Focus Timer",
    subtitle: "Short 15-minute visual wedge sprints with 3-minute resets and steady brown noise.",
    config: { focusMin: 15, shortMin: 3, longMin: 10, rounds: 4, sound: "brown", chime: true, autoAdvance: false, singleMode: false },
    aeoHeading: "Why a Visual Wedge Reduces Time Blindness",
    aeoAnswer: "Traditional digital clocks hide how much time is left behind abstract numbers, which fuels time blindness. A shrinking 15-minute vermilion wedge turns remaining time into a clear spatial shape you can see out of the corner of your eye, paired with low-friction 15/3 sprints and steady synthesized brown noise to quiet background distractions.",
    related: ["/pomodoro-with-ambient-sound", "/25-minute-timer", "/", "/focus-timer"],
    faqs: [
      { q: "Why does the ADHD focus timer default to 15/3 sprints?", a: "Starting is often the hardest barrier. Fifteen minutes feels small enough to begin immediately, and once momentum builds you can step up with +5m or switch to 25/5." },
      { q: "Why is Brown Noise highlighted for ADHD focus?", a: "Brown noise emphasizes deeper, warmer low frequencies that mask sudden environmental sounds without the harsh hiss of white noise. Tap Brown noise or Start focus to hear it immediately." },
      { q: "Is the screen calm enough not to trigger new distractions?", a: "Yes. Pomowedge uses a muted concrete-mist desk, alabaster dial, zero ads, zero pop-ups, and zero animated clutter—only the smooth shrinking wedge." },
      { q: "Can I use the task queue to park distracting thoughts?", a: "Yes. Jot down 2–4 small concrete actions in the Active Task Queue so you stay on one step at a time and check each off as you finish." }
    ]
  },
  {
    slug: "deep-work-timer",
    file: "deep-work-timer.html",
    title: "90-Minute Deep Work Timer — Ultradian | Pomowedge",
    description: "Free 90-minute ultradian deep work timer with 20-minute recovery breaks, auto-scaled 90-minute visual dial, brown noise, and PNG focus log.",
    h1: "90-Minute Deep Work Timer",
    subtitle: "Ultradian 90-minute deep work blocks with 20-minute recovery breaks on a 90m dial.",
    config: { focusMin: 90, shortMin: 20, longMin: 30, rounds: 2, sound: "off", chime: true, autoAdvance: false, singleMode: false },
    aeoHeading: "How Ultradian 90-Minute Deep Work Blocks Operate",
    aeoAnswer: "Human alertness naturally cycles in roughly 90-minute ultradian rhythms followed by a 20-minute restorative dip. Pomowedge automatically recalibrates its visual dial to a 90-minute scale for deep coding, architecture, research, and long-form writing—giving you two 90/20 blocks for three hours of peak cognitive output without premature interruptions.",
    related: ["/50-10-pomodoro", "/focus-timer", "/study-timer", "/pomodoro-with-ambient-sound"],
    faqs: [
      { q: "How does the visual wedge display 90 minutes on a circular dial?", a: "When a phase exceeds 60 minutes, Pomowedge automatically expands the dial calibration to a 90-minute scale so the vermilion wedge sweeps smoothly from a full circle back to zero." },
      { q: "Why are there 2 rounds in the 90/20 ultradian preset?", a: "Two 90-minute blocks deliver three full hours of deep work—widely considered the sustainable daily ceiling for high-intensity creative or technical output." },
      { q: "What should I do during the 20-minute ultradian break?", a: "Step away from screens, hydrate, stretch, or take a short walk. The spruce-teal break wedge shows how much recovery time remains before your second block." },
      { q: "Can I share my 90/20 deep work setup with teammates?", a: "Yes. Click Share setup to copy a bookmarkable #s= link that opens directly to your exact 90/20 cadence and sound preference." }
    ]
  },
  {
    slug: "pomodoro-with-ambient-sound",
    file: "pomodoro-with-ambient-sound.html",
    title: "Pomodoro Timer with Brown Noise & Rain | Pomowedge",
    description: "Free Pomodoro timer with built-in Web Audio brown noise and soft rain—zero MP3 downloads, zero loops buffering, 100% browser-synthesized sound.",
    h1: "Pomodoro Timer with Ambient Sound",
    subtitle: "25/5 Pomodoro dial paired with pure Web Audio brown noise and soft rain.",
    config: { focusMin: 25, shortMin: 5, longMin: 15, rounds: 4, sound: "brown", chime: true, autoAdvance: false, singleMode: false },
    aeoHeading: "Pure Browser Brown Noise and Soft Rain — Zero Streaming",
    aeoAnswer: "Instead of streaming heavy audio files or YouTube tabs that drain battery and break offline, Pomowedge synthesizes continuous Brown Noise and Soft Rain mathematically inside your browser's Web Audio API. Switch between Off, Brown noise, and Soft rain with one tap while your 25/5 visual wedge counts down smoothly.",
    related: ["/adhd-focus-timer", "/", "/study-timer", "/deep-work-timer"],
    faqs: [
      { q: "How does Pomowedge generate Brown Noise and Soft Rain with zero audio files?", a: "It builds a 4-second procedural AudioBuffer in JavaScript and shapes it through low-pass (380 Hz for brown noise) or band-pass (1100 Hz for soft rain) Web Audio filters." },
      { q: "Why doesn't the ambient sound auto-play before I click?", a: "Modern browsers block audio until a user gesture. Clicking Start focus, Brown noise, or Soft rain starts the synthesized audio smoothly with a gentle fade-in." },
      { q: "Will the end-of-round chime still be audible over brown noise?", a: "Yes. The two-tone acoustic desk chime (528 Hz and 792 Hz) cuts gently above the low-passed brown noise without startling you." },
      { q: "Does the ambient sound work offline?", a: "Yes. Because zero MP3 or CDN audio files are fetched, Brown Noise and Soft Rain work completely offline." }
    ]
  },
  {
    slug: "online-countdown-timer",
    file: "online-countdown-timer.html",
    title: "Visual Online Countdown Timer — Custom | Pomowedge",
    description: "Free visual online countdown timer with a Time-Timer-style shrinking wedge, instant -5m/+5m steppers, live tab clock, and acoustic chime.",
    h1: "Visual Online Countdown Timer",
    subtitle: "10-minute visual wedge countdown with instant -5m and +5m steppers up to 180 minutes.",
    config: { focusMin: 10, shortMin: 5, longMin: 15, rounds: 1, sound: "off", chime: true, autoAdvance: false, singleMode: true },
    aeoHeading: "A Tangible Online Countdown You Can Read Across the Room",
    aeoAnswer: "Most online countdown timers show tiny digits that force you to squint and do mental subtraction. Pomowedge displays a high-contrast Swiss signal-vermilion wedge inside a matte obsidian bezel with bold Rubik tabular numerals, instant -5m and +5m adjustment buttons, live tab-title readout, and a drift-free Date.now() clock.",
    related: ["/25-minute-timer", "/work-break-timer", "/", "/focus-timer"],
    faqs: [
      { q: "What duration range does the online countdown timer support?", a: "You can step the countdown anywhere from 1 minute up to 180 minutes using -5m and +5m buttons, and the dial automatically scales between 60m, 90m, 120m, and 180m." },
      { q: "Does the countdown stay accurate if my laptop slows down background tabs?", a: "Yes. Remaining time is always computed from the fixed end timestamp minus Date.now(), eliminating setInterval drift." },
      { q: "Can I see the remaining countdown while working in another browser tab?", a: "Yes. While running, Pomowedge updates the browser tab title every second (for example, 09:42 · Focus — Pomowedge)." },
      { q: "Can I bookmark a specific countdown length?", a: "Yes. Set your preferred minutes and click Share setup to copy a clean #s= URL you can bookmark for one-click reuse." }
    ]
  },
  {
    slug: "work-break-timer",
    file: "work-break-timer.html",
    title: "Work & Break Interval Timer — 30/5 Auto | Pomowedge",
    description: "Free work and break interval timer pre-set to 30-minute work blocks and 5-minute breaks with auto-advance enabled and color-coded visual wedges.",
    h1: "Work & Break Interval Timer",
    subtitle: "30-minute work / 5-minute break loop with Auto-next enabled and color-coded wedges.",
    config: { focusMin: 30, shortMin: 5, longMin: 15, rounds: 4, sound: "off", chime: true, autoAdvance: true, singleMode: false },
    aeoHeading: "Automate Sustainable 30/5 Work and Break Intervals",
    aeoAnswer: "A 30/5 work-and-break interval timer keeps remote workers, designers, and analysts from sitting through two-hour stretches without resting their eyes or posture. With Auto-next enabled by default, Pomowedge chimes at 30 minutes, flips the wedge from signal-vermilion to spruce-teal for your 5-minute break, and starts the next round automatically.",
    related: ["/", "/50-10-pomodoro", "/focus-timer", "/online-countdown-timer"],
    faqs: [
      { q: "How does Auto-next work on the work-break timer?", a: "When Auto-next: On is active, finishing a 30-minute work block rings the chime and immediately begins the 5-minute spruce-teal break countdown, then cycles into the next work round." },
      { q: "Can I pause Auto-next if I need to step away?", a: "Yes. Click Auto-next: On to switch it to manual mode at any time, or press Space to pause the active countdown." },
      { q: "How do I know whether I am in a work or break interval from across my desk?", a: "Work intervals render a Swiss signal-vermilion wedge (#D9381E) with a FOCUS badge; break intervals switch to spruce-teal (#0F5C4D) with a SHORT BREAK or LONG BREAK badge." },
      { q: "Does it track how many work intervals I completed today?", a: "Yes. Every completed work block increments your daily focus minutes and round count, which you can export anytime as a 1200×630 PNG summary card." }
    ]
  }
];

const ROUTE_LABELS = Object.fromEntries(
  TOOL_PAGES.map((p) => [p.slug ? "/" + p.slug : "/", p.h1])
);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderTicksSvg() {
  const cx = 160, cy = 160;
  let out = "";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 3 === 0;
    const innerR = isMajor ? 113 : 119;
    const outerR = isMajor ? 123 : 127;
    const x1 = (cx + Math.cos(a) * innerR).toFixed(2);
    const y1 = (cy + Math.sin(a) * innerR).toFixed(2);
    const x2 = (cx + Math.cos(a) * outerR).toFixed(2);
    const y2 = (cy + Math.sin(a) * outerR).toFixed(2);
    out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#18201E" stroke-width="${isMajor ? 3 : 1.5}" stroke-linecap="round"/>`;
  }
  return out;
}

function renderHeader(currentPath) {
  const links = NAV_LINKS.map((n) => {
    const current = n.href === currentPath ? ' aria-current="page"' : "";
    return `<a href="${n.href}"${current}>${escapeHtml(n.label)}</a>`;
  }).join("");

  return `<a class="skip-link" href="#main-content">Skip to timer</a>
<header class="site-header">
  <div class="header-inner">
    <a class="brand-link" href="/">
      <svg class="brand-mark" viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
        <rect x="2" y="2" width="60" height="60" rx="14" fill="#1F2426"/>
        <circle cx="32" cy="32" r="23" fill="#FBF9F4"/>
        <path d="M 32 32 L 32 12 A 20 20 0 0 1 49.32 42 Z" fill="#D9381E"/>
        <circle cx="32" cy="32" r="4.5" fill="#1F2426"/>
      </svg>
      <span>Pomowedge</span>
    </a>
    <button type="button" id="nav-toggle" class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav id="site-nav" class="site-nav" aria-label="Primary">${links}</nav>
  </div>
</header>`;
}

function renderFooter() {
  return `<footer class="site-footer">
  <div class="footer-inner">
    <span>Pomowedge — 100% browser-side visual focus timer. Zero sign-up, zero tracking.</span>
    <nav class="footer-links" aria-label="Footer">
      <a href="/">Pomodoro</a>
      <a href="/study-timer">Study Timer</a>
      <a href="/pomodoro-with-ambient-sound">Ambient Sound</a>
      <a href="/online-countdown-timer">Countdown</a>
      <a href="/work-break-timer">Work/Break</a>
      <a href="/about">About</a>
      <a href="/privacy">Privacy</a>
    </nav>
  </div>
</footer>`;
}

function renderHead({ title, description, canonical, jsonLd }) {
  if (title.length > 60) {
    throw new Error(`Title exceeds 60 chars (${title.length}): ${title}`);
  }
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="google-site-verification" content="${GSC_TOKEN}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Pomowedge" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${ORIGIN}/og.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${ORIGIN}/og.jpg" />
  <meta name="theme-color" content="#1F2426" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="preload" href="/fonts/rubik-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/fonts/manrope-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/assets/styles.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <script defer src="/_vercel/insights/script.js"></script>
</head>`;
}

function buildToolPage(page) {
  const pathUrl = page.slug ? "/" + page.slug : "/";
  const canonical = ORIGIN + (page.slug ? "/" + page.slug : "/");
  const cfg = page.config;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ORIGIN + "/#website",
        "url": ORIGIN + "/",
        "name": "Pomowedge",
        "description": "Free visual Pomodoro and focus timer with a sweeping countdown wedge, synthesized brown noise and soft rain, and an inline task queue."
      },
      {
        "@type": "WebApplication",
        "@id": canonical + "#app",
        "name": page.h1,
        "url": canonical,
        "applicationCategory": "ProductivityApplication",
        "operatingSystem": "Any (Web Browser)",
        "isAccessibleForFree": true,
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        },
        "description": page.description
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": page.slug
          ? [
              { "@type": "ListItem", "position": 1, "name": "Pomowedge", "item": ORIGIN + "/" },
              { "@type": "ListItem", "position": 2, "name": page.h1, "item": canonical }
            ]
          : [
              { "@type": "ListItem", "position": 1, "name": "Pomowedge", "item": ORIGIN + "/" }
            ]
      },
      {
        "@type": "FAQPage",
        "mainEntity": page.faqs.map((f) => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": { "@type": "Answer", "text": f.a }
        }))
      }
    ]
  };

  const initialClock = String(cfg.focusMin).padStart(2, "0") + ":00";
  const initialRoundText = cfg.singleMode ? `${cfg.focusMin}-minute countdown` : `Round 1 of ${cfg.rounds}`;

  const relatedHtml = page.related
    .map((href) => `<a class="related-link" href="${href}">${escapeHtml(ROUTE_LABELS[href] || href)}</a>`)
    .join("");

  const faqHtml = page.faqs
    .map((f) => `<div class="faq-item"><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`)
    .join("");

  return `${renderHead({ title: page.title, description: page.description, canonical, jsonLd })}
<body>
${renderHeader(pathUrl)}
<main id="main-content" class="page-main">
  <section id="pomowedge-app" class="bench-grid"
    data-focus="${cfg.focusMin}"
    data-short="${cfg.shortMin}"
    data-long="${cfg.longMin}"
    data-rounds="${cfg.rounds}"
    data-sound="${cfg.sound}"
    data-chime="${cfg.chime}"
    data-auto="${cfg.autoAdvance}"
    data-single="${cfg.singleMode}">

    <div class="control-col">
      <div class="hero-head">
        <h1>${escapeHtml(page.h1)}</h1>
        <p class="hero-sub">${escapeHtml(page.subtitle)}</p>
      </div>

      <div class="chip-row" role="group" aria-label="Timer presets and steppers">
        <button type="button" class="pill-btn" data-preset="classic">25/5 Classic</button>
        <button type="button" class="pill-btn" data-preset="deep">50/10 Deep</button>
        <button type="button" class="pill-btn" data-preset="sprint">15/3 Sprint</button>
        <button type="button" class="pill-btn" data-preset="ultradian">90/20 Ultradian</button>
        <button type="button" id="btn-minus-5" class="pill-btn" aria-label="Subtract 5 minutes">-5m</button>
        <button type="button" id="btn-plus-5" class="pill-btn" aria-label="Add 5 minutes">+5m</button>
      </div>

      <div class="chip-row" role="group" aria-label="Primary timer actions">
        <button type="button" id="btn-start" class="cta-btn">Start focus</button>
        <button type="button" id="btn-reset" class="pill-btn">Reset</button>
        <button type="button" id="btn-skip" class="pill-btn">Skip phase</button>
      </div>

      <div class="chip-row" role="group" aria-label="Ambient sound and sharing">
        <button type="button" class="pill-btn" data-sound-mode="off">Sound: Off</button>
        <button type="button" class="pill-btn" data-sound-mode="brown">Brown noise</button>
        <button type="button" class="pill-btn" data-sound-mode="rain">Soft rain</button>
        <button type="button" id="btn-chime" class="pill-btn">Chime: On</button>
        <button type="button" id="btn-auto" class="pill-btn">Auto-next: Off</button>
        <button type="button" id="btn-share" class="pill-btn">Share setup</button>
        <button type="button" id="btn-defaults" class="pill-btn" hidden>Restore defaults</button>
      </div>

      <p id="status-banner" class="status-banner" role="status" aria-live="polite" hidden></p>
      <p class="trust-line">Runs 100% in your browser — zero sign-up, zero external audio, works offline. Keys: Space, R, S.</p>

      <div class="task-card">
        <h2>Active Task Queue</h2>
        <form id="task-form" class="task-form" autocomplete="off">
          <label class="skip-link" for="task-input">Add a task for this focus block</label>
          <input id="task-input" class="task-input" type="text" maxlength="120" placeholder="Add a task for this focus block…" />
          <button type="submit" class="pill-btn">Add task</button>
        </form>
        <p id="task-empty" class="task-empty">Jot down 2–4 tasks for this block and check them off between chimes.</p>
        <ul id="task-list" class="task-list"></ul>
      </div>
    </div>

    <div class="dial-col">
      <div class="bezel-casing" aria-label="Visual countdown dial">
        <div class="bezel-top">
          <span class="bezel-brand">POMOWEDGE</span>
          <div class="phase-tabs" role="group" aria-label="Switch phase">
            <button type="button" class="phase-tab is-active" data-phase-select="focus">Focus</button>
            <button type="button" class="phase-tab" data-phase-select="short">Short</button>
            <button type="button" class="phase-tab" data-phase-select="long">Long</button>
          </div>
        </div>

        <div class="dial-stage">
          <svg class="dial-svg" viewBox="0 0 320 320" role="img" aria-label="Shrinking visual countdown wedge">
            <circle cx="160" cy="160" r="150" fill="#FBF9F4" stroke="#B8C3BF" stroke-width="2"/>
            <path id="wedge-arc" d="" fill="#D9381E"/>
            ${renderTicksSvg()}
            <text id="dial-num-top" x="160" y="27" text-anchor="middle" fill="#18201E" font-family="Rubik, sans-serif" font-weight="700" font-size="18">0</text>
            <text id="dial-num-right" x="297" y="166" text-anchor="middle" fill="#18201E" font-family="Rubik, sans-serif" font-weight="700" font-size="18">15</text>
            <text id="dial-num-bottom" x="160" y="305" text-anchor="middle" fill="#18201E" font-family="Rubik, sans-serif" font-weight="700" font-size="18">30</text>
            <text id="dial-num-left" x="23" y="166" text-anchor="middle" fill="#18201E" font-family="Rubik, sans-serif" font-weight="700" font-size="18">45</text>
          </svg>
          <div class="dial-center-overlay">
            <div class="dial-hub">
              <div id="clock-readout" class="clock-readout">${initialClock}</div>
              <div id="phase-badge" class="phase-badge">FOCUS</div>
            </div>
          </div>
        </div>

        <div class="bezel-footer">
          <div class="bezel-meta">
            <span id="round-readout" class="round-readout">${escapeHtml(initialRoundText)}</span>
            <span id="today-stats" class="today-stats">0m today · 0 rounds</span>
          </div>
          <button type="button" id="btn-download-png" class="png-btn">Download PNG summary</button>
        </div>
      </div>
    </div>
  </section>

  <div class="editorial-stack">
    <section class="editorial-panel">
      <h2>${escapeHtml(page.aeoHeading)}</h2>
      <p>${escapeHtml(page.aeoAnswer)}</p>
    </section>

    <section class="editorial-panel">
      <h2>Focus Cadence Reference</h2>
      <div class="table-wrap">
        <table class="ref-table">
          <thead>
            <tr>
              <th>Preset</th>
              <th>Focus</th>
              <th>Short Break</th>
              <th>Long Break</th>
              <th>Best For</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>25/5 Classic</td><td>25 min</td><td>5 min</td><td>15 min (4 rounds)</td><td>Daily tasks, writing drafts, inbox triage</td></tr>
            <tr><td>50/10 Deep</td><td>50 min</td><td>10 min</td><td>20 min (4 rounds)</td><td>Exam study, dense reading, coding sprints</td></tr>
            <tr><td>15/3 Sprint</td><td>15 min</td><td>3 min</td><td>10 min (4 rounds)</td><td>ADHD momentum, overcoming procrastination</td></tr>
            <tr><td>90/20 Ultradian</td><td>90 min</td><td>20 min</td><td>30 min (2 rounds)</td><td>Deep architecture, research, long-form work</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="editorial-panel">
      <h2>Frequently Asked Questions</h2>
      <div class="faq-list">${faqHtml}</div>
    </section>

    <section class="editorial-panel">
      <h2>Related Visual Timers</h2>
      <div class="related-links">${relatedHtml}</div>
    </section>
  </div>
</main>
${renderFooter()}
<script type="module" src="/src/app.js"></script>
</body>
</html>`;
}

function buildInfoPage({ slug, title, description, h1, bodyHtml }) {
  const canonical = ORIGIN + "/" + slug;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ORIGIN + "/#website",
        "url": ORIGIN + "/",
        "name": "Pomowedge"
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Pomowedge", "item": ORIGIN + "/" },
          { "@type": "ListItem", "position": 2, "name": h1, "item": canonical }
        ]
      }
    ]
  };
  return `${renderHead({ title, description, canonical, jsonLd })}
<body>
${renderHeader("/" + slug)}
<main id="main-content" class="page-main">
  <article class="info-article">
    <h1>${escapeHtml(h1)}</h1>
    ${bodyHtml}
    <p><a class="timer-return" href="/">Return to the Pomodoro timer</a></p>
  </article>
</main>
${renderFooter()}
<script type="module" src="/src/app.js"></script>
</body>
</html>`;
}

// 1. Write all 10 tool pages
for (const page of TOOL_PAGES) {
  fs.writeFileSync(path.join(ROOT, page.file), buildToolPage(page), "utf8");
}

// 2. Write /about
fs.writeFileSync(
  path.join(ROOT, "about.html"),
  buildInfoPage({
    slug: "about",
    title: "About Pomowedge — Visual Wedge Focus Timer",
    description: "Learn how Pomowedge combines a Braun-inspired shrinking countdown wedge, drift-free browser timing, and synthesized Web Audio sound.",
    h1: "About Pomowedge",
    bodyHtml: `
      <p>Pomowedge is a fast, distraction-free visual Pomodoro and focus timer built to feel like a physical desk instrument rather than a cluttered web dashboard. Inspired by industrial Braun clocks and Time Timer dials, it turns remaining minutes into a clear Swiss signal-vermilion wedge so you can sense time passing at a glance.</p>
      <h2>How It Works Under the Hood</h2>
      <ul>
        <li><strong>Drift-free timestamp engine:</strong> Countdown remaining time is computed from a fixed <code>Date.now()</code> end timestamp so backgrounded tabs stay accurate.</li>
        <li><strong>Pure Web Audio synthesis:</strong> Both the two-tone acoustic desk chime and continuous Brown Noise / Soft Rain are generated mathematically in your browser with zero external audio downloads.</li>
        <li><strong>Offline-first & self-hosted:</strong> Fonts (Rubik and Manrope) and scripts are self-hosted and cached locally via a service worker.</li>
        <li><strong>Honest retention tools:</strong> Inline task queue, daily focus counter, bookmarkable <code>#s=</code> setup links, and a 1200×630 PNG daily summary card.</li>
      </ul>
    `
  }),
  "utf8"
);

// 3. Write /privacy
fs.writeFileSync(
  path.join(ROOT, "privacy.html"),
  buildInfoPage({
    slug: "privacy",
    title: "Privacy Policy — Local-Only Focus Timer | Pomowedge",
    description: "Pomowedge requires no account, uploads zero task or session data, and stores your focus history strictly in your own browser.",
    h1: "Privacy Policy",
    bodyHtml: `
      <p>Pomowedge is built to stay private by design. You never create an account, enter an email address, or send your tasks or focus history to any server.</p>
      <h2>What Stays on Your Device</h2>
      <ul>
        <li><strong>Untouched visits write zero storage:</strong> Opening a page saves nothing. Timer edits including presets are remembered per page on this device. Restore defaults clears that setup. Shared setups are temporary.</li>
        <li><strong>Active sessions stay local:</strong> Once you start a timer or add a task, your daily focus totals and task list are saved only in your own browser's <code>localStorage</code> (<code>pomowedge_state_v1</code>).</li>
        <li><strong>Shared setup links:</strong> Clicking <em>Share setup</em> encodes only numeric timer settings (focus minutes, breaks, rounds, sound mode) into the URL fragment (<code>#s=...</code>), never your tasks.</li>
        <li><strong>Minimal aggregate page views:</strong> Pomowedge uses cookieless Vercel Web Analytics to count aggregate page views without tracking personal profiles or cross-site behavior.</li>
      </ul>
    `
  }),
  "utf8"
);

// 4. Write 404.html
fs.writeFileSync(
  path.join(ROOT, "404.html"),
  buildInfoPage({
    slug: "404",
    title: "Page Not Found — Pomowedge Visual Focus Timer",
    description: "The requested Pomowedge timer page could not be found. Return to the main visual Pomodoro timer.",
    h1: "Page Not Found",
    bodyHtml: `
      <p>We could not find that timer route. Pick one of our visual focus presets below to start right away:</p>
      <div class="related-links">
        <a class="related-link" href="/">Free Pomodoro Timer (25/5)</a>
        <a class="related-link" href="/study-timer">Online Study Timer (50/10)</a>
        <a class="related-link" href="/adhd-focus-timer">Visual ADHD Timer (15/3)</a>
        <a class="related-link" href="/deep-work-timer">Deep Work Timer (90/20)</a>
      </div>
    `
  }),
  "utf8"
);

// 5. Write sitemap.xml (12 URLs)
const sitemapUrls = [
  ...TOOL_PAGES.map((p) => (p.slug ? `${ORIGIN}/${p.slug}` : `${ORIGIN}/`)),
  `${ORIGIN}/about`,
  `${ORIGIN}/privacy`
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod></url>`).join("\n")}
</urlset>
`;

fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemapXml, "utf8");
console.log(`Built ${TOOL_PAGES.length} tool pages, about.html, privacy.html, 404.html, and sitemap.xml (${sitemapUrls.length} URLs).`);
