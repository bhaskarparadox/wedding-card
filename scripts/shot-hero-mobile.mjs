import { chromium, devices } from "playwright";
const browser = await chromium.launch({ headless: true });

for (const [name, dev] of [["iphone", devices["iPhone 13"]], ["small", {viewport:{width:360,height:720}, userAgent:devices["iPhone SE (2nd generation)"]?.userAgent||"", deviceScaleFactor:2, isMobile:true, hasTouch:true}]]) {
  const ctx = await browser.newContext(dev);
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.waitForSelector("#envelope");
  await page.evaluate(() => document.getElementById("openEnv")?.click());
  await new Promise(r => setTimeout(r, 6500));  // wait for envelope + hero intro
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: `../analysis/screenshots-mobile/hero-${name}.png` });
  console.log("  ✓", name);
  await ctx.close();
}

// also one desktop for comparison
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
const page = await ctx.newPage();
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.waitForSelector("#envelope");
await page.evaluate(() => document.getElementById("openEnv")?.click());
await new Promise(r => setTimeout(r, 6500));
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise(r => setTimeout(r, 300));
await page.screenshot({ path: "../analysis/screenshots-mobile/hero-desktop.png" });
console.log("  ✓ desktop");

await browser.close();
