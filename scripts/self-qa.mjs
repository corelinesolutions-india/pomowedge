import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/workspace/site10-research/enc/node_modules/playwright");

const ORIGIN = "https://pomowedge.vercel.app";
const QA_DIR = "/workspace/tier1-portfolio/visual-qa/self/pomowedge-v1";
fs.mkdirSync(QA_DIR, { recursive: true });

const TOOL_ROUTES = [
  "/",
  "/study-timer",
  "/focus-timer",
  "/50-10-pomodoro",
  "/25-minute-timer",
  "/adhd-focus-timer",
  "/deep-work-timer",
  "/pomodoro-with-ambient-sound",
  "/online-countdown-timer",
  "/work-break-timer"
];

const ALL_SITEMAP_ROUTES = [...TOOL_ROUTES, "/about", "/privacy"];
const STATIC_200 = [
  "/robots.txt",
  "/sitemap.xml",
  "/googled280c06165bba41b.html",
  "/og.jpg",
  "/favicon.svg",
  "/manifest.webmanifest",
  "/sw.js",
  "/8ad19e90da5f8c4d668ad572857353e3.txt",
  "/_vercel/insights/script.js"
];
const STATIC_404 = ["/DESIGN.md", "/no-such-page-404"];

// 1. HTTP Status checks
console.log("=== 1. HTTP STATUS CHECKS ===");
for (const r of [...ALL_SITEMAP_ROUTES, ...STATIC_200]) {
  const res = await fetch(ORIGIN + r);
  assert.equal(res.status, 200, `Expected 200 for ${r}, got ${res.status}`);
}
for (const r of STATIC_404) {
  const res = await fetch(ORIGIN + r);
  assert.equal(res.status, 404, `Expected 404 for ${r}, got ${res.status}`);
}
console.log(`PASS: ${ALL_SITEMAP_ROUTES.length}/12 sitemap URLs HTTP 200, ${STATIC_200.length}/${STATIC_200.length} static/analytics HTTP 200, 2/2 404 checks PASS.`);

const browser = await chromium.launch({ headless: true, executablePath: "/usr/bin/google-chrome" });

// 2. SEO & JSON-LD checks across all 12 pages
console.log("\n=== 2. SEO & JSON-LD CHECKS ===");
const titles = new Set();
const descs = new Set();
const h1s = new Set();
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const r of ALL_SITEMAP_ROUTES) {
    await page.goto(ORIGIN + r, { waitUntil: "networkidle" });
    const meta = await page.evaluate(() => {
      const title = document.title;
      const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
      const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "";
      const ogImg = document.querySelector('meta[property="og:image"]')?.getAttribute("content") || "";
      const gsc = document.querySelector('meta[name="google-site-verification"]')?.getAttribute("content") || "";
      const h1 = document.querySelector("h1")?.textContent?.trim() || "";
      const ldRaw = document.querySelector('script[type="application/ld+json"]')?.textContent || "";
      return { title, desc, canonical, ogImg, gsc, h1, ldRaw };
    });
    assert.ok(meta.title.length > 0 && meta.title.length <= 60, `Title length bad on ${r}: ${meta.title} (${meta.title.length})`);
    assert.ok(!titles.has(meta.title), `Duplicate title on ${r}`);
    assert.ok(!descs.has(meta.desc), `Duplicate desc on ${r}`);
    assert.ok(!h1s.has(meta.h1), `Duplicate h1 on ${r}`);
    titles.add(meta.title);
    descs.add(meta.desc);
    h1s.add(meta.h1);
    assert.equal(meta.canonical, ORIGIN + r, `Bad canonical on ${r}`);
    assert.equal(meta.ogImg, ORIGIN + "/og.jpg", `Bad og:image on ${r}`);
    assert.equal(meta.gsc, "tOJptyvaE9GlFDanRX7YAf15_Y9Ti-y9KfUM5iKymT0", `Bad GSC on ${r}`);
    const parsedLd = JSON.parse(meta.ldRaw);
    assert.ok(!meta.ldRaw.includes("aggregateRating") && !meta.ldRaw.includes('"review"'), `Fake rating in JSON-LD on ${r}`);
    assert.ok(parsedLd["@graph"]?.length >= 2, `Missing JSON-LD @graph on ${r}`);
  }
  await ctx.close();
}
console.log("PASS: 12/12 unique titles (<=60 chars), descriptions, H1s, canonicals, og:image, GSC, valid JSON-LD (0 fake ratings).");

// 3. Layout, Fold, 320px Chip-Row, Font-Floor (HTML+SVG), Native Controls, Console/Network across 10 tool pages x 3 viewports
console.log("\n=== 3. 10 TOOL PAGES x 3 VIEWPORTS QA ===");
const viewports = [
  { name: "1440", width: 1440, height: 900, ctaLimit: 880 },
  { name: "375", width: 375, height: 812, ctaLimit: 790 },
  { name: "320", width: 320, height: 640, ctaLimit: 620 }
];

const tableRows = [];
let totalErrors = 0;

for (const r of TOOL_ROUTES) {
  const row = { route: r };
  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push("console: " + msg.text()); });
    page.on("pageerror", (err) => errors.push("pageerror: " + err.message));
    page.on("requestfailed", (req) => errors.push("reqfailed: " + req.url()));
    page.on("request", (req) => {
      const u = req.url();
      if (u.startsWith("http") && !u.startsWith(ORIGIN)) {
        errors.push("external: " + u);
      }
    });

    await page.goto(ORIGIN + r, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    // Check closed menu + metrics
    const metrics = await page.evaluate(() => {
      const cta = document.getElementById("btn-start");
      const ctaRect = cta.getBoundingClientRect();
      const overflowClosed = document.documentElement.scrollWidth > window.innerWidth;

      // Native controls check
      const nativeCount = document.querySelectorAll('select, input[type="range"], input[type="color"]').length;

      // Chip/button/phase-tab bounds & min touch height
      const buttons = Array.from(document.querySelectorAll(".chip-row button, .phase-tabs button, .related-links a, .png-btn"));
      let maxBtnRight = 0;
      let minTouchH = 999;
      for (const b of buttons) {
        const rect = b.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.right > maxBtnRight) maxBtnRight = rect.right;
        if (rect.height < minTouchH) minTouchH = rect.height;
      }

      // Min rendered HTML font size
      let minHtmlFont = 999;
      let minHtmlEl = "";
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        const el = node.parentElement;
        if (!el || el.closest(".skip-link") || el.closest("script") || el.closest("style") || el.closest("svg")) continue;
        const st = getComputedStyle(el);
        if (st.display === "none" || st.visibility === "hidden" || el.hidden) continue;
        const fs = parseFloat(st.fontSize);
        if (fs < minHtmlFont) { minHtmlFont = fs; minHtmlEl = el.className || el.tagName; }
      }

      // Min rendered SVG font size (actual CSS px after viewBox scale)
      let minSvgFont = 999;
      for (const t of document.querySelectorAll("svg text")) {
        const st = getComputedStyle(t);
        const rawFs = parseFloat(st.fontSize) || parseFloat(t.getAttribute("font-size") || "16");
        const ctm = t.getScreenCTM();
        const scale = ctm ? Math.hypot(ctm.a, ctm.b) : 1;
        const rendered = rawFs * scale;
        if (rendered < minSvgFont) minSvgFont = rendered;
      }

      return {
        ctaBottom: Number(ctaRect.bottom.toFixed(1)),
        ctaDisabled: cta.disabled,
        overflowClosed,
        nativeCount,
        maxBtnRight: Number(maxBtnRight.toFixed(1)),
        minTouchH: Number(minTouchH.toFixed(1)),
        minHtmlFont: Number(minHtmlFont.toFixed(1)),
        minHtmlEl,
        minSvgFont: Number(minSvgFont.toFixed(1))
      };
    });

    // On mobile, also test opening the menu for overflow
    let overflowOpen = false;
    if (vp.width <= 375) {
      await page.click("#nav-toggle");
      overflowOpen = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      await page.click("#nav-toggle");
    }

    assert.equal(metrics.ctaDisabled, false, `CTA disabled on ${r} @ ${vp.name}`);
    assert.ok(metrics.ctaBottom <= vp.ctaLimit, `CTA bottom ${metrics.ctaBottom} > ${vp.ctaLimit} on ${r} @ ${vp.name}`);
    assert.equal(metrics.overflowClosed, false, `Overflow (closed) on ${r} @ ${vp.name}`);
    assert.equal(overflowOpen, false, `Overflow (menu open) on ${r} @ ${vp.name}`);
    assert.equal(metrics.nativeCount, 0, `Native controls found on ${r}`);
    assert.ok(metrics.minTouchH >= 44, `Touch height ${metrics.minTouchH} < 44 on ${r} @ ${vp.name}`);
    assert.ok(metrics.minHtmlFont >= 12, `HTML font ${metrics.minHtmlFont} < 12 (${metrics.minHtmlEl}) on ${r} @ ${vp.name}`);
    assert.ok(metrics.minSvgFont >= 12, `SVG font ${metrics.minSvgFont} < 12 on ${r} @ ${vp.name}`);
    if (vp.width === 320) {
      assert.ok(metrics.maxBtnRight <= 320, `320px button right ${metrics.maxBtnRight} > 320 on ${r}`);
    }
    if (errors.length > 0) {
      totalErrors += errors.length;
      console.error(`ERRORS on ${r} @ ${vp.name}:`, errors);
    }

    row["cta_" + vp.name] = metrics.ctaBottom;
    if (vp.width === 320) {
      row.maxRight320 = metrics.maxBtnRight;
      row.minTouch320 = metrics.minTouchH;
      row.minHtml320 = metrics.minHtmlFont;
      row.minSvg320 = metrics.minSvgFont;
    }

    // Save screenshots for key pages
    if (r === "/" && vp.name === "1440") {
      await page.screenshot({ path: path.join(QA_DIR, "home-1440.png") });
      await page.screenshot({ path: path.join(QA_DIR, "home-1440-full.png"), fullPage: true });
    } else if (r === "/" && vp.name === "375") {
      await page.screenshot({ path: path.join(QA_DIR, "home-375.png") });
    } else if (r === "/" && vp.name === "320") {
      await page.screenshot({ path: path.join(QA_DIR, "home-320.png") });
    } else if (r === "/deep-work-timer" && vp.name === "1440") {
      await page.screenshot({ path: path.join(QA_DIR, "deep-work-1440.png") });
    } else if (r === "/adhd-focus-timer" && vp.name === "375") {
      await page.screenshot({ path: path.join(QA_DIR, "adhd-375.png") });
    }

    await ctx.close();
  }
  tableRows.push(row);
}

console.table(tableRows);
assert.equal(totalErrors, 0, `Expected 0 console/page/network/external errors, got ${totalErrors}`);
console.log("PASS: All 10 tool pages x 3 viewports passed fold, 320px chip-row, font-floor (HTML+SVG), touch target, and 0-error checks!");

// 4. Interactive Functional QA
console.log("\n=== 4. INTERACTIVE FUNCTIONAL QA ===");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();

  // 4a. Fresh untouched load writes 0 localStorage keys
  await page.goto(ORIGIN + "/", { waitUntil: "networkidle" });
  let lsLen = await page.evaluate(() => localStorage.length);
  assert.equal(lsLen, 0, "Expected 0 localStorage keys on untouched load");

  // Preset click without starting still writes 0 localStorage keys
  await page.click('[data-preset="deep"]');
  lsLen = await page.evaluate(() => localStorage.length);
  assert.equal(lsLen, 0, "Expected 0 localStorage keys after untouched preset click");
  const deepClock = await page.textContent("#clock-readout");
  assert.equal(deepClock, "50:00");
  await page.click('[data-preset="classic"]');

  // 4b. Start timer -> verify countdown ticks, SVG wedge updates, and document.title updates live
  const initialWedge = await page.getAttribute("#wedge-arc", "d");
  await page.click("#btn-start");
  await page.waitForTimeout(1400);
  const runningClock = await page.textContent("#clock-readout");
  const runningTitle = await page.title();
  const runningWedge = await page.getAttribute("#wedge-arc", "d");
  assert.notEqual(runningClock, "25:00", `Expected clock to tick down, stayed ${runningClock}`);
  assert.ok(runningTitle.includes("· Focus — Pomowedge"), `Expected live tab title, got ${runningTitle}`);
  assert.notEqual(runningWedge, initialWedge, "Expected SVG wedge path to shrink");

  // Pause -> title resets
  await page.click("#btn-start");
  const pausedTitle = await page.title();
  assert.equal(pausedTitle, "Pomowedge — Free Visual Pomodoro & Focus Timer");

  // Switch to Short Break -> verify spruce-teal wedge (#0F5C4D)
  await page.click('[data-phase-select="short"]');
  const breakFill = await page.getAttribute("#wedge-arc", "fill");
  const breakBadge = await page.textContent("#phase-badge");
  assert.equal(breakFill, "#0F5C4D");
  assert.equal(breakBadge, "SHORT BREAK");

  // Ambient sound toggle (Brown noise -> Off) without errors
  await page.click('[data-sound-mode="brown"]');
  await page.click('[data-sound-mode="off"]');

  // 4c. Task Queue persistence across reload
  await page.fill("#task-input", "Finish calculus problem set");
  await page.click('#task-form button[type="submit"]');
  await page.click(".task-check");
  await page.reload({ waitUntil: "networkidle" });
  const persistedTask = await page.textContent(".task-text");
  const isDone = await page.evaluate(() => document.querySelector(".task-item")?.classList.contains("is-done"));
  assert.equal(persistedTask, "Finish calculus problem set");
  assert.equal(isDone, true);

  // 4d. Download 1200x630 PNG focus summary card
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.click("#btn-download-png")
  ]);
  const pngPath = path.join(QA_DIR, "focus-summary-card.png");
  await download.saveAs(pngPath);
  const pngBuf = fs.readFileSync(pngPath);
  const pngW = pngBuf.readUInt32BE(16);
  const pngH = pngBuf.readUInt32BE(20);
  assert.equal(pngW, 1200, `Expected PNG width 1200, got ${pngW}`);
  assert.equal(pngH, 630, `Expected PNG height 630, got ${pngH}`);
  console.log(`PASS: Downloaded focus summary PNG (${pngW}x${pngH}, ${pngBuf.length} bytes)`);

  // 4e. #s= share link applies setup without overwriting saved state
  const beforeLs = await page.evaluate(() => localStorage.getItem("pomowedge_state_v1"));
  await page.goto(ORIGIN + "/#s=f40-s8-l20-r3-arain-c1-x1-m0", { waitUntil: "networkidle" });
  const sharedClock = await page.textContent("#clock-readout");
  assert.equal(sharedClock, "40:00");
  const afterLs = await page.evaluate(() => localStorage.getItem("pomowedge_state_v1"));
  assert.equal(afterLs, beforeLs, "Shared #s= link should not overwrite saved localStorage state");

  // 4f. Damaged #s= hash fallback notice
  await page.goto(ORIGIN + "/#s=corrupted-xyz", { waitUntil: "networkidle" });
  const fallbackClock = await page.textContent("#clock-readout");
  const bannerText = await page.textContent("#status-banner");
  assert.equal(fallbackClock, "25:00");
  assert.equal(bannerText, "That shared setup link could not be read — left as default.");

  await ctx.close();
}

await browser.close();
console.log("PASS: All interactive functional QA checks passed cleanly!");
