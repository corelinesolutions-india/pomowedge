import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let playwright;
for (const candidate of [
  "playwright",
  "/usr/lib/node_modules/playwright",
  "/home/box/.npm-global/lib/node_modules/playwright",
  "/workspace/site10-research/enc/node_modules/playwright",
  "/workspace/tier1-portfolio/node_modules/playwright"
]) {
  try {
    playwright = require(candidate);
    break;
  } catch {}
}
if (!playwright) {
  throw new Error("Playwright not found in standard paths");
}

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const rubikB64 = fs.readFileSync(path.join(ROOT, "fonts/rubik-latin-700-normal.woff2")).toString("base64");
const manrope600B64 = fs.readFileSync(path.join(ROOT, "fonts/manrope-latin-600-normal.woff2")).toString("base64");

const ogHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<style>
@font-face { font-family: "Rubik"; src: url("data:font/woff2;base64,${rubikB64}") format("woff2"); font-weight: 700; }
@font-face { font-family: "Manrope"; src: url("data:font/woff2;base64,${manrope600B64}") format("woff2"); font-weight: 600; }
* { box-sizing: border-box; }
body {
  margin: 0; width: 1200px; height: 630px; background: #DCE2E0;
  font-family: "Manrope", sans-serif; color: #18201E;
  display: flex; align-items: center; justify-content: center;
  background-image: linear-gradient(to right, rgba(24,32,30,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,32,30,0.05) 1px, transparent 1px);
  background-size: 60px 60px;
}
.card {
  width: 1104px; height: 540px; background: #FBF9F4; border: 2px solid #B8C3BF; border-radius: 26px;
  padding: 54px 64px; display: flex; align-items: center; justify-content: space-between; gap: 48px;
}
.left { max-width: 580px; }
.brand { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
.brand-name { font-family: "Rubik", sans-serif; font-weight: 700; font-size: 36px; letter-spacing: -0.02em; }
h1 { font-family: "Rubik", sans-serif; font-weight: 700; font-size: 56px; line-height: 1.08; margin: 0 0 20px; letter-spacing: -0.025em; }
p { font-size: 24px; line-height: 1.45; color: #43504C; margin: 0 0 32px; }
.cta { display: inline-block; background: #0F5C4D; color: #FFFFFF; font-size: 22px; font-weight: 600; padding: 14px 28px; border-radius: 12px; }
.bezel {
  width: 390px; height: 390px; background: #1F2426; border-radius: 44px; padding: 26px;
  display: flex; align-items: center; justify-content: center; box-shadow: 0 18px 40px rgba(24,32,30,0.22);
}
</style>
</head>
<body>
  <div class="card">
    <div class="left">
      <div class="brand">
        <svg width="52" height="52" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="14" fill="#1F2426"/><circle cx="32" cy="32" r="23" fill="#FBF9F4"/><path d="M 32 32 L 32 12 A 20 20 0 0 1 49.32 42 Z" fill="#D9381E"/><circle cx="32" cy="32" r="4.5" fill="#1F2426"/></svg>
        <span class="brand-name">Pomowedge</span>
      </div>
      <h1>Visual Pomodoro &amp; Focus Timer</h1>
      <p>Shrinking vermilion countdown wedge, browser brown noise &amp; rain, and an inline task queue.</p>
      <span class="cta">pomowedge.vercel.app</span>
    </div>
    <div class="bezel">
      <svg width="336" height="336" viewBox="0 0 320 320">
        <circle cx="160" cy="160" r="150" fill="#FBF9F4"/>
        <path d="M 160 160 L 160 44 A 116 116 0 0 1 218.00 260.46 Z" fill="#D9381E"/>
        <circle cx="160" cy="160" r="66" fill="#FBF9F4" stroke="#B8C3BF" stroke-width="2"/>
        <text x="160" y="168" text-anchor="middle" fill="#18201E" font-family="Rubik, sans-serif" font-weight="700" font-size="38">25:00</text>
        <text x="160" y="194" text-anchor="middle" fill="#D9381E" font-family="Manrope, sans-serif" font-weight="600" font-size="14">FOCUS</text>
      </svg>
    </div>
  </div>
</body>
</html>`;

const iconHtml = (size) => `<!doctype html>
<html><body style="margin:0;width:${size}px;height:${size}px;background:#1F2426;display:flex;align-items:center;justify-content:center;">
<svg width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect x="0" y="0" width="64" height="64" rx="14" fill="#1F2426"/>
  <circle cx="32" cy="32" r="24" fill="#FBF9F4"/>
  <path d="M 32 32 L 32 11 A 21 21 0 0 1 50.19 42.5 Z" fill="#D9381E"/>
  <circle cx="32" cy="32" r="4.8" fill="#1F2426"/>
</svg>
</body></html>`;

const browser = await playwright.chromium.launch({ headless: true, executablePath: "/usr/bin/google-chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(ogHtml, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(ROOT, "og.jpg"), type: "jpeg", quality: 92 });

for (const size of [192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(iconHtml(size), { waitUntil: "load" });
  await page.screenshot({ path: path.join(ROOT, `icon-${size}.png`), type: "png" });
}
await browser.close();
console.log("Generated og.jpg (1200x630), icon-192.png, icon-512.png");
