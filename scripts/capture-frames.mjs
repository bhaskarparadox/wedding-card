#!/usr/bin/env node
// Frame-capture walk through the full wedding-card user journey.
// Takes timed screenshots at every transition point + each section's rest state.
// Output: ../analysis/screenshots/*.png

import { chromium } from "playwright";
import { mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const OUT = resolve(process.cwd(), "../analysis/screenshots");
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const URL = "http://localhost:3000";
const VIEWPORT = { width: 1440, height: 900 };

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
const page = await ctx.newPage();

const shot = async (name, opts = {}) => {
  const p = `${OUT}/${name}.png`;
  await page.screenshot({ path: p, ...opts });
  console.log(`  ✓ ${name}.png`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Bypass Playwright's "element is stable" check — the envelope has an
// infinite yoyo tween so it never settles.
const jsClick = (sel) => page.evaluate((s) => document.querySelector(s)?.click(), sel);
const scrollTo = (sel) => page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ behavior: "instant", block: "start" }), sel);

console.log("→ loading", URL);
await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForSelector("#envelope", { timeout: 10000 });

// 1. Envelope idle
console.log("Section 1: envelope idle");
await sleep(600);
await shot("01-envelope-idle");

// 2. Envelope open timeline — capture at absolute times from click
console.log("Section 2: envelope open timeline");
const openStart = Date.now();
await jsClick("#openEnv");
for (const absMs of [120, 400, 800, 1200, 1800, 2500, 3200, 4000, 5000]) {
  const dt = absMs - (Date.now() - openStart);
  if (dt > 0) await sleep(dt);
  await shot(`02-env-open-${String(absMs).padStart(4, "0")}ms`);
}

// 3. Hero intro settled
console.log("Section 3: hero settled");
await sleep(1000);
await page.evaluate(() => window.scrollTo(0, 0));
await sleep(400);
await shot("03-hero-rest");

// 4. Families
console.log("Section 4: families");
await scrollTo("#families");
await sleep(400);
await shot("04-families-enter");
await sleep(1000);
await shot("04-families-settled");

// 5. Date
console.log("Section 5: date");
await scrollTo("#date");
await sleep(600);
await shot("05-date-pre-scratch");
await jsClick("#revealBtn");
let prevDt = 0;
for (const dtMs of [200, 600, 1200, 2000]) {
  await sleep(dtMs - prevDt);
  prevDt = dtMs;
  await shot(`05-date-reveal-after-${dtMs}ms`);
}

// 6. Letter
console.log("Section 6: letter");
await scrollTo("#letter");
await sleep(500);
await shot("06-letter-enter");
await page.evaluate(() => window.scrollBy(0, 400));
await sleep(500);
await shot("06-letter-mid");
await page.evaluate(() => window.scrollBy(0, 300));
await sleep(500);
await shot("06-letter-end");

// 7. Schedule (horizontal pin)
console.log("Section 7: schedule pin");
await scrollTo("#schedule");
await sleep(600);
await shot("07-sched-enter");
for (let i = 1; i <= 6; i++) {
  await page.evaluate(() => window.scrollBy(0, 250));
  await sleep(400);
  await shot(`07-sched-pin-${i}`);
}

// 8. Venue
console.log("Section 8: venue");
await scrollTo("#venue");
await sleep(600);
await shot("08-venue-enter");
await sleep(1200);
await shot("08-venue-settled");
// Zoom into the map specifically
const map = await page.$(".map-card");
if (map) {
  await map.screenshot({ path: `${OUT}/08-venue-map-closeup.png` });
  console.log("  ✓ 08-venue-map-closeup.png");
}

// 9. Closing
console.log("Section 9: closing");
await scrollTo("#closing");
await sleep(600);
await shot("09-closing-enter");
await sleep(1200);
await shot("09-closing-settled");
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await sleep(500);
await shot("09-closing-footer");

// 10. Full-page
console.log("Final: full-page composite");
await page.evaluate(() => window.scrollTo(0, 0));
await sleep(400);
await shot("10-full-page", { fullPage: true });

await browser.close();
console.log("\n✓ done. Frames in:", OUT);
